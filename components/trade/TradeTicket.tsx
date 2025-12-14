"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";

interface TradeTicketProps {
  symbol: string;
  name: string;
  currentPrice: number;
  cashBalance: number;
  holding: {
    quantity: number;
    avgCost: number;
  } | null;
  userId: string;
}

export function TradeTicket({
  symbol,
  name,
  currentPrice,
  cashBalance,
  holding,
  userId,
}: TradeTicketProps) {
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  const [side, setSide] = React.useState<"buy" | "sell">("buy");
  const [amount, setAmount] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const parsedAmount = parseFloat(amount) || 0;
  const isBuy = side === "buy";

  // Calculate order details
  const quantity = isBuy
    ? parsedAmount / currentPrice
    : parsedAmount;
  
  const total = isBuy
    ? parsedAmount
    : parsedAmount * currentPrice;

  const maxBuy = cashBalance / currentPrice;
  const maxSell = holding?.quantity || 0;

  const canTrade = isBuy
    ? parsedAmount > 0 && parsedAmount <= cashBalance
    : parsedAmount > 0 && parsedAmount <= maxSell;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canTrade) return;

    setLoading(true);

    try {
      // Create the order
      const orderQuantity = isBuy ? quantity : parsedAmount;
      const orderTotal = isBuy ? parsedAmount : total;

      const { error: orderError } = await supabase.from("orders").insert({
        user_id: userId,
        symbol,
        side,
        type: "market",
        quantity: orderQuantity,
        price: currentPrice,
        total: orderTotal,
        status: "filled",
        filled_at: new Date().toISOString(),
      });

      if (orderError) throw orderError;

      // Update balance
      const newBalance = isBuy
        ? cashBalance - orderTotal
        : cashBalance + orderTotal;

      const { error: balanceError } = await supabase
        .from("balances")
        .update({ amount: newBalance, updated_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("asset", "USD");

      if (balanceError) throw balanceError;

      // Update holdings
      if (isBuy) {
        if (holding) {
          // Update existing holding
          const newQuantity = holding.quantity + orderQuantity;
          const newAvgCost =
            (holding.quantity * holding.avgCost + orderTotal) / newQuantity;

          await supabase
            .from("holdings")
            .update({
              quantity: newQuantity,
              avg_cost: newAvgCost,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", userId)
            .eq("symbol", symbol);
        } else {
          // Create new holding
          await supabase.from("holdings").insert({
            user_id: userId,
            symbol,
            quantity: orderQuantity,
            avg_cost: currentPrice,
          });
        }
      } else {
        // Sell
        const newQuantity = (holding?.quantity || 0) - orderQuantity;
        if (newQuantity <= 0) {
          // Remove holding
          await supabase
            .from("holdings")
            .delete()
            .eq("user_id", userId)
            .eq("symbol", symbol);
        } else {
          // Update holding
          await supabase
            .from("holdings")
            .update({
              quantity: newQuantity,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", userId)
            .eq("symbol", symbol);
        }
      }

      toast({
        title: "Order filled!",
        description: `${isBuy ? "Bought" : "Sold"} ${orderQuantity.toFixed(8)} ${symbol.split("-")[0]} for ${formatCurrency(orderTotal)}`,
        variant: "success",
      });

      setAmount("");
      router.refresh();
    } catch (error) {
      toast({
        title: "Order failed",
        description: "There was an error processing your order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const setPercentage = (percent: number) => {
    if (isBuy) {
      setAmount((cashBalance * percent).toFixed(2));
    } else {
      setAmount(((holding?.quantity || 0) * percent).toFixed(8));
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle>Trade {name}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {/* Buy/Sell Tabs */}
          <Tabs value={side} onValueChange={(v) => setSide(v as "buy" | "sell")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="buy" className="data-[state=active]:bg-tunx-green data-[state=active]:text-white">
                Buy
              </TabsTrigger>
              <TabsTrigger value="sell" className="data-[state=active]:bg-tunx-red data-[state=active]:text-white">
                Sell
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount">
              {isBuy ? "Amount (USD)" : "Quantity"}
            </Label>
            <Input
              id="amount"
              type="number"
              step="any"
              min="0"
              placeholder={isBuy ? "0.00" : "0.00000000"}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-lg"
            />
            <div className="flex gap-2">
              {[0.25, 0.5, 0.75, 1].map((percent) => (
                <Button
                  key={percent}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setPercentage(percent)}
                >
                  {percent * 100}%
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {isBuy
                ? `Available: ${formatCurrency(cashBalance)}`
                : `Available: ${(holding?.quantity || 0).toFixed(8)} ${symbol.split("-")[0]}`}
            </p>
          </div>

          {/* Order Preview */}
          {parsedAmount > 0 && (
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Price</span>
                <span>{formatCurrency(currentPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {isBuy ? "You'll receive" : "Quantity"}
                </span>
                <span>
                  {isBuy
                    ? `~${quantity.toFixed(8)} ${symbol.split("-")[0]}`
                    : `${parsedAmount.toFixed(8)} ${symbol.split("-")[0]}`}
                </span>
              </div>
              <div className="flex justify-between font-medium pt-2 border-t border-border">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          )}

          {/* Validation Message */}
          {parsedAmount > 0 && !canTrade && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span>
                {isBuy
                  ? "Insufficient funds"
                  : "Insufficient holdings"}
              </span>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button
            type="submit"
            className={cn(
              "w-full",
              isBuy
                ? "bg-tunx-green hover:bg-tunx-green/90"
                : "bg-tunx-red hover:bg-tunx-red/90"
            )}
            disabled={!canTrade || loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isBuy ? "Buy" : "Sell"} {symbol.split("-")[0]}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
