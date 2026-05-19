import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Search, 
  Calendar, 
  Download, 
  TrendingUp, 
  Percent, 
  Receipt,
  MapPin,
  RefreshCw 
} from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/Toast';
import { useSettings } from '../context/SettingsContext';

const Reports = () => {
  const { settings } = useSettings();
  
  // Date states (default: past 30 days)
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [summary, setSummary] = useState({
    revenue: 0,
    tax: 0,
    discounts: 0,
    transactionCount: 0
  });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSalesReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/sales?startDate=${startDate}&endDate=${endDate}`);
      if (res.data.success) {
        setSummary(res.data.summary);
        setTransactions(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to query sales database range.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesReport();
  }, []);

  const currency = settings.currency || 'Rs.';

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    fetchSalesReport();
  };

  const handleVoidInvoice = async (id, invoiceNo) => {
    const confirmVoid = window.confirm(`Are you absolutely sure you want to VOID and refund Invoice #${invoiceNo}? This will restore the items back into inventory stock immediately.`);
    if (!confirmVoid) return;

    try {
      const res = await api.post(`/sales/${id}/return`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchSalesReport();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to void invoice.');
    }
  };

  // CSV Exporter Action
  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.warning('No records found in range to export.');
      return;
    }

    const headers = ['Invoice No', 'Timestamp', 'Payment Method', 'Customer Member', 'Discount', 'Tax', 'Net Amount', 'Cashier'];
    const rows = transactions.map(t => [
      t.invoice_no,
      new Date(t.created_at).toLocaleString(),
      t.payment_method.toUpperCase(),
      t.customer_name || 'Guest Customer',
      t.discount_amount.toFixed(2),
      t.tax_amount.toFixed(2),
      t.net_amount.toFixed(2),
      t.cashier_name
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `NM_Sales_Report_${startDate}_to_${endDate}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Sales report exported to CSV successfully!');
  };

  return (
    <div class="space-y-6">
      {/* Title Header with Export Action */}
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Financial Analytics
          </h2>
          <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">
            Review detailed accounting revenue logs, VAT tax metrics and cashier checkout trends.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={transactions.length === 0 || loading}
          class="flex items-center space-x-2 px-4 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 text-white rounded-2xl shadow-lg shadow-brand-500/10 font-bold text-xs transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Statement</span>
        </button>
      </div>

      {/* FILTER FORM */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium">
        <form onSubmit={handleQuerySubmit} class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs font-bold text-slate-400">
          {/* Start Date */}
          <div>
            <label class="block mb-1.5 uppercase tracking-wider text-[10px]">Start Date *</label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Calendar className="w-4 h-4" />
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none dark:text-white font-semibold"
                required
              />
            </div>
          </div>

          {/* End Date */}
          <div>
            <label class="block mb-1.5 uppercase tracking-wider text-[10px]">End Date *</label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Calendar className="w-4 h-4" />
              </span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none dark:text-white font-semibold"
                required
              />
            </div>
          </div>

          {/* Submit Query */}
          <button
            type="submit"
            disabled={loading}
            class="w-full py-3.5 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center space-x-2 text-xs transition-colors active:scale-[0.99]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Generate Audit Range</span>
          </button>
        </form>
      </div>

      {/* METRIC SUMMARIES GRID */}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Net Revenue */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Gross Income</span>
          <h3 class="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-1.5">
            {currency} {summary.revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </h3>
          <div class="flex items-center space-x-1 mt-3.5 text-xs text-slate-400">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span>In range accounting turnover</span>
          </div>
        </div>

        {/* Taxes */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Taxes Collected</span>
          <h3 class="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-1.5">
            {currency} {summary.tax.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </h3>
          <div class="flex items-center space-x-1 mt-3.5 text-xs text-slate-400">
            <Percent className="w-3.5 h-3.5 text-blue-500" />
            <span>Accumulated VAT sales tax</span>
          </div>
        </div>

        {/* Discounts */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Discounts Granted</span>
          <h3 class="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-1.5 text-rose-600 dark:text-rose-400">
            {currency} {summary.discounts.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </h3>
          <div class="flex items-center space-x-1 mt-3.5 text-xs text-slate-400">
            <Percent className="w-3.5 h-3.5 text-rose-500" />
            <span>Shoppers savings applied</span>
          </div>
        </div>

        {/* Sales invoices count */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Checkout Transactions</span>
          <h3 class="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-1.5">
            {summary.transactionCount} billing
          </h3>
          <div class="flex items-center space-x-1 mt-3.5 text-xs text-slate-400">
            <Receipt className="w-3.5 h-3.5 text-brand-500" />
            <span>Invoices printed in range</span>
          </div>
        </div>
      </div>

      {/* DETAILED TRANSACTION LEDGER */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-premium overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <th class="py-4 pl-6">Invoice Number</th>
                <th class="py-4">Checkout Date</th>
                <th class="py-4">Payment Method</th>
                <th class="py-4">Linked Customer</th>
                <th class="py-4">Discount</th>
                <th class="py-4">Tax (VAT)</th>
                <th class="py-4">Cashier Staff</th>
                <th class="py-4 text-right">Net Income</th>
                <th class="py-4 pr-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
              {loading ? (
                <tr>
                  <td colSpan="9" class="py-12 text-center text-slate-400">
                    <div class="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <span>Computing range financial records...</span>
                  </td>
                </tr>
              ) : transactions.length > 0 ? (
                transactions.map((t) => (
                  <tr key={t.id} class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    {/* Invoice */}
                    <td class="py-4 pl-6 font-mono font-bold text-brand-600 dark:text-brand-500">
                      {t.invoice_no}
                    </td>

                    {/* Date */}
                    <td class="py-4 text-slate-500 font-medium">
                      {new Date(t.created_at).toLocaleString(undefined, {month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit'})}
                    </td>

                    {/* Method */}
                    <td class="py-4 uppercase text-[10px] text-slate-600 dark:text-slate-400 font-bold">{t.payment_method}</td>

                    {/* Customer */}
                    <td class="py-4 text-slate-700 dark:text-slate-300">
                      {t.customer_name || <span class="text-slate-400 font-normal italic">Guest Customer</span>}
                    </td>

                    {/* Discount */}
                    <td class="py-4 text-rose-600 dark:text-rose-400">
                      {parseFloat(t.discount_amount) > 0 ? `-${currency} ${parseFloat(t.discount_amount).toFixed(2)}` : '-'}
                    </td>

                    {/* Tax */}
                    <td class="py-4 text-slate-500">
                      {parseFloat(t.tax_amount) > 0 ? `${currency} ${parseFloat(t.tax_amount).toFixed(2)}` : '-'}
                    </td>

                    {/* Cashier */}
                    <td class="py-4 text-slate-600 dark:text-slate-400">{t.cashier_name}</td>

                    {/* Net Total */}
                    <td class="py-4 text-right font-black text-slate-850 dark:text-white">
                      {currency} {parseFloat(t.net_amount).toFixed(2)}
                    </td>

                    {/* Void Action */}
                    <td class="py-4 pr-6 text-right">
                      <button
                        onClick={() => handleVoidInvoice(t.id, t.invoice_no)}
                        class="px-2.5 py-1 text-[9px] font-extrabold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all active:scale-[0.97]"
                      >
                        Void & Refund
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" class="py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    No checkout transactions completed between {startDate} and {endDate}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
