import { siteConfig } from "@/config/site";

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMoney(amount, currency = "INR") {
  const num = Number(amount || 0);
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : "₹";
  return `${symbol}${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function badgeHtml(label, tone = "green") {
  const tones = {
    green: { bg: "#E6F4EA", color: "#14532D", border: "#BBF7D0" },
    amber: { bg: "#FEF3C7", color: "#92400E", border: "#FDE68A" },
    red: { bg: "#FEE2E2", color: "#991B1B", border: "#FECACA" },
    neutral: { bg: "#F3F1EA", color: "#44403C", border: "#E5E0D5" },
  };
  const t = tones[tone] || tones.green;
  return `<span style="display:inline-block;padding:4px 12px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;background-color:${t.bg};color:${t.color};border:1px solid ${t.border};">${esc(label)}</span>`;
}

function infoBoxHtml(rows) {
  const items = rows
    .filter((r) => r && r.value !== undefined && r.value !== null && r.value !== "")
    .map(
      (r) => `
      <tr>
        <td style="padding:8px 14px;font-size:12px;font-weight:600;color:#57534E;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #EFECE3;width:38%;vertical-align:top;">${esc(r.label)}</td>
        <td style="padding:8px 14px;font-size:14px;color:#18231A;font-weight:600;border-bottom:1px solid #EFECE3;vertical-align:top;">${r.rawHtml ? r.value : esc(r.value)}</td>
      </tr>`
    )
    .join("");

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;background-color:#FBF9F5;border:1px solid #E6E1D5;border-radius:12px;border-collapse:separate;overflow:hidden;">
      ${items}
    </table>
  `;
}

function ctaButtonHtml(label, href) {
  const url = href.startsWith("http") ? href : `${siteConfig.url}${href}`;
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px;">
      <tr>
        <td align="center" style="border-radius:999px;background-color:#183F20;">
          <a href="${esc(url)}" target="_blank" style="display:inline-block;padding:12px 26px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;letter-spacing:0.3px;">
            ${esc(label)} &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;
}

