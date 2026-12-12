import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSoundMuted,
  playActionClickSound,
  playOptionSelectSound,
  playRevealSound,
  playTransitionSound,
  setSoundMuted,
  toggleSoundMuted,
} from './soundEffects';

test('sound mute state toggles cleanly and sound functions are safe no-ops in Node', () => {
  setSoundMuted(false);
  assert.equal(isSoundMuted(), false);

  assert.doesNotThrow(() => {
    playOptionSelectSound();
    playTransitionSound('forward');
    playTransitionSound('back');
    playRevealSound();
    playActionClickSound();
  });

  const next = toggleSoundMuted();
  assert.equal(next, true);
  assert.equal(isSoundMuted(), true);

  setSoundMuted(false);
  assert.equal(isSoundMuted(), false);
});
