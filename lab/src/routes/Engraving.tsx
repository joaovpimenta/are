import * as stylex from '@stylexjs/stylex';

const styles = stylex.create({
  drawing: { width: '100%', display: 'block', color: 'var(--print-wine)', marginBlock: 12 },
});

export function Engraving({ icon }: { icon: 'key' | 'film' | 'map' }) {
  return <svg {...stylex.props(styles.drawing)} viewBox="0 0 280 146" stroke="currentColor" fill="none" strokeWidth="1.6" aria-hidden="true">
    <path d="M12 2h256M12 144h256M2 7h276M2 139h276" strokeWidth=".8" />
    {icon === 'key' && <g transform="rotate(-16 140 73)">
      <path d="M89 67h149v12h-8v17h-13v-8h-8v8h-10V79H89M93 71h141M110 63v20m-4-20v20m-6-20v20" />
      <circle cx="66" cy="73" r="28" strokeWidth="4" /><circle cx="66" cy="73" r="23" />
      <path d="M50 69q16-7 16-15q4 12 16 15q-12 6-16 20q-5-14-16-20Z" />
      <path d="M122 79q1 33 16 32l13-6M151 94h34v22h-34l-9-11Z" />
      <path d="M164 100h-8v10h8m-8-5h6m4 0h4m2-5h8l-6 10" strokeWidth="1.3" />
    </g>}
    {icon === 'film' && <g>
      <path d="M80 125h157V75H138M127 84h110m-118 32h118" />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M${142+i*11} 79h6m-6 42h6`} strokeWidth="3" />)}
      <circle cx="83" cy="72" r="53" fill="var(--print-paper)" strokeWidth="3" />
      <circle cx="83" cy="72" r="48" /><circle cx="83" cy="72" r="8" />
      {[0,72,144,216,288].map(angle => <circle key={angle} cx="83" cy="43" r="13" transform={`rotate(${angle} 83 72)`} />)}
      <path d="M165 91h15l-10 19m15-19h14l-9 9q11-2 9 5q-2 8-14 4" strokeWidth="2.4" />
    </g>}
    {icon === 'map' && <g>
      <path d="M39 33l68-13l66 13l68-13v93l-68 13l-66-13l-68 13Z" strokeWidth="2.6" />
      <path d="M107 20v93m66-80v93M51 73h178M140 36v73" strokeDasharray="4 4" />
      <path d="M58 50h14v14H58Z" fill="currentColor" /><path d="M98 87l9-9l9 9l-9 9ZM158 67l9-18l9 18ZM213 82q0 12 11 12q-11 0-11 12q0-12-11-12q11 0 11-12Z" />
    </g>}
  </svg>;
}
