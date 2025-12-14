import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  PortfolioCards,
  PortfolioCardsSkeleton,
} from "@/components/portfolio/PortfolioCards";
import {
  HoldingsList,
  HoldingsListSkeleton,
} from "@/components/portfolio/HoldingsList";

export const metadata = {
  title: "Portfolio | TUNX",
  description: "View your portfolio and holdings",
};

async function PortfolioContent() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch user's cash balance
  const { data: balanceData } = await supabase
    .from("balances")
    .select("amount")
    .eq("user_id", user!.id)
    .eq("asset", "USD")
    .single();

  const cashBalance = (balanceData as { amount: number } | null)?.amount || 0;

  // Fetch user's holdings
  const { data: holdingsData } = await supabase
    .from("holdings")
    .select("symbol, quantity, avg_cost")
    .eq("user_id", user!.id);

  // Fetch current market prices
  const { data: marketsData } = await supabase.from("markets").select("*");

  type MarketData = { symbol: string; name: string; price: number; change_24h: number };
  type HoldingData = { symbol: string; quantity: number; avg_cost: number };

  const marketsMap = new Map(
    ((marketsData as MarketData[] | null) || []).map((m) => [m.symbol, m])
  );

  // Calculate holdings with current values
  const holdings =
    ((holdingsData as HoldingData[] | null) || []).map((holding) => {
      const market = marketsMap.get(holding.symbol);
      const currentPrice = market?.price || 0;
      const value = holding.quantity * currentPrice;
      const cost = holding.quantity * holding.avg_cost;
      const pnl = value - cost;
      const pnlPercent = cost > 0 ? (pnl / cost) * 100 : 0;

      return {
        symbol: holding.symbol,
        name: market?.name || holding.symbol,
        quantity: holding.quantity,
        avgCost: holding.avg_cost,
        currentPrice,
        value,
        pnl,
        pnlPercent,
      };
    }) || [];

  // Calculate totals
  const cryptoValue = holdings.reduce((sum, h) => sum + h.value, 0);
  const totalBalance = cashBalance + cryptoValue;

  // Calculate today's change (simplified - using 24h change as proxy)
  const todayChange = holdings.reduce((sum, h) => {
    const market = marketsMap.get(h.symbol);
    if (!market) return sum;
    const changeValue = h.value * (market.change_24h / 100);
    return sum + changeValue;
  }, 0);

  const todayChangePercent =
    totalBalance > 0 ? (todayChange / (totalBalance - todayChange)) * 100 : 0;

  return (
    <>
      <PortfolioCards
        totalBalance={totalBalance}
        todayChange={todayChange}
        todayChangePercent={todayChangePercent}
        cashBalance={cashBalance}
        cryptoValue={cryptoValue}
      />
      <HoldingsList holdings={holdings} />
    </>
  );
}

export default function PortfolioPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Portfolio</h1>
        <p className="text-muted-foreground mt-1">
          Track your holdings and performance
        </p>
      </div>

      <Suspense
        fallback={
          <>
            <PortfolioCardsSkeleton />
            <HoldingsListSkeleton />
          </>
        }
      >
        <PortfolioContent />
      </Suspense>
    </div>
  );
}
