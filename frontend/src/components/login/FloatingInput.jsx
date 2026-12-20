import { useId, useState } from 'react';
import { cn } from './utils';

export function FloatingInput({
  label,
  icon,
  trailing,
  className,
  id,
  onFocus,
  onBlur,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [focused, setFocused] = useState(false);

  return (
    <div className="group relative">
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -inset-px rounded-xl bg-gradient-to-r from-indigo-500 via-violet-400 to-cyan-400 opacity-0 blur-sm transition-opacity duration-300',
          focused && 'opacity-70',
        )}
      />
      <div
        className={cn(
          'relative flex items-center gap-3 rounded-xl border bg-[#111827]/60 px-4 backdrop-blur-md transition-colors duration-300',
          focused ? 'border-violet-400/70 bg-[#111827]/90' : 'border-white/10 group-hover:border-white/25',
        )}
      >
        <span className={cn('shrink-0 transition-colors duration-300', focused ? 'text-violet-300' : 'text-slate-400')}>
          {icon}
        </span>
        <div className="relative flex-1">
          <input
            id={inputId}
            placeholder=" "
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            className={cn(
              'peer h-14 w-full bg-transparent pt-5 pb-1 text-sm text-slate-100 outline-none placeholder:text-transparent',
              className,
            )}
            {...props}
          />
          <label
            htmlFor={inputId}
            className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-sm text-slate-400 transition-all duration-200 peer-focus:top-4 peer-focus:text-xs peer-focus:text-violet-300 peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:text-xs"
          >
            {label}
          </label>
        </div>
        {trailing}
      </div>
    </div>
  );
}
