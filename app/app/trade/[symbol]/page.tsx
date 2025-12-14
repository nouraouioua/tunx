import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, TrendingUp, TrendingDown, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TradeTicket } from "@/components/trade/TradeTicket";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

interface MarketData {
  symbol: string;
  name: string;
  base: string;
  quote: string;
  price: number;
  change_24h: number;
  volume_24h: number;
  market_cap: number;
  icon_url: string | null;
}

interface TradePageProps {
  params: { symbol: string };
}

export async function generateMetadata({ params }: TradePageProps) {
  return {
    title: `Trade ${params.symbol} | TUNX`,
    description: `Buy and sell ${params.symbol}`,
  };
}

export default async function TradePage({ params }: TradePageProps) {
  const supabase = await createClient();
  const symbol = decodeURIComponent(params.symbol);

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch market data
  const { data: marketData } = await supabase
    .from("markets")
    .select("*")
    .eq("symbol", symbol)
    .single();

  const market = marketData as MarketData | null;

  if (!market) {
    notFound();
  }

  // Fetch user's cash balance
  const { data: balanceData } = await supabase
    .from("balances")
    .select("amount")
    .eq("user_id", user!.id)
    .eq("asset", "USD")
    .single();

  const cashBalance = (balanceData as { amount: number } | null)?.amount || 0;

  // Fetch user's holding for this symbol
  const { data: holdingData } = await supabase
    .from("holdings")
    .select("quantity, avg_cost")
    .eq("user_id", user!.id)
    .eq("symbol", symbol)
    .single();

  const holdingTyped = holdingData as { quantity: number; avg_cost: number } | null;
  const holding = holdingTyped
    ? { quantity: holdingTyped.quantity, avgCost: holdingTyped.avg_cost }
    : null;

  // Check if in watchlist
  const { data: watchlistItem } = await supabase
    .from("watchlists")
    .select("id")
    .eq("user_id", user!.id)
    .eq("symbol", symbol)
    .single();

  const isWatched = !!(watchlistItem as { id: string } | null);

  const isPositive = market.change_24h >= 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <Link
            href="/app/markets"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Markets
          </Link>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
              {market.base.slice(0, 2)}
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{market.name}</h1>
              <p className="text-muted-foreground">{market.symbol}</p>
            </div>
          </div>
        </div>
        <Button variant="outline" size="icon">
          <Star
            className={cn(
              "h-5 w-5",
              isWatched && "fill-tunx-yellow text-tunx-yellow"
            )}
          />
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Price Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Price Card */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-bold">
                  {formatCurrency(market.price, {
                    minimumFractionDigits: market.price < 1 ? 4 : 2,
                    maximumFractionDigits: market.price < 1 ? 4 : 2,
                  })}
                </span>
                <div
                  className={cn(
                    "flex items-center gap-1 text-lg font-medium",
                    isPositive ? "text-tunx-green" : "text-tunx-red"
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="h-5 w-5" />
                  ) : (
                    <TrendingDown className="h-5 w-5" />
                  )}
                  {formatPercent(market.change_24h)}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-1">24h change</p>
            </CardContent>
          </Card>

          {/* Market Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Market Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Market Cap</p>
                  <p className="text-lg font-medium">
                    {market.market_cap
                      ? formatCurrency(market.market_cap, { compact: true })
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">24h Volume</p>
                  <p className="text-lg font-medium">
                    {market.volume_24h
                      ? formatCurrency(market.volume_24h, { compact: true })
                      : "—"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Your Position */}
          {holding && (
            <Card>
              <CardHeader>
                <CardTitle>Your Position</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Quantity</p>
                    <p className="text-lg font-medium">
                      {holding.quantity.toFixed(8)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Cost</p>
                    <p className="text-lg font-medium">
                      {formatCurrency(holding.avgCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Value</p>
                    <p className="text-lg font-medium">
                      {formatCurrency(holding.quantity * market.price)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">P&L</p>
                    {(() => {
                      const pnl =
                        holding.quantity * market.price -
                        holding.quantity * holding.avgCost;
                      const pnlPercent =
                        ((market.price - holding.avgCost) / holding.avgCost) *
                        100;
                      return (
                        <p
                          className={cn(
                            "text-lg font-medium",
                            pnl >= 0 ? "text-tunx-green" : "text-tunx-red"
                          )}
                        >
                          {formatCurrency(pnl)} ({formatPercent(pnlPercent)})
                        </p>
                      );
                    })()}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Trade Ticket */}
        <div>
          <TradeTicket
            symbol={market.symbol}
            name={market.name}
            currentPrice={market.price}
            cashBalance={cashBalance}
            holding={holding}
            userId={user!.id}
          />
        </div>
      </div>
    </div>
  );
}
