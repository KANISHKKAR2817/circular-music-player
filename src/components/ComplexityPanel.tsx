import React from 'react';
import { Cpu, Zap, Layers, Hash, Gauge } from 'lucide-react';

export const ComplexityPanel: React.FC = () => {
  const structures = [
    {
      title: 'Circular Queue',
      badge: 'O(1)',
      accent: 'text-cyan-300',
      badgeClass: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
      icon: Cpu,
      rows: [
        ['Enqueue / Dequeue', 'O(1)'],
        ['Next / Previous', 'O(1)'],
        ['Peek Front', 'O(1)']
      ],
      footerLabel: 'Space',
      footerValue: 'O(N) Fixed'
    },
    {
      title: 'History Stack',
      badge: 'O(1)',
      accent: 'text-violet-300',
      badgeClass: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
      icon: Layers,
      rows: [
        ['Push Track', 'O(1)'],
        ['Pop Top', 'O(1)'],
        ['Peek Top', 'O(1)']
      ],
      footerLabel: 'Space',
      footerValue: 'O(M) LIFO'
    },
    {
      title: 'Priority Queue',
      badge: 'O(log N)',
      accent: 'text-amber-300',
      badgeClass: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
      icon: Zap,
      rows: [
        ['Insert Priority', 'O(N) / log N'],
        ['Dequeue Max', 'O(1)'],
        ['Peek Next', 'O(1)']
      ],
      footerLabel: 'Space',
      footerValue: 'O(K) Queue'
    },
    {
      title: 'Hash Map Search',
      badge: 'O(1) avg',
      accent: 'text-emerald-300',
      badgeClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
      icon: Hash,
      rows: [
        ['Key Lookup', 'O(1) avg'],
        ['Insert Index', 'O(1)'],
        ['Collision Worst', 'O(N)']
      ],
      footerLabel: 'Buckets',
      footerValue: '31 Slots'
    }
  ];

  return (
    <section className="w-full studio-panel rounded-3xl p-6 space-y-4">
      <div className="flex items-center gap-3 pb-3 border-b border-white/[0.07]">
        <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
          <Gauge className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold text-slate-100">
            Time &amp; Space Complexity Matrix
          </h3>
          <p className="text-xs text-slate-400">
            Asymptotic guarantees across all active data structures
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
        {structures.map(item => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="studio-subpanel rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${item.accent}`}>
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.title}</span>
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${item.badgeClass}`}>
                  {item.badge}
                </span>
              </div>
              <div className="space-y-1 text-[11px] text-slate-300">
                {item.rows.map(([op, cost]) => (
                  <div key={op} className="flex justify-between">
                    <span className="text-slate-400">{op}</span>
                    <span className="text-slate-100 font-semibold">{cost}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-1.5 border-t border-white/[0.06] text-[10px] text-slate-400">
                  <span>{item.footerLabel}</span>
                  <span className={item.accent}>{item.footerValue}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
