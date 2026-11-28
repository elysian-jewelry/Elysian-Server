// ✅ MUST come first
import dotenv from 'dotenv';
dotenv.config();

import nodemailer from 'nodemailer';
import { orderOptionParts } from '../utils/orderOptions.js';
import { PAYMENT_METHODS, paymentMethodLabel, INSTAPAY, INSTAGRAM, TIKTOK } from '../config/payment.js';
import { toPiastres, toPounds } from '../utils/pricing.js';
import { STORE_TIMEZONE, STORE_URL } from '../config/store.js';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,            // STARTTLS port
  secure: false,        // STARTTLS instead of direct SSL
  auth: {
    user: process.env.EMAIL_USER,   // Gmail address
    pass: process.env.EMAIL_PASS,   // 16-char Gmail App Password
  },
  requireTLS: true,                 // force encryption
  connectionTimeout: 20000,         // 20s to connect
  greetingTimeout: 15000,           // 15s to wait for server greeting
  socketTimeout: 30000,             // 30s of inactivity before disconnect
  pool: true,                        // reuse connections
  maxConnections: 3,                 // max concurrent connections
  rateDelta: 60000,                   // rate limit window (1 min)
  rateLimit: 60,                      // max emails per window
});

export const sendVerificationCodeEmail = async (email, verificationCode) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Elysian Jewelry Login Verification',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #fff0f6; color: #111; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #f5c2d1; border-radius: 12px;">
        <h2 style="color: #d63384; text-align: center;">Login Verification Code</h2>
        <p style="font-size: 15px;">To continue logging into your Elysian Jewelry account, please use the verification code below:</p>
        <div style="text-align: center; margin: 25px 0;">
          <span style="font-size: 28px; font-weight: bold; color: #fff; background-color: #d63384; padding: 12px 30px; border-radius: 10px; letter-spacing: 3px;">${verificationCode}</span>
        </div>
        <p style="font-size: 14px;"><strong>Note:</strong> This code will expire in 5 minutes. If you didn’t try to log in, you can safely ignore this email.</p>
        <p style="margin-top: 30px;">With sparkle and love, ✨<br><strong style="color: #d63384;">The Elysian Jewelry Team</strong></p>
        <hr style="margin-top: 40px; border: none; border-top: 1px solid #f5c2d1;">
        <p style="font-size: 12px; color: #888; text-align: center;">This is an automated message. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('Error sending email');
  }
};


/** Customer-typed text, made safe to place inside the email's HTML. */
const escapeHtml = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** The delivery address block, one part per line, plus the map link. */
const deliveryAddressHtml = (address) => {
  const lines = [
    address.street,
    address.unit,
    address.area,
    address.landmark && `Landmark: ${address.landmark}`,
  ].filter(Boolean);
  if (lines.length === 0) return "-";
  // Same words as the website's map link (Elysian-Client MapLink.tsx).
  const mapLink = address.mapUrl
    ? `<br><a href="${escapeHtml(address.mapUrl)}" style="color: #ff4d88; font-weight: 600;">📍 View on Google Maps</a>`
    : "";
  return lines.map(escapeHtml).join("<br>") + mapLink;
};

/** An amount as the customer must transfer it: "880 EGP", "703.50 EGP". */
const formatEGP = (n) => {
  const v = Number(n) || 0;
  return `${Number.isInteger(v) ? v : v.toFixed(2)} EGP`;
};

/**
 * What an InstaPay customer has to do before the order is prepared: the
 * amount, the payment link, and where to send the transfer screenshot.
 */
