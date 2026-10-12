import PropTypes from "prop-types";
import TrafficBadge from "../../components/shared/TrafficBadge/TrafficBadge";
import ScoreGauge from "../../components/scoreGauge/scoreGauge";
import { formatTime } from "./predictionUtils";

const PredictionResult = ({
    resultContext,
    score,
    estimatedTime,
    baseDuration,
    scoreInputs
}) => {
    const delaySeconds = estimatedTime - baseDuration;

    return (
        <>
            {/* Context header */}
            {resultContext && (
                <p className="tp-context-line">
                    <span className="tp-context-route">
                        {resultContext.from.split(',')[0]} → {resultContext.to.split(',')[0]}
                    </span>
                    <span className="tp-context-sep">•</span>
                    <span className="tp-context-when">{resultContext.date} · {resultContext.timeSlot}</span>
                </p>
            )}

            {/* Score + badge + gauge + travel time summary */}
            <section className="tp-section tp-result-section">
                <div className="tp-score-header">
                    <TrafficBadge score={score} />
                </div>

                <ScoreGauge
                    score={score}
                    estimatedTime={formatTime(estimatedTime)}
                    baseDuration={formatTime(baseDuration)}
                />

                {/* Travel time row */}
                <div className="tp-time-row">
                    <div className="tp-time-cell">
                        <span className="tp-time-label">Est. travel time</span>
                        <span className="tp-time-value">{formatTime(estimatedTime)}</span>
                        <span className="tp-time-note">(estimate)</span>
                    </div>
                    <div className="tp-time-cell">
                        <span className="tp-time-label">Base time</span>
                        <span className="tp-time-value">{formatTime(baseDuration)}</span>
                        <span className="tp-time-note">no traffic</span>
                    </div>
                    {delaySeconds > 0 && (
                        <div className="tp-time-cell tp-time-delay">
                            <span className="tp-time-label">Delay</span>
                            <span className="tp-time-value">+{formatTime(delaySeconds)}</span>
                        </div>
                    )}
                </div>

                {/* Score inputs table */}
                {scoreInputs && (
                    <div className="tp-score-inputs">
                        <h4 className="tp-score-inputs-title">Score inputs (algorithm inputs, not shares)</h4>
                        <table className="tp-score-table">
                            <tbody>
                                {[
                                    { label: 'Live traffic', value: scoreInputs.googleScore },
                                    { label: 'Road obstacles', value: scoreInputs.yourObstacleScore },
                                    { label: 'Historical', value: scoreInputs.yourHistoryScore },
                                    { label: 'Weather', value: scoreInputs.weatherScore },
                                    { label: 'Transit', value: scoreInputs.transitScore },
                                ].map(({ label, value }) => (
                                    <tr key={label}>
                                        <td className="tp-score-table-label">{label}</td>
                                        <td className="tp-score-table-value">
                                            {value != null && Number.isFinite(value)
                                                ? Number(value).toFixed(1)
                                                : 'N/A'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );
};

PredictionResult.propTypes = {
    resultContext: PropTypes.shape({
        from: PropTypes.string.isRequired,
        to: PropTypes.string.isRequired,
        date: PropTypes.string.isRequired,
        timeSlot: PropTypes.string.isRequired,
    }),
    score: PropTypes.number,
    estimatedTime: PropTypes.number.isRequired,
    baseDuration: PropTypes.number.isRequired,
    scoreInputs: PropTypes.shape({
        googleScore: PropTypes.number,
        yourObstacleScore: PropTypes.number,
        yourHistoryScore: PropTypes.number,
        weatherScore: PropTypes.number,
        transitScore: PropTypes.number,
    }),
};

export default PredictionResult;
