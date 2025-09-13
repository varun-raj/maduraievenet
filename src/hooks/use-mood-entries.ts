'use client';
import type { MoodEntry } from '@/lib/types';
import { useState, useEffect, useCallback } from 'react';
import { isSameDay } from 'date-fns';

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

  const addEntry = useCallback((newEntryData: Omit<MoodEntry, 'id'>) => {
    setEntries((prevEntries) => {
        const entryDate = new Date(newEntryData.date);
        // Check if an entry for the selected day already exists
        const existingEntryIndex = prevEntries.findIndex(entry => 
            isSameDay(new Date(entry.date), entryDate)
        );

        const newEntry: MoodEntry = {
            ...newEntryData,
            id: `${new Date(newEntryData.date).toISOString()}-${Math.random()}`,
        };

        let updatedEntries;
        if (existingEntryIndex > -1) {
            // Replace the existing entry
            updatedEntries = [...prevEntries];
            updatedEntries[existingEntryIndex] = newEntry;
        } else {
            // Add the new entry
            updatedEntries = [newEntry, ...prevEntries];
        }

        // Sort entries by date after adding/updating
        updatedEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        updateLocalStorage(updatedEntries);
        return updatedEntries;
    });
}, []);


  return { entries, addEntry, isLoaded };
}