function wrapHtml({ category = "Notification", title, badge, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F1EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18231A;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F1EA;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background-color:#FFFFFF;border:1px solid #E5E0D5;border-radius:18px;overflow:hidden;box-shadow:0 8px 24px rgba(24,63,32,0.06);">
          <!-- Header -->
          <tr>
            <td style="background-color:#183F20;padding:24px 28px;border-bottom:3px solid #C6A64B;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="font-size:20px;font-weight:800;letter-spacing:0.8px;color:#FFFFFF;">AVSHDH ORGANICS</div>
                    <div style="margin-top:4px;font-size:12px;color:#E2D5A5;">Pure Agricultural &amp; Dehydrated Food Ingredients</div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:rgba(255,255,255,0.12);border:1px solid rgba(198,166,75,0.45);font-size:10px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#F5E6B3;">
                      ${esc(category)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:28px;background-color:#FFFFFF;font-size:14px;line-height:1.65;color:#29332B;">
              ${badge ? `<div style="margin-bottom:12px;">${badge}</div>` : ""}
              <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;font-weight:700;color:#183F20;">${esc(title)}</h1>
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FBF9F5;padding:18px 28px;border-top:1px solid #EAE5D9;font-size:12px;line-height:1.6;color:#6B655D;">
              <div style="font-weight:700;color:#183F20;">AVSHDH ORGANICS</div>
              <div>Domestic India &amp; International Bulk Supply · B2B Export &amp; B2C Retail</div>
              <div style="margin-top:6px;">
                Support: <a href="mailto:${esc(siteConfig.contact.email)}" style="color:#183F20;text-decoration:underline;">${esc(siteConfig.contact.email)}</a>
                &nbsp;&middot;&nbsp;
                <a href="${esc(siteConfig.url)}" style="color:#183F20;text-decoration:underline;">Visit Website</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/* ============================================================================
 * AUTH & ACCOUNT TEMPLATES
 * ========================================================================== */

export function customerRegistrationTemplate({ name, accountType, email }) {
  const title = "Welcome to AVSHDH ORGANICS";
  const bodyHtml = `
    <p>Dear ${esc(name || "Valued Customer")},</p>
    <p>Thank you for registering with <strong>AVSHDH ORGANICS</strong>. Your <strong>${esc(accountType || "Retail Customer")}</strong> account is now active and ready to use.</p>
    ${infoBoxHtml([
      { label: "Account Name", value: name || "Customer" },
      { label: "Email Address", value: email || "Registered Email" },
      { label: "Account Type", value: accountType || "Retail Customer" },
    ])}
    <p>You can now browse our dehydrated vegetable &amp; fruit powders, track orders, manage saved addresses, and access your account portal anytime.</p>
    ${ctaButtonHtml("Go to My Account", "/account")}
  `;
  return {
    subject: `Welcome to AVSHDH ORGANICS — Registration Complete`,
    html: wrapHtml({
      category: "Welcome",
      title,
      badge: badgeHtml("Account Created", "green"),
      bodyHtml,
    }),
    text: `Welcome to AVSHDH ORGANICS, ${name || "Customer"}! Your ${accountType || "Retail"} account is ready. Visit ${siteConfig.url}/account`,
  };
}

export function emailVerificationTemplate({ name, verifyUrl }) {
  const title = "Verify Your Email Address";
  const bodyHtml = `
    <p>Dear ${esc(name || "Customer")},</p>
    <p>Please confirm your email address to activate full access to your <strong>AVSHDH ORGANICS</strong> account.</p>
    ${ctaButtonHtml("Verify Email Address", verifyUrl)}
    <p style="font-size:12px;color:#6B655D;margin-top:16px;">If the button does not work, copy and paste this link into your browser:<br/><a href="${esc(verifyUrl)}" style="color:#183F20;word-break:break-all;">${esc(verifyUrl)}</a></p>
  `;
  return {
    subject: "Verify Your Email — AVSHDH ORGANICS",
    html: wrapHtml({
      category: "Verification",
      title,
      badge: badgeHtml("Action Required", "amber"),
      bodyHtml,
    }),
    text: `Verify your email address for AVSHDH ORGANICS: ${verifyUrl}`,
  };
}

export function passwordResetTemplate({ resetUrl, email }) {
  const title = "Reset Your Password";
  const bodyHtml = `
    <p>Hello${email ? ` (${esc(email)})` : ""},</p>
    <p>We received a request to reset the password for your <strong>AVSHDH ORGANICS</strong> account. Click the button below to choose a new password.</p>
    ${ctaButtonHtml("Reset Password", resetUrl)}
    <p style="font-size:12px;color:#6B655D;margin-top:16px;">If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.</p>
    <p style="font-size:12px;color:#6B655D;">Direct link: <a href="${esc(resetUrl)}" style="color:#183F20;word-break:break-all;">${esc(resetUrl)}</a></p>
  `;
  return {
    subject: "Reset Your Password — AVSHDH ORGANICS",
    html: wrapHtml({
      category: "Account Security",
      title,
      badge: badgeHtml("Password Reset", "amber"),
      bodyHtml,
    }),
    text: `Reset your AVSHDH ORGANICS password using this link: ${resetUrl}`,
  };
}

export function passwordResetSuccessTemplate({ email }) {
  const title = "Your Password Has Been Updated";
  const bodyHtml = `
    <p>Hello,</p>
    <p>This is a confirmation that the password for your <strong>AVSHDH ORGANICS</strong> account${email ? ` (<strong>${esc(email)}</strong>)` : ""} was successfully changed.</p>
    <p>If you did not make this change, please contact our support team immediately at <a href="mailto:${esc(siteConfig.contact.email)}" style="color:#183F20;">${esc(siteConfig.contact.email)}</a>.</p>
    ${ctaButtonHtml("Sign In to Account", "/login")}
  `;
  return {
    subject: "Password Updated — AVSHDH ORGANICS",
    html: wrapHtml({
      category: "Account Security",
      title,
      badge: badgeHtml("Password Changed", "green"),
      bodyHtml,
    }),
    text: `Your AVSHDH ORGANICS password has been updated. Sign in at ${siteConfig.url}/login`,
  };
}

/* ============================================================================
 * ORDER & SHIPPING TEMPLATES
 * ========================================================================== */

export function orderConfirmationTemplate({ orderNumber, customerName, totalAmount, currency, orderId }) {
  const formattedTotal = formatMoney(totalAmount, currency);
  const title = `Order Confirmed: #${orderNumber}`;
  const bodyHtml = `
    <p>Dear ${esc(customerName || "Customer")},</p>
    <p>Thank you for ordering from <strong>AVSHDH ORGANICS</strong>! We have received your order and our team is preparing it for dispatch.</p>
    ${infoBoxHtml([
      { label: "Order Number", value: `#${orderNumber}` },
      { label: "Order Total", value: formattedTotal },
      { label: "Status", value: "Confirmed" },
    ])}
    ${ctaButtonHtml("View Order Details", orderId ? `/orders/${orderId}` : "/account/orders")}
  `;
  return {
    subject: `Order Confirmed #${orderNumber} — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Order Confirmation",
      title,
      badge: badgeHtml("Order Confirmed", "green"),
      bodyHtml,
    }),
    text: `Order #${orderNumber} confirmed. Total: ${formattedTotal}. View at ${siteConfig.url}/account/orders`,
  };
}

