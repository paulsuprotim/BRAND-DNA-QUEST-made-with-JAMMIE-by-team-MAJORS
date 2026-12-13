import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSoundMuted,
  playActionClickSound,
  playOptionSelectSound,
  playRevealSound,
  playSparkCollectSound,
  playTransitionSound,
  setSoundMuted,
  toggleSoundMuted,
} from './soundEffects';

test('sound defaults to muted (off by default), toggles cleanly, and is safe in Node', () => {
  assert.equal(isSoundMuted(), true);
  assert.equal(toggleSoundMuted(), false);
  assert.equal(isSoundMuted(), false);
  setSoundMuted(true);
  assert.equal(isSoundMuted(), true);

  assert.doesNotThrow(() => {
    playOptionSelectSound();
    playSparkCollectSound();
    playTransitionSound('forward');
    playActionClickSound();
    playRevealSound();
  });
});
