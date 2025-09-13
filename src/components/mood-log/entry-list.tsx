import type { MoodEntry } from '@/lib/types';
import EntryCard from './entry-card';

type EntryListProps = {
  entries: MoodEntry[];
};

export default function EntryList({ entries }: EntryListProps) {
  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (sortedEntries.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">You have no entries yet.</p>
        <p className="text-sm text-muted-foreground/80">Start by adding your mood for today!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold font-headline">Past Entries</h2>
      {sortedEntries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
