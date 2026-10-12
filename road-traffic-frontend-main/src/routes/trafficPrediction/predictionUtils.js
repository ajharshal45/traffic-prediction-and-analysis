// predictionUtils.js — shared helpers for the TrafficPrediction route

/**
 * Format seconds into a human-readable string (e.g. "1 hr 23 min", "45 min").
 * Returns "—" for falsy / zero values.
 */
export const formatTime = (seconds) => {
    if (!seconds || seconds === 0) return "—";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours} hr ${minutes} min`;
    return `${minutes} min`;
};

/**
 * Derive the day-period label from an "HH-HH" time slot string.
 */
export const timePeriodFromSlot = (slot) => {
    const h = parseInt(slot.split('-')[0], 10);
    if (h >= 0 && h < 6)  return 'Night';
    if (h >= 6 && h < 8)  return 'Early Morning';
    if (h >= 8 && h < 11) return 'Morning Rush';
    if (h >= 11 && h < 16) return 'Midday';
    if (h >= 16 && h < 20) return 'Evening Rush';
    return 'Late Evening';
};
