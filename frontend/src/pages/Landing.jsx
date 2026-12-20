import { Link } from 'react-router-dom';
import {
  ArrowRight, Briefcase, GraduationCap, Building2, ShieldCheck, FileUp,
  MousePointerClick, Radar, CheckCircle2,
} from 'lucide-react';
import PipelineIllustration from '../components/PipelineIllustration';
import Reveal from '../components/Reveal';

const SKILLS = [
  'React', 'Node.js', 'MongoDB', 'Python', 'UI/UX Design', 'Data Analysis', 'Java',
  'Express', 'Machine Learning', 'DevOps', 'TypeScript', 'SQL', 'Figma', 'Cloud',
];

const ROLES = [
  {
    icon: GraduationCap,
    name: 'Students',
    tone: 'from-sky-400 to-cyan-500',
    blurb: 'Build one profile and apply everywhere.',
    points: ['Upload your resume once (PDF or Word)', 'Filter jobs by skill, location and category', 'Withdraw an application while it is pending'],
  },
  {
    icon: Building2,
    name: 'Recruiters',
    tone: 'from-cyan-400 to-blue-600',
    blurb: 'Post roles and move candidates forward.',
    points: ['Publish jobs and internships', 'Preview resumes without downloading', 'Shortlist, reject or select in one click'],
  },
  {
    icon: ShieldCheck,
    name: 'Admins',
    tone: 'from-indigo-400 to-sky-500',
    blurb: 'Keep the platform healthy.',
    points: ['See users, jobs and applications at a glance', 'Manage accounts', 'Remove listings that break the rules'],
  },
];

const STEPS = [
  { icon: FileUp, title: 'Upload your resume', text: 'Add your skills, education and resume to your profile one time.' },
  { icon: MousePointerClick, title: 'Apply in a click', text: 'Find a role on the job board and apply without refilling a form.' },
  { icon: Radar, title: 'Watch the status change', text: 'Your dashboard shows each application as Applied, Shortlisted, Selected or Rejected.' },
];

export default function Landing() {
  return (
    <div className="overflow-x-hidden bg-[#050c18] text-slate-100">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-[#071933] via-[#061124] to-[#050c18]">
        <div className="pointer-events-none absolute -top-24 right-[12%] w-[34rem] h-[34rem] rounded-full bg-sky-400/20 blur-3xl animate-drift" />
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-25 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-28 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-7 stagger">
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-200 backdrop-blur-sm">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex w-full h-full rounded-full bg-cyan-300 opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-cyan-400" />
              </span>
              Jobs and internships for students
            </span>
            <h1 className="text-5xl sm:text-6xl font-extrabold leading-[1.04] text-white tracking-tight">
              Apply once. Follow every application to the offer.
            </h1>
            <p className="text-lg text-sky-100/75 leading-relaxed max-w-lg">
              SkillSync keeps your profile, resume and applications in one place, so you spend
              your time on interviews instead of forms.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 bg-white hover:bg-sky-50 text-[#050e1d] font-semibold px-6 py-3 rounded-xl shadow-lg shadow-sky-950/60 transition-all hover:-translate-y-0.5"
              >
                Create your account
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 font-semibold text-sky-100 hover:text-white px-5 py-3 rounded-xl bg-[#0b1b32]/90 border border-sky-400/25 hover:border-sky-300/50 transition-colors"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="animate-pop [animation-delay:200ms]">
            <PipelineIllustration />
          </div>
        </div>
      </section>

      {/* Skills marquee */}
      <section aria-label="Skills students list on SkillSync" className="border-y border-sky-400/15 bg-[#081326] py-5 overflow-hidden">
        <div className="flex w-max animate-marquee marquee-track gap-3">
          {[...SKILLS, ...SKILLS].map((skill, i) => (
            <span
              key={i}
              className="shrink-0 text-sm font-medium text-sky-100/85 bg-[#0d1f3a] border border-sky-400/20 rounded-full px-4 py-1.5"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28">
        <Reveal className="max-w-2xl space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">One platform, three workspaces</h2>
          <p className="text-sky-100/70">Each role signs in to a dashboard built for the job they have to do.</p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {ROLES.map(({ icon: Icon, name, tone, blurb, points }, i) => (
            <Reveal key={name} delay={i * 120}>
              <div className="group h-full bg-[#0a172b]/95 rounded-3xl border border-sky-400/20 p-7 shadow-lg shadow-black/30 hover:border-sky-300/45 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                <div className={`absolute -top-10 -right-10 w-40 h-40 rounded-full bg-gradient-to-br ${tone} opacity-15 group-hover:opacity-25 group-hover:scale-125 transition-all duration-500`} />
                <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${tone} text-[#041021] flex items-center justify-center shadow-lg shadow-sky-950/60 group-hover:rotate-6 transition-transform`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="relative text-xl font-bold mt-6 text-white">{name}</h3>
                <p className="relative text-sm text-sky-200/70 mt-1">{blurb}</p>
                <ul className="relative mt-5 space-y-2.5">
                  {points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-sm text-slate-200/90">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#071324] border-y border-sky-400/15 text-white relative overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-sky-500/20 blur-3xl animate-drift" />
        <div className="absolute -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-blue-600/20 blur-3xl animate-drift [animation-delay:-7s]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28">
          <Reveal className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold">From profile to offer in three steps</h2>
          </Reveal>

          <div className="relative grid md:grid-cols-3 gap-8 mt-14">
            <Reveal className="draw-line hidden md:block absolute top-7 left-[16%] right-[16%] h-px bg-gradient-to-r from-sky-400/60 via-cyan-300/60 to-blue-400/60" />
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 150} className="relative">
                <div className="w-14 h-14 rounded-2xl bg-[#0d1d36] border border-sky-400/30 flex items-center justify-center relative">
                  <Icon className="w-6 h-6 text-sky-300" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-sky-400 text-[#051020] text-xs font-extrabold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-5">{title}</h3>
                <p className="text-sm text-sky-100/70 mt-2 leading-relaxed max-w-xs">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0e3866] via-[#0b2547] to-[#071529] border border-sky-300/30 px-8 py-14 sm:px-14 text-center text-white shadow-2xl shadow-sky-950/70">
          <div className="absolute -top-16 -left-10 w-56 h-56 rounded-full bg-sky-400/20 blur-2xl animate-drift" />
          <div className="absolute -bottom-20 -right-10 w-64 h-64 rounded-full bg-cyan-300/15 blur-2xl animate-drift [animation-delay:-6s]" />
          <Briefcase className="relative w-10 h-10 mx-auto text-sky-300 animate-float" />
          <h2 className="relative text-3xl sm:text-4xl font-bold mt-4">Your next role is on the job board</h2>
          <p className="relative text-sky-100/80 mt-3 max-w-md mx-auto">Create a free account and send your first application today.</p>
          <Link
            to="/register"
            className="relative inline-flex items-center gap-2 mt-8 bg-white text-[#051326] font-semibold px-7 py-3 rounded-xl hover:bg-sky-50 transition-colors"
          >
            Get started
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>
      </section>

      <footer className="border-t border-sky-400/15 py-8 text-center text-sm text-sky-200/60">
        SkillSync · Job and internship application tracking
      </footer>
    </div>
  );
}