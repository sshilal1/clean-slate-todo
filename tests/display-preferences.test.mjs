import assert from 'node:assert/strict';
import test from 'node:test';

import {
  adjustFontScale,
  DEFAULT_DISPLAY_PREFERENCES,
  resolveDisplayWords,
  sanitizeDisplayPreferences,
  scaleFontSize,
} from '../lib/display-preferences.ts';

test('font scaling steps stay within the calm supported range', () => {
  assert.equal(adjustFontScale(1, 1), 1.1);
  assert.equal(adjustFontScale(1, -1), 0.9);
  assert.equal(adjustFontScale(1.4, 1), 1.4);
  assert.equal(adjustFontScale(0.7, -1), 0.7);
  assert.equal(scaleFontSize(17, 1.2), 20);
});

test('saved display preferences are sanitized without losing custom words', () => {
  assert.deepEqual(
    sanitizeDisplayPreferences({
      fontScale: 2,
      heading: '  My calm list  ',
      prompt: '  What feels useful?  ',
      rotateWordsDaily: true,
    }),
    {
      fontScale: 1.4,
      heading: 'My calm list',
      prompt: 'What feels useful?',
      rotateWordsDaily: true,
    }
  );
  assert.deepEqual(sanitizeDisplayPreferences(undefined), DEFAULT_DISPLAY_PREFERENCES);
});

test('daily words stay stable within a day and rotate on the next day', () => {
  const preferences = { ...DEFAULT_DISPLAY_PREFERENCES, rotateWordsDaily: true };
  const monday = resolveDisplayWords(preferences, '2026-06-01');
  const mondayAgain = resolveDisplayWords(preferences, '2026-06-01');
  const tuesday = resolveDisplayWords(preferences, '2026-06-02');

  assert.deepEqual(monday, mondayAgain);
  assert.notDeepEqual(monday, tuesday);
});

test('saved words are used directly when daily rotation is off', () => {
  const preferences = {
    ...DEFAULT_DISPLAY_PREFERENCES,
    heading: 'My day',
    prompt: 'What would help?',
    rotateWordsDaily: false,
  };

  assert.deepEqual(resolveDisplayWords(preferences, '2026-06-01'), {
    heading: 'My day',
    prompt: 'What would help?',
  });
});
