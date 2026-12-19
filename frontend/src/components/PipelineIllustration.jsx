import { BellRing, FileText, MousePointerClick } from 'lucide-react';

// Animated hero art: a candidate card whose application moves through
// Applied -> Shortlisted -> Selected on a loop, with floating notifications.
export default function PipelineIllustration({ className = '' }) {
  return (
    <div className={`relative mx-auto w-full max-w-[500px] aspect-[6/5] ${className}`} aria-hidden="true">
      {/* morphing gradient blob */}
      <div className="absolute inset-[6%] bg-gradient-to-tr from-indigo-500 via-violet-500 to-fuchsia-400 animate-morph opacity-90" />
      <div className="absolute -top-2 left-[8%] w-16 h-16 rounded-full bg-amber-300/80 blur-sm animate-drift" />
      <div className="absolute bottom-2 right-[10%] w-24 h-24 rounded-full bg-emerald-300/50 blur-md animate-drift [animation-delay:-5s]" />

      {/* main candidate card */}
      <div className="absolute left-[7%] right-[7%] top-[20%] bg-white rounded-2xl shadow-2xl shadow-indigo-900/20 p-5 animate-float-slow">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white font-bold flex items-center justify-center">
            AR
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-slate-900 leading-tight">Ananya Roy</p>
            <p className="text-xs text-slate-500">Frontend Intern · Kolkata</p>
          </div>
          <div className="ml-auto relative h-6 w-24">
            <span className="badge-1 absolute inset-0 flex items-center justify-center text-[11px] font-semibold rounded-full bg-indigo-50 text-indigo-700">Applied</span>
            <span className="badge-2 absolute inset-0 flex items-center justify-center text-[11px] font-semibold rounded-full bg-violet-50 text-violet-700 opacity-0">Shortlisted</span>
            <span className="badge-3 absolute inset-0 flex items-center justify-center text-[11px] font-semibold rounded-full bg-emerald-50 text-emerald-700 opacity-0">Selected</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-4">
          {['React', 'Node.js', 'MongoDB', 'Tailwind'].map((s) => (
            <span key={s} className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">{s}</span>
          ))}
        </div>

        <div className="mt-6 mb-1">
          <div className="relative">
            <div className="absolute left-2 right-2 top-[7px] h-1 rounded bg-slate-100" />
            <div className="absolute left-2 right-2 top-[7px] h-1">
              <div className="track-fill h-full rounded bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400" />
            </div>
            <div className="relative flex justify-between">
              <span className="dot-1 w-4 h-4 rounded-full border-2 bg-white border-slate-300" />
              <span className="dot-2 w-4 h-4 rounded-full border-2 bg-white border-slate-300" />
              <span className="dot-3 w-4 h-4 rounded-full border-2 bg-white border-slate-300" />
            </div>
          </div>
          <div className="flex justify-between mt-2 text-[11px] font-medium text-slate-500">
            <span>Applied</span>
            <span>Shortlisted</span>
            <span>Selected</span>
          </div>
        </div>
      </div>

      {/* floating notification */}
      <div className="absolute right-0 top-[3%] flex items-center gap-2.5 bg-white rounded-xl shadow-xl shadow-slate-900/10 pl-2.5 pr-4 py-2.5 animate-float [--tilt:3deg]">
        <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <BellRing className="w-4 h-4" />
        </span>
        <div className="leading-tight">
          <p className="text-xs font-semibold text-slate-800">Status updated</p>
          <p className="text-[11px] text-slate-500">You were shortlisted</p>
        </div>
      </div>

      {/* floating resume */}
      <div className="absolute left-0 bottom-[6%] flex items-center gap-2.5 bg-white rounded-xl shadow-xl shadow-slate-900/10 pl-2.5 pr-4 py-2.5 animate-float [--tilt:-3deg] [animation-delay:-3s]">
        <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <FileText className="w-4 h-4" />
        </span>
        <div className="leading-tight">
          <p className="text-xs font-semibold text-slate-800">resume.pdf</p>
          <p className="text-[11px] text-slate-500">Uploaded once</p>
        </div>
      </div>

      {/* floating action chip */}
      <div className="absolute right-[6%] bottom-[2%] flex items-center gap-1.5 bg-slate-900 text-white text-xs font-semibold rounded-full pl-3 pr-3.5 py-2 shadow-xl animate-float [animation-delay:-1.5s]">
        <MousePointerClick className="w-3.5 h-3.5 text-amber-300" />
        One-click apply
      </div>
    </div>
  );
}
