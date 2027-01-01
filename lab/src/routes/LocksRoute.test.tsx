// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AdventureSession, AdventureSessionSnapshot } from '@are/engine/session/adventureSession';
import { defaultTheme } from '@are/engine/theme';
import { LAB_ENTRIES } from '../model';
import { LocksRoute } from './LocksRoute';
import { LOCK_PRESETS } from './lockPresets';

vi.mock('@stylexjs/stylex', () => ({
  create: <Styles,>(styles: Styles) => styles,
  props: () => ({}),
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

function openArchive() {
  const send = vi.fn();
  const entry = LAB_ENTRIES.find((candidate) => candidate.id === 'locks')!;
  const snapshot = { mechanismResults: { locks: 'pending' } } as unknown as AdventureSessionSnapshot;
  const { container } = render(
    <LocksRoute
      entry={entry}
      theme={defaultTheme}
      reducedMotion={false}
      resetVersion={0}
      session={{ send } as unknown as AdventureSession}
      snapshot={snapshot}
    />,
  );
  return { container, send };
}

describe('LocksRoute', () => {
  it('renders every mechanism as an independent section', () => {
    const { container, send } = openArchive();
    expect(container.querySelectorAll('section[id^="lock-"]')).toHaveLength(LOCK_PRESETS.length);
    expect(container.querySelectorAll('[data-three-lock]')).toHaveLength(LOCK_PRESETS.length);
    expect(container.querySelector('#lock-direction, a[href="#lock-direction"]')).toBeNull();
    for (const preset of LOCK_PRESETS) {
      const section = container.querySelector<HTMLElement>(`#lock-${preset.definition.id}`)!;
      expect(section.querySelector(`[data-three-lock="${preset.definition.kind}"]`)).not.toBeNull();
    }

    const numeric = container.querySelector<HTMLElement>('#lock-numeric')!;
    const geo = container.querySelector<HTMLElement>('#lock-real-geolocation')!;
    expect(within(numeric).getByRole('heading', { name: /^Numérico$/ })).toBeVisible();
    expect(within(geo).getByRole('heading', { name: /^Geoloc\. real$/ })).toBeVisible();
    fireEvent.change(within(numeric).getByLabelText('Código numérico'), { target: { value: '1234' } });
    fireEvent.click(within(numeric).getByRole('button', { name: 'Validar' }));

    expect(within(numeric).getByText('Cadeado aberto. Solução confirmada.')).toBeVisible();
    expect(send).toHaveBeenCalledWith({ type: 'MECHANISM_ACTIVE', mechanismId: 'locks' });
  });

  it('opens the four-arrow rose from an old bookmark and credits the same compass slot', () => {
    window.history.replaceState(null, '', '/lab/locks/#lock-direction');
    const { container } = openArchive();
    const rose = within(container.querySelector<HTMLElement>('#lock-direction')!);
    expect(container.querySelectorAll('#cadeados a')).toHaveLength(LOCK_PRESETS.length);
    expect(container.querySelectorAll('[data-three-lock]')).toHaveLength(LOCK_PRESETS.length);
    expect(container.querySelector('#lock-compass, a[href="#lock-direction"]')).toBeNull();
    for (const name of ['↑', '→', '↓', '←']) fireEvent.click(rose.getByRole('button', { name }));
    fireEvent.click(rose.getByRole('button', { name: 'Validar' }));
    expect(rose.getByRole('status')).toHaveTextContent('Cadeado aberto');
    expect(container.querySelector('a[href="#lock-compass"] [aria-label="Resolvido"]')).toBeInTheDocument();

    window.history.replaceState(null, '', '#lock-compass');
    fireEvent(window, new HashChangeEvent('hashchange'));
    const compass = container.querySelector<HTMLElement>('#lock-compass')!;
    expect(within(compass).getByRole('button', { name: 'NE' })).toBeEnabled();
    expect(compass).toHaveAttribute('data-status', 'solved');
    expect(container.querySelector('#lock-direction')).toBeNull();
  });
});
