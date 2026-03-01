import { useState, useCallback } from 'react';
import { analyzeDestinations } from '../services/analyze';

export const useAnalyze = () => {
    const [results, setResults] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isPartial, setIsPartial] = useState(false);

    const executeAnalysis = useCallback(async (configuration) => {
        setIsLoading(true);
        setError(null);
        setIsPartial(false);

        try {
            // configuration is { locations: [...], riskTolerance, duration }
            const response = await analyzeDestinations(configuration);

            const mappedData = response.data.map(item => ({
                location: item.locationRequested,
                country: item.rawContext?.name?.common || item.locationRequested,
                flag: item.rawContext?.flag || '🌍',
                finalScore: Math.round(item.finalScore),
                explanation: item.explanation,
                metrics: {
                    travelRisk: Math.round(item.detailedScores?.safety || 0),
                    health: Math.round(item.detailedScores?.healthcare || 0),
                    environment: Math.round(item.detailedScores?.environment || 0)
                },
                warnings: item.warnings || []
            }));

            // Expected backend structure: { success: true, data: [...], isPartial: false }
            setResults(mappedData);

            // If the backend marks this as a partial response (e.g. one API failed but others succeeded)
            if (response.isPartial) {
                setIsPartial(true);
            }

            return mappedData;

        } catch (err) {
            setError(err.message || "An unexpected error occurred during analysis.");
            setResults(null);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const resetAnalysis = useCallback(() => {
        setResults(null);
        setError(null);
        setIsPartial(false);
    }, []);

    return {
        results,
        isLoading,
        error,
        isPartial,
        executeAnalysis,
        resetAnalysis
    };
};
