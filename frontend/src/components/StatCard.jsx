import React from 'react';

const StatCard = ({ title, value, icon: Icon, description, trend, color = 'gold' }) => {
  const colorMaps = {
    gold: 'bg-brand-500/10 text-brand-600 border-brand-500/20 dark:text-brand-500',
    emerald: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
    blue: 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400',
    rose: 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400',
  };

  return (
    <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-premium hover:shadow-premium-hover transition-all duration-300 transform hover:-translate-y-0.5">
      <div class="flex items-start justify-between">
        {/* Metric Value */}
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {title}
          </span>
          <h3 class="text-3xl font-extrabold text-slate-800 dark:text-white mt-2 tracking-tight">
            {value}
          </h3>
        </div>

        {/* Icon Emblem */}
        <div class={`w-12 h-12 rounded-2xl flex items-center justify-center border ${colorMaps[color] || colorMaps.gold}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>

      {/* Trend & Context */}
      <div class="flex items-center space-x-1.5 mt-5">
        {trend && (
          <span class={`
            text-xs font-bold px-1.5 py-0.5 rounded-lg
            ${trend.startsWith('+') 
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' 
              : 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
            }
          `}>
            {trend}
          </span>
        )}
        <span class="text-xs font-medium text-slate-400 dark:text-slate-500">
          {description || 'vs last billing cycle'}
        </span>
      </div>
    </div>
  );
};

export default StatCard;
