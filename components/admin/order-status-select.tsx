import { updateOrderRequestStatus } from "@/app/admin/actions";
import { StatusSelect } from "@/components/admin/status-select";
import { orderRequestStatuses, type OrderRequestStatus } from "@/lib/order-requests";

type OrderStatusSelectProps = {
  orderId: string;
  initialStatus: OrderRequestStatus;
};

export function OrderStatusSelect({ orderId, initialStatus }: OrderStatusSelectProps) {
  return (
    <StatusSelect
      id={orderId}
      idPrefix="order-status"
      ariaLabel="Order request status"
      initialStatus={initialStatus}
      statuses={orderRequestStatuses}
      updateStatus={updateOrderRequestStatus}
    />
  );
}
