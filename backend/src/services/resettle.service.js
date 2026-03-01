const axios = require('axios');

/**
 * Resettle Place API Integration
 * Fetches cost of living, safety, healthcare, and infrastructure data.
 * @param {string} countryName - The name of the country to analyze
 */
const fetchResettleMetrics = async (countryName) => {
    const startTime = performance.now();
    try {
        const apiKey = process.env.RAPIDAPI_KEY;

        if (!apiKey) {
            console.warn("[Resettle API] Warning: RAPIDAPI_KEY is missing from .env");
        }

        const response = await axios.get('https://resettle-place-api.p.rapidapi.com/place/query/general-info', {
            params: { place_id: countryName },
            headers: {
                'X-RapidAPI-Key': apiKey || '',
                'X-RapidAPI-Host': 'resettle-place-api.p.rapidapi.com'
            },
            timeout: 4000
        });

        // Add performance logging
        const executionTime = Math.round(performance.now() - startTime);
        console.log(`[Resettle API] Fetched ${countryName} successfully in ${executionTime}ms`);

        // The API returns fields like: costOfLivingIndex, safetyIndex, healthcareIndex, infrastructureIndex
        return {
            source: 'RESETTLE',
            success: true,
            data: {
                costOfLivingIndex: response.data?.costOfLivingIndex ?? null,
                safetyIndex: response.data?.safetyIndex ?? null,
                healthcareIndex: response.data?.healthcareIndex ?? null,
                infrastructureIndex: response.data?.infrastructureIndex ?? null,
                ...response.data
            }
        };

    } catch (error) {
        const executionTime = Math.round(performance.now() - startTime);
        const status = error.response ? error.response.status : 'Network/Timeout';
        console.error(`[Resettle API] Failed for ${countryName} after ${executionTime}ms. Status: ${status}`);

        // Ensure orchestration doesn't crash by gracefully returning success: false
        return {
            source: 'RESETTLE',
            success: false,
            error: error.message,
            data: null
        };
    }
};

module.exports = {
    fetchResettleMetrics
};
