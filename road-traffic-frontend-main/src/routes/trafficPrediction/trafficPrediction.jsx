import React, { useState, useRef, useEffect, useCallback } from "react";
import Select from "react-select";
import "./trafficPrediction.css";
import apiRequest from "../../lib/apiRequest";
import loadGoogleMaps from "../../lib/loadGoogleMaps";
import { getTrafficStatus } from "../../lib/trafficStatus";
import Alert from "../../components/shared/Alert/Alert";
import TrafficBadge from "../../components/shared/TrafficBadge/TrafficBadge";
import ScoreGauge from "../../components/scoreGauge/scoreGauge";
import EmptyState from "../../components/shared/EmptyState/EmptyState";
import Skeleton from "../../components/shared/Skeleton/Skeleton";

const TrafficPrediction = () => {
    const [timeSlot, setTimeSlot] = useState(null);
    const [date, setDate] = useState("");
    const [sourceAddress, setSourceAddress] = useState('');
    const [destinationAddress, setDestinationAddress] = useState('');
    const [sourceCoords, setSourceCoords] = useState(null);
    const [destinationCoords, setDestinationCoords] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const errorRef = useRef(null);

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
    const [expandedSlot, setExpandedSlot] = useState(null);

    // Helper: format seconds to readable
    const formatTime = (seconds) => {
        if (!seconds || seconds === 0) return "—";
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        if (hours > 0) return `${hours} hr ${minutes} min`;
        return `${minutes} min`;
    };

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
            setErrorMessage(error.message);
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
            setErrorMessage("Please select source, destination, time, and date.");
            return;
        }
        if (!sourceAddress || !destinationAddress) {
            setErrorMessage("Please select valid addresses.");
            return;
        }

        const [slotStart] = timeSlot.split('-').map(Number);
        const selectedDateTime = new Date(date);
        selectedDateTime.setHours(slotStart, 0, 0, 0);
        if (selectedDateTime < new Date()) {
            setErrorMessage("Cannot predict traffic for past dates/times. Please select a future date and time.");
            return;
        }

        setLoading(true);
        setHasResult(false);
        setSuggestions([]);
        setExpandedSlot(null);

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
            try {
                const sugRes = await apiRequest.post('/path-info/suggestions', {
                    timeSlot, date, pathId, routePoints: points,
                    sourceCoords, destinationCoords, selectedScore: finalScore,
                });
                setSuggestions(sugRes.data.suggestions || []);
            } catch (sugErr) {
                console.error("Time suggestions error:", sugErr);
            } finally {
                setLoadingSuggestions(false);
            }
        } catch (error) {
            console.error("Error fetching prediction:", error);
            setErrorMessage(`An error occurred: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    // Factor chips sorted by count (zero-count collapsed)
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

    const status = getTrafficStatus(score);
    const isUnknown = status.key === 'unknown';
    const delaySeconds = estimatedTime - baseDuration;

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
                                onChange={(selected) => setTimeSlot(selected.value)}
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

                    <button onClick={handlePrediction} className="tp-btn-predict" disabled={loading}>
                        {loading ? 'Analyzing…' : 'Predict Traffic'}
                    </button>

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

                            {/* Score + badge */}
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

                                {/* Score inputs */}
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

                            {/* ── Factor chips ── */}
                            <section className="tp-section tp-factors-section">
                                <h3 className="tp-section-title">Why is traffic {isUnknown ? 'like this?' : `${status.label.toLowerCase()}?`}</h3>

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
                        </>
                    )}

                    {/* ── Suggestions ── */}
                    {(hasResult || loadingSuggestions) && (
                        <section className="tp-section tp-suggestions-section">
                            <h3 className="tp-suggestions-title">Better Time Slots</h3>
                            <p className="tp-suggestions-subtitle">
                                Nearby slots with lower traffic than your selection&nbsp;
                                ({score == null || !Number.isFinite(score)
                                    ? 'N/A'
                                    : `${Number(score).toFixed(1)}%`})
                            </p>

                            {loadingSuggestions && <p className="tp-analyzing">Analyzing nearby time slots…</p>}

                            {!loadingSuggestions && suggestions.length === 0 && (
                                <p className="tp-no-suggestions">Your selected time slot already has the best score among nearby slots.</p>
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
                    )}
                </div>

                {/* ── Right column: sticky map ── */}
                <div className="tp-right">
                    <div className="tp-map-wrapper">
                        <div ref={mapContainerRef} id="googleMap" className="tp-map" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrafficPrediction;