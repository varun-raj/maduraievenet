import type { Mood, MoodEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Smile, Meh, Frown } from 'lucide-react';
import { format } from 'date-fns';

const moodIcons: Record<Mood, React.ReactNode> = {
  happy: <Smile className="size-6 text-accent" />,
  neutral: <Meh className="size-6 text-muted-foreground" />,
  sad: <Frown className="size-6 text-blue-500" />,
};

type EntryCardProps = {
  entry: MoodEntry;
};

export default function EntryCard({ entry }: EntryCardProps) {
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {format(new Date(entry.date), 'MMMM d, yyyy')}
        </CardTitle>
        {moodIcons[entry.mood]}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {entry.text}
        </p>
        {entry.enhancedText && (
          <div className="mt-4 p-4 bg-primary/10 rounded-md border border-primary/20">
            <h4 className="font-semibold text-sm text-primary">AI Enhanced</h4>
            <p className="text-sm text-muted-foreground mt-2 italic whitespace-pre-wrap">
              {entry.enhancedText}
            </p>
          </div>
        )}
        {entry.reflectiveQuestions && (
          <div className="mt-4 p-4 bg-accent/10 rounded-md border border-accent/20">
            <h4 className="font-semibold text-sm text-accent-foreground">
              AI Reflection
            </h4>
            <p className="text-sm text-muted-foreground mt-2 italic whitespace-pre-wrap">
              {entry.reflectiveQuestions}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
