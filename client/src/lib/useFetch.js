import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from './api';

/** GET `url` (with optional query params) and keep it in state. */
export function useFetch(url, params, initial = null) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify(params || {});

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(url, { params: JSON.parse(key) });
      setData(res.data);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [url, key]);

  useEffect(() => { reload(); }, [reload]);
  return { data, setData, loading, reload };
}