export function paymentConfirmationTemplate({ orderNumber, paymentId, amount, currency }) {
  const formattedAmount = formatMoney(amount, currency);
  const title = `Payment Received for Order #${orderNumber}`;
  const bodyHtml = `
    <p>We have successfully received your payment for order <strong>#${esc(orderNumber)}</strong>.</p>
    ${infoBoxHtml([
      { label: "Order Number", value: `#${orderNumber}` },
      { label: "Amount Paid", value: formattedAmount },
      { label: "Payment Reference", value: paymentId || "Confirmed" },
    ])}
    ${ctaButtonHtml("View Orders", "/account/orders")}
  `;
  return {
    subject: `Payment Received #${orderNumber} — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Payment Receipt",
      title,
      badge: badgeHtml("Paid", "green"),
      bodyHtml,
    }),
    text: `Payment received for #${orderNumber}: ${formattedAmount} (Ref: ${paymentId || "Confirmed"}).`,
  };
}

export function orderShipmentTemplate({ orderNumber, carrier, trackingNumber, orderId }) {
  const title = `Order #${orderNumber} Dispatched`;
  const bodyHtml = `
    <p>Great news! Your order <strong>#${esc(orderNumber)}</strong> has been dispatched from our facility.</p>
    ${infoBoxHtml([
      { label: "Order Number", value: `#${orderNumber}` },
      { label: "Courier / Carrier", value: carrier || "Assigned" },
      { label: "Tracking Number", value: trackingNumber || "Updating shortly" },
    ])}
    ${ctaButtonHtml("Track Your Order", orderId ? `/orders/${orderId}` : "/account/orders")}
  `;
  return {
    subject: `Order #${orderNumber} Dispatched — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Shipping Update",
      title,
      badge: badgeHtml("Dispatched", "amber"),
      bodyHtml,
    }),
    text: `Order #${orderNumber} dispatched via ${carrier || "Assigned"}. Tracking: ${trackingNumber || "Pending"}`,
  };
}

export function orderDeliveryTemplate({ orderNumber, orderId }) {
  const title = `Order #${orderNumber} Delivered`;
  const bodyHtml = `
    <p>Your order <strong>#${esc(orderNumber)}</strong> has been marked as <strong>Delivered</strong>.</p>
    <p>Thank you for choosing <strong>AVSHDH ORGANICS</strong>. If you have any questions or feedback about your order, you can reach our support team directly from your order page.</p>
    ${ctaButtonHtml("View Order & Support", orderId ? `/orders/${orderId}` : "/account/orders")}
  `;
  return {
    subject: `Order #${orderNumber} Delivered — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Delivery Complete",
      title,
      badge: badgeHtml("Delivered", "green"),
      bodyHtml,
    }),
    text: `Order #${orderNumber} has been delivered. Thank you for choosing AVSHDH ORGANICS.`,
  };
}

