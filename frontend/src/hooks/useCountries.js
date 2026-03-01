import { useState, useEffect } from 'react';

const CACHE_KEY = 'global_relocation_countries_cache';
const CACHE_DURATION = 1000 * 60 * 60 * 24 * 7; // 7 days

export const useCountries = () => {
    const [countries, setCountries] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCountries = async () => {
            try {
                // Check cache first
                const cachedData = localStorage.getItem(CACHE_KEY);
                if (cachedData) {
                    const parsedData = JSON.parse(cachedData);
                    const now = new Date().getTime();

                    if (now - parsedData.timestamp < CACHE_DURATION) {
                        setCountries(parsedData.countries);
                        setIsLoading(false);
                        return;
                    }
                }

                // Fetch from API
                const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,cca2');
                if (!response.ok) {
                    throw new Error('Failed to fetch country data');
                }

                const data = await response.json();

                // Format and sort alphabetically by common name
                const formattedData = data.map(country => ({
                    code: country.cca2,
                    name: country.name.common,
                    flag: country.flags.png,
                    flagEmoji: country.flags.png // Keep this simple, but can use proper emoji logic if needed
                })).sort((a, b) => a.name.localeCompare(b.name));

                // Save to state and cache
                setCountries(formattedData);
                localStorage.setItem(CACHE_KEY, JSON.stringify({
                    countries: formattedData,
                    timestamp: new Date().getTime()
                }));

            } catch (err) {
                console.error("Error fetching countries:", err);
                setError("Failed to load country list. Please check your connection.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchCountries();
    }, []);

    return { countries, isLoading, error };
};
