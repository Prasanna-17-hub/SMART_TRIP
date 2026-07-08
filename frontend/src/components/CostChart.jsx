import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function CostChart({ costBreakdown = { accommodation: 0, food: 0, transportation: 0, attractions: 0, total: 0, remaining: 0 }, totalBudget = 0 }) {
  const pieData = [
    { name: 'Accommodation', value: costBreakdown.accommodation, color: '#6366f1' }, // Indigo
    { name: 'Food & Dining', value: costBreakdown.food, color: '#f59e0b' },      // Amber
    { name: 'Transportation', value: costBreakdown.transportation, color: '#10b981' }, // Emerald
    { name: 'Attractions', value: costBreakdown.attractions, color: '#ec4899' },    // Pink
  ].filter(item => item.value > 0);

  const barData = [
    {
      name: 'Budget Summary',
      'Total Budget': parseFloat(totalBudget),
      'Estimated Cost': parseFloat(costBreakdown.total),
      'Remaining': Math.max(0, parseFloat(costBreakdown.remaining)),
    }
  ];

  // Custom tooltips for nice glassmorphic styling
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-slate-900/95 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-md text-xs font-semibold">
          <p className="text-slate-800 dark:text-slate-200">{payload[0].name}</p>
          <p className="text-indigo-600 dark:text-violet-400 mt-1">${payload[0].value.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-slate-900/95 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-md text-xs font-semibold space-y-1">
          {payload.map((entry, idx) => (
            <p key={idx} style={{ color: entry.color }}>
              {entry.name}: ${entry.value.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
      {/* Cost Distribution Pie Chart */}
      <div className="bg-white dark:bg-slate-900/60 p-5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col items-center">
        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-4 self-start">Cost Allocation</h4>
        {pieData.length === 0 ? (
          <div className="h-60 flex items-center justify-center text-slate-400 font-medium text-xs">No cost data available</div>
        ) : (
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" h="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconSize={10} 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#64748b' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Budget Comparison Bar Chart */}
      <div className="bg-white dark:bg-slate-900/60 p-5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col">
        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-4">Budget Utilization</h4>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" h="100%">
            <BarChart
              data={barData}
              margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" className="hidden dark:block" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600 }} stroke="#64748b" />
              <YAxis tick={{ fontSize: 11, fontWeight: 600 }} stroke="#64748b" />
              <Tooltip content={<CustomBarTooltip />} />
              <Legend 
                wrapperStyle={{ fontSize: '11px', fontWeight: 600 }}
              />
              <Bar dataKey="Total Budget" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Estimated Cost" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Remaining" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
