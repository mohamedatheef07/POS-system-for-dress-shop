import React, { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

const PrintReceipt = ({ sale, onClose }) => {
  const { settings } = useSettings();

  useEffect(() => {
    // Automatically trigger printing when loaded
    const timer = setTimeout(() => {
      window.print();
      if (onClose) onClose();
    }, 500);

    return () => clearTimeout(timer);
  }, [sale, onClose]);

  if (!sale) return null;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const currency = settings.currency || 'Rs.';

  return (
    <div id="print-area" class="bg-white text-black p-4 w-[80mm] mx-auto font-mono text-[11px] leading-tight">
      {/* Header */}
      <div class="text-center font-bold text-sm uppercase">
        {settings.shop_name}
      </div>
      <div class="text-center text-[10px] mt-1">
        {settings.shop_address}
      </div>
      <div class="text-center text-[10px]">
        Tel: {settings.shop_phone}
      </div>
      
      <div class="border-b border-dashed border-black my-2"></div>

      {/* Invoice Meta Info */}
      <div class="space-y-0.5 text-[10px]">
        <div class="flex justify-between">
          <span>INVOICE NO:</span>
          <span class="font-bold">{sale.invoice_no}</span>
        </div>
        <div class="flex justify-between">
          <span>DATE/TIME:</span>
          <span>{formatDate(sale.created_at || new Date())}</span>
        </div>
        <div class="flex justify-between">
          <span>CASHIER:</span>
          <span class="uppercase">{sale.cashier_name || 'Staff'}</span>
        </div>
        {sale.customer_name && (
          <>
            <div class="flex justify-between">
              <span>CUSTOMER:</span>
              <span class="uppercase">{sale.customer_name}</span>
            </div>
            <div class="flex justify-between">
              <span>CONTACT:</span>
              <span>{sale.customer_phone}</span>
            </div>
          </>
        )}
      </div>

      <div class="border-b border-dashed border-black my-2"></div>

      {/* Items Header */}
      <div class="flex font-bold text-[10px]">
        <span class="w-[45%] text-left">ITEM</span>
        <span class="w-[15%] text-center">QTY</span>
        <span class="w-[20%] text-right">PRICE</span>
        <span class="w-[20%] text-right">TOTAL</span>
      </div>

      <div class="border-b border-black my-1"></div>

      {/* Items list */}
      <div class="space-y-1.5 my-2">
        {sale.items && sale.items.map((item, index) => (
          <div key={index} class="flex items-start">
            {/* Name, size and color */}
            <div class="w-[45%] text-left flex flex-col pr-1">
              <span class="font-medium truncate">{item.product_name || item.name}</span>
              {(item.size || item.color) && (
                <span class="text-[9px] text-slate-500">
                  {item.size ? `S:${item.size}` : ''} {item.color ? `C:${item.color}` : ''}
                </span>
              )}
            </div>
            <span class="w-[15%] text-center">{item.quantity}</span>
            <span class="w-[20%] text-right">{(parseFloat(item.price)).toFixed(2)}</span>
            <span class="w-[20%] text-right">{(item.subtotal || item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div class="border-b border-dashed border-black my-2"></div>

      {/* Totals Section */}
      <div class="space-y-1 text-right font-medium">
        <div class="flex justify-between">
          <span>SUB TOTAL:</span>
          <span>{currency} {parseFloat(sale.total_amount).toFixed(2)}</span>
        </div>
        
        {parseFloat(sale.discount_amount) > 0 && (
          <div class="flex justify-between text-[10px]">
            <span>DISCOUNT:</span>
            <span>- {currency} {parseFloat(sale.discount_amount).toFixed(2)}</span>
          </div>
        )}
        
        {parseFloat(sale.tax_amount) > 0 && (
          <div class="flex justify-between text-[10px]">
            <span>TAX ({settings.tax_percentage}%):</span>
            <span>{currency} {parseFloat(sale.tax_amount).toFixed(2)}</span>
          </div>
        )}

        <div class="flex justify-between font-bold text-sm border-t border-black pt-1">
          <span>NET TOTAL:</span>
          <span>{currency} {parseFloat(sale.net_amount).toFixed(2)}</span>
        </div>
      </div>

      <div class="border-b border-dashed border-black my-2"></div>

      {/* Payments Section */}
      <div class="space-y-0.5 text-[10px]">
        <div class="flex justify-between">
          <span>PAYMENT METHOD:</span>
          <span class="uppercase font-bold">{sale.payment_method}</span>
        </div>
        {sale.payments && sale.payments[0] && (
          <>
            <div class="flex justify-between">
              <span>AMOUNT PAID:</span>
              <span>{currency} {parseFloat(sale.payments[0].amount_paid).toFixed(2)}</span>
            </div>
            <div class="flex justify-between">
              <span>CHANGE DUE:</span>
              <span>{currency} {parseFloat(sale.payments[0].change_amount).toFixed(2)}</span>
            </div>
          </>
        )}
      </div>

      <div class="border-b border-dashed border-black my-3"></div>

      {/* Footer thank you */}
      <div class="text-center text-[10px] space-y-1.5">
        <p class="leading-snug">{settings.receipt_footer}</p>
      </div>

      {/* Simulated Barcode */}
      <div class="flex flex-col items-center mt-4 space-y-1 no-print">
        <div class="w-48 h-6 bg-black flex justify-between px-2 items-center text-white text-[8px] tracking-[4px]">
          ||||| | |||| ||| |||| |
        </div>
        <span class="text-[9px] tracking-widest">{sale.invoice_no}</span>
      </div>
    </div>
  );
};

export default PrintReceipt;
