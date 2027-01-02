import * as stylex from '@stylexjs/stylex';
import { art } from '../hardware/Art';
import type { FaceProps } from './LockObject3D';

const s = stylex.create({
  undo: { width: '18%', height: '15%', borderRadius: '50%', fontSize: '8cqw', color: 'var(--print-ink)' },
  action: { width: '52%', height: '15%', fontSize: '4.8cqw', fontWeight: 800, whiteSpace: 'nowrap',
    color: 'var(--print-ink)', ':active': { transform: 'translate(-50%,-44%)' } },
});

type Actions = Pick<FaceProps,'onSubmit'|'onClear'|'status'> & { verb: string; withBell?: boolean; y?: number };
export function Fasteners({ onSubmit, onClear, status, verb, withBell, y = 90 }: Actions) {
  const open = status === 'solved';
  return <>
    <button {...stylex.props(art.control, art.center,art.mark(17.8,y),s.undo)}
      type="button" aria-label="Limpar" title="Limpar" disabled={open} onClick={onClear}>↶</button>
    <button {...stylex.props(art.control, art.center,art.mark(withBell ? 66 : 63.8,y),s.action)}
      type="button" aria-label="Validar" aria-description={verb} disabled={open} onClick={onSubmit}>
      {open ? 'Aberto' : verb}
    </button>
  </>;
}
