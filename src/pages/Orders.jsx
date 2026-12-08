import { useAuth } from "@/context/useAuth";
import { useOrdersPage } from "@/hooks/useOrdersPage";
import { usePaymentVerification } from "@/hooks/usePaymentVerification";
import FarmerOrdersView from "@/components/orders/list/FarmerOrdersView";
import BuyerOrdersView from "@/components/orders/list/BuyerOrdersView";

export default function Orders() {
  const { user } = useAuth();
  const role = String(user?.role || "BUYER").toUpperCase();
  const list = useOrdersPage(role);
  const payment = usePaymentVerification({ enabled: role === "BUYER", fetchOrders: list.fetchOrders });

  if (role === "FARMER") return <FarmerOrdersView list={list} role={role} sellerId={user?.id} />;

  return (
    <BuyerOrdersView
      list={list}
      role={role}
      paymentNotice={payment.notice}
      onDismissPaymentNotice={payment.dismiss}
    />
  );
}