const instapayInstructionsHtml = (amount, orderCode) => `
  <div style="margin: 24px auto; max-width: 520px; background-color: #fff5f8; border: 1px solid #ffc9dc; border-radius: 12px; padding: 24px; text-align: center;">
    <h3 style="margin: 0 0 8px; color: #111; font-size: 18px;">Complete Your Payment</h3>
    <p style="margin: 0 0 18px; font-size: 14px; color: #444; line-height: 1.6;">
      You chose to pay with InstaPay. Please transfer the amount below to confirm your order.
    </p>
    <p style="margin: 0 0 2px; font-size: 13px; color: #666;">Amount to transfer</p>
    <p style="margin: 0 0 18px; font-size: 26px; font-weight: 700; color: #ff4d88;">${amount}</p>
    <a href="${INSTAPAY.link}" style="display: inline-block; background-color: #ff4d88; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 15px; padding: 12px 32px; border-radius: 24px;">Pay with InstaPay</a>
    <p style="margin: 12px 0 0; font-size: 13px; color: #666;">
      Or send to the InstaPay address <strong style="color: #111;">${INSTAPAY.address}</strong>
    </p>

    <div style="margin: 24px 0 0; text-align: left; font-size: 14px; color: #111; line-height: 1.7;">
      <p style="margin: 0 0 6px; font-weight: 700;">How to complete your order</p>
      <ol style="margin: 0; padding-left: 20px;">
        <li>Transfer exactly <strong>${amount}</strong> using the InstaPay link above.</li>
        <li>Take a screenshot of the successful transfer.</li>
        <li>Send the screenshot to us on Instagram at <a href="${INSTAGRAM.url}" style="color: #ff4d88; font-weight: 600;">${INSTAGRAM.handle}</a>, together with your order ID <strong>#${orderCode}</strong>.</li>
      </ol>
    </div>

    <p style="margin: 20px 0 0; padding: 12px 14px; background-color: #ffffff; border-left: 4px solid #ff4d88; border-radius: 6px; text-align: left; font-size: 14px; font-weight: 700; color: #111; line-height: 1.6;">
      Please note: your order will not begin preparation until your transfer is complete and we have received your payment screenshot on Instagram.
    </p>
  </div>
`;

/**
 * @param address the delivery address from formatOrderAddress()
 *   (utils/address.js): { street, unit, area, landmark, mapUrl, full }
 * @param payment_method a value of PAYMENT_METHODS (config/payment.js)
 * @param sale the storewide sale the order was placed in ({ title, percent })
 *   or null; items bought in it carry `original_price`, the regular price
 */
