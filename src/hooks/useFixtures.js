// src/hooks/useFixtures.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { getFixturesByDate, getLiveFixtures, groupFixturesByLeague } from '../services/footballApi';
import dayjs from 'dayjs';

const LIVE_REFRESH_INTERVAL = 30000; // 30 segundos para ao vivo
const DATE_REFRESH_INTERVAL = 120000; // 2 minutos para jogos do dia

export function useFixtures() {
  const [fixtures, setFixtures] = useState([]);
  const [groupedFixtures, setGroupedFixtures] = useState([]);
  const [liveFixtures, setLiveFixtures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const fetchFixtures = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const dateStr = selectedDate.format('YYYY-MM-DD');
      const isToday = selectedDate.isSame(dayjs(), 'day');

      const [dateFixtures, live] = await Promise.all([
        getFixturesByDate(dateStr),
        isToday ? getLiveFixtures() : Promise.resolve([]),
      ]);

      // Merge: substitui jogos ao vivo com dados mais frescos
      const liveIds = new Set(live.map((f) => f.fixture.id));
      const mergedFixtures = dateFixtures.map((f) => {
        if (liveIds.has(f.fixture.id)) {
          return live.find((lf) => lf.fixture.id === f.fixture.id) || f;
        }
        return f;
      });

      setFixtures(mergedFixtures);
      setLiveFixtures(live);
      setGroupedFixtures(groupFixturesByLeague(mergedFixtures));
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Erro ao carregar jogos. Verifique sua chave de API.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDate]);

  // Fetch inicial e quando a data muda
  useEffect(() => {
    fetchFixtures();
  }, [fetchFixtures]);

  // Auto-refresh para jogos ao vivo
  useEffect(() => {
    const hasLive = liveFixtures.length > 0;
    const isToday = selectedDate.isSame(dayjs(), 'day');

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (isToday) {
      const interval = hasLive ? LIVE_REFRESH_INTERVAL : DATE_REFRESH_INTERVAL;
      intervalRef.current = setInterval(() => {
        fetchFixtures(true);
      }, interval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [liveFixtures.length, selectedDate, fetchFixtures]);

  const refresh = useCallback(() => fetchFixtures(true), [fetchFixtures]);

  const changeDate = useCallback((date) => {
    setSelectedDate(date);
  }, []);

  return {
    fixtures,
    groupedFixtures,
    liveFixtures,
    loading,
    refreshing,
    error,
    selectedDate,
    lastUpdated,
    refresh,
    changeDate,
    totalLive: liveFixtures.length,
  };
}
