import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/shell/AppShell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect("/signin");
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", user.id)
    .single();

  const profileData = profile as { display_name: string | null; avatar_url: string | null } | null;

  return (
    <AppShell
      user={{
        email: user.email,
        display_name: profileData?.display_name ?? undefined,
        avatar_url: profileData?.avatar_url ?? undefined,
      }}
    >
      {children}
    </AppShell>
  );
}