export function orderStatusUpdateTemplate({ orderNumber, status, paymentStatus, orderId }) {
  const normalized = String(status || "").toLowerCase();
  const tone =
    normalized === "cancelled"
      ? "red"
      : normalized === "delivered" || normalized === "confirmed"
      ? "green"
      : "amber";

  const label = status ? status.replace(/_/g, " ").toUpperCase() : "UPDATED";
  const title = `Order #${orderNumber} Status: ${label}`;
  const bodyHtml = `
    <p>There is an update on your order <strong>#${esc(orderNumber)}</strong>.</p>
    ${infoBoxHtml([
      { label: "Order Number", value: `#${orderNumber}` },
      { label: "Order Status", value: label },
      ...(paymentStatus ? [{ label: "Payment Status", value: String(paymentStatus).toUpperCase() }] : []),
    ])}
    ${ctaButtonHtml("View Order Details", orderId ? `/orders/${orderId}` : "/account/orders")}
  `;
  return {
    subject: `Order #${orderNumber} is ${label} — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Order Update",
      title,
      badge: badgeHtml(label, tone),
      bodyHtml,
    }),
    text: `Order #${orderNumber} status updated to ${label}.`,
  };
}

/* ============================================================================
 * B2B WHOLESALE & QUOTATION TEMPLATES
 * ========================================================================== */

export function b2bEnquiryReceivedTemplate({ contactName, companyName, productInterest, quantity, unit }) {
  const title = "B2B Export Enquiry Received";
  const bodyHtml = `
    <p>Dear ${esc(contactName || "Partner")},</p>
    <p>Thank you for submitting a wholesale / global export enquiry with <strong>AVSHDH ORGANICS</strong>. Our export trade desk is reviewing your requirements and will send you a formal quotation shortly.</p>
    ${infoBoxHtml([
      { label: "Company", value: companyName },
      { label: "Product Interest", value: productInterest },
      { label: "Requested Volume", value: `${quantity} ${unit}` },
    ])}
    ${ctaButtonHtml("Open Wholesale Portal", "/wholesale/quotations")}
  `;
  return {
    subject: `Export Enquiry Received (${productInterest}) — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "B2B Export",
      title,
      badge: badgeHtml("Enquiry Received", "green"),
      bodyHtml,
    }),
    text: `We received your B2B enquiry for ${companyName}: ${productInterest} (${quantity} ${unit}).`,
  };
}

export function quotationGeneratedTemplate({
  quotationNumber,
  companyName,
  totalAmount,
  currency,
  productDescription,
  quantity,
  unit,
  incoterm,
  validUntil,
}) {
  const formattedTotal = formatMoney(totalAmount, currency);
  const title = `Quotation #${quotationNumber} Ready for Review`;
  const bodyHtml = `
    <p>Dear ${esc(companyName || "Buyer")},</p>
    <p>Our export desk has prepared a formal quotation for your review. You can accept, request revisions, or message our team directly inside the Wholesale Quotations portal.</p>
    ${infoBoxHtml([
      { label: "Quotation #", value: `#${quotationNumber}` },
      { label: "Product", value: productDescription || "Bulk Agricultural Supply" },
      ...(quantity ? [{ label: "Quantity", value: `${quantity} ${unit || ""}`.trim() }] : []),
      ...(incoterm ? [{ label: "Incoterm", value: incoterm }] : []),
      { label: "Quoted Total", value: formattedTotal },
      ...(validUntil ? [{ label: "Valid Until", value: validUntil }] : []),
    ])}
    ${ctaButtonHtml("Review & Approve Quotation", "/wholesale/quotations")}
  `;
  return {
    subject: `Quotation #${quotationNumber} (${formattedTotal}) — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "B2B Quotation",
      title,
      badge: badgeHtml("Quotation Sent", "amber"),
      bodyHtml,
    }),
    text: `Quotation #${quotationNumber} (${formattedTotal}) is ready for your review at ${siteConfig.url}/wholesale/quotations`,
  };
}

