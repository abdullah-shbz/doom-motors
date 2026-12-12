const axios = require('axios');

const triggerN8nWorkflow = async (pathSegment, payload) => {
  const baseUrl = process.env.N8N_WEBHOOK_BASE_URL;
  if (!baseUrl) return false;

  const url = `${baseUrl.replace(/\/$/, '')}/${pathSegment.replace(/^\//, '')}`;
  try {
    await axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json', 'X-Pinggy-No-Screen': 'true',
        'x-n8n-secret': process.env.N8N_WEBHOOK_SECRET || 'sehgalmotors_n8n_shared_secret',
      },
      timeout: 5000,
    });
    return true;
  } catch (err) {
    // Non-blocking: order placement still succeeds even if n8n is offline
    console.warn(`[n8n] Webhook ${pathSegment} skipped/offline:`, err.message);
    return false;
  }
};

const notifyOrderAutomations = async (order) => {
  const payload = {
    orderId: order._id,
    orderNumber: order.orderNumber,
    customerInfo: order.customerInfo,
    items: order.items,
    addOns: order.addOns,
    subtotal: order.subtotal,
    addOnsTotal: order.addOnsTotal,
    shippingFee: order.shippingFee,
    total: order.total,
    paymentMethod: order.paymentMethod,
    status: order.status,
    invoiceUrl: order.invoiceUrl,
    createdAt: order.createdAt,
  };

  await Promise.allSettled([
    triggerN8nWorkflow('order-analysis', payload),
    triggerN8nWorkflow('email-invoice', payload),
    triggerN8nWorkflow('whatsapp-invoice', payload),
  ]);
};

module.exports = { triggerN8nWorkflow, notifyOrderAutomations };
