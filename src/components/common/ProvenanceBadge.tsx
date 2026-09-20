import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

interface ProvenanceBadgeProps {
  source?: string;
  date?: string;
  isRealTime?: boolean;
  className?: string;
}

export const ProvenanceBadge: React.FC<ProvenanceBadgeProps> = ({
  source = 'Agmarknet / MSAMB Daily Report',
  date = '19 Sep 2026',
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100/90 border border-slate-200 text-slate-700 text-xs font-medium shadow-xs ${className}`}
      title="Government agricultural market daily observation. Updated as reported by state marketing boards."
    >
      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
      <span className="font-semibold text-slate-900">{source}</span>
      <span className="text-slate-400">•</span>
      <span className="text-slate-600">Observed: {date}</span>
      <span className="text-slate-400">•</span>
      <span className="text-amber-700 bg-amber-100/70 px-1.5 py-0.2 rounded text-[10px] font-semibold uppercase tracking-wider">
        Daily Official (Not Live)
      </span>
    </div>
  );
};
