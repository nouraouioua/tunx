import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { MarketsTable, MarketsTableSkeleton } from "@/components/markets/MarketsTable";

export const metadata = {
  title: "Markets | TUNX",
  description: "Browse and trade cryptocurrencies",
};

async function MarketsContent() {
  const supabase = await createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch markets
  const { data: markets } = await supabase
    .from("markets")
    .select("*")
    .order("market_cap", { ascending: false });

  // Fetch user's watchlist
  const { data: watchlistData } = await supabase
    .from("watchlists")
    .select("symbol")
    .eq("user_id", user!.id);

  const watchlist = (watchlistData as { symbol: string }[] | null)?.map((w) => w.symbol) || [];

  return (
    <MarketsTable
      initialMarkets={(markets as any[]) || []}
      watchlist={watchlist}
      userId={user!.id}
    />
  );
}

export default function MarketsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Markets</h1>
        <p className="text-muted-foreground mt-1">
          Browse and trade cryptocurrencies
        </p>
      </div>

      <Suspense fallback={<MarketsTableSkeleton />}>
        <MarketsContent />
      </Suspense>
    </div>
  );
}
