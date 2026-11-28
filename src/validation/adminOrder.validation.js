import Joi from "joi";
import { ADMIN_SETTABLE_STATUSES, ORDER_STATUS_VALUES } from "../config/orderStatus.js";

// Requiring plain strings is what keeps these values safe to use in a query:
// an object such as `{ "$ne": null }` (which Express's query parser builds
// from `?q[$ne]=`) fails Joi.string() and never reaches the database.
//
// The shared validate() middleware keeps only `error` and discards Joi's
// converted values, so the controller trims and parses them again.

/** GET /admin/orders?q=&status=&page= */
export const listOrdersQuerySchema = Joi.object({
  q: Joi.string().trim().max(100).allow("").optional().messages({
    "string.base": "Search must be text.",
    "string.max": "Search must not exceed 100 characters.",
  }),
  status: Joi.string()
    .valid("all", ...ORDER_STATUS_VALUES)
    .optional()
    .messages({
      "string.base": "Status filter must be text.",
      "any.only": "Unknown status filter.",
    }),
  page: Joi.number().integer().min(1).max(10000).optional().messages({
    "number.base": "Page must be a number.",
    "number.integer": "Page must be a whole number.",
    "number.min": "Page must be 1 or more.",
    "number.max": "Page is too large.",
  }),
});

/** PUT /admin/orders/:id/status — body { status } */
export const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...ADMIN_SETTABLE_STATUSES)
    .required()
    .messages({
      "any.required": "Choose the order's new status.",
      "string.base": "Status must be text.",
      "string.empty": "Choose the order's new status.",
      "any.only": `Status must be one of: ${ADMIN_SETTABLE_STATUSES.join(", ")}.`,
    }),
});
