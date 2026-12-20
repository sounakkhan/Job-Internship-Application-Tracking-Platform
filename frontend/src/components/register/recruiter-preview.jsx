import { motion } from 'framer-motion';
import { Check, Users } from 'lucide-react';
import { cn } from '../dashboard/utils';

const candidates = [
  { initials: 'PK', name: 'Priya Kapoor', skills: 'React · TypeScript', score: 94, shortlisted: true },
  { initials: 'RM', name: 'Rohan Mehta', skills: 'Node.js · MongoDB', score: 89, shortlisted: false },
  { initials: 'SN', name: 'Sara Nair', skills: 'React · Tailwind', score: 76, shortlisted: false },
];

function MatchRing({ score, delay, strong }) {
  const radius = 15;
  return (
    <div className="relative flex size-11 shrink-0 items-center justify-center" aria-label={`${score}% match`}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r={radius} fill="none" stroke="currentColor" strokeWidth="3" className="text-white/10" />
        <motion.circle cx="18" cy="18" r={radius} fill="none" strokeWidth="3" strokeLinecap="round" stroke={strong ? '#c4b5fd' : '#818cf8'} initial={{ pathLength: 0 }} animate={{ pathLength: score / 100 }} transition={{ delay, duration: 1.1, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <span className="text-[11px] font-semibold tabular-nums text-slate-100">{score}</span>
    </div>
  );
}

export function RecruiterPreview() {
  return (
    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} className="relative w-full max-w-sm">
      <div aria-hidden="true" className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-violet-400/25 to-indigo-500/30 blur-2xl" />
      <div className="relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/85 p-6 shadow-2xl shadow-slate-950/70 backdrop-blur-2xl">
        <div aria-hidden="true" className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent" />
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col"><span className="text-base font-semibold text-slate-100">Frontend Intern</span><span className="text-xs text-slate-400">Hiring pipeline</span></div>
          <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/60 px-2.5 py-1 text-xs text-slate-400"><Users className="size-3.5 text-violet-300" />12 new</span>
        </div>
        <ul className="flex flex-col gap-2">
          {candidates.map((candidate, index) => (
            <motion.li key={candidate.name} initial={{ opacity: 0, x: -16, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ delay: 0.3 + index * 0.18, type: 'spring', stiffness: 320, damping: 24 }} className={cn('flex items-center gap-3 rounded-2xl border bg-slate-950/50 p-3', candidate.shortlisted ? 'border-violet-400/40' : 'border-white/5')}>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-xs font-semibold text-slate-100">{candidate.initials}</span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="truncate text-sm font-medium text-slate-100">{candidate.name}</span><span className="truncate text-xs text-slate-400">{candidate.skills}</span></div>
              {candidate.shortlisted && <motion.span initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.3, type: 'spring', stiffness: 400, damping: 18 }} className="hidden items-center gap-1 rounded-full border border-violet-400/50 bg-violet-400/15 px-2 py-1 text-[11px] font-medium text-violet-300 sm:flex"><Check className="size-3" />Shortlist</motion.span>}
              <MatchRing score={candidate.score} delay={0.6 + index * 0.18} strong={candidate.score >= 90} />
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
