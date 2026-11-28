// The admin Orders page: every order, newest first, searchable, and the one
// action an admin takes on an order — marking a pending order Completed or
// Cancelled (config/orderStatus.js). Cancelling returns its items to stock.
//
// Mounted under /admin behind requireAdmin (routes/routes.js), so everything
// here is admin-only. Query and body shapes are checked by
// validation/adminOrder.validation.js before these handlers run.

import mongoose from "mongoose";
import Order from "../models/order.js";
import OrderItem from "../models/orderItem.js";
import User from "../models/user.js";
import Product from "../models/product.js";
import ProductVariant from "../models/productVariant.js";
import { formatOrderAddress } from "../utils/address.js";
import { orderOptionsText } from "../utils/orderOptions.js";
import { toPiastres, toPounds } from "../utils/pricing.js";
import { PAYMENT_METHODS } from "../config/payment.js";
import {
  ORDER_STATUSES,
  ORDER_STATUS_VALUES,
  nextStatusesOf,
  statusesThatCanBecome,
} from "../config/orderStatus.js";

const ORDERS_PAGE_SIZE = 25;
const OBJECT_ID = /^[0-9a-f]{24}$/i;
const HEX = /^[0-9a-f]+$/i;
// Customers know an order by the last six characters of its id ("#A1B2C3"):
// on their profile, in the confirmation email and in the operations sheet.
const CODE_LENGTH = 6;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const codeOf = (id) => String(id).slice(-CODE_LENGTH).toUpperCase();
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * A filter on `status` for any of `statuses`. An order stored without a
 * status reads as Pending (the schema default), so Pending also matches a
 * missing one.
 */
const statusIn = (statuses) => ({
  $in: statuses.includes(ORDER_STATUSES.PENDING) ? [...statuses, null] : statuses,
});

/**
 * The $match for a search, or null for none. One box finds an order by:
 *   • its code ("A1B2C3", with or without "#"), or part of it as it's typed;
 *   • the customer's name as given at checkout ("Sara", "Sara Ahmed");
 *   • the customer's account email;
 *   • the phone number, typed either as +2010… or 010….
 */
