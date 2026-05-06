import { useState, useCallback } from 'react';

const useGPS = () => {
  const [coords, setCoords]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy });
        setLoading(false);
      },
      (err) => {
        const msgs = {
          1: 'Location access denied. Please allow location in browser settings.',
          2: 'Could not determine location. Try again.',
          3: 'Location request timed out. Try again.',
        };
        setError(msgs[err.code] || 'Location error.');
        setLoading(false);
      },
      { timeout: 10000, maximumAge: 60000, enableHighAccuracy: true }
    );
  }, []);

  return { coords, loading, error, getLocation };
};

export default useGPS;
