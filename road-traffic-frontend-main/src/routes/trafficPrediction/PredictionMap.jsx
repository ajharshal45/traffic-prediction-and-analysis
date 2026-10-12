import PropTypes from "prop-types";

const PredictionMap = ({ mapContainerRef }) => {
    return (
        <div className="tp-map-wrapper">
            <div ref={mapContainerRef} id="googleMap" className="tp-map" />
        </div>
    );
};

PredictionMap.propTypes = {
    mapContainerRef: PropTypes.oneOfType([
        PropTypes.func,
        PropTypes.shape({ current: PropTypes.any })
    ]).isRequired,
};

export default PredictionMap;