const buildSearchMatch = async (rawQuery) => {
  const q = rawQuery.replace(/^#/, "").trim();
  if (!q) return null;

  const or = [];
  const text = escapeRegex(q);

  // Order code / id. Codes are hex, so this only runs for hex input, and
  // that input is used in the pattern as it is — it holds no regex syntax.
  if (HEX.test(q) && q.length <= 24) {
    const hex = q.toLowerCase();
    if (hex.length === 24) {
      or.push({ _id: new mongoose.Types.ObjectId(hex) });
    } else {
      // Up to six characters: the code starts with them (it is the last six
      // of the 24). Longer: part of a pasted full id.
      const regex = hex.length <= CODE_LENGTH ? `^[0-9a-f]{${24 - CODE_LENGTH}}${hex}` : hex;
      or.push({ $expr: { $regexMatch: { input: { $toString: "$_id" }, regex } } });
    }
  }

  // Name: first and last together, so "Sara Ahmed" matches across both.
  or.push({
    $expr: {
      $regexMatch: {
        input: {
          $concat: [
            { $ifNull: [{ $toString: "$first_name" }, ""] },
            " ",
            { $ifNull: [{ $toString: "$last_name" }, ""] },
          ],
        },
        regex: text,
        options: "i",
      },
    },
  });

  // Email lives on the user, so find the matching accounts first.
  const users = await User.find({ email: new RegExp(text, "i") }).select("_id").lean();
  if (users.length) or.push({ user_id: { $in: users.map((u) => u._id) } });

  // Phone, stored as +201XXXXXXXXX. A local 01XXXXXXXXX drops its leading 0
  // so it still matches.
  const digits = q.replace(/[\s\-()+]/g, "");
  if (/^\d+$/.test(digits)) {
    const needle = digits.startsWith("0") ? digits.slice(1) : digits;
    if (needle.length >= 3) or.push({ phone_number: new RegExp(escapeRegex(needle)) });
  }

  return { $or: or };
};

/**
 * Orders (plain objects, as stored) → what the Orders page shows: the
 * customer, the delivery address, the money, the items, and which statuses
 * the order may move to next.
 */
const formatOrders = async (orders) => {
  if (!orders.length) return [];

  const userIds = [...new Set(orders.map((o) => o.user_id).filter(Boolean).map(String))];
  const [users, items] = await Promise.all([
    User.find({ _id: { $in: userIds } }).select("email").lean(),
    OrderItem.find({ order_id: { $in: orders.map((o) => o._id) } })
      .sort({ _id: 1 })
      .populate({ path: "product_id", select: "name type" })
      .lean(),
  ]);
  const emailByUser = new Map(users.map((u) => [String(u._id), u.email]));

  const itemsByOrder = new Map();
  for (const it of items) {
    const key = String(it.order_id);
    if (!itemsByOrder.has(key)) itemsByOrder.set(key, []);
    const attributes =
      it.attributes instanceof Map ? Object.fromEntries(it.attributes) : { ...(it.attributes || {}) };
    itemsByOrder.get(key).push({
      // Snapshot fields first: they survive the product being renamed or deleted.
      name: it.product_name || it.product_id?.name || "Deleted product",
      type: it.product_type || it.product_id?.type || null,
      quantity: it.quantity,
      price: it.price != null ? parseFloat(it.price) : null,
      // The regular unit price, when a sale made this line cheaper.
      original_price: it.original_price != null ? parseFloat(it.original_price) : null,
      // Worded like the confirmation email and the sheet: "Custom Size: 15 cm".
      options: orderOptionsText(attributes, it.notes) || null,
      image_url: it.product_image_url || null,
    });
  }

  return orders.map((o) => {
    const status = o.status || ORDER_STATUSES.PENDING;
    const address = formatOrderAddress(o);
    const lines = itemsByOrder.get(String(o._id)) || [];
    const name = [o.first_name, o.last_name]
      .map((v) => (typeof v === "string" ? v.trim() : ""))
      .filter(Boolean)
      .join(" ");

    return {
      order_id: String(o._id),
      code: codeOf(o._id),
      order_date: o.order_date,
      status,
      next_statuses: nextStatusesOf(status),
      status_updated_at: o.status_updated_at ?? null,
      status_updated_by: o.status_updated_by ?? null,
      customer: {
        // Orders placed before checkout saved the name have none.
        name: name || null,
        email: o.user_id ? emailByUser.get(String(o.user_id)) ?? null : null,
        phone: o.phone_number ?? null,
      },
      delivery: {
        street: address.street,
        unit: address.unit,
        area: address.area,
        landmark: address.landmark,
        full: address.full,
        map_url: address.mapUrl,
      },
      // Orders from before checkout offered a choice store none.
      payment_method: o.payment_method || PAYMENT_METHODS.CASH_ON_DELIVERY,
      subtotal: o.subtotal,
      shipping_cost: o.shipping_cost ?? 0,
      discount_percent: o.discount_percent ?? 0,
      promo_code: o.promo_code || null,
      sale: o.sale ? { title: o.sale.title, percent: o.sale.percent } : null,
      sale_savings:
        o.sale && o.original_subtotal != null
          ? toPounds(toPiastres(o.original_subtotal) - toPiastres(o.subtotal))
          : 0,
      total_amount: o.total_amount,
      item_count: lines.reduce((n, i) => n + (Number(i.quantity) || 0), 0),
      items: lines,
    };
  });
};

/**
 * GET /admin/orders?q=&status=all|Pending|Completed|Cancelled|…&page=1
 *
 * Newest first, ORDERS_PAGE_SIZE per page. `counts` is how many orders match
 * the search in each status, for the page's filter.
 */
export const listOrders = async (req, res, next) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim().replace(/\s+/g, " ").slice(0, 100) : "";
    const status = ORDER_STATUS_VALUES.includes(req.query.status) ? req.query.status : "all";
    const page = Math.max(1, Math.min(10000, parseInt(req.query.page, 10) || 1));

    const searchMatch = await buildSearchMatch(q);

    const [result] = await Order.aggregate([
      ...(searchMatch ? [{ $match: searchMatch }] : []),
      {
        $facet: {
          counts: [{ $group: { _id: "$status", n: { $sum: 1 } } }],
          rows: [
            ...(status !== "all" ? [{ $match: { status: statusIn([status]) } }] : []),
            { $sort: { order_date: -1, _id: -1 } },
            { $skip: (page - 1) * ORDERS_PAGE_SIZE },
            { $limit: ORDERS_PAGE_SIZE },
          ],
        },
      },
    ]).allowDiskUse(true);

    const counts = Object.fromEntries(ORDER_STATUS_VALUES.map((s) => [s, 0]));
    for (const { _id, n } of result?.counts ?? []) {
      const key = _id || ORDER_STATUSES.PENDING;
      if (key in counts) counts[key] += n;
    }
    const all = Object.values(counts).reduce((a, b) => a + b, 0);

    return res.status(200).json({
      page,
      page_size: ORDERS_PAGE_SIZE,
      total: status === "all" ? all : counts[status],
      counts: { all, ...counts },
      orders: await formatOrders(result?.rows ?? []),
    });
  } catch (error) {
    console.error("listOrders error:", error);
    return next(error);
  }
};

