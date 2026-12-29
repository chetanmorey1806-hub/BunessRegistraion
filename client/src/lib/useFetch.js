import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from './api';

/**
 * GET `url` (with optional query params) and keep it in state.
 * `loading` is true only until the first answer: when a filter changes or the list is
 * refreshed, the old rows stay on screen until the new ones arrive.
 */
export function useFetch(url, params, initial = null) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const loadedUrl = useRef(null);
  const latest = useRef(0);
  const key = JSON.stringify(params || {});

  const reload = useCallback(async () => {
    const id = ++latest.current;
    if (loadedUrl.current !== url) setLoading(true);
    try {
      const res = await api.get(url, { params: JSON.parse(key) });
      if (id !== latest.current) return; // a newer request was sent meanwhile
      loadedUrl.current = url;
      setData(res.data);
    } catch (err) {
      if (id === latest.current) toast.error(errMsg(err));
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, [url, key]);

  useEffect(() => { reload(); }, [reload]);
  return { data, setData, loading, reload };
}
