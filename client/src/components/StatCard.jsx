import React from 'react';

export default function StatCard({ icon: Icon, label, value, sublabel }) {
  return (
    <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-4 sm:p-5 shadow-sm flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400 truncate">{label}</p>
        <p className="text-2xl font-bold text-white tracking-tight mt-1">{value}</p>
        {sublabel && (
          <p className="text-[11px] text-slate-500 mt-1 truncate">{sublabel}</p>
        )}
      </div>
      {Icon && (
        <div className="w-9 h-9 rounded-xl bg-primary/80 border border-slate-700/60 text-accent flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