/** "The OG Drop (Color: Gold)" for a line, for messages to the admin. */
const itemLabel = (item) => {
  const name = item.product_name || "An item";
  const attributes =
    item.attributes instanceof Map ? Object.fromEntries(item.attributes) : item.attributes;
  const options = orderOptionsText(attributes, item.notes);
  return options ? `${name} (${options})` : name;
};

/**
 * Put a cancelled order's items back in stock, each into what checkout took
 * it from: the option (variant) for an option line, the product otherwise.
 * Called only after the order has been switched to Cancelled, which can
 * happen once, so stock is never returned twice. Never throws: what couldn't
 * be returned is reported so the admin can fix it on the Products page.
 *
 * @returns {{ returned: number, not_found: string[], failed: string[] }}
 */
const returnStock = async (orderId) => {
  const outcome = { returned: 0, not_found: [], failed: [] };

  let items;
  try {
    items = await OrderItem.find({ order_id: orderId })
      .select("product_id variant_id quantity product_name attributes notes")
      .lean();
  } catch (err) {
    console.error(`❌ Order ${orderId} was cancelled, but its items could not be read to return them to stock; fix stock by hand:`, err);
    outcome.failed.push("All items in this order");
    return outcome;
  }

  for (const item of items) {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity <= 0) continue;

    const Model = item.variant_id ? ProductVariant : Product;
    const id = item.variant_id || item.product_id;
    try {
      const result = await Model.updateOne({ _id: id }, { $inc: { stock_quantity: quantity } });
      if (result.matchedCount === 1) outcome.returned += quantity;
      else outcome.not_found.push(itemLabel(item));
    } catch (err) {
      console.error(
        `❌ Order ${orderId} was cancelled, but ${quantity} of ${Model.modelName} ${id} could not be returned to stock; fix it by hand:`,
        err
      );
      outcome.failed.push(itemLabel(item));
    }
  }

  return outcome;
};

const quoteList = (labels) => [...new Set(labels)].map((l) => `"${l}"`).join(", ");

/**
 * PUT /admin/orders/:id/status — body { status: "Completed" | "Cancelled" }.
 *
 * Only a pending order can change, and the change is final. The update
 * matches the order only while it is still in a status allowed to move to the
 * new one, so of two admins acting at once (or a double-click) exactly one
 * succeeds and the other is told what happened.
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID.test(String(id))) {
      return res.status(404).json({ message: "Order not found." });
    }
    const target = req.body.status;
    const code = codeOf(id);

    const order = await Order.findOneAndUpdate(
      { _id: id, status: statusIn(statusesThatCanBecome(target)) },
      {
        $set: {
          status: target,
          status_updated_at: new Date(),
          status_updated_by: req.user?.email || null,
        },
      },
      { new: true, runValidators: true }
    ).lean();

    if (!order) {
      const current = await Order.findById(id).select("status").lean();
      if (!current) return res.status(404).json({ message: "Order not found." });
      const now = (current.status || ORDER_STATUSES.PENDING).toLowerCase();
      return res.status(409).json({
        message:
          current.status === target
            ? `Order #${code} is already ${now}.`
            : `Order #${code} is already ${now}, so its status can no longer be changed.`,
      });
    }

    let message = `Order #${code} is marked as completed.`;
    let stock = null;

    if (target === ORDER_STATUSES.CANCELLED) {
      stock = await returnStock(order._id);
      message = `Order #${code} has been cancelled.`;
      if (stock.returned > 0) message += ` ${plural(stock.returned, "item")} went back into stock.`;
      if (stock.not_found.length) {
        message += ` Not returned to stock because they're no longer in the shop: ${quoteList(stock.not_found)}.`;
      }
      if (stock.failed.length) {
        message += ` Couldn't return ${quoteList(stock.failed)} to stock: please update the stock on the Products page.`;
      }
    }

    const [formatted] = await formatOrders([order]);
    return res.status(200).json({ message, order: formatted, stock });
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    return next(error);
  }
};
