const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { isCloudinaryConfigured, uploadBufferToCloudinary } = require('../config/cloudinary');

const generateInvoicePDFBuffer = (order) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: 'A4' });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header band
    doc.rect(0, 0, doc.page.width, 86).fill('#064E3B');
    doc.rect(0, 82, doc.page.width, 4).fill('#D4AF37');
    doc.fillColor('#D4AF37').fontSize(22).font('Helvetica-Bold').text('DOOM MOTORS', 45, 24);
    doc.fillColor('#E2E8F0').fontSize(10).font('Helvetica').text("Pakistan's Premier Car Accessories & PPF Studio", 45, 52);
    doc.fillColor('#FFFFFF').fontSize(11).font('Helvetica-Bold').text(`INVOICE #${order.orderNumber}`, 360, 28, { align: 'right', width: 190 });
    doc.fillColor('#CBD5E1').fontSize(9).font('Helvetica').text(`Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString('en-PK')}`, 360, 48, { align: 'right', width: 190 });

    doc.moveDown(3);
    doc.fillColor('#111111');

    // Customer details
    const c = order.customerInfo || {};
    doc.fontSize(11).font('Helvetica-Bold').text('Bill / Ship To:', 45, 110);
    doc.fontSize(10).font('Helvetica')
      .text(`${c.firstName || ''} ${c.lastName || ''}`.trim(), 45, 128)
      .text(`${c.address || ''}, ${c.city || ''} ${c.postalCode || ''}`, 45, 143)
      .text(`Phone: ${c.phone || ''} | Email: ${c.email || ''}`, 45, 158);

    doc.fontSize(11).font('Helvetica-Bold').text('Order Summary:', 350, 110);
    doc.fontSize(10).font('Helvetica')
      .text(`Payment: ${order.paymentMethod || 'COD'}`, 350, 128)
      .text(`Status: ${order.status || 'Pending'}`, 350, 143)
      .text(`Tracking: ${order.trackingNumber || 'Assigned on dispatch'}`, 350, 158);

    // Table header
    let y = 198;
    doc.rect(45, y, 505, 24).fill('#0B0D0C');
    doc.fillColor('#D4AF37').fontSize(10).font('Helvetica-Bold')
      .text('Item', 55, y + 7, { width: 270 })
      .text('Qty', 330, y + 7, { width: 45, align: 'center' })
      .text('Price', 385, y + 7, { width: 75, align: 'right' })
      .text('Total', 465, y + 7, { width: 75, align: 'right' });

    y += 30;
    doc.fillColor('#111111').font('Helvetica');

    for (const item of order.items || []) {
      doc.fontSize(9.5)
        .text(item.title || 'Product', 55, y, { width: 270 })
        .text(String(item.quantity), 330, y, { width: 45, align: 'center' })
        .text(`Rs. ${Number(item.price).toLocaleString()}`, 385, y, { width: 75, align: 'right' })
        .text(`Rs. ${(Number(item.price) * Number(item.quantity)).toLocaleString()}`, 465, y, { width: 75, align: 'right' });
      y += 24;
      doc.moveTo(45, y - 4).lineTo(550, y - 4).strokeColor('#E5E7EB').stroke();
    }

    // Add-ons
    y += 10;
    const addOnsList = [];
    if (order.addOns?.insuredShipping) addOnsList.push('Insured Shipping (Rs. 100)');
    if (order.addOns?.extendedReturn) addOnsList.push('30 Days Extended Return (Rs. 200)');
    if (order.addOns?.extraSafeBox) addOnsList.push('Extra Safe Box (Rs. 80)');
    if (addOnsList.length) {
      doc.fontSize(9).fillColor('#4B5563').text(`Selected Add-ons: ${addOnsList.join(' â€¢ ')}`, 55, y);
      y += 20;
    }

    // Totals box
    y += 10;
    doc.fillColor('#111111').fontSize(10).font('Helvetica')
      .text('Subtotal:', 360, y, { width: 100, align: 'right' })
      .text(`Rs. ${Number(order.subtotal || 0).toLocaleString()}`, 465, y, { width: 80, align: 'right' });
    y += 18;
    doc.text('Add-ons:', 360, y, { width: 100, align: 'right' })
      .text(`Rs. ${Number(order.addOnsTotal || 0).toLocaleString()}`, 465, y, { width: 80, align: 'right' });
    y += 18;
    doc.text('Shipping:', 360, y, { width: 100, align: 'right' })
      .text(`Rs. ${Number(order.shippingFee || 150).toLocaleString()}`, 465, y, { width: 80, align: 'right' });
    y += 22;
    doc.font('Helvetica-Bold').fontSize(12)
      .text('Grand Total:', 340, y, { width: 120, align: 'right' })
      .text(`PKR Rs. ${Number(order.total || 0).toLocaleString()}`, 460, y, { width: 85, align: 'right' });

    // Footer
    doc.fontSize(8.5).font('Helvetica').fillColor('#6B7280')
      .text('Helpline / WhatsApp: 0311-1222357 | Email: sales@doommotors.pk | 7 Days Easy Return & Exchange', 45, 760, {
        align: 'center',
        width: 505,
      });

    doc.end();
  });

const createAndStoreInvoice = async (order, baseUrl = '') => {
  const pdfBuffer = await generateInvoicePDFBuffer(order);
  const filename = `invoice-${order.orderNumber}.pdf`;

  if (isCloudinaryConfigured()) {
    const result = await uploadBufferToCloudinary(pdfBuffer, {
      folder: 'sehgalmotors/invoices',
      public_id: `invoice-${order.orderNumber}`,
      resource_type: 'raw',
      format: 'pdf',
      overwrite: true,
    });
    return { url: result.secure_url, buffer: pdfBuffer };
  }

  // Graceful local fallback so invoices work even before Cloudinary keys are pasted
  const dir = (process.env.VERCEL ? '/tmp/invoices' : path.join(__dirname, '../../uploads/invoices'));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), pdfBuffer);
  return { url: `${baseUrl}/invoices/${filename}`, buffer: pdfBuffer };
};

module.exports = { generateInvoicePDFBuffer, createAndStoreInvoice };

