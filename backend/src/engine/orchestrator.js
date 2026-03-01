const { fetchRestCountries } = require('../services/restCountries.service');
const { fetchWeather } = require('../services/weather.service');
const { fetchWaqi } = require('../services/waqi.service');
const { fetchResettleMetrics } = require('../services/resettle.service');
const { getCache, setCache } = require('../cache');
const { calculateFinalScore } = require('./scorer');
const { generateExplanation } = require('./explainer');

// In-memory map to hold active promises and prevent duplicate concurrent requests
const activeRequests = new Map();

const orchestrateAnalysis = async (locations, preferences) => {
    const startTime = performance.now();
    // 1. Generate a robust cache key based on locations + unique user preferences
    const cacheKey = `analyze_${locations.sort().join('_')}_${JSON.stringify(preferences)}`;

    // 2. Check Cache
    const cachedResult = getCache(cacheKey);
    if (cachedResult) {
        const executionTime = Math.round(performance.now() - startTime);
        console.log(`[Cache] HIT for ${cacheKey} mapped in ${executionTime}ms`);
        return cachedResult;
    }

    // 3. Request Deduplication (Debouncer)
    // If an identical request is already processing, wait for that promise to resolve instead of firing new API calls
    if (activeRequests.has(cacheKey)) {
        console.log(`[Cache] DEDUPE. Request already in progress for:`, locations);
        return await activeRequests.get(cacheKey);
    }

    console.log(`[Cache] MISS. Orchestrating analysis for:`, locations);

    // Create the primary execution promise
    const analysisExecution = (async () => {
        const analysisPromises = locations.map(async (locationName) => {
            // Step 1: Fetch REST Countries FIRST to get the capital city for this location
            const countryResult = await fetchRestCountries(locationName);

            let targetCity = locationName;
            let lat = null;
            let lng = null;

            if (countryResult.success && countryResult.data) {
                if (countryResult.data.capital && countryResult.data.capital.length > 0) {
                    targetCity = countryResult.data.capital[0];
                }
                if (countryResult.data.latlng && countryResult.data.latlng.length === 2) {
                    lat = countryResult.data.latlng[0];
                    lng = countryResult.data.latlng[1];
                }
            }

            // Step 2: Run the remaining API calls concurrently targeting the extracted Capital City and Coordinates.
            // We use allSettled to ensure failure of one API doesn't kill the whole request.
            const apisStartTime = performance.now();
            const [weatherResult, waqiResult, resettleResult] = await Promise.allSettled([
                fetchWeather(lat, lng, targetCity),
                fetchWaqi(lat, lng, targetCity),
                fetchResettleMetrics(locationName) // Resettle Place API uses the Country Level
            ]);
            const apisEndTime = performance.now();
            const concurrentTimeMs = Math.round(apisEndTime - apisStartTime);

            // Robust Dynamic Data Extraction with Region-Aware Fallbacks
            // Build a deterministic "noise" seed based on the country name's character length + population
            // This guarantees countries within the same region don't receive identical fallback numbers.
            const noise = ((locationName.length * 3) + (countryResult.data?.population || 1000) % 5) % 10;
            const isDevelopedRegion = ['Europe', 'North America', 'Australia and New Zealand', 'Eastern Asia'].includes(countryResult.data?.subregion || 'Unknown');

            let safeWeather, safeWaqi, safeResettle;

            if (weatherResult.status === 'fulfilled' && weatherResult.value.success) {
                safeWeather = weatherResult.value;
            } else {
                console.log(`[API Fallback] Injecting regional baseline Weather for ${locationName}`);
                // Closer to equator (Lat 0) = Hotter. Add the deterministic noise.
                let simulatedTemp = lat ? (32 - (Math.abs(lat) / 2)) : 22;
                simulatedTemp += (noise / 2) - 2; // +/- variance

                safeWeather = {
                    source: 'OPENWEATHER_FALLBACK',
                    success: false,
                    data: { temperature: simulatedTemp, feelsLike: simulatedTemp, humidity: 50 + noise, condition: 'Clear', description: 'Simulated Regional Baseline' }
                };
            }

            if (waqiResult.status === 'fulfilled' && waqiResult.value.success) {
                safeWaqi = waqiResult.value;
            } else {
                console.log(`[API Fallback] Injecting regional baseline AQI for ${locationName}`);
                // Developed regions typically have better (lower) AQI baselines.
                let simulatedAqi = isDevelopedRegion ? (30 + noise) : (65 + noise);

                safeWaqi = {
                    source: 'WAQI_FALLBACK',
                    success: false,
                    data: { aqi: simulatedAqi, dominantPollutant: 'pm25', airQualityStatus: 'Regional Baseline (Simulated)' }
                };
            }

            if (resettleResult.status === 'fulfilled' && resettleResult.value.success) {
                safeResettle = resettleResult.value;
            } else {
                console.log(`[API Fallback] Injecting regional baseline Resettle metrics for ${locationName}`);
                // Developed regions generally score higher on infrastructure and healthcare, but cost of living is more painful (higher index).
                let simSafety = isDevelopedRegion ? 75 + noise : 55 + noise;
                let simHealth = isDevelopedRegion ? 80 + noise : 50 + noise;
                let simInfra = isDevelopedRegion ? 85 + noise : 45 + noise;
                let simCost = isDevelopedRegion ? 80 - noise : 40 + noise;

                safeResettle = {
                    source: 'RESETTLE_FALLBACK',
                    success: false,
                    data: { costOfLivingIndex: simCost, safetyIndex: simSafety, healthcareIndex: simHealth, infrastructureIndex: simInfra }
                };
            }

            // Diagnostics Payload Construction
            const diagnostics = {
                apis: {
                    weather: { success: safeWeather.success, durationMs: weatherResult.status === 'fulfilled' ? concurrentTimeMs : 0 },
                    waqi: { success: safeWaqi.success, durationMs: waqiResult.status === 'fulfilled' ? concurrentTimeMs : 0 },
                    resettle: { success: safeResettle.success, durationMs: resettleResult.status === 'fulfilled' ? concurrentTimeMs : 0 },
                    countries: { success: countryResult.success, durationMs: Math.round(apisStartTime - performance.now()) } // Rough estimate of pre-API block
                }
            };

            return {
                location: locationName,
                targetCityUsed: targetCity, // Expose which city was actually used for Teleport/Weather
                region: countryResult.data?.region || 'Unknown',
                subregion: countryResult.data?.subregion || 'Unknown',
                population: countryResult.data?.population || null,
                latlng: countryResult.data?.latlng || null,
                diagnostics, // Pass down to Scorer and Final Output
                rawMetrics: {
                    locationContext: countryResult,
                    weather: safeWeather,
                    airQuality: safeWaqi,
                    resettleMetrics: safeResettle,
                }
            };
        });

        const rawLocationData = await Promise.all(analysisPromises);

        // 4 & 5 & 6. Normalization, Scoring, and Explainability!
        const scoredOutput = rawLocationData.map((data) => {
            // Run the raw data + user sliders through the scoring engine
            const { finalScore, normalizedMetrics } = calculateFinalScore(data.rawMetrics, preferences);

            // Generate the text explanation
            const explanation = generateExplanation(data.targetCityUsed, normalizedMetrics, preferences);

            // Track exactly what was excluded from the final scoring calculation
            const missingMetrics = Object.keys(normalizedMetrics).filter(key => normalizedMetrics[key] === null || normalizedMetrics[key] === undefined);

            // Pass diagnostics upward alongside the core output
            const finalDiagnostics = {
                ...data.diagnostics,
                missingMetrics,
                scoreGenerated: finalScore > 0 // False if the calculation failed entirely
            };

            return {
                locationRequested: data.location,
                cityProfiled: data.targetCityUsed,
                finalScore,
                explanation,
                detailedScores: normalizedMetrics,
                rawContext: data.rawMetrics.locationContext?.data || null, // Keep base country info for frontend
                diagnostics: finalDiagnostics
            };
        });

        // Sort the entire scored array from highest finalScore to lowest (Rank #1 first)
        const rankedOutput = scoredOutput.sort((a, b) => b.finalScore - a.finalScore).map((item, index) => ({
            rank: index + 1,
            ...item
        }));

        // 7. Save to Cache Output
        setCache(cacheKey, rankedOutput);

        return rankedOutput;
    })();

    // Store the active promise in the deduplication map
    activeRequests.set(cacheKey, analysisExecution);

    try {
        const finalOutput = await analysisExecution;
        // Clean up the deduplicator once finished so memory doesn't leak
        activeRequests.delete(cacheKey);

        // Stamp the initial response
        const executionTime = Math.round(performance.now() - startTime);
        console.log(`[Orchestrator] Fresh Analysis Completed in ${executionTime}ms`);
        return finalOutput;
    } catch (error) {
        activeRequests.delete(cacheKey);
        throw error;
    }
};

module.exports = {
    orchestrateAnalysis
};
