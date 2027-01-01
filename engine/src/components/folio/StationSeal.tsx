import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

const styles = stylex.create({
  die: { display: 'block', width: '100%', height: 'auto', color: 'var(--object-accent)', filter: 'drop-shadow(0 2px 1px #17070399)' },
  print: { color: 'var(--print-wine)', filter: 'none' },
});

// A graduated compass, antenna and sea line share the same engraving at both sizes.
export function StationSeal({ print = false }: { print?: boolean }) {
  const id = useId();
  return <svg viewBox="-162 -104 324 208" {...stylex.props(styles.die, print && styles.print)} aria-hidden="true" stroke="currentColor" fill="none">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0.3" y2="1">
        <stop stopColor="var(--object-metal)" />
        <stop offset=".42" stopColor="var(--object-text)" />
        <stop offset=".68" stopColor="var(--object-metal)" />
        <stop offset="1" stopColor="var(--object-accent)" />
      </linearGradient>
    </defs>
    {[1, -1].map(sign => <g key={sign} transform={`scale(${sign} 1)`}>
      <path d="M83 0H158M85 5h48q8 0 8 7a6 6 0 0 1-12 0c0-6 8-5 7-1M85-5h48q8 0 8-7a6 6 0 0 0-12 0c0 6 8 5 7 1M75-37q24 34 48 19Q107-14 97-31T73-48M75 37q24-34 48-19Q107 14 97 31T73 48" />
      <path fill="currentColor" d="M80-55Q96-57 101-33Q96-46 80-55M80 55Q96 57 101 33Q96 46 80 55M104-28Q109-40 126-38L108-25M104 28Q109 40 126 38L108 25M147 0l7-4 7 4-7 4Z"/>
      <path d="M90 0l-23 7v-14zM93-14q17 3 26 1M93 14q17-3 26-1" />
    </g>)}
    {[83,80,69,66].map(r => <circle key={r} r={r} strokeWidth={r === 80 ? 3 : 1} />)}
    {Array.from({ length: 120 }, (_, i) => <path key={i} transform={`rotate(${i * 3})`} d={i % 5 ? 'M0-77v3' : 'M0-78v8'} strokeWidth={i % 5 ? .8 : 1.8} />)}
    {[0,90,180,270].map(a => <g key={a} transform={`rotate(${a})`}>
      <path d="M0-101l8 22-8 15-8-15Z" fill="var(--object-surface)" strokeWidth="2" />
      <path d="M0-94v24l-5-9Z" fill="currentColor" />
      <path d="M0-94v24l5-9Z" fill="var(--print-wine)" />
    </g>)}
    <g strokeWidth="1.6" stroke={print ? 'currentColor' : `url(#${id})`}>
      <path d="M-23 28L0-49l23 77H-23M0-60v83M-18 10h36M-11-11h22M-5-30H5M-18 10l41 18M18 10l-41 18M-11-11l29 21M11-11l-29 21M-5-30l16 19M5-30l-16 19" />
    </g>
    <circle cy="-43" r="4" fill="currentColor" />
    {[-1,1].map(sign => <g key={sign} transform={`scale(${sign} 1)`}>
      {[15,23,31,40].map((x,i) => <path key={x} d={`M${x} ${-47-i*1.5}q${14+i*3} ${12+i*6} 0 ${24+i*12}`} strokeWidth={i%2===0?2:1} />)}
      <path d="M10 29h47M26 25h27l-8-4-8 1-5-4-8 4M33 16v-3l6-5 6 5v7M39 13v4M10 34h41m-35 5h19m5 0h7m-16 5h11M7 49h27M0 54h21" />
    </g>)}
    <path fill="currentColor" d="M-7 41l7-5 7 5-7 4z" />
  </svg>;
}
