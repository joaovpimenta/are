import { describe, expect, it, vi } from 'vitest';
import { createAdventureSession } from './adventureSession';

describe('AdventureSession', () => {
  it('completes only after every required mechanism is solved', () => {
    const session = createAdventureSession({
      adventureId: 'echo-station',
      requiredMechanisms: ['dial', 'keypad', 'inventory'],
    });

    session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'dial' });
    session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'keypad' });
    expect(session.getSnapshot().completed).toBe(false);

    session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'inventory' });
    expect(session.getSnapshot().completed).toBe(true);
  });

  it('deduplicates artifacts and resets every cross-mechanism fact', () => {
    const session = createAdventureSession({
      adventureId: 'fixture',
      requiredMechanisms: ['archive'],
      initialSceneId: 'arrival',
    });

    session.send({ type: 'ARTIFACT_COLLECTED', artifactId: 'brass-key' });
    session.send({ type: 'ARTIFACT_COLLECTED', artifactId: 'brass-key' });
    session.send({ type: 'ARTIFACT_SELECTED', artifactId: 'brass-key' });
    session.send({ type: 'SCENE_CHANGED', sceneId: 'vault' });
    session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'archive' });
    session.reset();

    expect(session.getSnapshot()).toMatchObject({
      sceneId: 'arrival',
      inventory: [],
      selectedArtifactId: null,
      completed: false,
      mechanismResults: { archive: 'pending' },
    });
  });

  it('publishes completion once and refuses work after destroy', () => {
    const session = createAdventureSession({
      adventureId: 'fixture',
      requiredMechanisms: ['dial'],
    });
    const completed = vi.fn();
    session.events.on('completed', completed);

    session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'dial' });
    session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'dial' });
    expect(completed).toHaveBeenCalledTimes(1);

    session.destroy();
    expect(() => session.send({ type: 'RESET' })).toThrow('destroyed');
  });

  it('does not evaluate completed to true when requiredMechanisms is empty', () => {
    const session = createAdventureSession({
      adventureId: 'empty-reqs',
      requiredMechanisms: [],
      initialSceneId: 'start',
    });

    expect(session.getSnapshot().completed).toBe(false);
    session.send({ type: 'SCENE_CHANGED', sceneId: 'next' });
    expect(session.getSnapshot().completed).toBe(false);
  });

  it('deduplicates consecutive no-op events without incrementing revision or emitting change', () => {
    const session = createAdventureSession({
      adventureId: 'fixture',
      requiredMechanisms: ['door'],
      initialSceneId: 'room1',
    });

    const listener = vi.fn();
    const changeHandler = vi.fn();
    session.subscribe(listener);
    session.events.on('change', changeHandler);

    // Initial revision is 0
    expect(session.getSnapshot().revision).toBe(0);

    // Send no-op scene change
    const snap1 = session.send({ type: 'SCENE_CHANGED', sceneId: 'room1' });
    expect(snap1.revision).toBe(0);
    expect(listener).not.toHaveBeenCalled();
    expect(changeHandler).not.toHaveBeenCalled();

    // Send no-op artifact selection (already null)
    const snap2 = session.send({ type: 'ARTIFACT_SELECTED', artifactId: null });
    expect(snap2.revision).toBe(0);
    expect(listener).not.toHaveBeenCalled();
    expect(changeHandler).not.toHaveBeenCalled();

    // Now send an actual change
    const snap3 = session.send({ type: 'SCENE_CHANGED', sceneId: 'room2' });
    expect(snap3.revision).toBe(1);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(changeHandler).toHaveBeenCalledTimes(1);

    // Send duplicate artifact collected
    session.send({ type: 'ARTIFACT_COLLECTED', artifactId: 'coin' });
    expect(session.getSnapshot().revision).toBe(2);
    session.send({ type: 'ARTIFACT_COLLECTED', artifactId: 'coin' });
    expect(session.getSnapshot().revision).toBe(2);
  });

  it('prevents downgrading a solved mechanism on MECHANISM_ACTIVE or MECHANISM_ERROR', () => {
    const session = createAdventureSession({
      adventureId: 'fixture',
      requiredMechanisms: ['puzzle'],
    });

    session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'puzzle' });
    expect(session.getSnapshot().mechanismResults.puzzle).toBe('solved');
    const revAfterSolved = session.getSnapshot().revision;

    session.send({ type: 'MECHANISM_ACTIVE', mechanismId: 'puzzle' });
    expect(session.getSnapshot().mechanismResults.puzzle).toBe('solved');
    expect(session.getSnapshot().revision).toBe(revAfterSolved);

    session.send({ type: 'MECHANISM_ERROR', mechanismId: 'puzzle' });
    expect(session.getSnapshot().mechanismResults.puzzle).toBe('solved');
    expect(session.getSnapshot().revision).toBe(revAfterSolved);
  });
});

