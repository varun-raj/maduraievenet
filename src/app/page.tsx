import AuthGuard from '@/components/auth/auth-guard';
import Header from '@/components/mood-log/header';
import MainView from '@/components/mood-log/main-view';

export default function Home() {
  return (
    <AuthGuard>
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <main className="flex-1 container mx-auto py-4 px-2 sm:px-4 md:py-8">
          <MainView />
        </main>
      </div>
    </AuthGuard>
  );
}
