// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAdventureSession } from '@are/engine/session/adventureSession';
import { defaultTheme } from '@are/engine/theme';
import { LAB_ENTRIES, LAB_REQUIRED_MECHANISMS } from './model';
import { PrimitivesRoute } from './routes/PrimitivesRoute';
import { PuzzleFamilyRoute } from './routes/PuzzleFamilyRoute';

vi.mock('@stylexjs/stylex', () => ({
  create: <Styles,>(styles: Styles) => styles,
  props: () => ({}),
}));

afterEach(cleanup);

describe('Lab routes & session integration', () => {
  it('PuzzleFamilyRoute switches presets, tracks active progress, marks solved without spurious remount events, and resets', async () => {
    const targetEntry = LAB_ENTRIES.find((entry) => entry.id === 'target')!;
    const session = createAdventureSession({
      adventureId: 'test-lab',
      requiredMechanisms: LAB_REQUIRED_MECHANISMS,
    });

    const { unmount } = render(
      <PuzzleFamilyRoute
        entry={targetEntry}
        theme={defaultTheme}
        reducedMotion={false}
        resetVersion={0}
        session={session}
        snapshot={session.getSnapshot()}
      />,
    );

    // Solve active virtual-map preset via test target simulation
    fireEvent.click(screen.getByRole('button', { name: 'Selecionar alvo de teste' }));
    fireEvent.click(screen.getByRole('button', { name: 'Validar' }));

    await waitFor(() => {
      expect(session.getSnapshot().mechanismResults.target).toBe('solved');
    });

    // Switch to standby GPS preset and verify standby banner appears
    fireEvent.click(screen.getByRole('button', { name: /Geolocalização real/ }));
    expect(screen.getByRole('note')).toHaveTextContent(/Standby:/);
    unmount();

    // Remount when already solved: no spurious events fired
    const sendSpy = vi.spyOn(session, 'send');
    const remount = render(
      <PuzzleFamilyRoute
        entry={targetEntry}
        theme={defaultTheme}
        reducedMotion={false}
        resetVersion={0}
        session={session}
        snapshot={session.getSnapshot()}
      />,
    );
    expect(sendSpy).not.toHaveBeenCalled();

    // Reset clears solved state cleanly
    session.reset();
    remount.rerender(
      <PuzzleFamilyRoute
        entry={targetEntry}
        theme={defaultTheme}
        reducedMotion={false}
        resetVersion={1}
        session={session}
        snapshot={session.getSnapshot()}
      />,
    );
    expect(screen.getByText(/ativos=0\/1/)).toBeVisible();
  });

  it('PrimitivesRoute solves when 3 artifacts are collected, dialogue completes, and clue is revealed', async () => {
    const entry = LAB_ENTRIES.find((candidate) => candidate.id === 'primitives')!;
    const session = createAdventureSession({
      adventureId: 'test-primitives',
      requiredMechanisms: ['primitives'],
    });
    let currentSnapshot = session.getSnapshot();
    const { rerender } = render(
      <PrimitivesRoute
        entry={entry}
        theme={defaultTheme}
        reducedMotion={false}
        resetVersion={0}
        session={session}
        snapshot={currentSnapshot}
      />,
    );

    const rerenderLatest = () => {
      currentSnapshot = session.getSnapshot();
      rerender(
        <PrimitivesRoute
          entry={entry}
          theme={defaultTheme}
          reducedMotion={false}
          resetVersion={0}
          session={session}
          snapshot={currentSnapshot}
        />,
      );
    };

    fireEvent.click(screen.getByRole('button', { name: /Chave de latão/ }));
    rerenderLatest();
    fireEvent.click(screen.getByRole('button', { name: /Rolo de filme/ }));
    rerenderLatest();
    fireEvent.click(screen.getByRole('button', { name: /Planta dobrada/ }));
    rerenderLatest();

    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));
    fireEvent.click(screen.getByRole('button', { name: 'Revelar pista' }));
    rerenderLatest();

    await waitFor(() => {
      expect(session.getSnapshot().mechanismResults.primitives).toBe('solved');
    });
  });
});
