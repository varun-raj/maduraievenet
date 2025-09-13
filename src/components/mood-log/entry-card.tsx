import type { MoodEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

const moodImageIds: Record<string, string> = {
    happy: 'happy-mood',
    neutral: 'neutral-mood',
    sad: 'sad-mood',
  };

type EntryCardProps = {
  entry: MoodEntry;
};

export default function EntryCard({ entry }: EntryCardProps) {
    const imageId = moodImageIds[entry.mood];
    const image = PlaceHolderImages.find(img => img.id === imageId);

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {format(new Date(entry.date), 'MMMM d, yyyy')}
        </CardTitle>
        {image && <Image src={image.imageUrl} alt={entry.mood} width={40} height={40} className="rounded-full" data-ai-hint={image.imageHint} />}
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