export function quotationAcceptedTemplate({ quotationNumber, companyName, totalAmount, currency, buyerNotes }) {
  const formattedTotal = totalAmount !== undefined ? formatMoney(totalAmount, currency) : null;
  const title = `Quotation #${quotationNumber} Approved`;
  const bodyHtml = `
    <p>Buyer <strong>${esc(companyName)}</strong> has approved quotation <strong>#${esc(quotationNumber)}</strong>.</p>
    ${infoBoxHtml([
      { label: "Quotation #", value: `#${quotationNumber}` },
      { label: "Buyer Company", value: companyName },
      ...(formattedTotal ? [{ label: "Approved Value", value: formattedTotal }] : []),
      ...(buyerNotes ? [{ label: "Buyer Note", value: buyerNotes }] : []),
    ])}
    ${ctaButtonHtml("Open Admin Wholesale", "/admin/enquiries")}
  `;
  return {
    subject: `[Approved] Quotation #${quotationNumber} by ${companyName}`,
    html: wrapHtml({
      category: "Quotation Approved",
      title,
      badge: badgeHtml("Approved", "green"),
      bodyHtml,
    }),
    text: `Quotation #${quotationNumber} was approved by ${companyName}.`,
  };
}

export function quotationRejectedTemplate({ quotationNumber, companyName, buyerNotes }) {
  const title = `Quotation #${quotationNumber} Declined`;
  const bodyHtml = `
    <p>Buyer <strong>${esc(companyName)}</strong> declined quotation <strong>#${esc(quotationNumber)}</strong>.</p>
    ${infoBoxHtml([
      { label: "Quotation #", value: `#${quotationNumber}` },
      { label: "Buyer Company", value: companyName },
      ...(buyerNotes ? [{ label: "Reason / Note", value: buyerNotes }] : []),
    ])}
    ${ctaButtonHtml("Review in Admin", "/admin/enquiries")}
  `;
  return {
    subject: `[Declined] Quotation #${quotationNumber} by ${companyName}`,
    html: wrapHtml({
      category: "Quotation Update",
      title,
      badge: badgeHtml("Declined", "red"),
      bodyHtml,
    }),
    text: `Quotation #${quotationNumber} was declined by ${companyName}.`,
  };
}

export function quotationMessageTemplate({ quotationNumber, senderName, senderRole, message, isForAdmin }) {
  const title = `New Message on Quotation #${quotationNumber}`;
  const bodyHtml = `
    <p><strong>${esc(senderName)}</strong> (${senderRole === "admin" ? "AVSHDH Organics" : "Buyer"}) sent a message regarding quotation <strong>#${esc(quotationNumber)}</strong>:</p>
    <div style="margin:16px 0;padding:14px 16px;background-color:#FBF9F5;border-left:4px solid #183F20;border-radius:8px;font-size:14px;color:#18231A;">
      ${esc(message)}
    </div>
    ${ctaButtonHtml(
      isForAdmin ? "Reply in Admin Portal" : "View & Reply in Portal",
      isForAdmin ? "/admin/enquiries" : "/wholesale/quotations"
    )}
  `;
  return {
    subject: `Message on Quotation #${quotationNumber} — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Quotation Chat",
      title,
      badge: badgeHtml("New Message", "amber"),
      bodyHtml,
    }),
    text: `New message on Quotation #${quotationNumber} from ${senderName}: ${message}`,
  };
}

/* ============================================================================
 * SUPPORT TICKET TEMPLATES
 * ========================================================================== */

