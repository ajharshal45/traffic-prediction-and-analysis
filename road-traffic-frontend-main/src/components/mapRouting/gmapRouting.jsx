import React, { useState, useEffect, useRef } from 'react';
import apiRequest from "../../lib/apiRequest";
import fetchFestivals from '../../lib/fetchFestivals';
import loadGoogleMaps from '../../lib/loadGoogleMaps';
import exportRoutingPdf from './exportRoutingPdf';
import { predefinedRoutes, legendItems } from './routingConstants';
import ScoreGauge from '../scoreGauge/scoreGauge';
import './gmapRouting.css';

const MapRouting = () => {
  const [sourceAddress, setSourceAddress] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [sourceCoords, setSourceCoords] = useState(null);
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [potholes, setPotholes] = useState([]);
  const [events, setEvents] = useState([]);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [schools, setSchools] = useState([]);
  const [spots, setSpots] = useState([]);
  const [banquethalls, setBanquetHalls] = useState([]);
  const [gardens, setGardens] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [malls, setMalls] = useState([]);
  const [parkingbuildings, setParkingBuildings] = useState([]);
  const [diversions, setDiversions] = useState([]);
  const [constructions, setConstructions] = useState([]);
  const [festival, setFestival] = useState('');
  const [isClicked, setIsClicked] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [analysis, setShowAnalysis] = useState(false);
  const [routePoints, setRoutePoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [trafficStatus, setTrafficStatus] = useState([]);
  const [baseDuration, setBaseDuration] = useState(0); // Google's time at zero traffic in seconds
  const [estimatedTime, setEstimatedTime] = useState(0); // Estimated time with traffic in seconds
  const [heatmapVisible, setHeatmapVisible] = useState(false);
  const heatmapLayerRef = useRef(null);


  const sourceInputRef = useRef(null);
  const destinationInputRef = useRef(null);
  const sourceAutocomplete = useRef(null);
  const destinationAutocomplete = useRef(null);
  const googleMapRef = useRef(null);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const [directionsRenderer, setDirectionsRenderer] = useState(null);

  const isScriptLoaded = useRef(false);
  const isMapInitialized = useRef(false);

  const [markerGroups, setMarkerGroups] = useState({
    potholes: [],
    complaints: [],
    events: [],
    nearbyPlaces: [],
    spots: [],
    banquethalls: [],
    gardens: [],
    hospitals: [],
    hotels: [],
    malls: [],
    parkingbuildings: [],
    schools: [],
    diversions: [],
    constructions: [],
    trafficStatus: []
  });


  const sourceMarkerRef = useRef(null);
  const destinationMarkerRef = useRef(null);


  // Initialize Google Maps
  const loadGoogleMapsScript = () => loadGoogleMaps(apiKey);

  const initializeMap = async () => {
    // Prevent multiple initializations
    if (isMapInitialized.current) return;

    try {
      // Ensure Google Maps script is loaded
      await loadGoogleMapsScript();

      // Wait for the map container to be available
      const mapContainer = document.getElementById('googleMap');
      if (!mapContainer) {
        console.error('Map container not found. Retrying...');
        return;
      }

      // Ensure Google Maps and its libraries are fully loaded
      if (!window.google?.maps?.Map) {
        throw new Error('Google Maps API not fully loaded');
      }

      const mapOptions = {
        zoom: 12,
        center: { lat: 18.46456, lng: 73.87389 },
        mapTypeId: window.google.maps.MapTypeId.ROADMAP
      };

      const map = new window.google.maps.Map(mapContainer, mapOptions);
      googleMapRef.current = map;

      // Add layers and renderers safely
      if (window.google.maps.TrafficLayer) {
        const trafficLayer = new window.google.maps.TrafficLayer();
        trafficLayer.setMap(map);
      }

      const renderer = new window.google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#1e11f0',
          strokeWeight: 2
        }
      });
      setDirectionsRenderer(renderer);

      // Initialize autocomplete after map is ready
      initializeAutocomplete();

      isMapInitialized.current = true;
    } catch (error) {
      console.error('Initialization error:', error);
      // Reset initialization flag to allow retry
      isMapInitialized.current = false;
    }
  };

  // Modify useEffect to handle potential initialization failures
  useEffect(() => {
    let isMounted = true;

    const safeInit = async () => {
      try {
        if (isMounted) {
          await initializeMap();
        }
      } catch (error) {
        console.error('Initialization failed:', error);
      }
    };

    safeInit();

    return () => {
      isMounted = false;
      isMapInitialized.current = false;
      isScriptLoaded.current = false;
    };
  }, []);

  const initializeAutocomplete = () => {
    if (!sourceInputRef.current || !destinationInputRef.current) return;

    sourceAutocomplete.current = new window.google.maps.places.Autocomplete(sourceInputRef.current);
    destinationAutocomplete.current = new window.google.maps.places.Autocomplete(destinationInputRef.current);

    sourceAutocomplete.current?.addListener('place_changed', () => {
      const place = sourceAutocomplete.current.getPlace();
      if (place?.geometry) {
        setSourceAddress(place.formatted_address);
        setSourceCoords({
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        });
      }
    });

    destinationAutocomplete.current?.addListener('place_changed', () => {
      const place = destinationAutocomplete.current.getPlace();
      if (place?.geometry) {
        setDestinationAddress(place.formatted_address);
        setDestinationCoords({
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        });
      }
    });
  };


  const handleGetRoute = async () => {
    setLoading(true);

    try {
      if (!sourceCoords || !destinationCoords) {
        throw new Error("Please select valid source and destination addresses");
      }

      if (!window.google?.maps) {
        throw new Error("Google Maps not initialized");
      }

      handleClearRoute();
      setIsClicked(true);
      setShowAnalysis(false);

      const directionsService = new window.google.maps.DirectionsService();

      const result = await new Promise((resolve, reject) => {
        directionsService.route({
          origin: sourceCoords,
          destination: destinationCoords,
          travelMode: window.google.maps.TravelMode.DRIVING
        }, (response, status) => {
          if (status === 'OK') resolve(response);
          else reject(new Error(`Directions request failed: ${status}`));
        });
      });

      if (directionsRenderer && result.routes?.[0]) {
        directionsRenderer.setDirections(result);

        const path = result.routes[0].overview_path;
        const points = path.map(point => ({
          lat: point.lat(),
          lng: point.lng()
        }));
        setRoutePoints(points);

      }
    } catch (error) {
      console.error("Error calculating route:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };


  const handleClearRoute = () => {
    clearAllMarkers();
    setShowAnalysis(false);
  };


  const fetchComplaints = async () => {
    try {
      const response = await apiRequest.get("/complaint/getComplaintData");
      const data = response.data;

      // Use Google Maps LatLng and computeDistanceBetween
      const filteredComplaints = data.filter(complaint => {
        const complaintLatLng = new window.google.maps.LatLng(
          parseFloat(complaint.latitude),
          parseFloat(complaint.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            complaintLatLng,
            routeLatLng
          ) <= 100;
        });
      });

      setComplaints(filteredComplaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    }
  };

  const fetchPotholes = async () => {
    try {
      const response = await apiRequest.get("/model/getPotholeData");
      const data = response.data;

      // Use Google Maps LatLng and computeDistanceBetween
      const filteredPotholes = data.filter(pothole => {
        const potholeLatLng = new window.google.maps.LatLng(
          parseFloat(pothole.latitude),
          parseFloat(pothole.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            potholeLatLng,
            routeLatLng
          ) <= 50;
        });
      });

      setPotholes(filteredPotholes);
    } catch (error) {
      console.error("Error fetching potholes:", error);
    }
  };



  const fetchSpots = async () => {
    if (!sourceCoords) return alert("Please set source coordinates.");

    try {

      let allSpots = [];
      let nextPageToken = null;

      do {
        const response = await apiRequest.post("/nearby/hotspots", {
          params: {
            routePoints: routePoints,
            pagetoken: nextPageToken,
          }
        });

        if (response.data.results) {
          allSpots = [...allSpots, ...response.data.results];
          nextPageToken = response.data.next_page_token;
        } else {
          nextPageToken = null; // If no more results, break out of loop
        }

        // Wait for 2 seconds if nextPageToken is available
        if (nextPageToken) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      } while (nextPageToken);

      const spots = allSpots.map(spot => ({
        name: spot.location,
        location: { lat: spot.lat, lng: spot.lng },
      }));
      setSpots(spots);
    } catch (error) {
      console.error("Error fetching traffic Spots:", error);
    }
  };

  const fetchNearbyPlace = async () => {
    if (!sourceCoords) return alert("Please set source coordinates.");

    try {

      let allPlaces = [];
      let nextPageToken = null;

      do {
        const response = await apiRequest.post("/nearby/schools", {
          params: {
            routePoints: routePoints,
            keyword: 'institute school technology university college',
            pagetoken: nextPageToken, // Use next_page_token if it exists
          }
        });

        if (response.data.results) {
          allPlaces = [...allPlaces, ...response.data.results];
          nextPageToken = response.data.next_page_token;
        } else {
          nextPageToken = null; // If no more results, break out of loop
        }

        // Wait for 2 seconds if nextPageToken is available
        if (nextPageToken) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      } while (nextPageToken);

      const places = allPlaces.map(place => ({
        name: place.name,
        location: { lat: place.geometry.location.lat, lng: place.geometry.location.lng },
      }));
      setNearbyPlaces(places);
      //setShowNearByPlaces(true);
    } catch (error) {
      console.error("Error fetching nearby places:", error);
    }
  };


  const fetchEvents = async () => {
    try {
      const response = await apiRequest.get("/event/getEventData");
      const data = response.data;

      // Filter events based on location and timing
      const filteredEvents = data.filter(event => {
        // If the event is ongoing, check if it falls on the route
        return event.eventPoints.some(divPoint => {
          const eventLatLng = new window.google.maps.LatLng(
            parseFloat(divPoint.lat),
            parseFloat(divPoint.lng)
          );

          return routePoints.some(routePoint => {
            const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
            return window.google.maps.geometry.spherical.computeDistanceBetween(
              eventLatLng,
              routeLatLng
            ) <= 100; // 100 meters threshold
          });
        });
      });



      setEvents(filteredEvents);
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };



  const fetchBanquetHalls = async () => {
    try {
      const response = await apiRequest.get("/banquethall/getAllBanquetHallsByTime");
      const data = response.data;
      // Use Google Maps LatLng and computeDistanceBetween
      const filteredBanquetHalls = data.filter(banquethall => {
        const banquetHallLatLng = new window.google.maps.LatLng(
          parseFloat(banquethall.latitude),
          parseFloat(banquethall.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            banquetHallLatLng,
            routeLatLng
          ) <= 100;
        });
      });

      const capfilteredBanquetHalls = filteredBanquetHalls.filter(filteredBanquetHall => {
        return filteredBanquetHall.numberOfVehiclesExpected > filteredBanquetHall.parkingLimit;
      })

      setBanquetHalls(capfilteredBanquetHalls);
    } catch (error) {
      console.error("Error fetching Banquethalls:", error);
    }
  };

  const fetchGardens = async () => {
    try {
      // Fetch the gardens data from the backend
      const response = await apiRequest.get("/garden/get");
      const data = response.data;

      // Filter gardens near the route
      const filteredGardens = data.filter(garden => {
        const gardenLatLng = new window.google.maps.LatLng(
          parseFloat(garden.latitude),
          parseFloat(garden.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            gardenLatLng,
            routeLatLng
          ) <= 100;
        });
      });

      setGardens(filteredGardens);
    } catch (error) {
      console.error("Error fetching gardens:", error);
    }
  };


  const fetchHospitals = async () => {
    try {
      // Fetch the hospitals data from the backend
      const response = await apiRequest.get("/hospital/getAllHospitals");
      const data = response.data;

      // Filter hospitals near the route
      const filteredHospitals = data.filter(hospital => {
        const hospitalLatLng = new window.google.maps.LatLng(
          parseFloat(hospital.latitude),
          parseFloat(hospital.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            hospitalLatLng,
            routeLatLng
          ) <= 100;
        });
      });
      // Set the filtered hospitals to state
      setHospitals(filteredHospitals);
    } catch (error) {
      console.error("Error fetching hospitals:", error);
    }
  };


  const fetchHotels = async () => {
    try {
      // Fetch the hotels data from the backend
      const response = await apiRequest.get("/hotel/get");
      const data = response.data;

      // Filter hotels near the route
      const filteredHotels = data.filter(hotel => {
        const hotelLatLng = new window.google.maps.LatLng(
          parseFloat(hotel.latitude),
          parseFloat(hotel.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            hotelLatLng,
            routeLatLng
          ) <= 100;
        });
      });

      // Set the filtered hotels to state
      setHotels(filteredHotels);
    } catch (error) {
      console.error("Error fetching hotels:", error);
    }
  };

  const fetchMalls = async () => {
    try {
      // Fetch the malls data from the backend
      const response = await apiRequest.get("/mall/get");
      const data = response.data;
      // Filter malls near the route
      const filteredMalls = data.filter(mall => {
        const mallLatLng = new window.google.maps.LatLng(
          parseFloat(mall.latitude),
          parseFloat(mall.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            mallLatLng,
            routeLatLng
          ) <= 100;
        });
      });

      // Set the filtered malls to state
      setMalls(filteredMalls);
    } catch (error) {
      console.error("Error fetching malls:", error);
    }
  };

  const fetchTrafficUpdates = async () => {
    try {
      // Fetch the traffic status data from the backend
      const response = await apiRequest.get("/traffic-status/getTrafficStatus");
      const data = response.data;
      console.log(data);

      // Get the current time for comparison
      const currentTime = new Date();

      // Filter traffic updates near the route and updated within the last 2 hours
      const filteredTrafficStatus = data.filter(ts => {
        const trafficStatusLatLng = new window.google.maps.LatLng(
          parseFloat(ts.latitude),
          parseFloat(ts.longitude)
        );

        // Calculate the time difference in hours
        const updatedAtTime = new Date(ts.updatedAt);
        const timeDifferenceInHours = (currentTime - updatedAtTime) / (1000 * 60 * 60);

        return (
          timeDifferenceInHours <= 2 && // Updated within the last 2 hours
          routePoints.some(routePoint => {
            const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
            // Compute the distance between points in meters
            return window.google.maps.geometry.spherical.computeDistanceBetween(
              trafficStatusLatLng,
              routeLatLng
            ) <= 100;
          })
        );
      });



      // Set the filtered traffic status to state
      setTrafficStatus(filteredTrafficStatus);
    } catch (error) {
      console.error("Error fetching traffic updates:", error);
    }
  };



  const fetchParkingBuildings = async () => {
    try {
      // Fetch the parking buildings data from the backend
      const response = await apiRequest.get("/parkingbuilding/getAllParkingBuildings");
      const data = response.data;
      // Filter parking buildings near the route
      const filteredParkingBuildings = data.filter(parkingBuilding => {
        const parkingBuildingLatLng = new window.google.maps.LatLng(
          parseFloat(parkingBuilding.latitude),
          parseFloat(parkingBuilding.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            parkingBuildingLatLng,
            routeLatLng
          ) <= 100;
        });
      });

      // Set the filtered parking buildings to state
      setParkingBuildings(filteredParkingBuildings);
    } catch (error) {
      console.error("Error fetching parking buildings:", error);
    }
  };

  const fetchSchools = async () => {
    try {
      // Fetch the gardens data from the backend
      const response = await apiRequest.get("/school/getAllSchoolsByTime");
      const data = response.data;

      // Filter gardens near the route
      const filteredSchools = data.filter(school => {
        const schoolLatLng = new window.google.maps.LatLng(
          parseFloat(school.latitude),
          parseFloat(school.longitude)
        );

        return routePoints.some(routePoint => {
          const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
          // Compute the distance between points in meters
          return window.google.maps.geometry.spherical.computeDistanceBetween(
            schoolLatLng,
            routeLatLng
          ) <= 200;
        });
      });

      setSchools(filteredSchools);
    } catch (error) {
      console.error("Error fetching schools:", error);
    }
  };

  const fetchDiversions = async () => {
    try {
      const response = await apiRequest.get("/diversion/getAllDiversions");
      const data = response.data;

      // Filter diversions that intersect with the route
      const filteredDiversions = data.filter(diversion => {
        return diversion.diversionPoints.some(divPoint => {
          const diversionLatLng = new window.google.maps.LatLng(
            parseFloat(divPoint.lat),
            parseFloat(divPoint.lng)
          );

          return routePoints.some(routePoint => {
            const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
            return window.google.maps.geometry.spherical.computeDistanceBetween(
              diversionLatLng,
              routeLatLng
            ) <= 100; // 100 meters threshold
          });
        });
      });

      setDiversions(filteredDiversions);
    } catch (error) {
      console.error("Error fetching diversions:", error);
    }
  };


  const fetchConstructions = async () => {
    try {
      const response = await apiRequest.get("/construction/getAllConstructionProjects");
      const data = response.data;


      // Filter diversions that intersect with the route
      const filteredConstructions = data.filter(construction => {
        return construction.constructionPoints.some(divPoint => {
          const constructionLatLng = new window.google.maps.LatLng(
            parseFloat(divPoint.lat),
            parseFloat(divPoint.lng)
          );

          return routePoints.some(routePoint => {
            const routeLatLng = new window.google.maps.LatLng(routePoint.lat, routePoint.lng);
            return window.google.maps.geometry.spherical.computeDistanceBetween(
              constructionLatLng,
              routeLatLng
            ) <= 100; // 100 meters threshold
          });
        });
      });

      setConstructions(filteredConstructions);
    } catch (error) {
      console.error("Error fetching diversions:", error);
    }
  };

  function checkBuses(schools) {
    let total = schools.reduce((acc, curr) => {
      return acc + curr.numberOfSchoolBuses;
    }, 0);
    if (total <= 10) return 0;
    return Math.floor((total - 10) / 5);
  }

  useEffect(() => {
    if (isClicked && routePoints.length > 0) {
      (async () => {
        await Promise.all([
          fetchComplaints(),
          fetchPotholes(),
          fetchEvents(),
          fetchSpots(),
          //fetchNearbyPlace(),
          fetchBanquetHalls(),
          fetchGardens(),
          fetchHospitals(),
          fetchHotels(),
          fetchMalls(),
          fetchParkingBuildings(),
          fetchSchools(),
          fetchDiversions(),
          fetchConstructions(),
          fetchTrafficUpdates()
        ]);
        setLoading(false);
      })();
    }
  }, [routePoints, isClicked]);


  // Score calculation effect
  useEffect(() => {


    const findMatchingRoute = () => {
      let matchingRoute = null;

      predefinedRoutes.forEach((route) => {
        const matchedPoints = routePoints.filter((point) =>
          route.points.some(
            (routePoint) =>
              window.google.maps.geometry.spherical.computeDistanceBetween(
                new window.google.maps.LatLng(point.lat, point.lng),
                new window.google.maps.LatLng(routePoint.lat, routePoint.lng)
              ) <= 100
          )
        );

        const percentageMatch = (matchedPoints.length / routePoints.length) * 100;
        if (percentageMatch >= 50) {
          matchingRoute = route.id;
        }
      });

      return matchingRoute;
    };

    if (routePoints.length > 0 && isClicked) {
      let customScore = 5 * potholes.length +
        10 * spots.length +
        5 * complaints.length +
        10 * events.length +
        3 * nearbyPlaces.length +
        10 * banquethalls.length +
        1 * gardens.length +
        1 * hospitals.length +
        1 * hotels.length +
        2 * malls.length +
        1 * parkingbuildings.length +
        3 * schools.length +
        10 * diversions.length +
        10 * constructions.length +
        9 * trafficStatus.length;

      const currentHour = new Date().getHours();
      const currentDay = new Date().getDay();

      if (currentHour >= 22 || currentHour < 8) {
        customScore -= (10 * diversions.length + 10 * constructions.length);
      }

      if (currentHour >= 0 && currentHour < 8) {
        customScore -= (10 * spots.length +
          5 * complaints.length +
          1 * gardens.length +
          1 * hospitals.length +
          1 * hotels.length +
          2 * malls.length +
          1 * parkingbuildings.length);

        if (festival) {
          customScore -= 5;
        }
      } else if (festival) {
        customScore += 5;
      }

      let busScore = checkBuses(schools);
      customScore += busScore;

      if (currentDay === 0 || currentDay === 6) { // 0: Sunday, 6: Saturday
        customScore -= 3 * schools.length;
        customScore -= busScore;
      }

      // Normalize custom score to a scale of 0 to 100 using logarithmic scaling
      const maxExpectedScore = 300; // Adjust this based on your expected maximum score
      const normalizedCustomScore = (Math.log(customScore + 1) / Math.log(maxExpectedScore + 1)) * 100;

      // Function to get traffic status using Google Maps API
      async function getTrafficStatusUsingJsApi(origin, destination) {
        const directionsService = new google.maps.DirectionsService();

        return new Promise((resolve, reject) => {
          directionsService.route(
            {
              origin: origin,
              destination: destination,
              travelMode: google.maps.TravelMode.DRIVING,
              drivingOptions: {
                departureTime: new Date(), // Use current time for real-time traffic
                trafficModel: "bestguess",
              },
            },
            (response, status) => {
              if (status === "OK") {
                const leg = response.routes[0].legs[0]; // Get the first route's leg
                const durationInTraffic = leg.duration_in_traffic.value; // Time in seconds with traffic
                const normalDuration = leg.duration.value; // Time in seconds without traffic

                // Store the base duration (Google's time at zero traffic)
                setBaseDuration(normalDuration);

                // Calculate traffic factor
                const trafficFactor = durationInTraffic / normalDuration;

                // Determine traffic status
                if (trafficFactor > 1.9) {
                  resolve("One");
                } else if (trafficFactor > 1.8) {
                  resolve("Two");
                } else if (trafficFactor > 1.8) {
                  resolve("Three");
                } else if (trafficFactor > 1.7) {
                  resolve("Four");
                } else if (trafficFactor > 1.6) {
                  resolve("Five");
                } else if (trafficFactor > 1.5) {
                  resolve("Six");
                } else if (trafficFactor > 1.4) {
                  resolve("Seven");
                } else if (trafficFactor > 1.3) {
                  resolve("Eight");
                } else if (trafficFactor > 1.2) {
                  resolve("Nine");
                }
                else {
                  resolve("Ten");
                }
              } else {
                console.error("Error fetching directions:", status);
                reject("Traffic data not available");
              }
            }
          );
        });
      }

      // Usage Example
      (async function () {
        const origin = sourceAddress;
        const destination = destinationAddress;

        try {
          const trafficStatus = await getTrafficStatusUsingJsApi(origin, destination);
          console.log(`Traffic status between ${origin} and ${destination}: ${trafficStatus}`);

          // Assign weights to Google's traffic status
          let googleScore;
          if (trafficStatus === "One") {
            googleScore = 100;
          } else if (trafficStatus === "Two") {
            googleScore = 90;
          } else if (trafficStatus === "Three") {
            googleScore = 80;
          } else if (trafficStatus === "Four") {
            googleScore = 70;
          } else if (trafficStatus === "Five") {
            googleScore = 60;
          } else if (trafficStatus === "Six") {
            googleScore = 50;
          } else if (trafficStatus === "Seven") {
            googleScore = 40;
          } else if (trafficStatus === "Eight") {
            googleScore = 30;
          } else if (trafficStatus === "Nine") {
            googleScore = 20;
          } else {
            googleScore = 10;
          }
          console.log("google score is " + googleScore + " " + "and normalizedCustomScore is " + normalizedCustomScore);

          // Calculate final score with 70% weight for Google's traffic status and 30% for normalized custom score
          const finalScore = (0.7 * googleScore) + (0.3 * normalizedCustomScore);

          // Set the final score
          setTotalScore(finalScore);

          // Calculate estimated time: baseTime + (baseTime * trafficScore / 100)
          // baseDuration is in seconds, finalScore is the traffic score percentage
          const estimatedTimeInSeconds = baseDuration + (baseDuration * finalScore / 100);
          setEstimatedTime(estimatedTimeInSeconds);
        } catch (error) {
          console.error("Error determining traffic status:", error);
        }
      })();



      if (!isSent) {
        const matchingRouteId = findMatchingRoute();
        if (matchingRouteId) {
          const timeRange = determineTimeRange(new Date());
          const level = totalScore >= 80 ? 'very hard' :
            totalScore >= 60 ? 'hard' :
              totalScore >= 30 ? 'medium' :
                totalScore >= 15 ? 'low' : 'very low';
          const pathInfo = {
            pathId: matchingRouteId,
            timeRange,
            date: new Date(),
            totalScore,
            level,
          };
          // sendPathInfoToBackend(pathInfo);
        }
        setIsSent(true);
      }

      let cat = ['potholes', 'spots', 'complaints', 'nearbyPlaces', 'banquethalls', 'gardens', 'hospitals', 'hotels', 'malls', 'parkingbuildings', 'schools', 'trafficStatus'];
      cat.map((curr) => {
        createMarkersForGroup(curr);
      })
    }
  }, [potholes, spots, complaints, events, nearbyPlaces, festival, banquethalls, gardens, hospitals, hotels, malls, parkingbuildings, schools, diversions, constructions, routePoints, isClicked]);

  const sendPathInfoToBackend = async (pathInfo) => {
    try {
      const response = await apiRequest.post('/path-info/', pathInfo);
    } catch (error) {
      console.error('Error storing path info:', error);
    }
  };

  // Helper function to format time in seconds to readable format
  const formatTime = (seconds) => {
    if (!seconds || seconds === 0) return "Calculating...";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours} hr ${minutes} min`;
    }
    return `${minutes} min`;
  };

  const determineTimeRange = (currentDate) => {
    const hours = currentDate.getHours();
    const ranges = [
      '00-02',
      '02-04',
      '04-06',
      '06-08',
      '08-10',
      '10-12',
      '12-14',
      '14-16',
      '16-18',
      '18-20',
      '20-22',
      '22-24',
    ];
    return ranges[Math.floor(hours / 2)];
  };

  useEffect(() => {
    const checkForFestivals = async () => {
      const year = new Date().getFullYear();
      const country = 'IN';
      const festivalsData = await fetchFestivals(year, country);
      const today = new Date().toISOString().split('T')[0];
      const festivalToday = await festivalsData.find(festival => festival.date.iso === today);
      setFestival(festivalToday);
    };
    checkForFestivals();
  }, []);


  const clearMarkerGroup = (groupName) => {

    if (markerGroups[groupName]) {

      markerGroups[groupName].forEach(marker => {
        if (marker instanceof window.google.maps.Marker) {
          marker.setMap(null);
        } else if (marker instanceof window.google.maps.Polyline) {
          marker.setMap(null);
        }
      });

      // Clear the array
      setMarkerGroups(prev => ({
        ...prev,
        [groupName]: []
      }));
    }
  };


  // Function to clear all markers
  const clearAllMarkers = () => {
    Object.keys(markerGroups).forEach(groupName => {
      clearMarkerGroup(groupName);
    });
    /*if (sourceMarkerRef.current) {
      sourceMarkerRef.current.setMap(null);
      sourceMarkerRef.current = null;
    }
    if (destinationMarkerRef.current) {
      destinationMarkerRef.current.setMap(null);
      destinationMarkerRef.current = null;
    }*/
  };

  const createMarkerIcon = (color, label) => ({
    path: "M12 2C8.134 2 5 5.134 5 9c0 5.525 7 11 7 11s7-5.475 7-11c0-3.866-3.134-7-7-7zm0 11.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z", // Shield/pin-like shape
    fillColor: color,
    fillOpacity: 1,
    strokeWeight: 2,
    strokeColor: '#ffffff',
    scale: 1.2, // Adjust size as needed
    anchor: new window.google.maps.Point(12, 22), // Anchor at the tip of the pin
    label: {
      text: label,
      color: '#ffffff',
      fontSize: '14px',
      fontWeight: 'bold',
    }
  });



  // Function to create markers for a specific group
  const createMarkersForGroup = (groupName) => {
    const newMarkers = [];
    clearMarkerGroup(groupName);

    switch (groupName) {
      case 'potholes':
        potholes.forEach((pothole, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(pothole.latitude), lng: parseFloat(pothole.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#6a0306', 'P'),
            title: `Pothole ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Pothole</strong><br>
                <img src="${pothole.src}" alt="Pothole Image" style="width: 100px; height: auto; margin-top: 5px;">
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'complaints':
        complaints.forEach((complaint, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(complaint.latitude), lng: parseFloat(complaint.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#007BFF', 'C'),
            title: `Complaint ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Complaint</strong><br>
                <img src="${complaint.src}" alt="Complaint Image" style="width: 100px; height: auto; margin-top: 5px;">
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'gardens':
        gardens.forEach((garden, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(garden.latitude), lng: parseFloat(garden.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#28A745', 'G'),
            title: `Garden ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Garden</strong><br>
                <p>Name: ${garden.name}</p>
                <p>Capacity: ${garden.capacity}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'hotels':

        hotels.forEach((hotel, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(hotel.latitude), lng: parseFloat(hotel.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#FFC107', 'HO'),
            title: `Hotel ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Hotel</strong><br>
                <p>Name: ${hotel.name}</p>
                <p>Parking Capacity: ${hotel.parkingCapacity}</p>
                <p>Crowd Capacity: ${hotel.crowdCapacity}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'spots':

        spots.forEach((spot, index) => {

          const marker = new window.google.maps.Marker({
            position: { lat: spot.location.lat, lng: spot.location.lng },
            map: googleMapRef.current,
            icon: createMarkerIcon('#FD7E14', 'TH'),
            title: `Traffic Hotspot ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Traffic Hotspot</strong><br>
                  <p>Landmark: ${spot.name}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });


        break;

      case 'hospitals':
        hospitals.forEach((hospital, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(hospital.latitude), lng: parseFloat(hospital.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#6F42C1', 'HP'),
            title: `Hospital ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Hospital</strong><br>
                <p>Name: ${hospital.name}</p>
                <p>Capacity: ${hospital.capacity}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;


      case 'banquethalls':
        banquethalls.forEach((banquethall, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(banquethall.latitude), lng: parseFloat(banquethall.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#20C997', 'BH'),
            title: `BanquetHall ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Banquet Hall</strong><br>
                <p>Name: ${banquethall.name}</p>
                <p>Event Name: ${banquethall.eventName}</p>
                <p>Parking Limit: ${banquethall.parkingLimit}</p>
                <p>Number Of Vehicles Expected: ${banquethall.numberOfVehiclesExpected}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'malls':
        malls.forEach((mall, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(mall.latitude), lng: parseFloat(mall.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#E83E8C', 'M'),
            title: `Mall ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Mall</strong><br>
                <p>Name: ${mall.name}</p>
                <p>Parking Capacity: ${mall.parkingCapacity}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'parkingbuildings':
        parkingbuildings.forEach((parkingbuilding, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(parkingbuilding.latitude), lng: parseFloat(parkingbuilding.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#795548', 'PB'),
            title: `ParkingBuilding ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>Parking Building</strong><br>
                <p>Name: ${parkingbuilding.name}</p>
                <p>Capacity: ${parkingbuilding.capacity}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'nearbyPlaces':
        nearbyPlaces.forEach((nearbyPlace, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(nearbyPlace.latitude), lng: parseFloat(nearbyPlace.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#17A2B8', 'S'),
            title: `School/Clg ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>School/Clg</strong><br>
                <p>Name: ${nearbyPlace.name}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'schools':
        schools.forEach((school, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(school.latitude), lng: parseFloat(school.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#17A2B8', 'S'),
            title: `School ${index + 1}`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <strong>School</strong><br>
                <p>Name: ${school.schoolName}</p>
                <p>Number of Buses: ${school.numberOfSchoolBuses}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

      case 'trafficStatus':
        trafficStatus.forEach((trafficstatus, index) => {
          const marker = new window.google.maps.Marker({
            position: { lat: parseFloat(trafficstatus.latitude), lng: parseFloat(trafficstatus.longitude) },
            map: googleMapRef.current,
            icon: createMarkerIcon('#FF0000', 'S'),
            title: `Latest Update`,
            animation: google.maps.Animation.BOUNCE
          });

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div>
                <p>Name: ${trafficstatus.category}</p>
              </div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(googleMapRef.current, marker);
          });

          newMarkers.push(marker);
        });
        break;

    }

    setMarkerGroups(prev => ({
      ...prev,
      [groupName]: newMarkers
    }));
  };

  // Function to update source/destination markers
  const updateEndpointMarkers = () => {
    // Clear existing endpoint markers
    if (sourceMarkerRef.current) sourceMarkerRef.current.setMap(null);
    if (destinationMarkerRef.current) destinationMarkerRef.current.setMap(null);

    // Create source marker
    if (sourceCoords) {
      sourceMarkerRef.current = new window.google.maps.Marker({
        position: sourceCoords,
        map: googleMapRef.current,
        icon: {
          url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
          scaledSize: new window.google.maps.Size(35, 35)
        },
        animation: google.maps.Animation.DROP,
        title: 'Source'
      });
    }

    // Create destination marker
    if (destinationCoords) {
      destinationMarkerRef.current = new window.google.maps.Marker({
        position: destinationCoords,
        map: googleMapRef.current,
        icon: {
          url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
          scaledSize: new window.google.maps.Size(35, 35)
        },
        animation: google.maps.Animation.DROP,
        title: 'Destination'
      });
    }
  };



  useEffect(() => {
    if (googleMapRef.current) {
      updateEndpointMarkers();
    }
  }, [sourceCoords, destinationCoords]);


  const createDiversionPolylines = () => {
    clearMarkerGroup('diversions');

    const newMarkers = diversions.map(diversion => {
      const path = diversion.diversionPoints.map(point => ({
        lat: parseFloat(point.lat),
        lng: parseFloat(point.lng)
      }));

      const polyline = new window.google.maps.Polyline({
        path: path,
        geodesic: true,
        strokeOpacity: 0, // Set to 0 to use the dashed pattern
        strokeColor: '#1F509A',
        map: googleMapRef.current,
        icons: [
          {
            icon: {
              path: 'M 0,-1 0,1', // This creates a dash
              strokeOpacity: 1,
              scale: 5 // Adjust the scale to change dash size
            },
            offset: '0',
            repeat: '18px' // Adjust to change dash spacing
          }
        ]
      });
      let count = 0;
      setInterval(() => {
        count = (count + 1) % 200;

        const icons = polyline.get("icons");
        icons[0].offset = `${count / 2}%`;
        polyline.set("icons", icons);
      }, 20); // Adjust speed as needed

      // Add an info window for the diversion
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div>
            <h3>${diversion.projectName}</h3>
            <p>Type: ${diversion.type}</p>
            <p>Vendor: ${diversion.vendorName}</p>
            <p>Duration: ${new Date(diversion.startDate).toLocaleDateString()} - 
                        ${new Date(diversion.endDate).toLocaleDateString()}</p>
          </div>
        `
      });

      // Add click listener to show info window
      polyline.addListener('click', () => {
        infoWindow.setPosition(new window.google.maps.LatLng(
          diversion.diversionPoints[0].lat,
          diversion.diversionPoints[0].lng
        ));
        infoWindow.open(googleMapRef.current);
      });

      return polyline;
    });

    setMarkerGroups(prev => ({
      ...prev,
      diversions: newMarkers
    }));
  };


  const createConstructionPolylines = () => {
    clearMarkerGroup('constructions');

    const newMarkers = constructions.map(construction => {
      const path = construction.constructionPoints.map(point => ({
        lat: parseFloat(point.lat),
        lng: parseFloat(point.lng),
      }));

      const polyline = new window.google.maps.Polyline({
        path: path,
        geodesic: true,
        strokeOpacity: 0, // Set to 0 to use the custom pattern
        strokeColor: '#FF0000',
        map: googleMapRef.current,
        icons: [
          {
            icon: {
              path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW, // Triangle shape
              strokeOpacity: 1,
              scale: 3, // Adjust to set the size of the triangle
              fillColor: '#FF0000', // Triangle fill color
              fillOpacity: 1,
            },
            offset: '0',
            repeat: '15px', // Adjust for spacing between triangles
          },
        ],
      });
      let count = 0;
      setInterval(() => {
        count = (count + 1) % 100;
        const icons = polyline.get("icons");
        icons[0].offset = `${count}%`;
        polyline.set("icons", icons);
      }, 50); // Adjust speed for pulse movement
      // Add an info window for the construction
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div>
            <h3>${construction.projectName}</h3>
            <p>Type: ${construction.type}</p>
            <p>Vendor: ${construction.vendorName}</p>
            <p>Duration: ${new Date(construction.startDate).toLocaleDateString()} - 
                        ${new Date(construction.expectedEndDate).toLocaleDateString()}</p>
          </div>
        `,
      });

      // Add click listener to show info window
      polyline.addListener('click', () => {
        infoWindow.setPosition(new window.google.maps.LatLng(
          construction.constructionPoints[0].lat,
          construction.constructionPoints[0].lng
        ));
        infoWindow.open(googleMapRef.current);
      });

      return polyline;
    });

    setMarkerGroups(prev => ({
      ...prev,
      constructions: newMarkers,
    }));
  };

  const createEventPolylines = () => {
    clearMarkerGroup('events');

    const newMarkers = events.map(event => {
      const path = event.eventPoints.map(point => ({
        lat: parseFloat(point.lat),
        lng: parseFloat(point.lng)
      }));

      const polyline = new window.google.maps.Polyline({
        path: path,
        geodesic: true,
        strokeColor: '#8D0B41',
        strokeOpacity: 1.0,
        strokeWeight: 5,
        strokePattern: [10, 10],
        map: googleMapRef.current
      });

      // Add an info window for the diversion
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div>
            <h3>${events.category}</h3>
            <p>Crowd: ${events.crowd}</p>
            <p>Vehicle Count: ${events.vehicleCount}</p>
            <p>Duration: ${new Date(events.startTime).toLocaleDateString()} - 
                        ${new Date(events.endTime).toLocaleDateString()}</p>
          </div>
        `
      });

      // Add click listener to show info window
      polyline.addListener('click', () => {
        infoWindow.setPosition(new window.google.maps.LatLng(
          event.eventPoints[0].lat,
          event.eventPoints[0].lng
        ));
        infoWindow.open(googleMapRef.current);
      });

      return polyline;
    });

    setMarkerGroups(prev => ({
      ...prev,
      events: newMarkers
    }));
  };


  useEffect(() => {
    createDiversionPolylines();

    createConstructionPolylines();

    createEventPolylines();

  }, [diversions, constructions, events]);

  // --- HEATMAP TOGGLE (Potholes + Complaints) ---
  const toggleHeatmap = () => {
    if (heatmapVisible) {
      if (heatmapLayerRef.current) {
        heatmapLayerRef.current.setMap(null);
        heatmapLayerRef.current = null;
      }
      setHeatmapVisible(false);
    } else {
      if (!window.google?.maps?.visualization) {
        console.error('Google Maps visualization library not loaded');
        return;
      }
      const heatmapData = [];
      potholes.forEach(p => {
        heatmapData.push(new window.google.maps.LatLng(
          parseFloat(p.latitude), parseFloat(p.longitude)
        ));
      });
      complaints.forEach(c => {
        heatmapData.push(new window.google.maps.LatLng(
          parseFloat(c.latitude), parseFloat(c.longitude)
        ));
      });

      if (heatmapData.length === 0) {
        alert('No pothole or complaint data available for heatmap.');
        return;
      }

      const heatmap = new window.google.maps.visualization.HeatmapLayer({
        data: heatmapData,
        map: googleMapRef.current,
        radius: 30,
        opacity: 0.7,
        gradient: [
          'rgba(0, 255, 0, 0)',
          'rgba(0, 255, 0, 1)',
          'rgba(173, 255, 47, 1)',
          'rgba(255, 255, 0, 1)',
          'rgba(255, 165, 0, 1)',
          'rgba(255, 69, 0, 1)',
          'rgba(255, 0, 0, 1)',
        ],
      });
      heatmapLayerRef.current = heatmap;
      setHeatmapVisible(true);
    }
  };

  // --- PDF REPORT DOWNLOAD ---
  const handleDownloadReport = () => {
    const score = Math.ceil(totalScore);
    let level = 'Very Low';
    if (score >= 80) level = 'Very High';
    else if (score >= 60) level = 'High';
    else if (score >= 30) level = 'Medium';
    else if (score >= 16) level = 'Low';

    exportRoutingPdf({
      sourceAddress,
      destinationAddress,
      score,
      level,
      estimatedTime: formatTime(estimatedTime),
      baseDuration: formatTime(baseDuration),
      factors: [
        { name: 'Potholes', count: potholes.length },
        { name: 'Complaints', count: complaints.length },
        { name: 'Constructions', count: constructions.length },
        { name: 'Diversions', count: diversions.length },
        { name: 'Events', count: events.length },
        { name: 'Traffic Hotspots', count: spots.length },
        { name: 'Schools', count: schools.length },
        { name: 'Banquet Halls', count: banquethalls.length },
        { name: 'Hospitals', count: hospitals.length },
        { name: 'Hotels', count: hotels.length },
        { name: 'Malls', count: malls.length },
        { name: 'Gardens', count: gardens.length },
        { name: 'Parking Buildings', count: parkingbuildings.length },
        { name: 'Real-Time Updates', count: trafficStatus.length },
      ],
    });
  };

  return (
    <div>
      <div className="address-inputs">
        <div>
          <input
            ref={sourceInputRef}
            className="styled-input"
            type="text"
            value={sourceAddress}
            onChange={(e) => {
              setSourceAddress(e.target.value);
              setIsClicked(false);
              setIsSent(false);
            }}
            placeholder="Enter source address"
          />
        </div>
        <div>
          <input
            ref={destinationInputRef}
            className="styled-input"
            type="text"
            value={destinationAddress}
            onChange={(e) => {
              setDestinationAddress(e.target.value);
              setIsClicked(false);
              setIsSent(false);
            }}
            placeholder="Enter destination address"
          />
        </div>
        <button className="btn-map top1" id="get" onClick={handleGetRoute}>
          Get Route
        </button>
        <button className="btn-map" id="clear" onClick={handleClearRoute}>
          Clear Route
        </button>
      </div>

      {loading && <div className="loading">Fetching route...</div>}

      <div className='map'>
        <div className="legend">
          <h3>Legend</h3>
          <ul>
            {legendItems.map((item) => (
              <li key={item.label}>
                {item.color ? (
                  <span className="marker-color" style={{ backgroundColor: item.color }}></span>
                ) : item.type === 'event' ? (
                  <span className="marker-icon">
                    <svg width="20" height="20">
                      <line x1="0" y1="10" x2="20" y2="10" stroke="#8D0B41" strokeWidth="2" />
                    </svg>
                  </span>
                ) : item.type === 'construction' ? (
                  <span className="marker-icon">
                    <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                      <polygon points="10,2 15,10 10,18 12,10" fill="#FF0000" />
                    </svg>
                  </span>
                ) : item.type === 'diversion' ? (
                  <span className="marker-icon">
                    <svg width="20" height="20">
                      <line x1="0" y1="10" x2="20" y2="10" stroke="#2A004E" strokeWidth="2" strokeDasharray="6, 6" />
                    </svg>
                  </span>
                ) : null}
                {item.label}
              </li>
            ))}
          </ul>
        </div>
        <div id="googleMap" style={{ height: '495px', width: '80%', border: '2.5px solid black' }}></div>
      </div>

      {/* {routePoints.length > 0 && (
        <div className='message'>
          <button className="btn-map" id="analyze" onClick={() => setShowAnalysis(true)}>
            View Detailed Analysis
          </button>
          <p style={{
            color: totalScore <= 15 
              ? 'green' 
              : totalScore <= 29 
                ? 'lightgreen' 
                : totalScore <= 59 
                  ? 'orange' 
                  : totalScore <= 79 
                    ? 'red' 
                    : 'darkred'
          }}>
            {totalScore <= 15 && "Traffic on the selected route seems to be VERY LOW "}
            {totalScore >= 16 && totalScore <= 29 && "Traffic on the selected route seems to be LOW "}
            {totalScore >= 30 && totalScore <= 59 && "Traffic on the selected route seems to be MEDIUM "}
            {totalScore >= 60 && totalScore <= 79 && "Traffic on the selected route seems to be HIGH "}
            {totalScore >= 80 && "Traffic on the selected route seems to be VERY HIGH "}
            {totalScore}
          </p>
        </div>
      )} */}
      {routePoints.length > 0 &&
        (<div className='message'>
          <div className="message-actions">
            <button className="btn-map" id="analyze" onClick={() => setShowAnalysis(true)}>
              View Detailed Analysis
            </button>
            <button className="btn-map" id="downloadReport" onClick={handleDownloadReport}>
              Download Report
            </button>
            <button className={`btn-map ${heatmapVisible ? 'active' : ''}`} id="toggleHeatmap" onClick={toggleHeatmap}>
              {heatmapVisible ? 'Hide Heatmap' : 'Show Heatmap'}
            </button>
          </div>
          <ScoreGauge
            score={totalScore}
            estimatedTime={formatTime(estimatedTime)}
            baseDuration={formatTime(baseDuration)}
          />
        </div>)}

      <div className='detailed'>

        {analysis && (
          <>
            <div className="reason-container">
              <h2>Probable Traffic Reasons:</h2>
              {diversions.length > 0 && (
                <p id="feature">
                  <span className="marker-icon">
                    <svg width="20" height="20">
                      <line x1="0" y1="10" x2="20" y2="10" stroke="#2A004E" strokeWidth="2" strokeDasharray="6, 6" />
                    </svg>
                  </span>
                  Diversions - {diversions.length}
                </p>
              )}
              {constructions.length > 0 && (
                <p id="feature">
                  <span className="marker-icon">
                    <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                      <polygon points="10,2 15,10 10,18 12,10" fill="#FF0000" />
                    </svg>
                  </span>
                  Constructions - {constructions.length}
                </p>
              )}
              {potholes.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#6a0306' }}></span>
                  Potholes - {potholes.length}
                </p>
              )}
              {complaints.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#28A745' }}></span>
                  Complaints - {complaints.length}
                </p>
              )}
              {events.length > 0 && (
                <p id="feature">
                  <span className="marker-icon">
                    <svg width="20" height="20">
                      <line x1="0" y1="10" x2="20" y2="10" stroke="#FF0000" strokeWidth="2" />
                    </svg>
                  </span>
                  Events - {events.length}
                </p>
              )}
              {trafficStatus.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#FF0000' }}></span>
                  Real-time updates - {trafficStatus.length}
                </p>
              )}
              {nearbyPlaces.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#17A2B8' }}></span>
                  Schools/Colleges - {nearbyPlaces.length}
                </p>
              )}
              {spots.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#FD7E14' }}></span>
                  Traffic Hotspots - {spots.length}
                </p>
              )}

              {banquethalls.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#20C997' }}></span>
                  Banquet Halls - {banquethalls.length}
                </p>
              )}

              {gardens.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#17594A' }}></span>
                  Gardens - {gardens.length}
                </p>
              )}

              {hospitals.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#6F42C1' }}></span>
                  Hospitals - {hospitals.length}
                </p>
              )}

              {hotels.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#FFC107' }}></span>
                  Hotels - {hotels.length}
                </p>
              )}

              {malls.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#E83E8C' }}></span>
                  Malls - {malls.length}
                </p>
              )}

              {parkingbuildings.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#795548' }}></span>
                  Parking Buildings - {parkingbuildings.length}
                </p>
              )}

              {schools.length > 0 && (
                <p id="feature">
                  <span className="marker-color" style={{ backgroundColor: '#17A2B8' }}></span>
                  Schools - {schools.length}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MapRouting;