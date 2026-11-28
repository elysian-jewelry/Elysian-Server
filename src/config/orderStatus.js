// Where an order is in its life. Every order starts Pending; the admin Orders
// page then marks it Completed or Cancelled, and either of those is final.
//
// Shipped and Delivered stay valid so that any order already stored with one
// still loads, but nothing sets them any more.
export const ORDER_STATUSES = {
  PENDING: "Pending",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_VALUES = Object.values(ORDER_STATUSES);

/**
 * The statuses an order may move to from each status. A status that isn't a
 * key here is final. The admin route enforces this atomically (the update
 * only matches an order still in an allowed "from" status), so two admins
 * acting on the same order at once can't both change it.
 */
export const ORDER_STATUS_TRANSITIONS = {
  [ORDER_STATUSES.PENDING]: [ORDER_STATUSES.COMPLETED, ORDER_STATUSES.CANCELLED],
};

/** Where an order in `status` may go next ([] when it is final). */
export const nextStatusesOf = (status) => ORDER_STATUS_TRANSITIONS[status] || [];

/** The statuses an order must be in to be moved to `target`. */
export const statusesThatCanBecome = (target) =>
  Object.entries(ORDER_STATUS_TRANSITIONS)
    .filter(([, next]) => next.includes(target))
    .map(([from]) => from);

/** Every status the admin can choose on the Orders page. */
export const ADMIN_SETTABLE_STATUSES = [
  ...new Set(Object.values(ORDER_STATUS_TRANSITIONS).flat()),
];
