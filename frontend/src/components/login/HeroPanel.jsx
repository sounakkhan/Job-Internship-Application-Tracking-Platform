import { motion } from 'framer-motion';
import { Target, TrendingUp, Users } from 'lucide-react';
import { SkillNetwork } from './SkillNetwork';
import { cn } from './utils';

export function HeroPanel() {
  return (
    <section aria-label="SkillSync career network" className="relative hidden min-h-[680px] overflow-hidden rounded-3xl border border-white/10 bg-slate-950/40 lg:flex lg:flex-col">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(226,232,240,0.14) 1px, transparent 0)', backgroundSize: '28px 28px' }}
        animate={{ backgroundPosition: ['0px 0px', '28px 28px'] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div aria-hidden="true" className="absolute -top-1/4 left-1/4 size-[60%] rounded-full bg-indigo-500/20 blur-3xl" animate={{ x: [0, 40, -20, 0], y: [0, 30, 10, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />

      <div className="relative flex flex-col gap-3 p-10 pb-0">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="text-xs font-medium tracking-widest text-violet-300 uppercase">
          Your skill graph
        </motion.p>
        <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="max-w-md text-3xl xl:text-4xl font-semibold tracking-tight text-balance text-slate-50">
          See exactly which skills connect you to your next role.
        </motion.h2>
      </div>

      <div className="relative min-h-0 flex-1">
        <SkillNetwork />
        <StatCard className="top-[8%] right-[6%]" delay={0.9} float={8} icon={<Target className="size-4" />} label="Role match" value="94%" detail="Solutions Architect" />
        <StatCard className="top-[4%] left-[6%]" delay={1.1} float={-10} icon={<TrendingUp className="size-4" />} label="Skills gained" value="+6" detail="this quarter" />
        <StatCard className="right-[8%] bottom-[6%]" delay={1.3} float={7} icon={<Users className="size-4" />} label="Mentors nearby" value="12" detail="in your network" />
      </div>
    </section>
  );
}

function StatCard({ className, delay, float, icon, label, value, detail }) {
  return (
    <motion.div className={cn('absolute', className)} initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
      <motion.div animate={{ y: [0, float, 0], rotate: [0, float > 0 ? 0.6 : -0.6, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay }} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/85 px-4 py-3 shadow-xl shadow-slate-950/60 backdrop-blur-xl">
        <span className="flex size-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-300">{icon}</span>
        <div className="flex flex-col">
          <span className="text-xs text-slate-400">{label}</span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-lg font-semibold text-slate-100">{value}</span>
            <span className="text-xs text-slate-400">{detail}</span>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
