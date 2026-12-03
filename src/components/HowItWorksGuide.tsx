import React from 'react';
import { BookOpen, ArrowRight, RotateCw, Sparkles, CheckCircle2 } from 'lucide-react';

interface HowItWorksGuideProps {
  onRunDemoFlow: () => void;
}

export const HowItWorksGuide: React.FC<HowItWorksGuideProps> = ({ onRunDemoFlow }) => {
  return (
    <section className="w-full studio-panel rounded-3xl p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-100">
              How Circular Queue Works
            </h3>
            <p className="text-xs text-slate-400">
              Visual intuition &amp; walkthrough for Viva review
            </p>
          </div>
        </div>

        <button
          onClick={onRunDemoFlow}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg shadow-amber-500/20 transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span>Run Viva Demo Flow</span>
        </button>
      </div>

      {/* Linear vs Circular Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="studio-subpanel rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between font-mono">
            <span className="font-bold text-rose-300">Linear Queue (Standard Array)</span>
            <span className="text-slate-500 text-[10px]">No Wrap-around</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/[0.05] flex items-center justify-center gap-2 font-mono text-slate-400 overflow-x-auto">
            <span className="px-2 py-1 bg-slate-800 rounded">Track A</span>
            <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />
            <span className="px-2 py-1 bg-slate-800 rounded">Track B</span>
            <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />
            <span className="px-2 py-1 bg-slate-800 rounded">Track C</span>
            <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />
            <span className="px-2 py-1 bg-rose-500/15 text-rose-300 border border-rose-500/30 rounded">HALT</span>
          </div>

          <p className="text-slate-400 leading-relaxed">
            Once the rear reaches the end of a linear array, freed slots at the front stay unusable unless every element is shifted in <code className="font-mono text-slate-300">O(N)</code> time.
          </p>
        </div>

        <div className="rounded-2xl p-4 bg-cyan-500/[0.06] border border-cyan-500/25 space-y-3">
          <div className="flex items-center justify-between font-mono">
            <span className="font-bold text-cyan-300">Circular Queue (Ring Buffer)</span>
            <span className="text-emerald-300 text-[10px]">Continuous Loop</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-cyan-500/20 flex items-center justify-center gap-2 font-mono text-cyan-200 overflow-x-auto">
            <span className="px-2 py-1 bg-cyan-500/15 border border-cyan-500/30 rounded">Track A</span>
            <ArrowRight className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="px-2 py-1 bg-cyan-500/15 border border-cyan-500/30 rounded">Track B</span>
            <ArrowRight className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="px-2 py-1 bg-cyan-500/15 border border-cyan-500/30 rounded">Track C</span>
            <RotateCw className="w-4 h-4 text-emerald-400 shrink-0 ml-1" />
          </div>

          <p className="text-slate-300 leading-relaxed">
            The final slot wraps back to index <code className="font-mono text-cyan-300">0</code> via{' '}
            <code className="font-mono text-cyan-300">(curr + 1) % capacity</code>. Memory is reused in constant <code className="font-mono text-emerald-300">O(1)</code> time.
          </p>
        </div>
      </div>

      {/* Demo Sequence */}
      <div className="studio-subpanel rounded-2xl p-4 space-y-3">
        <h4 className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>VIVA DEMONSTRATION SEQUENCE</span>
        </h4>

        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <li className="p-3 rounded-xl bg-black/30 border border-white/[0.06] text-slate-300">
            <span className="font-mono text-cyan-300 font-bold block mb-1">01 · Enqueue</span>
            Insert tracks into contiguous slots while observing <code className="font-mono text-rose-300">REAR</code> advance.
          </li>
          <li className="p-3 rounded-xl bg-black/30 border border-white/[0.06] text-slate-300">
            <span className="font-mono text-cyan-300 font-bold block mb-1">02 · Traverse</span>
            Step through slots with <code className="font-mono text-cyan-300">Next</code> and inspect live modulo arithmetic.
          </li>
          <li className="p-3 rounded-xl bg-black/30 border border-white/[0.06] text-slate-300">
            <span className="font-mono text-emerald-300 font-bold block mb-1">03 · Wrap-Around</span>
            Step past <code className="font-mono text-amber-300">[cap - 1]</code> to observe the seamless loop back to slot <code className="font-mono text-cyan-300">[0]</code>.
          </li>
        </ol>
      </div>
    </section>
  );
};
