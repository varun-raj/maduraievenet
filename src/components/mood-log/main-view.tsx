'use client';

import { useMoodEntries } from '@/hooks/use-mood-entries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import EntryForm from './entry-form';
import EntryList from './entry-list';
import CalendarView from './calendar-view';
import { isToday } from 'date-fns';

export default function MainView() {
  const { entries, addEntry, isLoaded } = useMoodEntries();

  const todayEntry = entries.find(entry => isToday(new Date(entry.date)));

  if (!isLoaded) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="journal" className="w-full">
      <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
        <TabsTrigger value="journal">Journal</TabsTrigger>
        <TabsTrigger value="calendar">Calendar</TabsTrigger>
      </TabsList>
      <TabsContent value="journal" className="mt-6 space-y-6">
        <EntryForm onAddEntry={addEntry} />
        <Separator />
        <EntryList entries={entries} />
      </TabsContent>
      <TabsContent value="calendar" className="mt-6">
        <CalendarView entries={entries} />
      </TabsContent>
    </Tabs>
  );
}
