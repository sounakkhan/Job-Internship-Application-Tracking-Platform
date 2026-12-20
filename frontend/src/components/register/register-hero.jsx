import { AnimatePresence, motion } from 'framer-motion';
import { BriefcaseBusiness } from 'lucide-react';
import { RecruiterPreview } from './recruiter-preview';
import { StudentPreview } from './student-preview';

const copy = {
  student: { badge: 'Student workspace', title: 'One profile. One resume.', highlight: 'Every opportunity tracked.', body: 'Upload your resume once, apply in seconds, and watch every stage from Shortlisted to Selected.' },
  recruiter: { badge: 'Recruiter workspace', title: 'Post once. Review faster.', highlight: 'Shortlist the right talent.', body: 'Ranked candidates with skill match scores land in one pipeline, ready for a single-click shortlist.' },
};

const morph = { initial: { opacity: 0, y: 24, scale: 0.94, filter: 'blur(8px)' }, animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }, exit: { opacity: 0, y: -16, scale: 0.96, filter: 'blur(8px)', transition: { duration: 0.3, ease: 'easeIn' } } };
const textSwap = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }, exit: { opacity: 0, y: -8, transition: { duration: 0.2 } } };

export function RegisterHero({ role = 'student' }) {
  const normalizedRole = role?.toLowerCase() === 'recruiter' ? 'recruiter' : 'student';
  const text = copy[normalizedRole];

  return (
    <section aria-label="Live workspace preview" className="relative flex h-full min-h-[680px] flex-col gap-8 overflow-hidden rounded-3xl border border-white/10 bg-slate-950/40 p-6 sm:p-10">
      <motion.div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-indigo-500/25 blur-3xl" animate={{ x: [0, -40, 0], y: [0, -30, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }} />
      <div className="relative flex w-fit items-center gap-2.5" aria-label="SkillSync">
        <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-400 text-white shadow-lg shadow-indigo-500/30"><BriefcaseBusiness className="size-5" /></span>
        <span className="text-xl font-semibold tracking-tight text-slate-100">Skill<span className="text-violet-300">Sync</span></span>
      </div>
      <div className="relative flex flex-1 flex-col justify-center gap-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${normalizedRole}-copy`} {...textSwap} className="flex flex-col gap-4">
            <span className="w-fit rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-xs font-medium tracking-widest text-violet-300 uppercase">{text.badge}</span>
            <h2 className="max-w-lg text-3xl leading-tight font-semibold tracking-tight text-balance text-slate-50 xl:text-4xl">{text.title}{' '}<span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">{text.highlight}</span></h2>
            <p className="max-w-md text-sm leading-relaxed text-pretty text-slate-400">{text.body}</p>
          </motion.div>
        </AnimatePresence>
        <div className="flex min-h-80 items-center justify-center lg:justify-start">
          <AnimatePresence mode="wait">
            <motion.div key={normalizedRole} {...morph} className="flex w-full justify-center lg:justify-start">{normalizedRole === 'student' ? <StudentPreview /> : <RecruiterPreview />}</motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="relative text-xs text-slate-500">SkillSync Recruitment Workflow Platform</p>
    </section>
  );
}
