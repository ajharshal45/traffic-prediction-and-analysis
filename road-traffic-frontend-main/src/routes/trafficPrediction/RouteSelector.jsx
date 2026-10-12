import PropTypes from "prop-types";
import Select from "react-select";

const RouteSelector = ({
    sourceInputRef,
    destinationInputRef,
    sourceAddress,
    setSourceAddress,
    destinationAddress,
    setDestinationAddress,
    handleGetRoute,
    timeSlots,
    setTimeSlot,
    date,
    setDate,
    handlePrediction,
    loading
}) => {
    return (
        <>
            {/* Route inputs */}
            <section className="tp-section tp-inputs-section">
                <div className="tp-field">
                    <label className="tp-label">From</label>
                    <input
                        ref={sourceInputRef}
                        className="tp-input"
                        type="text"
                        value={sourceAddress}
                        onChange={(e) => setSourceAddress(e.target.value)}
                        placeholder="Enter source address"
                    />
                </div>
                <div className="tp-field">
                    <label className="tp-label">To</label>
                    <input
                        ref={destinationInputRef}
                        className="tp-input"
                        type="text"
                        value={destinationAddress}
                        onChange={(e) => setDestinationAddress(e.target.value)}
                        placeholder="Enter destination address"
                    />
                </div>
                <button className="tp-btn-route" onClick={handleGetRoute}>
                    Get Route
                </button>
            </section>

            {/* When panel */}
            <section className="tp-section tp-when-section">
                <div className="tp-field">
                    <label className="tp-label">Time Slot</label>
                    <Select
                        options={timeSlots}
                        onChange={(selected) => setTimeSlot(selected?.value || null)}
                        className="tp-select"
                        classNamePrefix="tp-react-select"
                        placeholder="Select time…"
                    />
                </div>
                <div className="tp-field">
                    <label className="tp-label">Date</label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="tp-input"
                    />
                </div>
            </section>

            <button
                onClick={handlePrediction}
                className="tp-btn-predict"
                disabled={loading}
            >
                {loading ? 'Analyzing…' : 'Predict Traffic'}
            </button>
        </>
    );
};

RouteSelector.propTypes = {
    sourceInputRef: PropTypes.oneOfType([
        PropTypes.func, 
        PropTypes.shape({ current: PropTypes.any })
    ]),
    destinationInputRef: PropTypes.oneOfType([
        PropTypes.func, 
        PropTypes.shape({ current: PropTypes.any })
    ]),
    sourceAddress: PropTypes.string.isRequired,
    setSourceAddress: PropTypes.func.isRequired,
    destinationAddress: PropTypes.string.isRequired,
    setDestinationAddress: PropTypes.func.isRequired,
    handleGetRoute: PropTypes.func.isRequired,
    timeSlots: PropTypes.arrayOf(PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
    })).isRequired,
    setTimeSlot: PropTypes.func.isRequired,
    date: PropTypes.string.isRequired,
    setDate: PropTypes.func.isRequired,
    handlePrediction: PropTypes.func.isRequired,
    loading: PropTypes.bool.isRequired,
};

export default RouteSelector;
