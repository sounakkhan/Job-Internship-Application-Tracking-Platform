import { motion } from 'framer-motion';
import { FileCheck2, GraduationCap, MapPin } from 'lucide-react';

const skills = ['React', 'Node.js', 'MongoDB'];

export function StudentPreview() {
  return (
    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} className="relative w-full max-w-sm">
      <div aria-hidden="true" className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-indigo-500/30 to-violet-400/20 blur-2xl" />
      <div className="relative flex flex-col gap-5 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/85 p-6 shadow-2xl shadow-slate-950/70 backdrop-blur-2xl">
        <div aria-hidden="true" className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent" />
        <div className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-400 text-base font-semibold text-white shadow-lg shadow-indigo-500/30">AS</span>
          <div className="flex min-w-0 flex-col">
            <span className="text-base font-semibold text-slate-100">Aarav Sharma</span>
            <span className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><GraduationCap className="size-3.5" />B.Tech CSE</span>
              <span className="flex items-center gap-1"><MapPin className="size-3.5" />Kolkata</span>
            </span>
          </div>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Skills">
          {skills.map((skill, index) => (
            <motion.li key={skill} initial={{ opacity: 0, scale: 0.6, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.35 + index * 0.12, type: 'spring', stiffness: 380, damping: 20 }} className="rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-300">{skill}</motion.li>
          ))}
        </ul>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-400"><FileCheck2 className="size-3.5 text-emerald-400" />Resume verified</span>
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="font-medium text-emerald-400">100%</motion.span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ delay: 0.5, duration: 1.2, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-400 to-emerald-400" />
          </div>
        </div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.5 }} className="flex w-fit items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-300">
          <span className="size-2 rounded-full bg-amber-400" />Shortlisted for Frontend Intern
        </motion.div>
      </div>
    </motion.div>
  );
}
