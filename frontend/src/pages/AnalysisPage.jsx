import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAnalyze } from '../hooks/useAnalyze';
import LoadingDashboard from '../components/ui/LoadingDashboard';
import { analyzeDestinations } from '../services/analyze'; // We'll bypass the hook slightly to handle routing cleanly

const AnalysisPage = () => {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const runAnalysis = async () => {
            const config = location.state?.configuration;

            // Route Guard: If no configuration was passed, boot them back to the start
            if (!config) {
                navigate('/configure', { replace: true });
                return;
            }

            try {
                // Execute the actual backend orchestration call
                const response = await analyzeDestinations(config);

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
                    rawContext: item.rawContext,
                    detailedScores: item.detailedScores,
                    diagnostics: item.diagnostics,
                    warnings: item.warnings || []
                }));

                // On success, forward them to the results page, replacing history so back button behaves nicely.
                navigate('/results', {
                    replace: true,
                    state: {
                        results: mappedData,
                        isPartial: response.isPartial || false,
                        originalConfig: config
                    }
                });
            } catch (err) {
                console.error("Analysis Pipeline Failed:", err);
                // On complete failure, send back to config with error message
                navigate('/configure', {
                    replace: true,
                    state: { error: err.message || "Engine orchestration failed. Please try again." }
                });
            }
        };

        runAnalysis();
    }, [location.state, navigate]);

    // Render the beautiful AI loading sequence while the pipeline runs
    return (
        <div className="w-full flex items-center justify-center min-h-[calc(100vh-160px)]">
            <div className="w-full max-w-4xl">
                <LoadingDashboard />
            </div>
        </div>
    );
};

export default AnalysisPage;
