import PropTypes from "prop-types";
import { getTrafficStatus } from "../../lib/trafficStatus";
import TrafficBadge from "../../components/shared/TrafficBadge/TrafficBadge";
import { formatTime } from "./predictionUtils";

const SuggestionList = ({
    score,
    suggestions,
    loadingSuggestions,
    suggestionsError,
    expandedSlot,
    setExpandedSlot
}) => {
    return (
        <section className="tp-section tp-suggestions-section">
            <h3 className="tp-suggestions-title">Better Time Slots</h3>
            <p className="tp-suggestions-subtitle">
                Nearby slots with lower traffic than your selection&nbsp;
                ({score == null || !Number.isFinite(score)
                    ? 'N/A'
                    : `${Number(score).toFixed(1)}%`})
            </p>

            {loadingSuggestions && <p className="tp-analyzing">Analyzing nearby time slots…</p>}

            {!loadingSuggestions && suggestionsError && (
                <p className="tp-no-suggestions">Couldn&apos;t load alternative times.</p>
            )}

            {!loadingSuggestions && !suggestionsError && suggestions.length === 0 && (
                <p className="tp-no-suggestions">No alternative times available (your selected time slot already has the best score among nearby slots).</p>
            )}

            {!loadingSuggestions && suggestions.length > 0 && (
                <div className="tp-suggestions-grid">
                    {suggestions.map((s) => {
                        const sStatus = getTrafficStatus(s.score);
                        return (
                            <div key={s.timeSlot}>
                                <div
                                    className={`tp-suggestion-card tp-suggestion-card--${sStatus.key}${expandedSlot === s.timeSlot ? ' tp-suggestion-card--expanded' : ''}`}
                                    onClick={() => setExpandedSlot(expandedSlot === s.timeSlot ? null : s.timeSlot)}
                                >
                                    {s.isBest && <span className="tp-badge tp-badge--best">Best</span>}
                                    <div className="tp-suggestion-time">{s.timeSlot}</div>
                                    <div className="tp-suggestion-score">
                                        {s.score != null ? `${Number(s.score).toFixed(1)}%` : 'N/A'}
                                    </div>
                                    <div className="tp-suggestion-label"><TrafficBadge score={s.score} /></div>
                                    <div className="tp-suggestion-hint">Click for details</div>
                                </div>

                                {expandedSlot === s.timeSlot && s.breakdown && (() => {
                                    const b = s.breakdown;
                                    const scoreDiff = score != null && s.score != null
                                        ? (score - s.score).toFixed(1) : 'N/A';
                                    return (
                                        <div className="tp-breakdown">
                                            <h4 className="tp-breakdown-title">
                                                {s.timeSlot} breakdown (−{scoreDiff}% vs your slot)
                                            </h4>
                                            {b.durationTraffic > 0 && (
                                                <p className="tp-breakdown-time">
                                                    Travel time: {formatTime(b.durationTraffic)}
                                                    {b.durationNormal > 0 && ` (base: ${formatTime(b.durationNormal)})`}
                                                </p>
                                            )}
                                            <div className="tp-chips-row">
                                                {[
                                                    { count: b.constructionCount, icon: '🏗️', label: 'Construction', sev: 'negative' },
                                                    { count: b.diversionCount, icon: '🚧', label: 'Diversion', sev: 'negative' },
                                                    { count: b.eventCount, icon: '🎪', label: 'Event', sev: 'negative' },
                                                    { count: b.hotspotCount, icon: '🔥', label: 'Hotspot', sev: 'warn' },
                                                    { count: b.metroStationCount, icon: '🚇', label: 'Metro station', sev: 'warn' },
                                                    { count: b.potholeCount, icon: '🕳️', label: 'Pothole', sev: 'warn' },
                                                    { count: b.complaintCount, icon: '📋', label: 'Complaint', sev: 'warn' },
                                                ]
                                                    .filter(f => f.count > 0)
                                                    .sort((a, c) => c.count - a.count)
                                                    .map(f => (
                                                        <div key={f.label} className={`tp-chip tp-chip--${f.sev}`}>
                                                            <span>{f.icon}</span>
                                                            {f.count} {f.label}{f.count > 1 ? 's' : ''}
                                                        </div>
                                                    ))
                                                }
                                            </div>
                                            {b.weatherCondition && (
                                                <div className={`tp-chip tp-chip--${b.weatherCondition === 'Clear' ? 'positive' : 'warn'}`}>
                                                    <span>🌤️</span>
                                                    {b.weatherDescription || b.weatherCondition}
                                                    {b.weatherTemp != null ? ` (${b.weatherTemp}°C)` : ''}
                                                </div>
                                            )}
                                            {b.festival && b.festival !== 'None' && (
                                                <div className="tp-chip tp-chip--negative">
                                                    <span>🎉</span>{b.festival}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

SuggestionList.propTypes = {
    score: PropTypes.number,
    suggestions: PropTypes.arrayOf(PropTypes.shape({
        timeSlot: PropTypes.string.isRequired,
        score: PropTypes.number,
        isBest: PropTypes.bool,
        breakdown: PropTypes.object,
    })).isRequired,
    loadingSuggestions: PropTypes.bool.isRequired,
    suggestionsError: PropTypes.bool,
    expandedSlot: PropTypes.string,
    setExpandedSlot: PropTypes.func.isRequired,
};

export default SuggestionList;
