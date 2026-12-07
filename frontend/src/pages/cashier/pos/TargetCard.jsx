// A sales target with what was sold so far, what is left (or how far past it) and a progress bar.
// Used for both the monthly and the weekly target.
const TONES = {
  month: { section: 'bg-[linear-gradient(135deg,#f8fbff,#eaf0f7)]', bar: 'bg-[#1d1730]' },
  week: { section: 'bg-[linear-gradient(135deg,#fbfdff,#efe4d7)]', bar: 'bg-[#1D6FE0]' },
};

export default function TargetCard({ ui, formatPrice, label, heading, target, achieved, tone = 'month' }) {
  const colors = TONES[tone] || TONES.month;
  const hasTarget = target > 0;
  const progress = hasTarget ? (achieved / target) * 100 : 0;
  const exceeded = Math.max(achieved - target, 0);
  const remaining = Math.max(target - achieved, 0);
  const over = hasTarget && exceeded > 0;

  return (
    <section className={`rounded-[2rem] border border-[#dbe3ee] ${colors.section} p-5 shadow-[0_20px_60px_rgba(15,42,77,0.08)]`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#235397]">{label}</p>
          <h3 className="mt-2 font-serif text-3xl text-[#0f1f38]">{heading}</h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#4f6280]">
            {hasTarget ? `${ui.achieved}: ${formatPrice(achieved)} / ${formatPrice(target)}` : ui.setTargetFirst}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{label}</p>
            <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{hasTarget ? formatPrice(target) : '—'}</p>
          </div>
          <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{ui.achieved}</p>
            <p className="mt-2 text-xl font-semibold text-[#0f1f38]">{formatPrice(achieved)}</p>
          </div>
          <div className="rounded-[1.25rem] border border-white/70 bg-white/85 px-4 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#235397]">{over ? ui.overTarget : ui.remaining}</p>
            <p className={`mt-2 text-xl font-semibold ${over ? 'text-emerald-700' : 'text-[#0f1f38]'}`}>
              {hasTarget ? formatPrice(over ? exceeded : remaining) : '—'}
            </p>
          </div>
        </div>
      </div>
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-[#4f6280]">{ui.targetProgress}</span>
          <span className="font-semibold text-[#0f1f38]">{hasTarget ? `${progress.toFixed(1)}%` : '—'}</span>
        </div>
        <div className="h-4 overflow-hidden rounded-full bg-white/90">
          <div
            className={`h-full rounded-full transition-all ${hasTarget && progress >= 100 ? 'bg-emerald-500' : colors.bar}`}
            style={{ width: `${hasTarget ? Math.min(progress, 100) : 0}%` }}
          />
        </div>
      </div>
    </section>
  );
}
