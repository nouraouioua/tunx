"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Star, TrendingUp, TrendingDown, Search } from "lucide-react";
import type { Database } from "@/lib/types/database";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SubTabs } from "@/components/shell/SubTabs";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";

type Market = Database["public"]["Tables"]["markets"]["Row"];

interface MarketsTableProps {
  initialMarkets: Market[];
  watchlist: string[];
  userId: string;
}

type SortKey = "name" | "price" | "change_24h" | "market_cap";
type SortDirection = "asc" | "desc";

const tabs = [
  { id: "all", label: "All" },
  { id: "watchlist", label: "Watchlist" },
  { id: "gainers", label: "Gainers" },
  { id: "losers", label: "Losers" },
];

export function MarketsTable({ initialMarkets, watchlist: initialWatchlist, userId }: MarketsTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const supabase = createClient();

  const [markets] = React.useState(initialMarkets);
  const [watchlist, setWatchlist] = React.useState<Set<string>>(new Set(initialWatchlist));
  const [activeTab, setActiveTab] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState(searchParams.get("search") || "");
  const [sortKey, setSortKey] = React.useState<SortKey>("market_cap");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("desc");
  const [loading, setLoading] = React.useState<string | null>(null);

  // Filter and sort markets
  const filteredMarkets = React.useMemo(() => {
    let result = [...markets];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(query) ||
          m.symbol.toLowerCase().includes(query) ||
          m.base.toLowerCase().includes(query)
      );
    }

    // Apply tab filter
    switch (activeTab) {
      case "watchlist":
        result = result.filter((m) => watchlist.has(m.symbol));
        break;
      case "gainers":
        result = result.filter((m) => m.change_24h > 0);
        break;
      case "losers":
        result = result.filter((m) => m.change_24h < 0);
        break;
    }

    // Apply sorting
    result.sort((a, b) => {
      let aVal: number | string;
      let bVal: number | string;

      switch (sortKey) {
        case "name":
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case "price":
          aVal = a.price;
          bVal = b.price;
          break;
        case "change_24h":
          aVal = a.change_24h;
          bVal = b.change_24h;
          break;
        case "market_cap":
          aVal = a.market_cap || 0;
          bVal = b.market_cap || 0;
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [markets, searchQuery, activeTab, watchlist, sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  };

  const toggleWatchlist = async (symbol: string) => {
    setLoading(symbol);
    const isWatched = watchlist.has(symbol);

    try {
      if (isWatched) {
        await supabase
          .from("watchlists")
          .delete()
          .eq("user_id", userId)
          .eq("symbol", symbol);

        setWatchlist((prev) => {
          const next = new Set(prev);
          next.delete(symbol);
          return next;
        });

        toast({
          title: "Removed from watchlist",
          description: `${symbol} has been removed from your watchlist.`,
        });
      } else {
        await supabase.from("watchlists").insert({
          user_id: userId,
          symbol,
        } as Database["public"]["Tables"]["watchlists"]["Insert"]);

        setWatchlist((prev) => new Set(prev).add(symbol));

        toast({
          title: "Added to watchlist",
          description: `${symbol} has been added to your watchlist.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update watchlist",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  const SortableHeader = ({
    label,
    sortKeyValue,
    className,
  }: {
    label: string;
    sortKeyValue: SortKey;
    className?: string;
  }) => (
    <button
      onClick={() => handleSort(sortKeyValue)}
      className={cn(
        "flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors",
        className
      )}
    >
      {label}
      <ArrowUpDown
        className={cn(
          "h-3 w-3",
          sortKey === sortKeyValue && "text-primary"
        )}
      />
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Search and Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SubTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        <div className="w-full sm:w-64">
          <Input
            type="search"
            placeholder="Search markets..."
            icon={<Search className="h-4 w-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="py-3 px-4 text-left text-xs font-medium uppercase tracking-wider w-10">
                  <span className="sr-only">Watchlist</span>
                </th>
                <th className="py-3 px-4 text-left text-xs font-medium uppercase tracking-wider">
                  <SortableHeader label="Name" sortKeyValue="name" />
                </th>
                <th className="py-3 px-4 text-right text-xs font-medium uppercase tracking-wider">
                  <SortableHeader label="Price" sortKeyValue="price" className="justify-end" />
                </th>
                <th className="py-3 px-4 text-right text-xs font-medium uppercase tracking-wider">
                  <SortableHeader label="24h %" sortKeyValue="change_24h" className="justify-end" />
                </th>
                <th className="py-3 px-4 text-right text-xs font-medium uppercase tracking-wider hidden md:table-cell">
                  <SortableHeader label="Market Cap" sortKeyValue="market_cap" className="justify-end" />
                </th>
                <th className="py-3 px-4 text-right text-xs font-medium uppercase tracking-wider">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredMarkets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      {activeTab === "watchlist" ? (
                        <>
                          <Star className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">Your watchlist is empty</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setActiveTab("all")}
                          >
                            Browse markets
                          </Button>
                        </>
                      ) : (
                        <>
                          <Search className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">No markets found</p>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredMarkets.map((market) => (
                  <tr
                    key={market.symbol}
                    className="group hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => router.push(`/app/trade/${market.symbol}`)}
                  >
                    <td className="py-4 px-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(market.symbol);
                        }}
                        disabled={loading === market.symbol}
                        className="p-1 rounded hover:bg-secondary transition-colors"
                      >
                        <Star
                          className={cn(
                            "h-4 w-4 transition-colors",
                            watchlist.has(market.symbol)
                              ? "fill-tunx-yellow text-tunx-yellow"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        />
                      </button>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                          {market.base.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-medium">{market.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {market.base}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-medium">
                      {formatCurrency(market.price, {
                        minimumFractionDigits: market.price < 1 ? 4 : 2,
                        maximumFractionDigits: market.price < 1 ? 4 : 2,
                      })}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div
                        className={cn(
                          "inline-flex items-center gap-1 font-medium",
                          market.change_24h >= 0 ? "text-tunx-green" : "text-tunx-red"
                        )}
                      >
                        {market.change_24h >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {formatPercent(market.change_24h)}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right hidden md:table-cell text-muted-foreground">
                      {market.market_cap
                        ? formatCurrency(market.market_cap, { compact: true })
                        : "—"}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/app/trade/${market.symbol}`);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Trade
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function MarketsTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-20" />
          ))}
        </div>
        <Skeleton className="h-10 w-64" />
      </div>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-4 space-y-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
              <div className="flex items-center gap-8">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20 hidden md:block" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
