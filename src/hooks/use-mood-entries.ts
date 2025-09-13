'use client';
import type { MoodEntry } from '@/lib/types';
import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'mood-log-entries';

export function useMoodEntries() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // localStorage is not available on the server, so this runs only on the client.
    try {
      const item = window.localStorage.getItem(STORAGE_KEY);
      const storedEntries = item ? (JSON.parse(item) as MoodEntry[]) : [];
      if (Array.isArray(storedEntries)) {
        setEntries(storedEntries);
      }
    } catch (error) {
      console.error('Failed to parse entries from localStorage', error);
      setEntries([]);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const updateLocalStorage = (updatedEntries: MoodEntry[]) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedEntries)
      );
    } catch (error) {
      console.error('Failed to save entries to localStorage', error);
    }
  };

  const addEntry = useCallback((newEntryData: Omit<MoodEntry, 'id' | 'date'>) => {
    setEntries((prevEntries) => {
      const newEntry: MoodEntry = {
        ...newEntryData,
        id: `${new Date().toISOString()}-${Math.random()}`,
        date: new Date().toISOString(),
      };
      const updatedEntries = [newEntry, ...prevEntries];
      updateLocalStorage(updatedEntries);
      return updatedEntries;
    });
  }, []);

  return { entries, addEntry, isLoaded };
}
