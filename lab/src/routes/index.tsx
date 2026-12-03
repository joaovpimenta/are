import * as stylex from '@stylexjs/stylex';
import { lazy, Suspense } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { LabMechanismId, LabRouteProps } from '../model';

const styles = stylex.create({
  loading: {
    display: 'grid',
    placeItems: 'center',
    minHeight: 360,
    color: 'var(--are-muted)',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});

function routeModule<T extends Record<string, ComponentType<LabRouteProps>>>(
  load: () => Promise<T>,
  exportName: keyof T,
) {
  return lazy(async () => ({ default: (await load())[exportName] }));
}

const PuzzleFamilyLazy = routeModule(() => import('./PuzzleFamilyRoute'), 'PuzzleFamilyRoute');
const PrimitivesLazy = routeModule(() => import('./PrimitivesRoute'), 'PrimitivesRoute');

const routes: Record<LabMechanismId, ComponentType<LabRouteProps>> = {
  code: PuzzleFamilyLazy,
  sequence: PuzzleFamilyLazy,
  toggle: PuzzleFamilyLazy,
  dial: PuzzleFamilyLazy,
  target: PuzzleFamilyLazy,
  primitives: PrimitivesLazy,
};

export function renderLabRoute(id: LabMechanismId, props: LabRouteProps): ReactNode {
  const Route = routes[id];
  return (
    <Suspense fallback={<div {...stylex.props(styles.loading)} role="status">Inicializando módulo…</div>}>
      <Route {...props} />
    </Suspense>
  );
}
