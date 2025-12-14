"use client";

import * as React from "react";
import Link from "next/link";
import { TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatCurrency, formatPercent, formatNumber } from "@/lib/utils";

interface Holding {
  symbol: string;
  name: string;
  quantity: number;
  avgCost: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercent: number;
}

interface HoldingsListProps {
  holdings: Holding[];
}

export function HoldingsList({ holdings }: HoldingsListProps) {
  if (holdings.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-1">No holdings yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start building your portfolio by making your first trade.
            </p>
            <Link href="/app/markets">
              <Button>
                Browse markets
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Holdings</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="py-3 px-6 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Asset
                </th>
                <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Price
                </th>
                <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground hidden sm:table-cell">
                  Quantity
                </th>
                <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Value
                </th>
                <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  P&L
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {holdings.map((holding) => (
                <tr
                  key={holding.symbol}
                  className="hover:bg-muted/50 transition-colors"
                >
                  <td className="py-4 px-6">
                    <Link
                      href={`/app/trade/${holding.symbol}`}
                      className="flex items-center gap-3 hover:underline"
                    >
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                        {holding.symbol.split("-")[0].slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-medium">{holding.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {holding.symbol.split("-")[0]}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className="py-4 px-6 text-right font-medium">
                    {formatCurrency(holding.currentPrice, {
                      minimumFractionDigits: holding.currentPrice < 1 ? 4 : 2,
                      maximumFractionDigits: holding.currentPrice < 1 ? 4 : 2,
                    })}
                  </td>
                  <td className="py-4 px-6 text-right text-muted-foreground hidden sm:table-cell">
                    {formatNumber(holding.quantity, { maximumFractionDigits: 8 })}
                  </td>
                  <td className="py-4 px-6 text-right font-medium">
                    {formatCurrency(holding.value)}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div
                      className={cn(
                        "flex flex-col items-end",
                        holding.pnl >= 0 ? "text-tunx-green" : "text-tunx-red"
                      )}
                    >
                      <div className="flex items-center gap-1 font-medium">
                        {holding.pnl >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {formatCurrency(Math.abs(holding.pnl))}
                      </div>
                      <div className="text-xs">
                        {formatPercent(holding.pnlPercent)}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export function HoldingsListSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-24" />
      </CardHeader>
      <CardContent className="p-0">
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
              <div className="flex items-center gap-8">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
