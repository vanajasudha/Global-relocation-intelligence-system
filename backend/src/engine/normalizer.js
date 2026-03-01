/**
 * Normalization Engine
 * Converts wildly different data points (Temperature °C, AQI Numbers, Teleport Indices)
 * into standard 0-100 scores where 100 is always the "Best" possible outcome.
 */

// 1. Air Quality Normalization (Lower is better. AQI 0-50 is perfect (100). >= 300 is terrible (0))
const normalizeAqi = (aqiValue) => {
    if (aqiValue === null || aqiValue === undefined) return null;
    if (aqiValue <= 50) return 100; // Perfect
    if (aqiValue >= 300) return 0; // Hazardous

    // Reverse scale: as AQI goes from 50 -> 300, score goes from 100 -> 0.
    // Range is 250 units.
    const penalty = ((aqiValue - 50) / 250) * 100;
    return Math.max(0, 100 - penalty);
};

// 2. Weather Normalization (Subjective, but 20-25°C is generally considered ideal/highest score)
const normalizeWeather = (tempCelsius) => {
    if (tempCelsius === null || tempCelsius === undefined) return null;

    // Perfect zone: 22°C = 100 score. 
    // Every degree away from 22°C drops the score by an escalating amount.
    const distanceFromIdeal = Math.abs(22 - tempCelsius);

    // If it's 2°C or 42°C (20 degrees off), it should score very poorly (e.g., ~20/100)
    let score = 100 - (distanceFromIdeal * 4);

    return Math.max(0, Math.min(100, score)); // Keep clamped between 0 and 100
};

// 3. Resettle Place API Normalization
// The Resettle indices generally already come as a 0-100 or 0-10 scale depending on the field.
// We'll treat them as a percentage. If they are out of 10, multiply by 10. If out of 100, keep as is.
// To be safe against both, we normalize anything <= 10 by multiplying by 10.
const normalizeResettleValue = (resettleScore) => {
    if (resettleScore === null || resettleScore === undefined) return null;

    let normalized = resettleScore;
    if (resettleScore <= 10) {
        normalized = resettleScore * 10;
    }

    return Math.max(0, Math.min(100, normalized));
};

module.exports = {
    normalizeAqi,
    normalizeWeather,
    normalizeResettleValue
};
