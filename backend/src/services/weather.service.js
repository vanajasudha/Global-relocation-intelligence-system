const axios = require('axios');

/**
 * Service: OpenWeather
 * Purpose: Fetch current weather metrics (temp, humidity, general state).
 */
const fetchWeather = async (lat, lng, locationName) => {
    const API_KEY = process.env.OPENWEATHER_API_KEY;

    if (!API_KEY) {
        console.warn(`[Weather Service Warning] OPENWEATHER_API_KEY is missing.`);
        return { source: 'OPENWEATHER', success: false, data: null, error: 'Missing API Key' };
    }

    try {
        console.log(`[Weather Service] 🌍 Requesting weather for ${locationName} [Lat: ${lat}, Lng: ${lng}]...`);
        const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
            params: {
                lat: lat,
                lon: lng,
                appid: API_KEY,
                units: 'metric' // Force celsius
            },
            timeout: 2500
        });

        const weatherData = response.data;
        console.log(`[Weather Service] ✅ Success for ${locationName}: ${weatherData.main?.temp}°C, ${weatherData.weather?.[0]?.main}`);

        // Structured, flat output
        return {
            source: 'OPENWEATHER',
            success: true,
            data: {
                temperature: weatherData.main?.temp || null,
                feelsLike: weatherData.main?.feels_like || null,
                humidity: weatherData.main?.humidity || null,
                condition: weatherData.weather?.[0]?.main || 'Unknown',
                description: weatherData.weather?.[0]?.description || 'Unknown'
            }
        };

    } catch (error) {
        console.error(`[Weather Service Error] Failed to fetch data for ${locationName}: ${error.message}`);

        return {
            source: 'OPENWEATHER',
            success: false,
            data: null,
            error: error.message
        };
    }
};

module.exports = { fetchWeather };
