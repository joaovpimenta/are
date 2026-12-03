// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LAB_ENTRIES } from '../model';
import { MechanismPage } from './MechanismPage';

vi.mock('@stylexjs/stylex', () => ({
  create: <Styles,>(styles: Styles) => styles,
  props: () => ({}),
}));

describe('MechanismPage', () => {
  it('makes the puzzle operation, hints and controls the test surface', () => {
    const entry = LAB_ENTRIES.find((candidate) => candidate.id === 'dial')!;
    render(
      <MechanismPage
        entry={entry}
        status="active"
        visual={<div>DOM puzzle panel</div>}
        controls={<button type="button">Step control</button>}
        telemetry={<span>preset=dial-safe</span>}
      />,
    );

    expect(screen.getByRole('heading', { name: 'DialLock' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Step control' })).toBeEnabled();
    expect(screen.getByText(entry.solution)).toBeVisible();
    for (const hint of entry.hints) expect(screen.getByText(hint, { exact: false })).toBeVisible();
    expect(screen.getByText(/Acessibilidade:/)).toBeVisible();
  });
});