export const sendOrderConfirmationEmail = async (
  email,
  first_name,
  last_name,
  address,
  discount,
  subtotal,
  shipping_cost,
  order,
  items,
  phone_number,
  payment_method = PAYMENT_METHODS.CASH_ON_DELIVERY,
  sale = null
) => {
  const isInstaPay = payment_method === PAYMENT_METHODS.INSTAPAY;
  // The same code the customer sees on their profile (Order #A1B2C3).
  const orderCode = order?._id ? String(order._id).slice(-6).toUpperCase() : "";

  /** The unit price; with a sale, the regular price struck through above it. */
  const renderPrice = (item) =>
    item.original_price != null
      ? `<span style="color: #999; text-decoration: line-through;">${formatEGP(item.original_price)}</span><br>` +
        `<strong style="color: #ff4d88;">${formatEGP(item.price)}</strong>`
      : formatEGP(item.price);

  // What the sale took off the whole order, added up in piastres.
  const saleSavings = toPounds(
    items.reduce(
      (sum, item) =>
        item.original_price != null
          ? sum + (toPiastres(item.original_price) - toPiastres(item.price)) * item.quantity
          : sum,
      0
    )
  );

  // Worded by utils/orderOptions.js, the same as the operations sheet:
  // "Standard Size" or "Custom Size: 15 cm". Escaped: the custom size is
  // free text the customer typed.
  const renderOptions = (attrs, notes) => {
    const parts = orderOptionParts(attrs, notes).map(({ label, value }) =>
      value
        ? `<strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}`
        : `<strong>${escapeHtml(label)}</strong>`
    );
    return parts.length > 0 ? parts.join(" &middot; ") : "-";
  };

  // Build product rows
  const productListHtml = items
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 10px; text-align: center;">${item.name}</td>
        <td style="padding: 10px; text-align: center;">${item.type}</td>
        <td style="padding: 10px; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; text-align: center;">${renderOptions(item.attributes, item.notes)}</td>
        <td style="padding: 10px; text-align: center;">${renderPrice(item)}</td>
      </tr>
    `
    )
    .join('');

// Build summary section (with optional discount)
const hasDiscount = discount && discount > 0;

// Contact details in a simple clean text layout
const contactDetailsHtml = `
  <div style="margin: 20px 0 8px; font-size: 14px; color: #111; line-height: 1.7; text-align: center;">
    <p style="margin: 0 0 10px;">
      <strong>Delivery Address:</strong><br>
      ${deliveryAddressHtml(address)}
    </p>
    <p style="margin: 0;">
      <strong>Contact Number:</strong>
      <a href="tel:${phone_number || ""}" style="color: #111; text-decoration: none;">
        ${phone_number || "-"}
      </a>
    </p>
    <p style="margin: 10px 0 0;">
      <strong>Payment Method:</strong> ${paymentMethodLabel(payment_method)}
    </p>
  </div>
`;

const summaryHtml = `
  <div style="margin-top: 20px; font-size: 15px; line-height: 1.8; color: #111; text-align: center;">
    ${contactDetailsHtml}

    <table width="100%" cellpadding="0" cellspacing="0" style="margin: 20px auto; max-width: 420px; border-collapse: collapse;">
      <tr>
        <td style="padding: 6px 0; text-align: left;">Subtotal</td>
        <td style="padding: 6px 0; text-align: right;">${formatEGP(subtotal)}</td>
      </tr>

      ${
        hasDiscount
          ? `
        <tr>
          <td style="padding: 6px 0; text-align: left; color: #ff4d88;">
            Discount (${discount}%)
          </td>
          <td style="padding: 6px 0; text-align: right; color: #ff4d88;">
            − ${(subtotal * discount / 100).toFixed(2)} EGP
          </td>
        </tr>
      `
          : ""
      }

      <tr>
        <td style="padding: 6px 0; text-align: left;">Shipping</td>
        <td style="padding: 6px 0; text-align: right;">${formatEGP(shipping_cost)}</td>
      </tr>

      <tr style="border-top: 1px solid #eee;">
        <td style="padding: 10px 0; text-align: left; font-weight: bold;">
          Total
        </td>
        <td style="padding: 10px 0; text-align: right; font-weight: bold;">
          ${formatEGP(order.total_amount)}
        </td>
      </tr>

      ${
        sale && saleSavings > 0
          ? `
      <tr>
        <td colspan="2" style="padding: 8px 0 0; text-align: center; color: #ff4d88; font-weight: 600;">
          🎉 ${escapeHtml(sale.title)}: you saved ${formatEGP(saleSavings)}
        </td>
      </tr>
      `
          : ""
      }
    </table>

    <p style="margin-top: 12px;">
      <strong>Estimated Delivery:</strong>
      ${isInstaPay ? "5-7 working days after your payment is confirmed" : "5-7 working days"} 🚚
    </p>
  </div>
`;


  // Full HTML content
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, sans-serif; background-color: #ffffff; max-width: 650px; margin: 40px auto; padding: 30px; border: 1px solid #f3f3f3; border-radius: 12px; box-shadow: 0 5px 15px rgba(0,0,0,0.05); color: #111; text-align: center;">
      <h1 style="color: #ff4d88;">Elysian Jewelry</h1>
      <h2 style="color: #111; font-weight: 600;">
        Thank you for your order, <span style="color: #ff4d88;">${first_name + ' ' + last_name || 'Valued Customer'}</span>!💗
      </h2>
      <p style="font-size: 15px; margin: 0 0 6px; color: #111;">
        <strong>Order ID:</strong>
        <span style="font-family: 'Courier New', monospace; color: #ff4d88; letter-spacing: 2px; font-size: 28px; font-weight: 700;">#${orderCode}</span>
      </p>

      ${isInstaPay ? instapayInstructionsHtml(formatEGP(order.total_amount), orderCode) : ""}

      <p style="font-size: 15px; margin-bottom: 20px; color: #111;">
        Here is your detailed receipt:
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; background: #fffafa; border: 1px solid #fce4ec; border-radius: 8px; overflow: hidden; margin: 0 auto;">
        <thead style="background-color: #ffe0eb;">
          <tr>
            <th style="padding: 12px; text-align: center; color: #111;">Product</th>
            <th style="padding: 12px; text-align: center; color: #111;">Type</th>
            <th style="padding: 12px; text-align: center; color: #111;">Quantity</th>
            <th style="padding: 12px; text-align: center; color: #111;">Options</th>
            <th style="padding: 12px; text-align: center; color: #111;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${productListHtml}
        </tbody>
      </table>

      ${summaryHtml}

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #f0f0f0;">

      <p style="font-size: 14px; color: #444;">
        We hope you love your jewelry as much as we loved making it! 💗<br><br>
        <span style="color: #aaa;">This is an automated email. Please do not reply.</span>
      </p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: isInstaPay
        ? `🧾 Order #${orderCode}: Complete Your InstaPay Payment`
        : "🧾 Your Elysian Jewelry Order Receipt",
      html: htmlContent,
    });
  } catch (err) {
    console.error("Failed to send order receipt:", err.message);
  }
};


