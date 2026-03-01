import api from './api';

/**
 * Service to orchestrate the backend intelligence engine analysis
 */
export const analyzeDestinations = async ({ locations, riskTolerance, duration }) => {
    try {
        // We match the payload structure from the backend's expected schema
        const response = await api.post('/analyze', {
            locations,
            preferences: {
                riskTolerance,
                duration
            }
        });

        // Backend returns: { success: true, data: [...], meta: {...} }
        return response.data;

    } catch (error) {
        console.error("Analyze Service Error:", error);

        // Structure the error gracefully for the frontend hook
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            const backendError = error.response.data?.error;
            const message = typeof backendError === 'string' ? backendError : backendError?.message;
            throw new Error(message || `Server Error: ${error.response.status}`);
        } else if (error.request) {
            // The request was made but no response was received
            throw new Error("No response from the server. Please check your connection.");
        } else {
            // Something happened in setting up the request
            throw new Error("Failed to configure the analysis request.");
        }
    }
};