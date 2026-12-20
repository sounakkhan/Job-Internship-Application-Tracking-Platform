import { motion } from 'framer-motion';
import { cn } from './utils';

const nodes = [
  { id: 'you', label: 'You', x: 50, y: 50, kind: 'core' },
  { id: 'react', label: 'React', x: 24, y: 30, kind: 'skill' },
  { id: 'ts', label: 'TypeScript', x: 30, y: 68, kind: 'skill' },
  { id: 'sys', label: 'System Design', x: 72, y: 28, kind: 'skill' },
  { id: 'data', label: 'SQL', x: 78, y: 66, kind: 'skill' },
  { id: 'lead', label: 'Leadership', x: 52, y: 16, kind: 'skill' },
  { id: 'fe', label: 'Frontend Engineer', x: 12, y: 50, kind: 'role' },
  { id: 'fs', label: 'Full-stack Lead', x: 54, y: 86, kind: 'role' },
  { id: 'arch', label: 'Solutions Architect', x: 88, y: 46, kind: 'role' },
];

const edges = [
  ['you', 'react'], ['you', 'ts'], ['you', 'sys'], ['you', 'data'], ['you', 'lead'],
  ['react', 'fe'], ['ts', 'fe'], ['ts', 'fs'], ['data', 'fs'], ['sys', 'arch'],
  ['data', 'arch'], ['lead', 'sys'],
];

const byId = Object.fromEntries(nodes.map((node) => [node.id, node]));

export function SkillNetwork() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.75" />
          </linearGradient>
        </defs>
        {edges.map(([a, b], index) => {
          const from = byId[a];
          const to = byId[b];
          return (
            <g key={`${a}-${b}`}>
              <motion.line
                x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                stroke="url(#edge)" strokeWidth={1} vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.55 }}
                transition={{ duration: 1.4, delay: 0.4 + index * 0.08, ease: 'easeInOut' }}
              />
              <motion.circle
                r={0.55} fill="#c4b5fd"
                initial={{ cx: from.x, cy: from.y, opacity: 0 }}
                animate={{ cx: [from.x, to.x], cy: [from.y, to.y], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 3 + (index % 4) * 0.6, delay: 1.8 + index * 0.35, repeat: Infinity, repeatDelay: 1.5 + (index % 3), ease: 'easeInOut' }}
              />
            </g>
          );
        })}
      </svg>

      {nodes.map((node, index) => (
        <motion.div
          key={node.id}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div animate={{ y: [0, index % 2 ? -6 : 6, 0] }} transition={{ duration: 5 + (index % 3), repeat: Infinity, ease: 'easeInOut' }}>
            <NodeChip node={node} />
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}

function NodeChip({ node }) {
  if (node.kind === 'core') {
    return (
      <div className="relative flex size-20 items-center justify-center">
        <motion.span className="absolute inset-0 rounded-full border border-violet-400/50" animate={{ scale: [1, 1.8], opacity: [0.6, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }} />
        <motion.span className="absolute inset-0 rounded-full border border-indigo-400/60" animate={{ scale: [1, 1.8], opacity: [0.6, 0] }} transition={{ duration: 2.8, delay: 1.4, repeat: Infinity, ease: 'easeOut' }} />
        <span className="relative flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-400 text-sm font-semibold text-white shadow-[0_0_40px_-4px_rgba(167,139,250,0.9)]">
          {node.label}
        </span>
      </div>
    );
  }

  return (
    <span className={cn(
      'flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md',
      node.kind === 'role' ? 'border-violet-400/40 bg-violet-400/10 text-slate-100' : 'border-white/10 bg-slate-900/70 text-slate-400',
    )}>
      <span className={cn('size-1.5 rounded-full', node.kind === 'role' ? 'bg-violet-300' : 'bg-indigo-400')} />
      {node.label}
    </span>
  );
}
