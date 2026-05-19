import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Shirt, 
  AlertTriangle, 
  Users, 
  ShoppingCart, 
  Calendar,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/Toast';
import StatCard from '../components/StatCard';
import { SalesTrendChart, BestSellersChart } from '../components/ChartSection';
import { useSettings } from '../context/SettingsContext';

const Dashboard = () => {
  const { settings } = useSettings();
  const [stats, setStats] = useState({
    totalSales: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    totalCustomers: 0
  });
  const [weeklySales, setWeeklySales] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/dashboard');
      if (res.data.success && res.data.data) {
        const { stats, weeklySales, bestSellers, recentTransactions } = res.data.data;
        setStats(stats);
        setWeeklySales(weeklySales);
        setBestSellers(bestSellers);
        setRecentTransactions(recentTransactions);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
      toast.error('Could not fetch analytical metrics.');
    } finally {
      setLoading(false);
    }
  };

  const handleVoidInvoice = async (id, invoiceNo) => {
    const confirmVoid = window.confirm(`Are you absolutely sure you want to VOID and refund Invoice #${invoiceNo}? This will restore the items back into inventory stock immediately.`);
    if (!confirmVoid) return;

    try {
      const res = await api.post(`/sales/${id}/return`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to void invoice.');
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const currency = settings.currency || 'Rs.';

  if (loading) {
    return (
      <div class="flex items-center justify-center min-h-[70vh]">
        <div class="flex flex-col items-center space-y-4">
          <div class="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p class="text-sm font-medium text-slate-500">Loading business analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div class="space-y-6">
      {/* Welcome Title Banner */}
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Store Performance
          </h2>
          <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">
            Real-time billing activity, inventory counts and cashier performance logs.
          </p>
        </div>
        
        <button
          onClick={fetchDashboardData}
          class="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all font-semibold text-xs active:scale-[0.98]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Gross Sales" 
          value={`${currency} ${stats.totalSales.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}`}
          icon={TrendingUp}
          trend="+12.4%"
          description="Lifetime store earnings"
          color="emerald"
        />
        <StatCard 
          title="Apparel Products" 
          value={stats.totalProducts}
          icon={Shirt}
          trend="+3 items"
          description="Total items registered"
          color="gold"
        />
        <StatCard 
          title="Low Stock Alerts" 
          value={stats.lowStockProducts}
          icon={AlertTriangle}
          trend={stats.lowStockProducts > 0 ? `${stats.lowStockProducts} critical` : 'All good'}
          description="Quantity is <= 5 units"
          color="rose"
        />
        <StatCard 
          title="Active Customers" 
          value={stats.totalCustomers}
          icon={Users}
          trend="+8"
          description="Loyalty card members"
          color="blue"
        />
      </div>

      {/* Charts Panels */}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend (Weekly) */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/60">
            <div>
              <h3 class="text-base font-bold text-slate-800 dark:text-white leading-none">Weekly Revenue Trend</h3>
              <span class="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-1 block">Past 7 days income</span>
            </div>
            <span class="p-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center text-slate-500">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <SalesTrendChart data={weeklySales} />
        </div>

        {/* Top Selling Products */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/60">
            <div>
              <h3 class="text-base font-bold text-slate-800 dark:text-white leading-none">Best Selling Clothes</h3>
              <span class="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-1 block">High turnover volume</span>
            </div>
            <span class="p-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 flex items-center text-slate-500">
              <Shirt className="w-4 h-4" />
            </span>
          </div>
          <BestSellersChart data={bestSellers} />
        </div>
      </div>

      {/* Grid: Recent Checkout Invoices & Low Stock Items */}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices list */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-premium lg:col-span-2">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/60 mb-4">
            <div>
              <h3 class="text-base font-bold text-slate-800 dark:text-white leading-none">Recent Checkout Transactions</h3>
              <span class="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-1 block">Live cashier logs</span>
            </div>
            <ShoppingCart className="w-4 h-4 text-slate-400" />
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800">
                  <th class="pb-3 pl-2">Invoice No</th>
                  <th class="pb-3">Date</th>
                  <th class="pb-3">Customer</th>
                  <th class="pb-3">Cashier</th>
                  <th class="pb-3 text-right">Amount</th>
                  <th class="pb-3 text-right pr-2">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-50 dark:divide-slate-900 text-xs">
                {recentTransactions.length > 0 ? (
                  recentTransactions.map((trx) => (
                    <tr key={trx.id} class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                      <td class="py-3 pl-2 font-mono font-bold text-brand-600 dark:text-brand-500">{trx.invoice_no}</td>
                      <td class="py-3 text-slate-500">
                        {new Date(trx.created_at).toLocaleDateString(undefined, {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}
                      </td>
                      <td class="py-3 font-semibold text-slate-700 dark:text-slate-300">
                        {trx.customer_name || <span class="text-slate-400">Guest Customer</span>}
                      </td>
                      <td class="py-3 text-slate-600 dark:text-slate-400">{trx.cashier_name}</td>
                      <td class="py-3 text-right font-bold text-slate-800 dark:text-white">
                        {currency} {trx.net_amount.toFixed(2)}
                      </td>
                      <td class="py-3 text-right pr-2">
                        <button
                          onClick={() => handleVoidInvoice(trx.id, trx.invoice_no)}
                          class="px-2 py-1 text-[9px] font-extrabold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all active:scale-[0.97]"
                        >
                          Void & Refund
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" class="py-8 text-center text-slate-400 dark:text-slate-500 font-medium">
                      No billing checkouts recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Best sellers stats summary */}
        <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-premium flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/60 mb-4">
              <div>
                <h3 class="text-base font-bold text-slate-800 dark:text-white leading-none">Best Seller Summary</h3>
                <span class="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-1 block">Most popular stock</span>
              </div>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>

            <div class="space-y-4">
              {bestSellers.length > 0 ? (
                bestSellers.map((item, idx) => (
                  <div key={idx} class="flex items-center justify-between text-xs">
                    <div class="flex items-center space-x-3 min-w-0">
                      <span class={`w-5 h-5 flex items-center justify-center rounded-lg font-bold
                        ${idx === 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}
                      `}>
                        {idx + 1}
                      </span>
                      <span class="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[130px]" title={item.name}>
                        {item.name}
                      </span>
                    </div>
                    <div class="flex items-center space-x-2 text-right">
                      <span class="font-bold text-slate-800 dark:text-white">{item.sold_qty} sold</span>
                      <span class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                        ({currency} {item.revenue.toLocaleString()})
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p class="text-center text-slate-400 py-8 text-xs font-medium">
                  Sales logs pending population.
                </p>
              )}
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 text-center">
            <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
              NEW MALLIKAS STORE POS
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
