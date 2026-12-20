import { BriefcaseBusiness } from 'lucide-react';
import { cn } from './utils';

export function Logo({ className }) {
  return (
    <div className={cn('flex w-fit items-center gap-2.5', className)} aria-label="SkillSync">
      <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-400 text-white shadow-lg shadow-indigo-500/30">
        <BriefcaseBusiness className="size-4.5" aria-hidden="true" />
      </span>
      <span className="font-semibold text-lg tracking-tight text-slate-100">
        Skill<span className="text-violet-300">Sync</span>
      </span>
    </div>
  );
}
