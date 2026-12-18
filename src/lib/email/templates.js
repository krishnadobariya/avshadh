function wrapHtml(title, bodyHtml) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #183F20; color: #FFFFFF; padding: 20px 24px;">
        <h1 style="margin: 0; font-size: 18px; letter-spacing: 0.5px;">AVSHDH ORGANICS</h1>
        <p style="margin: 4px 0 0; font-size: 12px; color: #C6A64B;">Pure Agricultural &amp; Dehydrated Food Ingredients</p>
      </div>
      <div style="padding: 24px; background-color: #FFFFFF; color: #18231a; line-height: 1.6; font-size: 14px;">
        <h2 style="margin-top: 0; color: #183F20; font-size: 18px;">${title}</h2>
        ${bodyHtml}
      </div>
      <div style="background-color: #F7F7EF; padding: 14px 24px; font-size: 12px; color: #57534e; text-align: center;">
        AVSHDH ORGANICS · India Domestic &amp; International Bulk Supply
      </div>
    </div>
  `;
}

export function customerRegistrationTemplate({ name, accountType }) {
  const title = "Welcome to AVSHDH ORGANICS";
  const body = `<p>Dear ${name || "Customer"},</p><p>Your ${accountType || "Retail"} account has been created with AVSHDH ORGANICS.</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Welcome to AVSHDH ORGANICS, ${name || "Customer"}.` };
}

export function emailVerificationTemplate({ name, verifyUrl }) {
  const title = "Verify Your Email Address";
  const body = `<p>Dear ${name || "Customer"},</p><p>Please verify your email address by visiting: <a href="${verifyUrl}">${verifyUrl}</a></p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Verify your email: ${verifyUrl}` };
}

export function passwordResetTemplate({ resetUrl }) {
  const title = "Password Reset Request";
  const body = `<p>We received a request to reset your password. Use this link: <a href="${resetUrl}">${resetUrl}</a></p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Reset your password: ${resetUrl}` };
}

export function orderConfirmationTemplate({ orderNumber, customerName, totalAmount, currency }) {
  const title = `Order Confirmed: #${orderNumber}`;
  const body = `<p>Dear ${customerName},</p><p>Thank you for your order <strong>#${orderNumber}</strong> totaling <strong>${currency} ${totalAmount}</strong>.</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Order #${orderNumber} confirmed. Total: ${currency} ${totalAmount}` };
}

export function paymentConfirmationTemplate({ orderNumber, paymentId, amount, currency }) {
  const title = `Payment Received for Order #${orderNumber}`;
  const body = `<p>Payment of <strong>${currency} ${amount}</strong> (Ref: ${paymentId || "Confirmed"}) has been received.</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Payment received for #${orderNumber}: ${currency} ${amount}` };
}

export function orderShipmentTemplate({ orderNumber, carrier, trackingNumber }) {
  const title = `Order #${orderNumber} Dispatched`;
  const body = `<p>Your order <strong>#${orderNumber}</strong> has been dispatched.</p><p>Carrier: ${carrier || "Assigned"}<br/>Tracking #: ${trackingNumber || "Pending"}</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Order #${orderNumber} dispatched. Tracking: ${trackingNumber || "Pending"}` };
}

export function orderDeliveryTemplate({ orderNumber }) {
  const title = `Order #${orderNumber} Delivered`;
  const body = `<p>Your order <strong>#${orderNumber}</strong> has been marked as delivered. Thank you for choosing AVSHDH ORGANICS.</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Order #${orderNumber} has been delivered.` };
}

export function b2bEnquiryReceivedTemplate({ contactName, companyName, productInterest, quantity, unit }) {
  const title = "B2B Bulk Enquiry Received";
  const body = `<p>Dear ${contactName},</p><p>We have received your bulk enquiry for <strong>${companyName}</strong> (${productInterest} — ${quantity} ${unit}). Our trade desk will review and respond with a quotation.</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `We received your B2B enquiry for ${productInterest} (${quantity} ${unit}).` };
}

export function quotationGeneratedTemplate({ quotationNumber, companyName, totalAmount, currency }) {
  const title = `Quotation #${quotationNumber} Ready`;
  const body = `<p>Dear ${companyName},</p><p>Quotation <strong>#${quotationNumber}</strong> for <strong>${currency} ${totalAmount}</strong> is ready for your review in the Wholesale Portal.</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Quotation #${quotationNumber} (${currency} ${totalAmount}) is ready.` };
}

export function quotationAcceptedTemplate({ quotationNumber, companyName }) {
  const title = `Quotation #${quotationNumber} Accepted`;
  const body = `<p>Buyer <strong>${companyName}</strong> has accepted quotation <strong>#${quotationNumber}</strong>.</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Quotation #${quotationNumber} accepted by ${companyName}.` };
}

export function adminNewRetailOrderTemplate({ orderNumber, customerName, totalAmount, currency }) {
  const title = `[Admin] New Retail Order #${orderNumber}`;
  const body = `<p>Customer: ${customerName}<br/>Total: ${currency} ${totalAmount}</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `New retail order #${orderNumber} from ${customerName} (${currency} ${totalAmount})` };
}

export function adminNewWholesaleEnquiryTemplate({ companyName, contactName, email, productInterest, quantity, unit, country }) {
  const title = `[Admin] New B2B Enquiry: ${companyName}`;
  const body = `<p>Company: ${companyName} (${country})<br/>Contact: ${contactName} (${email})<br/>Product: ${productInterest} — ${quantity} ${unit}</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `New B2B enquiry from ${companyName}: ${productInterest} (${quantity} ${unit})` };
}

export function adminNewCustomerTemplate({ email, name, role }) {
  const title = `[Admin] New ${role === "b2b_buyer" ? "Wholesale" : "Retail"} Registration`;
  const body = `<p>Name: ${name || "—"}<br/>Email: ${email}<br/>Role: ${role}</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `New user registered: ${email} (${role})` };
}

export function adminNewContactMessageTemplate({ name, email, subject, message }) {
  const title = `[Admin] New Contact Message: ${subject || "General"}`;
  const body = `<p>From: ${name} (${email})</p><p>${message}</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Contact message from ${name} (${email}): ${message}` };
}

export function adminLowStockTemplate({ productName, quantityAvailable, reorderLevel, unit }) {
  const title = `[Admin] Low Stock Alert: ${productName}`;
  const body = `<p><strong>${productName}</strong> is at <strong>${quantityAvailable} ${unit}</strong> (reorder level: ${reorderLevel} ${unit}).</p>`;
  return { subject: title, html: wrapHtml(title, body), text: `Low stock alert: ${productName} (${quantityAvailable} ${unit})` };
}
