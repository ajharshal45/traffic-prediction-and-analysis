/**
 * src/lib/loadGoogleMaps.js
 *
 * Singleton loader for Google Maps JavaScript API with places, geometry, and visualization libraries.
 * Ensures consistent libraries across routes and prevents duplicate script injection.
 */

let loadPromise = null;

export function loadGoogleMaps(apiKey) {
  // If already loaded and Map constructor is ready
  if (typeof window !== 'undefined' && window.google?.maps?.Map) {
    return Promise.resolve(window.google.maps);
  }

  // Return existing in-flight promise if available
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      return reject(new Error('Window not available'));
    }

    if (window.google?.maps?.Map) {
      return resolve(window.google.maps);
    }

    // Check if script element was already injected
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (window.google?.maps?.Map) {
          clearInterval(interval);
          resolve(window.google.maps);
        } else if (attempts > 50) {
          clearInterval(interval);
          loadPromise = null;
          reject(new Error('Timeout waiting for Google Maps API'));
        }
      }, 200);
      return;
    }

    const key = apiKey || import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!key) {
      loadPromise = null;
      return reject(new Error('Google Maps API key is missing'));
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places,geometry,visualization&loading=async`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (window.google?.maps?.Map) {
          clearInterval(interval);
          resolve(window.google.maps);
        } else if (attempts > 50) {
          clearInterval(interval);
          loadPromise = null;
          reject(new Error('Timeout waiting for Google Maps API after script load'));
        }
      }, 200);
    };

    script.onerror = (err) => {
      loadPromise = null; // Allow retry on failure
      reject(err || new Error('Failed to load Google Maps script'));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}

export default loadGoogleMaps;
