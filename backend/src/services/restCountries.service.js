const axios = require('axios');

/**
 * Service: REST Countries
 * Purpose: Fetch base geographic, population, and currency data for a given country.
 */
const fetchRestCountries = async (countryName) => {
    try {
        // Enforce 4000ms timeout to give the API enough time to resolve before failing
        const response = await axios.get(`https://restcountries.com/v3.1/name/${countryName.toLowerCase()}?fullText=true`, {
            timeout: 4000
        });

        const countryData = response.data[0];

        // Format clean, structured output. Extracted safely.
        return {
            source: 'REST_COUNTRIES',
            success: true,
            data: {
                name: countryData.name?.common || countryName,
                capital: countryData.capital || null,
                flag: countryData.flag || '🌍',
                region: countryData.region || 'Unknown',
                population: countryData.population || null,
                latlng: countryData.latlng || null,
                currencies: countryData.currencies ? Object.keys(countryData.currencies) : [],
                languages: countryData.languages ? Object.values(countryData.languages) : []
            }
        };

    } catch (error) {
        console.error(`[REST Countries Service Error] Failed to fetch data for ${countryName}: ${error.message}`);

        return {
            source: 'REST_COUNTRIES',
            success: false,
            data: null,
            error: error.message
        };
    }
};

module.exports = { fetchRestCountries };
