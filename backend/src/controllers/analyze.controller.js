const { orchestrateAnalysis } = require('../engine/orchestrator');

/**
 * Controller: analyzeLocations
 * Handles the POST /api/analyze route
 */
const analyzeLocations = async (req, res, next) => {
    try {
        const { locations, preferences } = req.body;

        // 1. Basic Input Validation
        if (!locations || !Array.isArray(locations) || locations.length === 0) {
            return res.status(400).json({ success: false, error: 'Locations array is required.' });
        }

        if (!preferences) {
            return res.status(400).json({ success: false, error: 'User preferences are required.' });
        }

        // 2. Delegate to the Orchestrator
        // The orchestrator will check cache, fetch external APIs, and run the intelligence engine.
        const results = await orchestrateAnalysis(locations, preferences);

        // 3. Return the processed & ranked data
        // We calculate aggregate diagnostics for the metadata block based on the engine results
        const totalLocations = results.length;
        const totalMissingMetrics = results.reduce((acc, loc) => acc + (loc.diagnostics?.missingMetrics?.length || 0), 0);
        const engineSuccess = results.every(loc => loc.diagnostics?.scoreGenerated);

        return res.status(200).json({
            success: true,
            data: results,
            meta: {
                processedAt: new Date().toISOString(),
                locationCount: totalLocations,
                diagnosticsSummary: {
                    engineSuccess,
                    totalMissingMetrics,
                    warning: totalMissingMetrics > 0 ? "Some locations have partial data." : null
                }
            }
        });
    } catch (error) {
        // Pass to global error handler
        next(error);
    }
};

module.exports = {
    analyzeLocations
};
