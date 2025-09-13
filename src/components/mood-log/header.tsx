import { BookHeart } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-card/80 backdrop-blur-sm sticky top-0 z-10 border-b">
      <div className="container mx-auto px-4 py-3 flex items-center gap-3">
        <BookHeart className="text-primary size-7" />
        <h1 className="text-2xl font-bold font-headline text-foreground/90">
          Mood Log
        </h1>
      </div>
    </header>
  );
}
