'use client';
import { useState } from 'react';
import type { MoodEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import EntryCard from './entry-card';
import { isSameDay } from 'date-fns';

type CalendarViewProps = {
  entries: MoodEntry[];
};

export default function CalendarView({ entries }: CalendarViewProps) {
  const [selectedEntry, setSelectedEntry] = useState<MoodEntry | null>(null);

  const entryDates = entries.map((entry) => new Date(entry.date));

  const handleDayClick = (day: Date) => {
    const entryForDay = entries.find((entry) =>
      isSameDay(new Date(entry.date), day)
    );
    if (entryForDay) {
      setSelectedEntry(entryForDay);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calendar View</CardTitle>
        <CardDescription>
          Days with entries are highlighted. Click a day to see the log.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Calendar
          mode="single"
          onDayClick={handleDayClick}
          modifiers={{ hasEntry: entryDates }}
          modifiersClassNames={{ hasEntry: "bg-accent/50 rounded-full" }}
          className="p-0"
        />
      </CardContent>

      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Your Entry</DialogTitle>
          </DialogHeader>
          {selectedEntry && <EntryCard entry={selectedEntry} />}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
