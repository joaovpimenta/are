import * as stylex from '@stylexjs/stylex';
import {
  CodeLockView,
  DialLockView,
  SequenceLockView,
  TargetLockView,
  ToggleLockView,
} from '@are/engine/components/puzzles';
import {
  getActivePresetsByFamily,
  getPresetsByFamily,
  type PuzzleFamily,
  type PuzzlePreset,
  type PuzzleStatus,
} from '@are/engine/puzzles';
import { useEffect, useMemo, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabEntry, LabRouteProps } from '../model';
import { labStyles } from '../styles';

const focusRing = {
  outlineWidth: 3,
  outlineStyle: 'solid',
  outlineColor: 'color-mix(in srgb, var(--are-accent) 68%, transparent)',
  outlineOffset: 2,
} as const;

const styles = stylex.create({
  stage: {
    display: 'grid',
    gap: 14,
    width: 'min(760px, calc(100% - 24px))',
    margin: 'auto',
    paddingBlock: 22,
  },
  presetBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  presetButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingBlock: 7,
    paddingInline: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--are-accent) 24%, transparent)',
    borderRadius: 12,
    backgroundColor: 'var(--are-surface)',
    color: 'var(--are-text)',
    fontSize: 13,
    fontWeight: 750,
    cursor: 'pointer',
    touchAction: 'manipulation',
    ':hover': { borderColor: 'var(--are-accent)' },
    ':focus-visible': focusRing,
  },
  presetActive: {
    borderColor: 'var(--are-accent)',
    backgroundColor: 'var(--are-accent-soft)',
    color: 'var(--are-accent)',
  },
  presetSolved: {
    borderColor: 'color-mix(in srgb, var(--are-success) 55%, transparent)',
  },
  tag: {
    paddingBlock: 2,
    paddingInline: 6,
    borderRadius: 99,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 10,
    fontWeight: 850,
    textTransform: 'uppercase',
  },
  tagSolved: {
    backgroundColor: 'color-mix(in srgb, var(--are-success) 16%, transparent)',
    color: 'var(--are-success)',
  },
  tagStandby: {
    backgroundColor: 'color-mix(in srgb, var(--are-warning) 16%, transparent)',
    color: 'var(--are-warning)',
  },
  standbyBanner: {
    padding: '10px 14px',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--are-warning) 44%, transparent)',
    borderRadius: 12,
    backgroundColor: 'color-mix(in srgb, var(--are-warning) 10%, var(--are-surface))',
    color: 'var(--are-text)',
    fontSize: 13,
    lineHeight: 1.45,
  },
  standbyTitle: {
    color: 'var(--are-warning)',
    fontWeight: 850,
    marginRight: 6,
  },
});

