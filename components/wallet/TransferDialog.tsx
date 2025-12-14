"use client";

import * as React from "react";
import { Loader2, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface TransferDialogProps {
  direction: "deposit" | "withdraw";
  currentBalance: number;
  userId: string;
}

export function TransferDialog({
  direction,
  currentBalance,
  userId,
}: TransferDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [amount, setAmount] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const { toast } = useToast();
  const supabase = createClient();
  const router = useRouter();

  const isDeposit = direction === "deposit";
  const parsedAmount = parseFloat(amount) || 0;
  
  const canSubmit = isDeposit
    ? parsedAmount > 0
    : parsedAmount > 0 && parsedAmount <= currentBalance;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);

    try {
      // Create transfer record
      const { error: transferError } = await supabase.from("transfers").insert({
        user_id: userId,
        asset: "USD",
        amount: parsedAmount,
        direction,
        status: "completed",
        completed_at: new Date().toISOString(),
      });

      if (transferError) throw transferError;

      // Update balance
      const newBalance = isDeposit
        ? currentBalance + parsedAmount
        : currentBalance - parsedAmount;

      const { error: balanceError } = await supabase
        .from("balances")
        .update({ amount: newBalance, updated_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("asset", "USD");

      if (balanceError) throw balanceError;

      toast({
        title: `${isDeposit ? "Deposit" : "Withdrawal"} complete`,
        description: `${formatCurrency(parsedAmount)} has been ${isDeposit ? "added to" : "removed from"} your account.`,
        variant: "success",
      });

      setOpen(false);
      setAmount("");
      router.refresh();
    } catch (error) {
      toast({
        title: "Transfer failed",
        description: "There was an error processing your transfer.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={isDeposit ? "default" : "outline"}>
          {isDeposit ? (
            <Plus className="mr-2 h-4 w-4" />
          ) : (
            <Minus className="mr-2 h-4 w-4" />
          )}
          {isDeposit ? "Deposit" : "Withdraw"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isDeposit ? "Deposit Funds" : "Withdraw Funds"}
          </DialogTitle>
          <DialogDescription>
            {isDeposit
              ? "Add virtual funds to your paper trading account."
              : "Remove funds from your paper trading account."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (USD)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              {!isDeposit && (
                <p className="text-xs text-muted-foreground">
                  Available: {formatCurrency(currentBalance)}
                </p>
              )}
            </div>

            {/* Quick amounts */}
            <div className="flex gap-2">
              {(isDeposit ? [1000, 5000, 10000] : [100, 500, 1000]).map(
                (preset) => (
                  <Button
                    key={preset}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setAmount(preset.toString())}
                    disabled={!isDeposit && preset > currentBalance}
                  >
                    {formatCurrency(preset)}
                  </Button>
                )
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit || loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isDeposit ? "Deposit" : "Withdraw"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
