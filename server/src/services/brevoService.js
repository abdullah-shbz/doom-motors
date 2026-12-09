const axios = require('axios');

const isBrevoConfigured = () =>
  Boolean(process.env.BREVO_API_KEY && !process.env.BREVO_API_KEY.startsWith('your_'));

const sendOrderInvoiceEmail = async (order) => {
  if (!isBrevoConfigured()) {
    console.log('[Brevo] BREVO_API_KEY not configured — skipping direct email send.');
    return false;
  }

  const c = order.customerInfo || {};
  const rows = (order.items || [])
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #eee;">${i.title}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${i.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">Rs. ${(i.price * i.quantity).toLocaleString()}</td>
        </tr>`
    )
    .join('');

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
      <div style="background:#064E3B;border-bottom:3px solid #D4AF37;padding:18px 24px;color:#FFFFFF;">
        <h2 style="margin:0;">DOOM MOTORS — Order Confirmation</h2>
        <p style="margin:4px 0 0;font-size:13px;">Order #${order.orderNumber} | ${order.paymentMethod}</p>
      </div>
      <div style="padding:20px 24px;">
        <p>Hi <strong>${c.firstName || 'Customer'}</strong>, your order has been received!</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px;">
          <thead>
            <tr style="background:#0B0D0C;color:#D4AF37;">
              <th style="padding:8px;text-align:left;">Product</th>
              <th style="padding:8px;">Qty</th>
              <th style="padding:8px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p style="text-align:right;margin-top:12px;">
          Subtotal: Rs. ${Number(order.subtotal).toLocaleString()}<br/>
          Add-ons: Rs. ${Number(order.addOnsTotal || 0).toLocaleString()}<br/>
          Shipping: Rs. ${Number(order.shippingFee || 150).toLocaleString()}<br/>
          <strong>Grand Total: PKR Rs. ${Number(order.total).toLocaleString()}</strong>
        </p>
        ${
          order.invoiceUrl
            ? `<p><a href="${order.invoiceUrl}" style="display:inline-block;background:#064E3B;color:#D4AF37;border:1px solid #D4AF37;padding:10px 18px;text-decoration:none;border-radius:6px;font-weight:bold;">Download PDF Invoice</a></p>`
            : ''
        }
        <p style="font-size:12px;color:#666;margin-top:18px;">
          Delivery to: ${c.address}, ${c.city}<br/>
          Need help? Call or WhatsApp 0311-1222357 | sales@doommotors.pk
        </p>
      </div>
    </div>
  `;

  try {
    await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: {
          name: process.env.BREVO_SENDER_NAME || 'DOOM Motors',
          email: process.env.BREVO_SENDER_EMAIL || 'sales@doommotors.pk',
        },
        to: [{ email: c.email, name: `${c.firstName || ''} ${c.lastName || ''}`.trim() }],
        subject: `DOOM Motors Invoice — Order #${order.orderNumber}`,
        htmlContent,
      },
      {
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );
    return true;
  } catch (err) {
    console.error('[Brevo] Failed to send email:', err.response?.data || err.message);
    return false;
  }
};

module.exports = { sendOrderInvoiceEmail };