export function PuzzleFamilyRoute({
  entry,
  theme,
  resetVersion,
  session,
  snapshot,
}: LabRouteProps) {
  const family = entry.id as PuzzleFamily;
  const presets = useMemo(() => getPresetsByFamily(family), [family]);
  const activePresets = useMemo(() => getActivePresetsByFamily(family), [family]);
  const isFamilySolvedInSession = snapshot.mechanismResults[entry.id] === 'solved';

  const [selectedPresetId, setSelectedPresetId] = useState<string>(() => presets[0]?.id ?? '');
  const [solvedIds, setSolvedIds] = useState<ReadonlySet<string>>(() => (
    isFamilySolvedInSession ? new Set(activePresets.map((preset) => preset.id)) : new Set()
  ));

  useEffect(() => {
    setSelectedPresetId((current) => (
      presets.some((preset) => preset.id === current) ? current : (presets[0]?.id ?? '')
    ));
  }, [presets]);

  useEffect(() => {
    setSolvedIds(
      snapshot.mechanismResults[entry.id] === 'solved'
        ? new Set(activePresets.map((preset) => preset.id))
        : new Set(),
    );
  }, [resetVersion, snapshot.mechanismResults[entry.id], activePresets, entry.id]);

  const activePreset: PuzzlePreset | undefined = presets.find((preset) => preset.id === selectedPresetId) ?? presets[0];
  const activeSolvedCount = activePresets.filter((preset) => solvedIds.has(preset.id)).length;
  const allActiveSolved = activePresets.length > 0 && activeSolvedCount === activePresets.length;
  const routeStatus = allActiveSolved || isFamilySolvedInSession
    ? 'solved'
    : (snapshot.mechanismResults[entry.id] ?? 'pending');

  const handleStatusChange = (preset: PuzzlePreset, nextStatus: PuzzleStatus) => {
    if (nextStatus === 'solved') {
      const nextSolved = new Set(solvedIds);
      nextSolved.add(preset.id);
      setSolvedIds(nextSolved);
      const completedAllActive = activePresets.length > 0
        && activePresets.every((candidate) => nextSolved.has(candidate.id));
      session.send({
        type: completedAllActive ? 'MECHANISM_SOLVED' : 'MECHANISM_ACTIVE',
        mechanismId: entry.id,
      });
      return;
    }
    if (nextStatus === 'error') {
      session.send({ type: 'MECHANISM_ERROR', mechanismId: entry.id });
      return;
    }
    if (nextStatus === 'active') {
      session.send({ type: 'MECHANISM_ACTIVE', mechanismId: entry.id });
    }
  };

  const displayEntry: LabEntry = activePreset
    ? {
        ...entry,
        instruction: activePreset.instruction,
        solution: activePreset.solutionLabel,
        hints: activePreset.hints,
        accessibility: activePreset.accessibility,
      }
    : entry;

  const renderPresetView = (preset: PuzzlePreset) => {
    const viewKey = `${preset.id}-${resetVersion}`;
    const isPresetSolved = solvedIds.has(preset.id);
    const onStatusChange = (status: PuzzleStatus) => handleStatusChange(preset, status);
    const viewTitle = `${preset.icon} ${preset.title}`;

    switch (preset.family) {
      case 'code':
        return (
          <CodeLockView
            key={viewKey}
            config={preset.config}
            theme={theme}
            title={viewTitle}
            resetKey={resetVersion}
            initialSolved={isPresetSolved}
            onStatusChange={onStatusChange}
          />
        );
      case 'sequence':
        return (
          <SequenceLockView
            key={viewKey}
            config={preset.config}
            adapter={preset.adapter}
            theme={theme}
            title={viewTitle}
            resetKey={resetVersion}
            initialSolved={isPresetSolved}
            onStatusChange={onStatusChange}
          />
        );
      case 'toggle':
        return (
          <ToggleLockView
            key={viewKey}
            config={preset.config}
            theme={theme}
            title={viewTitle}
            resetKey={resetVersion}
            initialSolved={isPresetSolved}
            onStatusChange={onStatusChange}
          />
        );
      case 'dial':
        return (
          <DialLockView
            key={viewKey}
            config={preset.config}
            theme={theme}
            title={viewTitle}
            resetKey={resetVersion}
            initialSolved={isPresetSolved}
            onStatusChange={onStatusChange}
          />
        );
      case 'target':
        return (
          <TargetLockView
            key={viewKey}
            config={preset.config}
            theme={theme}
            title={viewTitle}
            resetKey={resetVersion}
            initialSolved={isPresetSolved}
            onStatusChange={onStatusChange}
          />
        );
    }
  };

  return (
    <MechanismPage
      entry={displayEntry}
      status={routeStatus}
      visual={
        <div {...stylex.props(labStyles.domStage, styles.stage)}>
          <div {...stylex.props(styles.presetBar)} role="group" aria-label={`Variações de ${entry.title}`}>
            {presets.map((preset) => {
              const selected = preset.id === activePreset?.id;
              const solved = solvedIds.has(preset.id);
              return (
                <button
                  key={preset.id}
                  type="button"
                  {...stylex.props(
                    styles.presetButton,
                    selected ? styles.presetActive : undefined,
                    solved ? styles.presetSolved : undefined,
                  )}
                  aria-pressed={selected}
                  onClick={() => setSelectedPresetId(preset.id)}
                >
                  <span>{preset.icon} {preset.title}</span>
                  {preset.availability === 'standby' ? (
                    <span {...stylex.props(styles.tag, styles.tagStandby)}>standby</span>
                  ) : null}
                  {solved ? (
                    <span {...stylex.props(styles.tag, styles.tagSolved)}>ok</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activePreset?.availability === 'standby' && activePreset.standbyReason ? (
            <div {...stylex.props(styles.standbyBanner)} role="note">
              <strong {...stylex.props(styles.standbyTitle)}>Standby:</strong>
              <span>{activePreset.standbyReason}</span>
            </div>
          ) : null}

          {activePreset ? renderPresetView(activePreset) : null}
        </div>
      }
      telemetry={(
        <span>
          preset={activePreset?.id ?? 'none'} · ativos={activeSolvedCount}/{activePresets.length}
        </span>
      )}
    />
  );
}
