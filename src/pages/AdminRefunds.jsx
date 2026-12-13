import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import MarkRefundSentDialog from "@/components/admin/refunds/MarkRefundSentDialog";
import RefundsTable from "@/components/admin/refunds/RefundsTable";
import OrdersPager from "@/components/admin/revenue/OrdersPager";
import OrdersLoadError from "@/components/orders/list/OrdersLoadError";
import { useRefunds } from "@/hooks/useRefunds";
import { REFUND_TABS, describeOwed, describeRefundSent } from "@/lib/refunds";

const TabButton = ({ isActive, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={isActive}
    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
      isActive ? "bg-primary text-white" : "border border-border text-foreground hover:bg-surface"
    }`}
  >
    {children}
  </button>
);

const AdminRefunds = () => {
  const list = useRefunds();
  const [sending, setSending] = useState(null);
  const [notice, setNotice] = useState("");

  const openDialog = (refund) => {
    setNotice("");
    setSending(refund);
  };

  const confirmSent = async (id, reference) => {
    const response = await list.markSent(id, reference);
    setSending(null);
    setNotice(describeRefundSent(response));
  };

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 rounded-2xl border border-border/60 bg-gradient-to-r from-emerald-50 to-white p-5 pl-12 shadow-sm lg:pl-5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Refunds</h1>
          <p className="mt-1 text-sm text-muted">
            Owed to buyers when items they paid for online are cancelled. Send each one in Paystack,
            then mark it as sent here.
          </p>
          {list.pagination && (
            <p className="mt-2 text-sm font-semibold text-foreground">{describeOwed(list.owed)}</p>
          )}
        </div>

        <section className="mb-8 rounded-2xl border border-border/60 bg-white p-5 shadow-sm ring-1 ring-black/5">
          <div className="mb-4 flex gap-2">
            {REFUND_TABS.map(({ value, label }) => (
              <TabButton key={value} isActive={list.tab === value} onClick={() => list.changeTab(value)}>
                {label}
              </TabButton>
            ))}
          </div>

          <p role="status" className={notice ? "mb-4 text-sm text-green-700" : "sr-only"}>
            {notice}
          </p>
          <OrdersLoadError message={list.error} onRetry={list.reload} />

          {!list.error && (
            <RefundsTable refunds={list.refunds} tab={list.tab} loading={list.loading} onSend={openDialog} />
          )}
          {!list.error && list.pagination && (
            <OrdersPager
              pagination={list.pagination}
              onPrevious={list.previousPage}
              onNext={list.nextPage}
            />
          )}
        </section>
      </main>

      {sending && (
        <MarkRefundSentDialog refund={sending} onConfirm={confirmSent} onCancel={() => setSending(null)} />
      )}
    </AdminLayout>
  );
};

export default AdminRefunds;
