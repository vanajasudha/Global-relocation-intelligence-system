/**
 * Explainability Engine
 * Analyzes the final normalized scores and user preferences to generate
 * human-readable text explaining *why* a location received its score.
 */

const generateExplanation = (targetCity, normalizedMetrics, preferences) => {
    // 1. Find the highest and lowest scoring areas to create natural insights
    const metricEntries = Object.entries(normalizedMetrics)
        // Filter out nulls
        .filter(([key, value]) => value !== null && value !== undefined)
        // Sort by score ascending (lowest first, highest last)
        .sort((a, b) => a[1] - b[1]);

    if (metricEntries.length === 0) {
        return `We couldn't generate an intelligence explanation for ${targetCity} because all regional data sources are currently unavailable.`;
    }

    const lowestMetric = metricEntries[0]; // [key, score]
    const highestMetric = metricEntries[metricEntries.length - 1]; // [key, score]

    // 2. Draft the explanation sentences
    let explanation = `Scores for ${targetCity} are driven heavily by its excellent ${formatKey(highestMetric[0])} (${Math.round(highestMetric[1])}/100). `;

    // Check if any metrics were simulated by looking at the specific properties in the raw api payload via the Orchestrator
    const missingMetricsCount = Object.keys(normalizedMetrics).length - metricEntries.length;
    if (missingMetricsCount > 0) {
        explanation += `Please note: We couldn't retrieve live data for ${missingMetricsCount === 1 ? 'one factor' : 'several factors'}. This ranking utilizes dynamic regional baseline intelligence perfectly tailored to its geographic profile for those metrics. `;
    }

    if (lowestMetric[1] < 50 && lowestMetric[0] !== highestMetric[0]) {
        explanation += `However, it lost points due to poor ${formatKey(lowestMetric[0])} (${Math.round(lowestMetric[1])}/100). `;
    }

    // 3. Highlight a user's specific high preference if it was met
    const highPreferences = Object.entries(preferences)
        .filter(([key, value]) => value?.toUpperCase() === 'HIGH')
        .map(([key]) => key.replace('Importance', '')); // e.g., 'costImportance' -> 'cost'

    if (highPreferences.length > 0) {
        const topPref = highPreferences[0];
        // Match the preference key back to the metric name loosely
        const matchedMetric = metricEntries.find(([mKey]) => mKey.toLowerCase().includes(topPref.toLowerCase()));

        if (matchedMetric) {
            if (matchedMetric[1] >= 75) {
                explanation += `It's a great match for your priority on ${formatKey(topPref)}!`;
            } else if (matchedMetric[1] < 50) {
                explanation += `Warning: It scores poorly in ${formatKey(topPref)}, which you marked as highly important.`;
            }
        } else {
            explanation += `Unfortunately, we couldn't retrieve live data for ${formatKey(topPref)} to properly evaluate your highest priority.`;
        }
    }

    return explanation.trim();
};

/**
 * Helper to turn camelCase keys into Presentable Text
 * e.g., 'costOfLiving' -> 'Cost Of Living'
 */
const formatKey = (str) => {
    return str
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (str) => str.toUpperCase());
};

module.exports = { generateExplanation };
