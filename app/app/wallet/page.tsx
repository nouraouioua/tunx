import { Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TransferDialog } from "@/components/wallet/TransferDialog";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface TransferData {
  id: string;
  direction: "deposit" | "withdraw";
  amount: number;
  status: string;
  created_at: string;
}

export const metadata = {
  title: "Wallet | TUNX",
  description: "Manage your wallet and transfers",
};

export default async function WalletPage() {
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

  // Fetch recent transfers
  const { data: transfersData } = await supabase
    .from("transfers")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const transfers = (transfersData as TransferData[] | null) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Wallet</h1>
        <p className="text-muted-foreground mt-1">
          Manage your virtual funds
        </p>
      </div>

      {/* Balance Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Cash Balance
          </CardTitle>
          <div className="flex gap-2">
            <TransferDialog
              direction="deposit"
              currentBalance={cashBalance}
              userId={user!.id}
            />
            <TransferDialog
              direction="withdraw"
              currentBalance={cashBalance}
              userId={user!.id}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold">{formatCurrency(cashBalance)}</div>
          <p className="text-sm text-muted-foreground mt-1">
            Available for trading
          </p>
        </CardContent>
      </Card>

      {/* Transfer History */}
      <Card>
        <CardHeader>
          <CardTitle>Transfer History</CardTitle>
        </CardHeader>
        <CardContent>
          {!transfers || transfers.length === 0 ? (
            <div className="text-center py-8">
              <Wallet className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No transfers yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transfers.map((transfer) => (
                <div
                  key={transfer.id}
                  className="flex items-center justify-between py-3 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        transfer.direction === "deposit"
                          ? "bg-tunx-green/10"
                          : "bg-tunx-red/10"
                      }`}
                    >
                      {transfer.direction === "deposit" ? (
                        <ArrowDownRight className="h-5 w-5 text-tunx-green" />
                      ) : (
                        <ArrowUpRight className="h-5 w-5 text-tunx-red" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium capitalize">
                        {transfer.direction}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatDateTime(transfer.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-medium ${
                        transfer.direction === "deposit"
                          ? "text-tunx-green"
                          : "text-tunx-red"
                      }`}
                    >
                      {transfer.direction === "deposit" ? "+" : "-"}
                      {formatCurrency(transfer.amount)}
                    </p>
                    <Badge
                      variant={
                        transfer.status === "completed" ? "success" : "pending"
                      }
                    >
                      {transfer.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
