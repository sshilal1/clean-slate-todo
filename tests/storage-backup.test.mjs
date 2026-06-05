import assert from 'node:assert/strict';
import test from 'node:test';

import {
  parseBackupJson,
  serializeBackup,
} from '../lib/storage-backup.ts';
import {
  addTask,
  completeListItem,
  createEmptyState,
  getTaskLists,
} from '../lib/task-model.ts';

test('backup JSON round trips saved tasks and preferences', () => {
  let todos = createEmptyState('2026-06-01');
  todos = addTask(todos, { text: 'Write letter', kind: 'oneTime' }, '2026-06-01');
  todos = completeListItem(todos, getTaskLists(todos, '2026-06-01').todayItems[0], '2026-06-01');

  const json = serializeBackup({
    todos,
    theme: 'mist',
    font: 'serif',
    displayPreferences: {
      fontScale: 1.2,
      heading: 'Today',
      prompt: 'Begin softly',
      rotateWordsDaily: false,
    },
  });
  const backup = parseBackupJson(json, '2026-06-01');

  assert.equal(backup?.theme, 'mist');
  assert.equal(backup?.font, 'serif');
  assert.equal(backup?.displayPreferences.fontScale, 1.2);
  assert.equal(backup?.todos.tasks[0].text, 'Write letter');
  assert.equal(backup?.todos.tasks[0].completedDate, '2026-06-01');
});

test('backup parser rejects unrelated JSON', () => {
  assert.equal(parseBackupJson('{"app":"somewhere-else","version":1}'), undefined);
  assert.equal(parseBackupJson('not json'), undefined);
});
