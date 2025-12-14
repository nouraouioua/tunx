import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  TransactionsList,
  TransactionsListSkeleton,
} from "@/components/transactions/TransactionsList";

export const metadata = {
  title: "Transactions | TUNX",
  description: "View your trading history",
};

async function TransactionsContent() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch user's orders
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return <TransactionsList orders={orders || []} />;
}

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground mt-1">
          View your complete trading history
        </p>
      </div>

      <Suspense fallback={<TransactionsListSkeleton />}>
        <TransactionsContent />
      </Suspense>
    </div>
  );
}