export const sendBirthdayPromoCodeEmail = async (user, promoCode) => {

    const { first_name, last_name } = user;
  const displayName =
    first_name && last_name
      ? `${first_name} ${last_name}`
      : '';

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: "🎉 Happy Birthday from Elysian Jewelry 💗",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, sans-serif; background-color: #fff; color: #111; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #ffc9dc; border-radius: 12px;">
        <h2 style="color: #ff4d88; text-align: center;">Happy Birthday!<span style="color: #111;">${displayName}</span> 🎂💗</h2>

        <p style="font-size: 16px; margin-top: 15px;">
          We're so glad to have you as part of the <strong>Elysian Jewelry</strong> family.
          To make your special day sparkle even more, here's a special gift just for you:
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 28px; font-weight: bold; color: #fff; background-color: #ff4d88; padding: 12px 30px; border-radius: 10px; letter-spacing: 2px;">
            ${promoCode}
          </span>
        </div>

        <p style="font-size: 15px; text-align: center;">
          Enjoy <strong>20% OFF</strong> valid <strong>today only</strong>
        </p>

        <p style="font-size: 14px; margin-top: 30px;">Treat yourself to something beautiful you deserve it!</p>

        <p style="margin-top: 30px;">With sparkle and love ✨<br/>
          <strong style="color: #ff4d88;">The Elysian Jewelry Team</strong>
        </p>

        <hr style="margin-top: 40px; border: none; border-top: 1px solid #ffc9dc;">

        <p style="font-size: 12px; color: #888; text-align: center;">
          This is an automated message. Please do not reply.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending birthday promo code email:", error);
    throw new Error("Error sending birthday promo code email");
  }
};

// in middlewares/mailer.middleware.js
export const sendMissingBirthdayEmail = async (user) => {
  const { email } = user || {};
  const profileLink = 'https://elysianjewelry.store/'; // homepage; update to /account/profile if you have a direct profile URL

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Don't miss your 20% Birthday Gift 🎁 | Elysian Jewelry",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, sans-serif; background-color: #fff; color: #111; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #ffc9dc; border-radius: 12px;">
        <h2 style="color: #ff4d88; text-align: center;">
          Keep the sparkle, elysian girlies ✨
        </h2>

        <p style="font-size: 16px; margin-top: 15px;">
          We love celebrating you! Add your birthdate so you don't miss your
          <strong>exclusive 20% OFF</strong> code on your special day.
        </p>

        <div style="text-align: center; margin: 24px 0;">
          <a href="${profileLink}" style="display:inline-block; font-size: 16px; font-weight: 600; color: #fff; background-color: #ff4d88; padding: 12px 24px; border-radius: 10px; text-decoration: none;">
            Update your birthdate
          </a>
        </div>

        <p style="font-size: 14px; margin-top: 8px; text-align: center;">
          It only takes a moment, then we’ll send you a <strong>20% OFF</strong> gift on your birthday 🎂
        </p>

        <p style="margin-top: 30px;">
          With sparkle and love ✨<br/>
          <strong style="color: #ff4d88;">The Elysian Jewelry Team</strong>
        </p>

        <hr style="margin-top: 40px; border: none; border-top: 1px solid #ffc9dc;">

        <p style="font-size: 12px; color: #888; text-align: center;">
          This is an automated message. Please do not reply.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending missing birthday email:", error);
    throw new Error("Error sending missing birthday email");
  }
};

/** "Sunday, 16 November at 11:59 PM", in Cairo time, for the sale email. */
const saleEndText = (endsAt) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: STORE_TIMEZONE,
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
      .formatToParts(new Date(endsAt))
      .map((p) => [p.type, p.value])
  );
  return `${parts.weekday}, ${parts.day} ${parts.month} at ${parts.hour}:${parts.minute} ${String(parts.dayPeriod).toUpperCase()}`;
};

/**
 * "Don't miss the sale": sent to customers from the admin Sales page while a
 * sale runs (services/saleAnnouncement.service.js). Throws if it can't be
 * sent, so the sender can count it.
 * @param sale the running sale: { title, percent, ends_at }
 */
