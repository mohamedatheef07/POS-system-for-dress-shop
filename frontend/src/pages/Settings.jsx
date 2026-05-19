import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Store, Percent, ShieldCheck, Save } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { toast } from '../components/Toast';

const Settings = () => {
  const { settings, updateSettings, loading } = useSettings();
  const [formData, setFormData] = useState({
    shop_name: '',
    shop_address: '',
    shop_phone: '',
    tax_percentage: '',
    currency: '',
    receipt_footer: ''
  });
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        shop_name: settings.shop_name || '',
        shop_address: settings.shop_address || '',
        shop_phone: settings.shop_phone || '',
        tax_percentage: settings.tax_percentage || '8.00',
        currency: settings.currency || 'Rs.',
        receipt_footer: settings.receipt_footer || ''
      });
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveLoading(true);

    const res = await updateSettings(formData);
    setSaveLoading(false);

    if (res.success) {
      toast.success('Shop configurations updated successfully!');
    } else {
      toast.error(res.message);
    }
  };

  if (loading) {
    return (
      <div class="flex items-center justify-center min-h-[50vh]">
        <div class="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div class="max-w-3xl space-y-6">
      {/* Title */}
      <div>
        <h2 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          Shop Configurations
        </h2>
        <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">
          Modify store parameters, receipt headers and tax variables. These changes affect invoices immediately.
        </p>
      </div>

      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
        <h3 class="text-sm font-bold text-slate-800 dark:text-white flex items-center space-x-2 pb-4 border-b border-slate-100 dark:border-slate-800/60 mb-6">
          <Store className="w-5 h-5 text-brand-500" />
          <span>General Metadata Settings</span>
        </h3>

        <form onSubmit={handleSubmit} class="space-y-5 text-xs font-semibold text-slate-500">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Shop Name */}
            <div>
              <label class="block mb-1.5">Shop Business Name *</label>
              <input
                type="text"
                value={formData.shop_name}
                onChange={(e) => setFormData({ ...formData, shop_name: e.target.value })}
                placeholder="NEW MALLIKAS"
                class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-bold"
                required
              />
            </div>

            {/* Shop Phone */}
            <div>
              <label class="block mb-1.5">Contact Helpline Phone *</label>
              <input
                type="text"
                value={formData.shop_phone}
                onChange={(e) => setFormData({ ...formData, shop_phone: e.target.value })}
                placeholder="+94 45 225 5588"
                class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-mono"
                required
              />
            </div>

            {/* Shop Address */}
            <div class="md:col-span-2">
              <label class="block mb-1.5">Store Branch Address *</label>
              <input
                type="text"
                value={formData.shop_address}
                onChange={(e) => setFormData({ ...formData, shop_address: e.target.value })}
                placeholder="Main Street, Manana, Kalawana, Ratnapura, Sri Lanka"
                class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                required
              />
            </div>

            {/* Tax Percentage */}
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label>Tax Rate Percentage (%) *</label>
                <span class="text-[9px] text-slate-400 font-bold uppercase">VAT / VAT-inclusive NBT</span>
              </div>
              <div class="relative">
                <span class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400">
                  <Percent className="w-3.5 h-3.5" />
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.tax_percentage}
                  onChange={(e) => setFormData({ ...formData, tax_percentage: e.target.value })}
                  placeholder="8.00"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-bold"
                  required
                />
              </div>
            </div>

            {/* Currency Symbol */}
            <div>
              <label class="block mb-1.5">Default Currency Label *</label>
              <input
                type="text"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                placeholder="Rs."
                class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-mono font-bold"
                required
              />
            </div>

            {/* Receipt Footer Message */}
            <div class="md:col-span-2">
              <label class="block mb-1.5">Receipt Invoice Footer Message</label>
              <textarea
                value={formData.receipt_footer}
                onChange={(e) => setFormData({ ...formData, receipt_footer: e.target.value })}
                placeholder="Thank you for shopping with us! Come again."
                rows="3"
                class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
              />
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span class="flex items-center space-x-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin secure connection verified</span>
            </span>
            
            <button
              type="submit"
              disabled={saveLoading}
              class="flex items-center space-x-2 px-6 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white rounded-2xl shadow-lg shadow-brand-500/10 font-bold text-xs transition-all active:scale-[0.98]"
            >
              {saveLoading ? (
                <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Configuration</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
