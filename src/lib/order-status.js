// How an order's status reads to the customer
const LABELS = {
    pending: "Received",
    pending_approval: "Waiting for my OK",
    paid: "Confirmed",
    processing: "Being made",
    completed: "Complete",
    cancelled: "Cancelled",
    failed: "Payment didn't go through",
}
export const orderStatusLabel = (status) => LABELS[status] || String(status || "").replace(/_/g, " ")
