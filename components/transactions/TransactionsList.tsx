"use client";

import * as React from "react";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";

interface Order {
  id: string;
  symbol: string;
  side: "buy" | "sell";
  type: string;
  quantity: number;
  price: number | null;
  total: number;
  status: "pending" | "filled" | "cancelled" | "failed";
  created_at: string;
}

interface TransactionsListProps {
  orders: Order[];
}

const statusColors: Record<string, "success" | "pending" | "destructive" | "secondary"> = {
  filled: "success",
  pending: "pending",
  cancelled: "secondary",
  failed: "destructive",
};

export function TransactionsList({ orders }: TransactionsListProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilters, setStatusFilters] = React.useState<Set<string>>(
    new Set(["filled", "pending", "cancelled", "failed"])
  );
  const [sideFilters, setSideFilters] = React.useState<Set<string>>(
    new Set(["buy", "sell"])
  );

  const filteredOrders = React.useMemo(() => {
    return orders.filter((order) => {
      // Search filter
      if (
        searchQuery &&
        !order.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      // Status filter
      if (!statusFilters.has(order.status)) {
        return false;
      }
      // Side filter
      if (!sideFilters.has(order.side)) {
        return false;
      }
      return true;
    });
  }, [orders, searchQuery, statusFilters, sideFilters]);

  const toggleStatusFilter = (status: string) => {
    setStatusFilters((prev) => {
      const next = new Set(prev);
      if (next.has(status)) {
        next.delete(status);
      } else {
        next.add(status);
      }
      return next;
    });
  };

  const toggleSideFilter = (side: string) => {
    setSideFilters((prev) => {
      const next = new Set(prev);
      if (next.has(side)) {
        next.delete(side);
      } else {
        next.add(side);
      }
      return next;
    });
  };

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Filter className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-1">No transactions yet</h3>
            <p className="text-sm text-muted-foreground">
              Your trading history will appear here.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            type="search"
            placeholder="Search by symbol..."
            icon={<Search className="h-4 w-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Status
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["filled", "pending", "cancelled", "failed"].map((status) => (
                <DropdownMenuCheckboxItem
                  key={status}
                  checked={statusFilters.has(status)}
                  onCheckedChange={() => toggleStatusFilter(status)}
                  className="capitalize"
                >
                  {status}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Side
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["buy", "sell"].map((side) => (
                <DropdownMenuCheckboxItem
                  key={side}
                  checked={sideFilters.has(side)}
                  onCheckedChange={() => toggleSideFilter(side)}
                  className="capitalize"
                >
                  {side}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-3 px-6 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Date
                  </th>
                  <th className="py-3 px-6 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Asset
                  </th>
                  <th className="py-3 px-6 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Type
                  </th>
                  <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Quantity
                  </th>
                  <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Price
                  </th>
                  <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Total
                  </th>
                  <th className="py-3 px-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground">
                      No transactions match your filters
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                      <td className="py-4 px-6 text-sm text-muted-foreground">
                        {formatDateTime(order.created_at)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                            {order.symbol.split("-")[0].slice(0, 2)}
                          </div>
                          <span className="font-medium">{order.symbol}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={cn(
                            "font-medium capitalize",
                            order.side === "buy"
                              ? "text-tunx-green"
                              : "text-tunx-red"
                          )}
                        >
                          {order.side}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {order.quantity.toFixed(8)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {order.price ? formatCurrency(order.price) : "Market"}
                      </td>
                      <td className="py-4 px-6 text-right font-medium">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Badge variant={statusColors[order.status]} className="capitalize">
                          {order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function TransactionsListSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
