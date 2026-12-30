import { useEffect, useState, useCallback } from 'react';
import { breadcrumb } from '../utils/reportError';

const useFetch = (url, options = {}) => {
  const { enabled = true } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled && url));
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!enabled || !url) {
      setLoading(false);
      setError(null);
      setData(null);
      return;
    }

    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const result = await response.json();

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (err) {
        if (!controller.signal.aborted && err?.name !== 'AbortError') {
          breadcrumb('fetch:failed');
          setError(err?.message || 'Something went wrong');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort();
    };
  }, [url, enabled, retryCount]);

  const refetch = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  return {
    data,
    loading,
    error,
    refetch,
  };
};

export default useFetch;








