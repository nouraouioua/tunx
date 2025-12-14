"use client";

import * as React from "react";
import { TrendingUp, TrendingDown, Wallet, PieChart, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

interface PortfolioCardsProps {
  totalBalance: number;
  todayChange: number;
  todayChangePercent: number;
  cashBalance: number;
  cryptoValue: number;
}

export function PortfolioCards({
  totalBalance,
  todayChange,
  todayChangePercent,
  cashBalance,
  cryptoValue,
}: PortfolioCardsProps) {
  const isPositive = todayChange >= 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Total Balance */}
      <Card className="col-span-full md:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Balance
          </CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">
            {formatCurrency(totalBalance)}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div
              className={cn(
                "flex items-center gap-1 text-sm font-medium",
                isPositive ? "text-tunx-green" : "text-tunx-red"
              )}
            >
              {isPositive ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
              {formatCurrency(Math.abs(todayChange))}
            </div>
            <span
              className={cn(
                "text-sm",
                isPositive ? "text-tunx-green" : "text-tunx-red"
              )}
            >
              ({formatPercent(todayChangePercent)})
            </span>
            <span className="text-sm text-muted-foreground">today</span>
          </div>
        </CardContent>
      </Card>

      {/* Cash Balance */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Cash Balance
          </CardTitle>
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">$</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(cashBalance)}</div>
          <p className="text-xs text-muted-foreground mt-1">Available to trade</p>
        </CardContent>
      </Card>

      {/* Crypto Value */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Crypto Value
          </CardTitle>
          <PieChart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(cryptoValue)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {totalBalance > 0
              ? `${((cryptoValue / totalBalance) * 100).toFixed(1)}% of portfolio`
              : "No holdings"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function PortfolioCardsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="col-span-full md:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-32 mt-2" />
        </CardContent>
      </Card>
      {[1, 2].map((i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3 w-24 mt-2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