export const sendSaleAnnouncementEmail = async (email, sale) => {
  const title = escapeHtml(sale.title);
  const percent = Number(sale.percent);
  const ends = saleEndText(sale.ends_at);
  // "at 11:59 PM" stays on one line when a phone wraps the date.
  const endsHtml = ends.replace(/ at (\S+) (AM|PM)$/, " at&nbsp;$1&nbsp;$2");
  const font ="'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";

  const perk = (icon, text) => `
    <tr>
      <td width="36" valign="top" style="padding: 6px 0; font-size: 18px;">${icon}</td>
      <td style="padding: 6px 0; font-size: 15px; color: #222; line-height: 1.5;">${text}</td>
    </tr>`;

  const html = `
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">
    ${percent}% off everything at Elysian Jewelry. Ends ${ends}.
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #fff0f6;">
    <tr>
      <td align="center" style="padding: 24px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border: 1px solid #ffc9dc; border-radius: 16px; overflow: hidden;">

          <tr>
            <td align="center" style="background-color: #222222; padding: 22px 20px 18px;">
              <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 34px; font-weight: 700; color: #ffffff; line-height: 1;">elysian</div>
              <div style="font-family: ${font}; font-size: 11px; letter-spacing: 6px; color: #FEC7DA; margin-top: 6px;">JEWELRY</div>
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color: #FEC7DA; padding: 40px 24px 36px; font-family: ${font};">
              <div style="font-size: 13px; font-weight: 800; letter-spacing: 4px; color: #C2185B; text-transform: uppercase;">${title}</div>
              <div style="font-size: 72px; font-weight: 900; color: #111111; line-height: 1; margin: 16px 0 6px;">${percent}% OFF</div>
              <div style="font-size: 18px; font-weight: 800; letter-spacing: 8px; color: #111111;">EVERYTHING</div>
              <div style="display: inline-block; margin-top: 24px; background-color: #222222; color: #ffffff; border-radius: 999px; padding: 10px 22px; font-size: 14px; font-weight: 600;">
                ⏳ Ends ${endsHtml}
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding: 34px 32px 6px; font-family: ${font}; color: #111111;">
              <h1 style="margin: 0 0 12px; font-size: 26px; text-align: center;">Don't miss it ✨</h1>
              <p style="margin: 0 0 22px; font-size: 16px; line-height: 1.6; text-align: center; color: #444444;">
                Our <strong style="color: #111111;">${title}</strong> is live! Every piece in the store is
                <strong style="color: #C2185B;">${percent}% off</strong>, for a limited time only.
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 auto 26px; font-family: ${font};">
                ${perk("💎", `<strong>${percent}% off</strong> every piece and every option`)}
                ${perk("⏳", `Ends <strong>${endsHtml}</strong>, while stock lasts`)}
              </table>
              <div style="text-align: center; margin: 0 0 14px;">
                <a href="${STORE_URL}" style="display: inline-block; background-color: #ff4d88; color: #ffffff; text-decoration: none; font-weight: 800; font-size: 16px; letter-spacing: 1px; padding: 16px 44px; border-radius: 999px;">SHOP THE SALE</a>
              </div>
              <p style="margin: 0 0 30px; font-size: 14px; text-align: center; color: #666666;">
                Favourites go fast. Grab yours before the sale ends 💗
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 32px 30px; font-family: ${font}; font-size: 14px; color: #444444; border-top: 1px solid #ffe0ea;">
              <p style="margin: 24px 0 0; line-height: 1.6;">
                With sparkle and love ✨<br>
                <strong style="color: #ff4d88;">The Elysian Jewelry Team</strong>
              </p>
              <p style="margin: 14px 0 0;">
                Follow us on Instagram: <a href="${INSTAGRAM.url}" style="color: #ff4d88; font-weight: 600;">${INSTAGRAM.handle}</a><br>
                and TikTok: <a href="${TIKTOK.url}" style="color: #ff4d88; font-weight: 600;">${TIKTOK.handle}</a>
              </p>
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color: #fff5f8; padding: 16px 24px; font-family: ${font}; font-size: 12px; color: #888888; line-height: 1.6;">
              You're receiving this email because you have an account at Elysian Jewelry.<br>
              This is an automated message. Please do not reply.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
  `;

  const text = [
    `${sale.title}: ${percent}% OFF EVERYTHING`,
    "",
    `Don't miss it! Every piece in the store is ${percent}% off, for a limited time only.`,
    `Ends ${ends}, while stock lasts.`,
    "",
    `Shop the sale: ${STORE_URL}`,
    "",
    "With sparkle and love,",
    "The Elysian Jewelry Team",
    `Instagram: ${INSTAGRAM.url}`,
    `TikTok: ${TIKTOK.url}`,
  ].join("\n");

  await transporter.sendMail({
    from: { name: "Elysian Jewelry", address: process.env.EMAIL_USER },
    to: email,
    subject: `✨ ${sale.title}: ${percent}% off everything. Don't miss it!`,
    html,
    text,
  });
};



