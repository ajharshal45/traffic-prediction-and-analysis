import { useState, useRef, useEffect, useCallback } from "react";
import "./trafficPrediction.css";
import apiRequest from "../../lib/apiRequest";
import loadGoogleMaps from "../../lib/loadGoogleMaps";
import Alert from "../../components/shared/Alert/Alert";
import EmptyState from "../../components/shared/EmptyState/EmptyState";
import Skeleton from "../../components/shared/Skeleton/Skeleton";
import RouteSelector from "./RouteSelector";
import PredictionMap from "./PredictionMap";
import PredictionResult from "./PredictionResult";
import FactorBreakdown from "./FactorBreakdown";
import SuggestionList from "./SuggestionList";

const TrafficPrediction = () => {
    const [timeSlot, setTimeSlot] = useState(null);
    const [date, setDate] = useState("");
    const [sourceAddress, setSourceAddress] = useState('');
    const [destinationAddress, setDestinationAddress] = useState('');
    const [sourceCoords, setSourceCoords] = useState(null);
    const [destinationCoords, setDestinationCoords] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const errorRef = useRef(null);

    // Scroll error into view on setting non-empty message
    const setErrorWithScroll = useCallback((msg) => {
        setErrorMessage(msg);
        if (msg) {
            setTimeout(() => {
                errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 0);
        }
    }, []);

    const sourceInputRef = useRef(null);
    const destinationInputRef = useRef(null);
    const sourceAutocomplete = useRef(null);
    const destinationAutocomplete = useRef(null);
    const googleMapRef = useRef(null);
    const mapContainerRef = useRef(null);
    const directionsRendererRef = useRef(null);
    const sourceMarkerRef = useRef(null);
    const destinationMarkerRef = useRef(null);
    const isMapInitialized = useRef(false);

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    // Result state
    const [loading, setLoading] = useState(false);
    const [hasResult, setHasResult] = useState(false);
    const [score, setScore] = useState(null);
    const [scoreInputs, setScoreInputs] = useState(null); // { googleScore, yourObstacleScore, yourHistoryScore, weatherScore, transitScore }
    const [constructions, setConstructions] = useState(0);
    const [events, setEvents] = useState(0);
    const [diversions, setDiversions] = useState(0);
    const [hotspots, setHotspots] = useState(0);
    const [potholes, setPotholes] = useState(0);
    const [complaints, setComplaints] = useState(0);
    const [festival, setFestival] = useState(null);
    const [weather, setWeather] = useState(null);
    const [metroStations, setMetroStations] = useState(0);
    const [baseDuration, setBaseDuration] = useState(0);
    const [estimatedTime, setEstimatedTime] = useState(0);
    const [resultContext, setResultContext] = useState(null); // { from, to, date, timeSlot }

    // Suggestions state
    const [suggestions, setSuggestions] = useState([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [suggestionsError, setSuggestionsError] = useState(false);
    const [expandedSlot, setExpandedSlot] = useState(null);

    // Trigger Google Maps resize
    const triggerMapResize = useCallback(() => {
        if (googleMapRef.current && window.google?.maps?.event) {
            window.google.maps.event.trigger(googleMapRef.current, 'resize');
        }
    }, []);

    // Initialize map
    const initializeMap = async () => {
        if (isMapInitialized.current) return;
        try {
            await loadGoogleMaps(apiKey);
            const mapContainer = mapContainerRef.current || document.getElementById('googleMap');
            if (!mapContainer) return;
            if (!window.google?.maps?.Map) throw new Error('Google Maps API not fully loaded');

            const map = new window.google.maps.Map(mapContainer, {
                zoom: 12,
                center: { lat: 18.46456, lng: 73.87389 },
                mapTypeId: window.google.maps.MapTypeId.ROADMAP,
            });
            googleMapRef.current = map;

            window.google.maps.event.addListenerOnce(map, 'idle', () => {
                window.google.maps.event.trigger(map, 'resize');
            });

            if (window.google.maps.TrafficLayer) {
                new window.google.maps.TrafficLayer().setMap(map);
            }

            directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
                map,
                suppressMarkers: true,
                polylineOptions: { strokeColor: '#1e11f0', strokeWeight: 2 },
            });

            // Autocomplete
            if (sourceInputRef.current && destinationInputRef.current) {
                sourceAutocomplete.current = new window.google.maps.places.Autocomplete(sourceInputRef.current);
                destinationAutocomplete.current = new window.google.maps.places.Autocomplete(destinationInputRef.current);

                sourceAutocomplete.current.addListener('place_changed', () => {
                    const place = sourceAutocomplete.current.getPlace();
                    if (place?.geometry) {
                        setSourceAddress(place.formatted_address);
                        setSourceCoords({ lat: place.geometry.location.lat(), lng: place.geometry.location.lng() });
                    }
                });
                destinationAutocomplete.current.addListener('place_changed', () => {
                    const place = destinationAutocomplete.current.getPlace();
                    if (place?.geometry) {
                        setDestinationAddress(place.formatted_address);
                        setDestinationCoords({ lat: place.geometry.location.lat(), lng: place.geometry.location.lng() });
                    }
                });
            }

            isMapInitialized.current = true;
        } catch (error) {
            console.error('Map initialization error:', error);
            isMapInitialized.current = false;
        }
    };

    useEffect(() => {
        let isMounted = true;
        (async () => {
            if (isMounted) await initializeMap();
        })();
        return () => {
            isMounted = false;
            isMapInitialized.current = false;
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Update markers when coords change
    useEffect(() => {
        if (!googleMapRef.current || !window.google?.maps) return;
        if (sourceMarkerRef.current) sourceMarkerRef.current.setMap(null);
        if (destinationMarkerRef.current) destinationMarkerRef.current.setMap(null);
        if (sourceCoords) {
            sourceMarkerRef.current = new window.google.maps.Marker({
                position: sourceCoords, map: googleMapRef.current,
                icon: { url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png', scaledSize: new window.google.maps.Size(35, 35) },
                title: 'Source',
            });
        }
        if (destinationCoords) {
            destinationMarkerRef.current = new window.google.maps.Marker({
                position: destinationCoords, map: googleMapRef.current,
                icon: { url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png', scaledSize: new window.google.maps.Size(35, 35) },
                title: 'Destination',
            });
        }
    }, [sourceCoords, destinationCoords]);

    // Resize map on window resize
    useEffect(() => {
        const handleResize = () => triggerMapResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [triggerMapResize]);

    const handleGetRoute = async () => {
        setErrorMessage(null);
        try {
            if (!sourceCoords || !destinationCoords) throw new Error("Please select valid source and destination addresses");
            if (!window.google?.maps) throw new Error("Google Maps not initialized");

            const directionsService = new window.google.maps.DirectionsService();
            const result = await new Promise((resolve, reject) => {
                directionsService.route({
                    origin: sourceCoords, destination: destinationCoords,
                    travelMode: window.google.maps.TravelMode.DRIVING,
                }, (response, status) => {
                    if (status === 'OK') resolve(response);
                    else reject(new Error(`Directions request failed: ${status}`));
                });
            });
            if (directionsRendererRef.current && result.routes?.[0]) {
                directionsRendererRef.current.setDirections(result);
            }
        } catch (error) {
            console.error("Error calculating route:", error);
            setErrorWithScroll(error.message);
        }
    };

    const timeSlots = [
        { value: "00-02", label: "00-02" }, { value: "02-04", label: "02-04" },
        { value: "04-06", label: "04-06" }, { value: "06-08", label: "06-08" },
        { value: "08-10", label: "08-10" }, { value: "10-12", label: "10-12" },
        { value: "12-14", label: "12-14" }, { value: "14-16", label: "14-16" },
        { value: "16-18", label: "16-18" }, { value: "18-20", label: "18-20" },
        { value: "20-22", label: "20-22" }, { value: "22-24", label: "22-24" },
    ];

    const handlePrediction = async () => {
        setErrorMessage(null);

        if (!sourceCoords || !destinationCoords || !timeSlot || !date) {
            setErrorWithScroll("Please select source, destination, time, and date.");
            return;
        }
        if (!sourceAddress || !destinationAddress) {
            setErrorWithScroll("Please select valid addresses.");
            return;
        }

        const [slotStart] = timeSlot.split('-').map(Number);
        const selectedDateTime = new Date(date);
        selectedDateTime.setHours(slotStart, 0, 0, 0);
        if (selectedDateTime < new Date()) {
            setErrorWithScroll("Cannot predict traffic for past dates/times. Please select a future date and time.");
            return;
        }

        setLoading(true);
        setHasResult(false);
        setSuggestions([]);
        setSuggestionsError(false);
        setExpandedSlot(null);
        setScore(null);
        setScoreInputs(null);
        setResultContext(null);
        setBaseDuration(0);
        setEstimatedTime(0);
        setConstructions(0);
        setDiversions(0);
        setEvents(0);
        setHotspots(0);
        setPotholes(0);
        setComplaints(0);
        setMetroStations(0);
        setFestival(null);
        setWeather(null);

        try {
            const sourcePart = sourceAddress.split(' ')[0].replace(',', '').trim();
            const destPart = destinationAddress.split(' ')[0].replace(',', '').trim();
            const pathId = `${sourcePart}-${destPart}`;

            // Draw route on map
            const directionsService = new window.google.maps.DirectionsService();
            const googleResult = await new Promise((resolve, reject) => {
                directionsService.route({
                    origin: sourceCoords, destination: destinationCoords,
                    travelMode: window.google.maps.TravelMode.DRIVING,
                }, (response, status) => {
                    if (status === 'OK') resolve(response);
                    else reject(new Error(`Directions request failed: ${status}`));
                });
            });
            if (directionsRendererRef.current && googleResult.routes?.[0]) {
                directionsRendererRef.current.setDirections(googleResult);
            }

            const path = googleResult.routes[0].overview_path;
            const points = path.map(point => ({ lat: point.lat(), lng: point.lng() }));

            const response = await apiRequest.post('/path-info/predictTraffic', {
                timeSlot, date, pathId, routePoints: points, sourceCoords, destinationCoords,
            });

            const finalScore = response.data.finalScore;
            const durationNormal = response.data.durationNormal;
            const durationTraffic = response.data.durationTraffic;
            const actualBase = durationTraffic || durationNormal;

            setScore(finalScore);
            setBaseDuration(actualBase);
            setEstimatedTime(actualBase + (actualBase * finalScore / 100));
            setConstructions(response.data.constructionCount || 0);
            setDiversions(response.data.diversionCount || 0);
            setEvents(response.data.eventCount || 0);
            setHotspots(response.data.hotspotCount || 0);
            setPotholes(response.data.potholeCount || 0);
            setComplaints(response.data.complaintCount || 0);
            setMetroStations(response.data.metroStationCount || 0);
            setFestival(response.data.festival || null);
            setWeather(response.data.weather || null);
            setScoreInputs({
                googleScore: response.data.googleScore,
                yourObstacleScore: response.data.yourObstacleScore,
                yourHistoryScore: response.data.yourHistoryScore,
                weatherScore: response.data.weatherScore,
                transitScore: response.data.transitScore,
            });
            setResultContext({
                from: sourceAddress,
                to: destinationAddress,
                date,
                timeSlot,
            });
            setHasResult(true);

            // Trigger map resize after layout changes (result panel appearing)
            setTimeout(() => triggerMapResize(), 50);

            // Fetch suggestions
            setLoadingSuggestions(true);
            setSuggestionsError(false);
            try {
                const sugRes = await apiRequest.post('/path-info/suggestions', {
                    timeSlot, date, pathId, routePoints: points,
                    sourceCoords, destinationCoords, selectedScore: finalScore,
                });
                setSuggestions(sugRes.data.suggestions || []);
            } catch (sugErr) {
                console.error("Time suggestions error:", sugErr);
                setSuggestionsError(true);
            } finally {
                setLoadingSuggestions(false);
            }
        } catch (error) {
            console.error("Error fetching prediction:", error);
            setErrorWithScroll(`An error occurred: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tp-page">
            <div className="tp-shell">
                {/* ── Left column: inputs + result ── */}
                <div className="tp-left">
                    <h1 className="tp-heading">Traffic Prediction</h1>

                    {errorMessage && (
                        <div ref={errorRef} className="tp-alert-wrapper">
                            <Alert variant="error">{errorMessage}</Alert>
                        </div>
                    )}

                    {/* RouteSelector */}
                    <RouteSelector
                        sourceInputRef={sourceInputRef}
                        destinationInputRef={destinationInputRef}
                        sourceAddress={sourceAddress}
                        setSourceAddress={setSourceAddress}
                        destinationAddress={destinationAddress}
                        setDestinationAddress={setDestinationAddress}
                        handleGetRoute={handleGetRoute}
                        timeSlots={timeSlots}
                        setTimeSlot={setTimeSlot}
                        date={date}
                        setDate={setDate}
                        handlePrediction={handlePrediction}
                        loading={loading}
                    />

                    {/* ── Result summary ── */}
                    {loading && (
                        <section className="tp-section tp-result-section">
                            <p className="tp-analyzing">Analyzing your route…</p>
                            <Skeleton height="24px" width="60%" />
                            <Skeleton height="180px" style={{ marginTop: '12px' }} />
                            <Skeleton height="48px" style={{ marginTop: '8px' }} />
                        </section>
                    )}

                    {!loading && !hasResult && !errorMessage && (
                        <div className="tp-empty">
                            <EmptyState
                                title="No prediction yet"
                                description="Enter your route details above and click Predict Traffic."
                            />
                        </div>
                    )}

                    {!loading && hasResult && (
                        <>
                            <PredictionResult
                                resultContext={resultContext}
                                score={score}
                                estimatedTime={estimatedTime}
                                baseDuration={baseDuration}
                                scoreInputs={scoreInputs}
                            />

                            <FactorBreakdown
                                score={score}
                                constructions={constructions}
                                diversions={diversions}
                                events={events}
                                hotspots={hotspots}
                                metroStations={metroStations}
                                potholes={potholes}
                                complaints={complaints}
                                weather={weather}
                                festival={festival}
                            />
                        </>
                    )}

                    {/* ── Suggestions ── */}
                    {(hasResult || loadingSuggestions) && (
                        <SuggestionList
                            score={score}
                            suggestions={suggestions}
                            loadingSuggestions={loadingSuggestions}
                            suggestionsError={suggestionsError}
                            expandedSlot={expandedSlot}
                            setExpandedSlot={setExpandedSlot}
                        />
                    )}
                </div>

                {/* ── Right column: sticky map ── */}
                <div className="tp-right">
                    <PredictionMap mapContainerRef={mapContainerRef} />
                </div>
            </div>
        </div>
    );
};

export default TrafficPrediction;