import { useState, useEffect } from 'react';

const STORAGE_KEY = 'presence_profile';
const API_KEY = 'presence_claude_key';

const DEFAULT_PROFILE = {
  name: '',
  currentRole: '',
  yearsExperience: 0,
  skills: [],
  targetRoles: [],
  targetCountries: [],
  visaRequired: true,
  languages: [],
  educationLevel: '',
  portfolioUrl: '',
  githubUrl: '',
  currentlyEmployed: false,
  contentPrefs: {
    postingGoal: 'recruiter_visibility',
    tone: 'confident',
    postFrequency: '2x_week',
    focusThemes: [],
    avoidTopics: []
  }
};

export function useProfile() {
  const [profile, setProfile] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...DEFAULT_PROFILE, ...JSON.parse(stored) } : DEFAULT_PROFILE;
    } catch { return DEFAULT_PROFILE; }
  });

  const [apiKey, setApiKeyState] = useState(() => localStorage.getItem(API_KEY) || '');
  const [setupComplete, setSetupComplete] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return false;
    const p = JSON.parse(stored);
    return !!(p.name && p.currentRole);
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const updateProfile = (updates) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const setApiKey = (key) => {
    setApiKeyState(key);
    localStorage.setItem(API_KEY, key);
  };

  const completeSetup = () => {
    setSetupComplete(true);
  };

  const resetSetup = () => {
    setSetupComplete(false);
  };

  return { profile, updateProfile, apiKey, setApiKey, setupComplete, completeSetup, resetSetup };
}
