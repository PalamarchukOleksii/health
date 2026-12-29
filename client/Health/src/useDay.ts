import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { isoDate } from '@/day';
import { useRefresh } from '@/useRefresh';

export function useDay<T>(fetchDay: (date: string) => Promise<T>, empty: T) {
  const [daysAgo, setDaysAgo] = useState(0);
  const shownDay = useRef(0);
  const [data, setData] = useState(empty);
  const [error, setError] = useState('');

  const load = useCallback(
    (day: number) =>
      fetchDay(isoDate(day))
        .then((result) => {
          if (day !== shownDay.current) return; // the user has moved to another day
          setData(result);
          setError('');
        })
        .catch((e: Error) => setError(e.message)),
    [fetchDay],
  );

  useFocusEffect(
    useCallback(() => {
      load(daysAgo);
    }, [load, daysAgo]),
  );

  const goTo = (day: number) => {
    shownDay.current = day;
    setDaysAgo(day);
    setData(empty);
    setError('');
  };

  const refresh = useRefresh(() => load(daysAgo));

  const run = (action: Promise<unknown>, done?: () => void) =>
    action
      .then(() => {
        done?.();
        return load(daysAgo);
      })
      .catch((e: Error) => setError(e.message));

  return { daysAgo, goTo, data, error, setError, run, refresh };
}