export function supportTicketCreatedTemplate({ orderNumber, customerName, subject, message, orderId }) {
  const title = `Support Request Received — #${orderNumber}`;
  const bodyHtml = `
    <p>Dear ${esc(customerName || "Customer")},</p>
    <p>We have received your support message for order <strong>#${esc(orderNumber)}</strong>. Our support team will reply shortly.</p>
    ${infoBoxHtml([
      { label: "Order #", value: `#${orderNumber}` },
      { label: "Topic", value: subject },
      { label: "Your Message", value: message },
    ])}
    ${ctaButtonHtml("View Order Support", orderId ? `/orders/${orderId}` : "/account/orders")}
  `;
  return {
    subject: `Support Request Received (#${orderNumber}) — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Order Support",
      title,
      badge: badgeHtml("Ticket Open", "amber"),
      bodyHtml,
    }),
    text: `We received your support request for Order #${orderNumber}: ${subject} — ${message}`,
  };
}

export function adminNewSupportTicketTemplate({ orderNumber, customerName, customerEmail, subject, message }) {
  const title = `[Admin] Order Support Request #${orderNumber}`;
  const bodyHtml = `
    <p>A customer submitted a support request for order <strong>#${esc(orderNumber)}</strong>.</p>
    ${infoBoxHtml([
      { label: "Customer", value: customerName || "Customer" },
      { label: "Email", value: customerEmail },
      { label: "Order #", value: `#${orderNumber}` },
      { label: "Topic", value: subject },
      { label: "Message", value: message },
    ])}
    ${ctaButtonHtml("Open Support Inbox", "/admin/support")}
  `;
  return {
    subject: `[Admin] Support Request #${orderNumber} — ${subject}`,
    html: wrapHtml({
      category: "Admin Alert",
      title,
      badge: badgeHtml("Support Needed", "amber"),
      bodyHtml,
    }),
    text: `Support request for #${orderNumber} from ${customerName} (${customerEmail}): ${subject} - ${message}`,
  };
}

export function supportAdminReplyTemplate({ orderNumber, customerName, status, adminReply, orderId }) {
  const statusLabel = String(status || "in_progress").replace(/_/g, " ").toUpperCase();
  const title = `Support Reply for Order #${orderNumber}`;
  const bodyHtml = `
    <p>Dear ${esc(customerName || "Customer")},</p>
    <p>Our team has updated your support request for order <strong>#${esc(orderNumber)}</strong>.</p>
    ${infoBoxHtml([
      { label: "Order #", value: `#${orderNumber}` },
      { label: "Ticket Status", value: statusLabel },
    ])}
    ${
      adminReply
        ? `<div style="margin:16px 0;padding:14px 16px;background-color:#FBF9F5;border-left:4px solid #183F20;border-radius:8px;font-size:14px;color:#18231A;">
             <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#183F20;margin-bottom:4px;">Reply from AVSHDH Organics</div>
             ${esc(adminReply)}
           </div>`
        : ""
    }
    ${ctaButtonHtml("View Order & Reply", orderId ? `/orders/${orderId}` : "/account/orders")}
  `;
  return {
    subject: `Support Update for Order #${orderNumber} — AVSHDH ORGANICS`,
    html: wrapHtml({
      category: "Order Support",
      title,
      badge: badgeHtml(statusLabel, status === "resolved" ? "green" : "amber"),
      bodyHtml,
    }),
    text: `Support update for Order #${orderNumber} (${statusLabel}): ${adminReply || "Status updated."}`,
  };
}

/* ============================================================================
 * ADMIN NOTIFICATION TEMPLATES
 * ========================================================================== */

export function adminNewRetailOrderTemplate({ orderNumber, customerName, customerEmail, totalAmount, currency, channel = "Retail" }) {
  const formattedTotal = formatMoney(totalAmount, currency);
  const title = `[Admin] New ${channel} Order #${orderNumber}`;
  const bodyHtml = `
    <p>A new <strong>${esc(channel)}</strong> order has been placed on AVSHDH ORGANICS.</p>
    ${infoBoxHtml([
      { label: "Order #", value: `#${orderNumber}` },
      { label: "Customer", value: customerName },
      ...(customerEmail ? [{ label: "Email", value: customerEmail }] : []),
      { label: "Order Total", value: formattedTotal },
    ])}
    ${ctaButtonHtml("Manage Order in Admin", "/admin/orders")}
  `;
  return {
    subject: `[Admin] New ${channel} Order #${orderNumber} (${formattedTotal})`,
    html: wrapHtml({
      category: "Admin Order Alert",
      title,
      badge: badgeHtml("New Order", "green"),
      bodyHtml,
    }),
    text: `New ${channel} order #${orderNumber} from ${customerName} (${formattedTotal})`,
  };
}

