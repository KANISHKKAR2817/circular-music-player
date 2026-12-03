import React, { useState } from 'react';
import { LogEntry } from '../types';
import { Terminal, Trash2 } from 'lucide-react';

interface OperationLogProps {
  logs: LogEntry[];
  onClearLogs: () => void;
}

const FILTER_TYPES = ['ALL', 'ENQUEUE', 'DEQUEUE', 'TRAVERSAL', 'PRIORITY', 'STACK'] as const;

export const OperationLog: React.FC<OperationLogProps> = ({ logs, onClearLogs }) => {
  const [filterType, setFilterType] = useState<string>('ALL');

  const filteredLogs = logs.filter(log => {
    if (filterType === 'ALL') return true;
    return log.type === filterType;
  });

  return (
    <section className="w-full studio-panel rounded-3xl p-6 space-y-4 font-mono">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.07]">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <h3 className="font-display text-sm font-bold text-slate-100">
            Operation Console
          </h3>
          <span className="px-2 py-0.5 text-[10px] bg-white/[0.05] text-cyan-300 rounded-full border border-white/[0.08]">
            {logs.length}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/[0.07] text-[10px] overflow-x-auto no-scrollbar">
            {FILTER_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2 py-1 rounded-lg font-semibold transition-all shrink-0 ${
                  filterType === type
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <button
            onClick={onClearLogs}
            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-rose-400 border border-white/[0.08] transition-colors shrink-0"
            title="Clear Console Logs"
            aria-label="Clear console logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Log Stream */}
      <div className="h-56 overflow-y-auto space-y-1.5 p-3 rounded-2xl studio-subpanel text-xs">
        {filteredLogs.length > 0 ? (
          filteredLogs.map(log => {
            const isWrap = log.type === 'TRAVERSAL' && log.message.includes('WRAP-AROUND');
            return (
              <div
                key={log.id}
                className={`flex items-start gap-2.5 p-2 rounded-xl transition-colors ${
                  isWrap
                    ? 'bg-amber-500/10 text-amber-200 border border-amber-500/30'
                    : log.type === 'ENQUEUE'
                    ? 'text-cyan-300 hover:bg-white/[0.03]'
                    : log.type === 'DEQUEUE'
                    ? 'text-rose-300 hover:bg-white/[0.03]'
                    : log.type === 'PRIORITY'
                    ? 'text-amber-300 hover:bg-white/[0.03]'
                    : log.type === 'STACK'
                    ? 'text-violet-300 hover:bg-white/[0.03]'
                    : 'text-slate-300 hover:bg-white/[0.03]'
                }`}
              >
                <span className="text-[10px] text-slate-500 shrink-0 pt-0.5 select-none">
                  {log.timestamp}
                </span>

                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="font-semibold text-[11px] leading-snug">{log.message}</p>
                  {log.detail && (
                    <p className="text-[10px] text-slate-400 font-sans leading-tight">
                      {log.detail}
                    </p>
                  )}
                  {log.codeSnippet && (
                    <code className="inline-block text-[10px] text-emerald-300 bg-black/50 px-2 py-0.5 rounded border border-white/[0.06] mt-1">
                      {log.codeSnippet}
                    </code>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-slate-500 text-center py-16 text-xs">
            No matching operations recorded yet.
          </div>
        )}
      </div>
    </section>
  );
};
