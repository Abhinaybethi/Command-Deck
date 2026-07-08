import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from './api';

/**
 * Generic resource hook for the simple list/create/update/delete pages.
 *
 * - Loads the list at mount and after any mutation
 * - Exposes an `error` state and a `clearError()` helper
 * - Returns `submitting` for spinners on buttons
 *
 * Example:
 *   const { items, loading, error, create, update, remove, clearError } =
 *     useResource('/api/notes');
 */
export function useResource(path) {
  const { client } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const reload = useCallback(async () => {
    try {
      const res = await client.get(path);
      if (mountedRef.current) setItems(res.data || []);
    } catch (err) {
      if (mountedRef.current) setError(extractErrorMessage(err));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [client, path]);

  useEffect(() => {
    setLoading(true);
    reload();
  }, [reload]);

  const create = useCallback(
    async (data) => {
      setError(null);
      setSubmitting(true);
      try {
        const res = await client.post(path, data);
        setItems((prev) => [...prev, res.data]);
        return res.data;
      } catch (err) {
        setError(extractErrorMessage(err));
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [client, path]
  );

  const update = useCallback(
    async (id, data) => {
      setError(null);
      setSubmitting(true);
      try {
        const res = await client.put(`${path}/${id}`, data);
        setItems((prev) => prev.map((it) => (it._id === id ? res.data : it)));
        return res.data;
      } catch (err) {
        setError(extractErrorMessage(err));
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [client, path]
  );

  const remove = useCallback(
    async (id) => {
      setError(null);
      try {
        await client.delete(`${path}/${id}`);
        setItems((prev) => prev.filter((it) => it._id !== id));
      } catch (err) {
        setError(extractErrorMessage(err));
        throw err;
      }
    },
    [client, path]
  );

  return {
    items,
    setItems,
    loading,
    submitting,
    error,
    clearError: () => setError(null),
    reload,
    create,
    update,
    remove,
  };
}
