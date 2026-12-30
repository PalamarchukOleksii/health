import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useRefresh } from '@/useRefresh';

export function useLoad<T>(fetchData: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      fetchData()
        .then((result) => {
          setData(result);
          setError('');
        })
        .catch((e: Error) => setError(e.message)),
    [fetchData],
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const refresh = useRefresh(load);

  const run = (action: Promise<unknown>, done?: () => void) =>
    action
      .then(() => {
        done?.();
        return load();
      })
      .catch((e: Error) => setError(e.message));

  return { data, error, setError, load, run, refresh };
}
