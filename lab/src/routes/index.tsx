import * as stylex from '@stylexjs/stylex';
import { lazy, Suspense } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { LabMechanismId, LabRouteProps } from '../model';
import { DialRoute } from './DialRoute';
import { KeypadRoute } from './KeypadRoute';

const styles = stylex.create({
  loading: {
    display: 'grid',
    placeItems: 'center',
    minHeight: 360,
    color: 'var(--are-muted)',
    fontSize: 17,
    fontWeight: 600,
  },
});

function routeModule<T extends Record<string, ComponentType<LabRouteProps>>>(
  load: () => Promise<T>,
  exportName: keyof T,
) {
  return lazy(async () => ({ default: (await load())[exportName] }));
}

const routes: Record<LabMechanismId, ComponentType<LabRouteProps>> = {
  // Both accept keyboard input the moment the dialog gets focus, before
  // the player has selected any one key. Keep them available at that point.
  keypad: KeypadRoute,
  dial: DialRoute,
  inventory: routeModule(() => import('./InventoryRoute'), 'InventoryRoute'),
  dialogue: routeModule(() => import('./DialogueRoute'), 'DialogueRoute'),
  sequence: routeModule(() => import('./SequenceRoute'), 'SequenceRoute'),
  switches: routeModule(() => import('./SwitchRoute'), 'SwitchRoute'),
  reveal: routeModule(() => import('./RevealRoute'), 'RevealRoute'),
  feedback: routeModule(() => import('./FeedbackRoute'), 'FeedbackRoute'),
  tuner: routeModule(() => import('./TunerRoute'), 'TunerRoute'),
  levers: routeModule(() => import('./LeversRoute'), 'LeversRoute'),
  cipher: routeModule(() => import('./CipherRoute'), 'CipherRoute'),
  locks: routeModule(() => import('./LocksRoute'), 'LocksRoute'),
};

export function renderLabRoute(id: LabMechanismId, props: LabRouteProps): ReactNode {
  const Route = routes[id];
  return (
    <Suspense fallback={<div {...stylex.props(styles.loading)} role="status">Abrindo a peça…</div>}>
      <Route key={props.resetVersion} {...props} />
    </Suspense>
  );
}
