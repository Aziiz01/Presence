import { useState, useEffect } from 'react';

const STORAGE_KEY = 'presence_analytics';
const TARGETS_KEY = 'presence_recruiter_targets';

export function useAnalytics() {
  const [weeklyData, setWeeklyData] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [targets, setTargetsState] = useState(() => {
    try {
      const stored = localStorage.getItem(TARGETS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(weeklyData));
  }, [weeklyData]);

  useEffect(() => {
    localStorage.setItem(TARGETS_KEY, JSON.stringify(targets));
  }, [targets]);

  const addWeeklyEntry = (entry) => {
    const newEntry = {
      id: Date.now(),
      week: new Date().toISOString().split('T')[0],
      profileViews: 0,
      postImpressions: 0,
      newConnections: 0,
      searchAppearances: 0,
      ...entry
    };
    setWeeklyData(prev => [...prev, newEntry].slice(-20));
    return newEntry;
  };

  const addTarget = (target) => {
    setTargetsState(prev => [...prev, { id: Date.now(), ...target, commented: false }]);
  };

  const updateTarget = (id, updates) => {
    setTargetsState(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const removeTarget = (id) => {
    setTargetsState(prev => prev.filter(t => t.id !== id));
  };

  const getLatestWeek = () => weeklyData[weeklyData.length - 1] || null;

  const getGrowthTrend = () => {
    if (weeklyData.length < 2) return null;
    const last = weeklyData[weeklyData.length - 1];
    const prev = weeklyData[weeklyData.length - 2];
    return {
      profileViews: last.profileViews - prev.profileViews,
      postImpressions: last.postImpressions - prev.postImpressions,
      newConnections: last.newConnections - prev.newConnections,
      searchAppearances: last.searchAppearances - prev.searchAppearances
    };
  };

  return {
    weeklyData,
    targets,
    addWeeklyEntry,
    addTarget,
    updateTarget,
    removeTarget,
    getLatestWeek,
    getGrowthTrend
  };
}
