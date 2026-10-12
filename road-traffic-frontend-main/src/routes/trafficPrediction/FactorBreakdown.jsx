import PropTypes from "prop-types";
import { getTrafficStatus } from "../../lib/trafficStatus";

const FactorBreakdown = ({
    score,
    constructions,
    diversions,
    events,
    hotspots,
    metroStations,
    potholes,
    complaints,
    weather,
    festival
}) => {
    const status = getTrafficStatus(score);
    const isUnknown = status.key === 'unknown';

    const factorItems = [
        { key: 'constructions', count: constructions, icon: '🏗️', label: 'Construction', severity: 'negative' },
        { key: 'diversions', count: diversions, icon: '🚧', label: 'Diversion', severity: 'negative' },
        { key: 'events', count: events, icon: '🎪', label: 'Event', severity: 'negative' },
        { key: 'hotspots', count: hotspots, icon: '🔥', label: 'Congestion hotspot', severity: 'warn' },
        { key: 'metroStations', count: metroStations, icon: '🚇', label: 'Metro station', severity: 'warn' },
        { key: 'potholes', count: potholes, icon: '🕳️', label: 'Pothole', severity: 'warn' },
        { key: 'complaints', count: complaints, icon: '📋', label: 'Complaint', severity: 'warn' },
    ];
    const activeFactors = factorItems.filter(f => f.count > 0).sort((a, b) => b.count - a.count);
    const zeroFactors = factorItems.filter(f => f.count === 0);

    return (
        <section className="tp-section tp-factors-section">
            <h3 className="tp-section-title">
                Why is traffic {isUnknown ? 'like this?' : `${status.label.toLowerCase()}?`}
            </h3>

            {weather && (
                <div className={`tp-chip tp-chip--${weather.condition === 'Clear' ? 'positive' : 'warn'}`}>
                    <span>🌤️</span>
                    {weather.condition === 'Clear'
                        ? `Clear weather (${weather.temp}°C) — good conditions`
                        : `${weather.description} (${weather.temp}°C) — may affect driving`}
                </div>
            )}

            {festival && (
                <div className="tp-chip tp-chip--negative">
                    <span>🎉</span>
                    {festival.festivalName} — holiday traffic expected
                </div>
            )}

            <div className="tp-chips-row">
                {activeFactors.map(f => (
                    <div key={f.key} className={`tp-chip tp-chip--${f.severity}`}>
                        <span>{f.icon}</span>
                        {f.count} {f.label}{f.count > 1 ? 's' : ''}
                    </div>
                ))}
            </div>

            {zeroFactors.length > 0 && (
                <p className="tp-no-issues">
                    No issues on: {zeroFactors.map(f => f.label.toLowerCase()).join(', ')}
                </p>
            )}

            {activeFactors.length === 0 && !festival && !weather && (
                <div className="tp-chip tp-chip--positive">
                    <span>✅</span>
                    No obstructions detected on this route
                </div>
            )}
        </section>
    );
};

FactorBreakdown.propTypes = {
    score: PropTypes.number,
    constructions: PropTypes.number.isRequired,
    diversions: PropTypes.number.isRequired,
    events: PropTypes.number.isRequired,
    hotspots: PropTypes.number.isRequired,
    metroStations: PropTypes.number.isRequired,
    potholes: PropTypes.number.isRequired,
    complaints: PropTypes.number.isRequired,
    weather: PropTypes.shape({
        condition: PropTypes.string,
        description: PropTypes.string,
        temp: PropTypes.number,
    }),
    festival: PropTypes.shape({
        festivalName: PropTypes.string,
    }),
};

export default FactorBreakdown;
