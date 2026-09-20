import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subvalue?: string;
  icon: LucideIcon;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    text: string;
  };
  badgeText?: string;
  badgeVariant?: 'emerald' | 'amber' | 'blue' | 'slate';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subvalue,
  icon: Icon,
  trend,
  badgeText,
  badgeVariant = 'emerald',
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs transition-all hover:shadow-md hover:border-slate-300 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
          {label}
        </span>
        <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100/80 flex items-center justify-center text-emerald-700">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <div className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
          {value}
        </div>
        {subvalue && (
          <span className="text-xs text-slate-500 font-medium">{subvalue}</span>
        )}
      </div>

      {(trend || badgeText) && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          {trend ? (
            <span
              className={`font-medium flex items-center gap-1 ${
                trend.direction === 'up'
                  ? 'text-emerald-700'
                  : trend.direction === 'down'
                  ? 'text-rose-700'
                  : 'text-slate-600'
              }`}
            >
              {trend.direction === 'up' ? '↗' : trend.direction === 'down' ? '↘' : '→'} {trend.text}
            </span>
          ) : (
            <span />
          )}

          {badgeText && (
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                badgeVariant === 'emerald'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                  : badgeVariant === 'amber'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200/60'
                  : badgeVariant === 'blue'
                  ? 'bg-sky-50 text-sky-700 border border-sky-200/60'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {badgeText}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
