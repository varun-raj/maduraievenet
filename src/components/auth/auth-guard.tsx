
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

type AuthGuardProps = {
    children: React.ReactNode;
};

export default function AuthGuard({ children }: AuthGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
        <div className="flex flex-col min-h-screen">
             <header className="bg-card/80 backdrop-blur-sm sticky top-0 z-10 border-b">
                <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-3">
                    <Skeleton className="h-8 w-40" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                </div>
            </header>
            <main className="flex-1 container mx-auto py-4 px-2 sm:px-4 md:py-8">
                <div className="space-y-8">
                    <Skeleton className="h-96 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </main>
        </div>
    );
  }

  return <>{children}</>;
}
