const { normalizeAqi, normalizeWeather, normalizeResettleValue } = require('./normalizer');

/**
 * Scoring & Weighting Engine
 * Applies dynamic user preferences to normalized data to rank locations.
 */

// Define standard weights mapping to multipliers.
// Hackathon tip: Keep it simple. High=1.5x, Medium=1.0x, Low=0.5x
const WEIGHT_MULTIPLIERS = {
    'HIGH': 1.5,
    'MEDIUM': 1.0,
    'LOW': 0.5,
    'NONE': 0 // Ignore entirely
};

const calculateFinalScore = (rawMetrics, preferences) => {
    // 1. Initialize Baseline Variables
    let totalScore = 0;
    let totalWeightApplied = 0;

    // We will build a 'normalizedMetrics' object to pass down to Explainability and the UI Charts
    // We removed '?? 50' to ensure that if an API is missing data, it resolves to `null`.
    // The scoring engine will skip this metric entirely rather than punishing or rewarding the country with an artificial 50.
    const normalizedMetrics = {
        weather: normalizeWeather(rawMetrics.weather?.data?.temperature),
        airQuality: normalizeAqi(rawMetrics.airQuality?.data?.aqi),
        safety: normalizeResettleValue(rawMetrics.resettleMetrics?.data?.safetyIndex),
        costOfLiving: normalizeResettleValue(rawMetrics.resettleMetrics?.data?.costOfLivingIndex),
        healthcare: normalizeResettleValue(rawMetrics.resettleMetrics?.data?.healthcareIndex),
        infrastructure: normalizeResettleValue(rawMetrics.resettleMetrics?.data?.infrastructureIndex),
    };

    // To prevent Frontend crash on `environment` which previously came from Teleport, fallback to AQI
    // If AQI is also null, environment becomes null.
    normalizedMetrics.environment = normalizedMetrics.airQuality;

    // Helper function to apply weights gracefully skipping nulls
    const applyMetric = (metricScore, multiplier) => {
        if (metricScore !== null && metricScore !== undefined) {
            totalScore += (metricScore * multiplier);
            totalWeightApplied += multiplier;
        }
    };

    // 2. Dynamic Weight Mapping based on User Preferences
    // "riskTolerance" configures the weight of safety and healthcare vs economics
    const riskTolerance = (preferences.riskTolerance || 'MODERATE').toUpperCase();
    const duration = (preferences.duration || 'SHORT-TERM').toUpperCase();

    // Default Multipliers (Moderate, Short-term)
    let weights = {
        weather: 1.0,
        airQuality: 1.0,
        safety: 1.0,
        costOfLiving: 1.0,
        healthcare: 1.0,
        infrastructure: 1.0
    };

    // Adjust based on Risk Tolerance
    if (riskTolerance === 'LOW') {
        weights.safety = 1.5;
        weights.healthcare = 1.5;
        weights.airQuality = 1.2;
    } else if (riskTolerance === 'HIGH') {
        weights.costOfLiving = 1.5;
        weights.infrastructure = 1.2;
        weights.safety = 0.8; // willing to trade safety for other benefits
    }

    // Adjust based on Duration
    if (duration === 'LONG-TERM') {
        weights.infrastructure = 1.5;
        weights.healthcare = 1.5;
        weights.costOfLiving = 1.3;
        weights.weather = 0.8; // Weather matters less over a whole year
    } else if (duration === 'SHORT-TERM') {
        weights.weather = 1.5;
        weights.costOfLiving = 1.2;
    }

    // 3. Map metrics to Dynamic Weights
    applyMetric(normalizedMetrics.weather, weights.weather);
    applyMetric(normalizedMetrics.airQuality, weights.airQuality);
    applyMetric(normalizedMetrics.safety, weights.safety);
    applyMetric(normalizedMetrics.costOfLiving, weights.costOfLiving);
    applyMetric(normalizedMetrics.healthcare, weights.healthcare);
    applyMetric(normalizedMetrics.infrastructure, weights.infrastructure);

    // 4. Final Calculation
    // If no data returned at all (e.g., total API failure), return 0.
    const finalScore = totalWeightApplied > 0 ? (totalScore / totalWeightApplied) : 0;

    // 5. Audit Logging for Verification (Step 6 of user requirements)
    const countryName = rawMetrics.locationContext?.data?.name?.common || "Unknown Location";
    console.log(`\n================================`);
    console.log(`[Score Audit] ${countryName}`);
    console.log(`================================`);
    console.log(`Risk Tolerance: ${riskTolerance} | Duration: ${duration}`);
    console.log(`Raw API Values:`);
    console.log(`  - Temp: ${rawMetrics.weather?.data?.temperature ?? 'Null'}`);
    console.log(`  - AQI: ${rawMetrics.airQuality?.data?.aqi ?? 'Null'}`);
    console.log(`  - Saf/Health/Inf/Cost: ${rawMetrics.resettleMetrics?.data?.safetyIndex ?? 'Null'} / ${rawMetrics.resettleMetrics?.data?.healthcareIndex ?? 'Null'} / ${rawMetrics.resettleMetrics?.data?.infrastructureIndex ?? 'Null'} / ${rawMetrics.resettleMetrics?.data?.costOfLivingIndex ?? 'Null'}`);
    console.log(`Normalized Valid Metrics (0-100 scale):`);

    // We'll collect the missing metrics so we can explicitly log them at the end of the audit
    const missingMetricsLogger = [];

    Object.keys(normalizedMetrics).forEach(key => {
        if (normalizedMetrics[key] !== null && normalizedMetrics[key] !== undefined) {
            console.log(`  - ${key}: ${normalizedMetrics[key]}`);
        } else {
            missingMetricsLogger.push(key);
        }
    });

    if (missingMetricsLogger.length > 0) {
        console.log(`Missing Metrics (Excluded from scoring): ${missingMetricsLogger.join(', ')}`);
    } else {
        console.log(`Missing Metrics: None`);
    }
    console.log(`Final Metric Math: ${totalScore.toFixed(0)} points / ${totalWeightApplied.toFixed(1)} weight factors`);
    console.log(`FINAL SCORE: ${finalScore.toFixed(2)}`);
    console.log(`================================\n`);

    return {
        finalScore: parseFloat(finalScore.toFixed(2)),
        normalizedMetrics
    };
};

module.exports = { calculateFinalScore };
