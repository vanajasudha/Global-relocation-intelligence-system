const axios = require('axios');

/**
 * Service: World Air Quality Index (WAQI)
 * Purpose: Fetch real-time air quality index (AQI) values.
 */
const fetchWaqi = async (lat, lng, locationName) => {
    const API_KEY = process.env.WAQI_API_KEY;

    if (!API_KEY) {
        console.warn(`[WAQI Service Warning] WAQI_API_KEY is missing.`);
        return { source: 'WAQI', success: false, data: null, error: 'Missing API Key' };
    }

    try {
        console.log(`[WAQI Service] 💨 Requesting air quality for ${locationName} [geo:${lat};${lng}]...`);
        const response = await axios.get(`https://api.waqi.info/feed/geo:${lat};${lng}/`, {
            params: {
                token: API_KEY
            },
            timeout: 2500
        });

        const waqiData = response.data.data;

        // WAQI returns success/status 'error' dynamically in a 200 payload
        if (response.data.status === 'error' || !waqiData) {
            throw new Error(response.data.data || 'Location air quality not found.');
        }

        console.log(`[WAQI Service] ✅ Success for ${locationName}: AQI ${waqiData.aqi}`);

        // Structured, flat output
        return {
            source: 'WAQI',
            success: true,
            data: {
                aqi: waqiData.aqi || null,
                dominantPollutant: waqiData.dominentpol || 'Unknown',
                airQualityStatus: getAqiStatus(waqiData.aqi)
            }
        };

    } catch (error) {
        console.error(`[WAQI Service Error] Failed to fetch data for ${locationName}: ${error.message}`);

        return {
            source: 'WAQI',
            success: false,
            data: null,
            error: error.message
        };
    }
};

/**
 * Helper: Map AQI numbers to standard categories string
 */
const getAqiStatus = (aqi) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
};

module.exports = { fetchWaqi };
