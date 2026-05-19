import React, { useState, useEffect } from 'react';
import { Boxes, Search, Calendar, User, ArrowDownRight, ArrowUpRight, Barcode } from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/Toast';

const Inventory = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products/inventory/logs');
      if (res.data.success) {
        setLogs(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load stock movements audit trail.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Filter logs programmatically
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.product_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.barcode.includes(searchQuery) ||
                          (log.note && log.note.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = typeFilter === 'all' || 
                        (typeFilter === 'sale' && log.type === 'sale') ||
                        (typeFilter === 'stock-in' && log.type === 'stock-in') ||
                        (typeFilter === 'stock-out' && log.type === 'stock-out') ||
                        (typeFilter === 'adjustment' && log.type === 'adjustment');
    return matchesSearch && matchesType;
  });

  return (
    <div class="space-y-6">
      {/* Welcome header */}
      <div>
        <h2 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          Stock Movement Audit
        </h2>
        <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">
          Comprehensive real-time ledger tracking every single stock increase, checkout sale deduction and manual quantity adjust.
        </p>
      </div>

      {/* Audit Search bar */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Search */}
        <div class="relative md:col-span-2">
          <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search logs by clothing name, barcode, cashier or reference note..."
            class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none text-xs dark:text-white font-medium"
          />
        </div>

        {/* Filter type */}
        <div class="relative">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            class="w-full pl-3 pr-8 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none text-xs dark:text-white font-semibold appearance-none"
          >
            <option value="all">All Movement Categories</option>
            <option value="stock-in">Supplier Stock-In (+)</option>
            <option value="stock-out">Manual Stock-Out (-)</option>
            <option value="sale">Cashier Checkout Sale (-)</option>
            <option value="adjustment">Stock Adjustment</option>
          </select>
          <span class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 pointer-events-none">
            <Boxes className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-premium overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <th class="py-4 pl-6">Movement Timestamp</th>
                <th class="py-4">Apparel Product</th>
                <th class="py-4">Barcode</th>
                <th class="py-4 text-center">Movement Type</th>
                <th class="py-4 text-center">Qty Shift</th>
                <th class="py-4">Cashier / Staff</th>
                <th class="py-4 pr-6">Audit Reference Note</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-medium">
              {loading ? (
                <tr>
                  <td colSpan="7" class="py-12 text-center text-slate-400">
                    <div class="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <span>Loading movement ledger...</span>
                  </td>
                </tr>
              ) : filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr key={log.id} class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    {/* Timestamp */}
                    <td class="py-4 pl-6 text-slate-500 flex items-center space-x-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(log.created_at)}</span>
                    </td>

                    {/* Product Name */}
                    <td class="py-4 font-bold text-slate-800 dark:text-slate-200 max-w-[200px] truncate" title={log.product_name}>
                      {log.product_name}
                    </td>

                    {/* Barcode */}
                    <td class="py-4 font-mono font-bold text-slate-400">{log.barcode}</td>

                    {/* Movement Badge */}
                    <td class="py-4 text-center">
                      <span class={`
                        inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider
                        ${log.type === 'sale'
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400'
                          : log.type === 'stock-in'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                        }
                      `}>
                        {log.type}
                      </span>
                    </td>

                    {/* Quantity change */}
                    <td class="py-4 text-center">
                      <div class="flex items-center justify-center space-x-1">
                        {log.quantity > 0 ? (
                          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5 text-rose-500" />
                        )}
                        <span class={`font-black text-xs
                          ${log.quantity > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}
                        `}>
                          {log.quantity > 0 ? `+${log.quantity}` : log.quantity}
                        </span>
                      </div>
                    </td>

                    {/* User profile */}
                    <td class="py-4 text-slate-700 dark:text-slate-300 flex items-center space-x-2">
                      <div class="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[9px] font-bold">
                        U
                      </div>
                      <span class="font-bold">{log.user_name}</span>
                    </td>

                    {/* Note */}
                    <td class="py-4 pr-6 text-slate-500 max-w-[250px] truncate" title={log.note}>
                      {log.note || <span class="text-slate-400 font-normal italic">No reference note</span>}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" class="py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    No matching stock movement logs found in ledger.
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

export default Inventory;
