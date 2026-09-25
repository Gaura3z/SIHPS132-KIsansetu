import React, { useState } from 'react';
import { Info, X } from 'lucide-react';

export const InfoHint: React.FC<{
  title?: string;
  children: React.ReactNode;
}> = ({ title = 'More information', children }) => {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label={title}
        title={title}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-slate-500 hover:border-emerald-500 hover:text-emerald-700"
      >
        {open ? <X className="h-3 w-3" /> : <Info className="h-3 w-3" />}
      </button>
      {open && (
        <span className="absolute left-0 top-7 z-50 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-3 text-left text-xs font-medium leading-relaxed text-slate-600 shadow-xl">
          {children}
        </span>
      )}
    </span>
  );
};
