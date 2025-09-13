export type Mood = 'happy' | 'neutral' | 'sad';

export interface MoodEntry {
  id: string;
  mood: Mood;
  text: string;
  date: string; // ISO string
  enhancedText?: string;
  reflectiveQuestions?: string;
}
