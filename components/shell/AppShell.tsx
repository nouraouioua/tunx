import { TopNav } from "./TopNav";

interface AppShellProps {
  children: React.ReactNode;
  user?: {
    email?: string;
    display_name?: string;
    avatar_url?: string;
  } | null;
}

export function AppShell({ children, user }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <TopNav user={user} />
      <main className="container mx-auto max-w-7xl px-4 md:px-6 py-6">
        {children}
      </main>
    </div>
  );
}
