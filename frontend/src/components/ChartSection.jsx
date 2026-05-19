import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export const SalesTrendChart = ({ data }) => {
  return (
    <div class="h-[320px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#d4af37" stopOpacity={0.25}/>
              <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" class="dark:stroke-slate-800" />
          <XAxis 
            dataKey="date" 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            dy={10}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            dx={-10}
            tickFormatter={(val) => `Rs.${val}`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1e293b', 
              border: 'none', 
              borderRadius: '12px',
              color: '#f8fafc',
              fontSize: '12px'
            }}
            formatter={(value) => [`Rs. ${value.toLocaleString()}`, 'Revenue']}
          />
          <Area 
            type="monotone" 
            dataKey="amount" 
            stroke="#d4af37" 
            strokeWidth={3} 
            fillOpacity={1} 
            fill="url(#revenueGlow)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const BestSellersChart = ({ data }) => {
  return (
    <div class="h-[320px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" class="dark:stroke-slate-800" />
          <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false} 
            dy={10}
            tickFormatter={(val) => val.length > 12 ? `${val.substring(0, 12)}...` : val}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            dx={-10}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1e293b', 
              border: 'none', 
              borderRadius: '12px',
              color: '#f8fafc',
              fontSize: '12px'
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
          <Bar 
            name="Units Sold" 
            dataKey="sold_qty" 
            fill="#3b82f6" 
            radius={[6, 6, 0, 0]} 
          />
          <Bar 
            name="Revenue (Rs. x100)" 
            dataKey="revenue" 
            fill="#10b981" 
            radius={[6, 6, 0, 0]}
            tickFormatter={(val) => val / 100} 
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