export function adminNewWholesaleEnquiryTemplate({ companyName, contactName, email, productInterest, quantity, unit, country }) {
  const title = `[Admin] New B2B Enquiry: ${companyName}`;
  const bodyHtml = `
    <p>A new bulk export enquiry was submitted.</p>
    ${infoBoxHtml([
      { label: "Company", value: `${companyName} (${country || "—"})` },
      { label: "Contact", value: `${contactName} (${email})` },
      { label: "Product", value: productInterest },
      { label: "Quantity", value: `${quantity} ${unit}` },
    ])}
    ${ctaButtonHtml("Send Quotation in Admin", "/admin/enquiries")}
  `;
  return {
    subject: `[Admin] New B2B Enquiry: ${companyName}`,
    html: wrapHtml({
      category: "Admin B2B Alert",
      title,
      badge: badgeHtml("New Enquiry", "amber"),
      bodyHtml,
    }),
    text: `New B2B enquiry from ${companyName} (${email}): ${productInterest} (${quantity} ${unit})`,
  };
}

export function adminNewCustomerTemplate({ email, name, role }) {
  const accountLabel = role === "b2b_buyer" ? "Wholesale Buyer" : "Retail Customer";
  const title = `[Admin] New ${accountLabel} Registration`;
  const bodyHtml = `
    <p>A new user has registered on AVSHDH ORGANICS.</p>
    ${infoBoxHtml([
      { label: "Name", value: name || "—" },
      { label: "Email", value: email },
      { label: "Account Type", value: accountLabel },
    ])}
    ${ctaButtonHtml("View Customers", "/admin/customers")}
  `;
  return {
    subject: `[Admin] New ${accountLabel}: ${email}`,
    html: wrapHtml({
      category: "Admin User Alert",
      title,
      badge: badgeHtml("New User", "green"),
      bodyHtml,
    }),
    text: `New ${accountLabel} registered: ${email}`,
  };
}

export function adminNewContactMessageTemplate({ name, email, subject, message }) {
  const title = `[Admin] Contact Message: ${subject || "General Enquiry"}`;
  const bodyHtml = `
    <p>You received a new contact form submission.</p>
    ${infoBoxHtml([
      { label: "From", value: name },
      { label: "Email", value: email },
      { label: "Subject", value: subject || "General Enquiry" },
    ])}
    <div style="margin:16px 0;padding:14px 16px;background-color:#FBF9F5;border-left:4px solid #C6A64B;border-radius:8px;font-size:14px;color:#18231A;">
      ${esc(message)}
    </div>
  `;
  return {
    subject: `[Admin] Contact Message: ${subject || "General Enquiry"}`,
    html: wrapHtml({
      category: "Contact Form",
      title,
      badge: badgeHtml("New Message", "amber"),
      bodyHtml,
    }),
    text: `Contact message from ${name} (${email}): ${message}`,
  };
}

export function adminLowStockTemplate({ productName, quantityAvailable, reorderLevel, unit }) {
  const title = `[Admin] Low Stock Alert: ${productName}`;
  const bodyHtml = `
    <p>Inventory for <strong>${esc(productName)}</strong> has dropped to or below its reorder threshold.</p>
    ${infoBoxHtml([
      { label: "Product", value: productName },
      { label: "Available", value: `${quantityAvailable} ${unit}` },
      { label: "Reorder Level", value: `${reorderLevel} ${unit}` },
    ])}
  `;
  return {
    subject: `[Admin] Low Stock Alert: ${productName}`,
    html: wrapHtml({
      category: "Inventory Alert",
      title,
      badge: badgeHtml("Low Stock", "red"),
      bodyHtml,
    }),
    text: `Low stock alert: ${productName} (${quantityAvailable} ${unit})`,
  };
}
