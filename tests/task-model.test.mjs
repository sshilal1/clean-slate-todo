import assert from 'node:assert/strict';
import test from 'node:test';

import {
  addTask,
  completeListItem,
  createEmptyState,
  deleteTask,
  getDaySummary,
  getHistoryDay,
  getHistoryEntries,
  getStreakSummary,
  getTaskLists,
  reconcileState,
  updateTask,
} from '../lib/task-model.ts';

test('future due tasks stay visible in Later without blocking today', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(
    state,
    { text: 'Renew passport', kind: 'oneTime', dueDate: '2026-06-18' },
    '2026-06-01'
  );

  assert.equal(getTaskLists(state, '2026-06-01').laterItems[0].text, 'Renew passport');
  assert.equal(getDaySummary(state, '2026-06-01').cleanSlate, 'paused');
  assert.equal(getDaySummary(state, '2026-06-18').cleanSlate, 'incomplete');
});

test('one-time tasks without a future due date carry over until completed', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(state, { text: 'Call dentist', kind: 'oneTime' }, '2026-06-01');
  state = reconcileState(state, '2026-06-02');

  assert.equal(getTaskLists(state, '2026-06-02').todayItems[0].text, 'Call dentist');
  assert.equal(getDaySummary(state, '2026-06-01').cleanSlate, 'incomplete');
});

test('accumulating dailies carry missed repetitions and clear one at a time', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(
    state,
    { text: 'Meditate', kind: 'daily', schedule: 'everyday', accumulate: true },
    '2026-06-01'
  );
  state = reconcileState(state, '2026-06-03');

  let item = getTaskLists(state, '2026-06-03').todayItems[0];
  assert.equal(item.pendingCount, 3);

  state = completeListItem(state, item, '2026-06-03');
  item = getTaskLists(state, '2026-06-03').todayItems[0];
  assert.equal(item.pendingCount, 2);

  state = completeListItem(state, item, '2026-06-03');
  item = getTaskLists(state, '2026-06-03').todayItems[0];
  state = completeListItem(state, item, '2026-06-03');

  assert.equal(getTaskLists(state, '2026-06-03').todayItems.length, 0);
  assert.equal(getDaySummary(state, '2026-06-01').cleanSlate, 'incomplete');
  assert.equal(getDaySummary(state, '2026-06-03').cleanSlate, 'complete');
});

test('non-accumulating dailies do not clutter the next day with missed repetitions', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(
    state,
    { text: 'Stretch', kind: 'daily', schedule: 'everyday' },
    '2026-06-01'
  );
  state = reconcileState(state, '2026-06-02');

  assert.equal(getTaskLists(state, '2026-06-02').todayItems[0].pendingCount, 1);
  assert.equal(getDaySummary(state, '2026-06-01').dailyRhythm, 'incomplete');
});

test('weekday dailies pause on weekends and stop after their end date', () => {
  let state = createEmptyState('2026-06-05');
  state = addTask(
    state,
    {
      text: 'Practice',
      kind: 'daily',
      schedule: 'weekdays',
      dailyUntil: '2026-06-08',
    },
    '2026-06-05'
  );
  state = reconcileState(state, '2026-06-09');

  assert.equal(getDaySummary(state, '2026-06-06').dailyRhythm, 'paused');
  assert.equal(getDaySummary(state, '2026-06-07').dailyRhythm, 'paused');
  assert.equal(getDaySummary(state, '2026-06-08').dailyRhythm, 'incomplete');
  assert.equal(getDaySummary(state, '2026-06-09').dailyRhythm, 'paused');
});

test('finishing a carryover today does not repair an earlier streak', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(
    state,
    {
      text: 'Journal',
      kind: 'daily',
      schedule: 'everyday',
      accumulate: true,
      trackStreak: true,
    },
    '2026-06-01'
  );
  state = reconcileState(state, '2026-06-02');

  for (const item of [
    getTaskLists(state, '2026-06-02').todayItems[0],
    getTaskLists(state, '2026-06-02').todayItems[0],
  ]) {
    state = completeListItem(state, item, '2026-06-02');
  }

  const streaks = getStreakSummary(state, '2026-06-02');
  assert.equal(getDaySummary(state, '2026-06-01').cleanSlate, 'incomplete');
  assert.equal(streaks.cleanSlate, 1);
  assert.equal(streaks.trackedTasks[0].streak, 1);
});

test('editing accumulation affects future repetitions without hiding existing backlog', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(
    state,
    { text: 'Read', kind: 'daily', schedule: 'everyday', accumulate: true },
    '2026-06-01'
  );
  state = reconcileState(state, '2026-06-02');
  const task = state.tasks[0];
  state = updateTask(
    state,
    task.id,
    { text: 'Read', kind: 'daily', schedule: 'everyday', accumulate: false },
    '2026-06-02'
  );

  assert.equal(getTaskLists(state, '2026-06-02').todayItems[0].pendingCount, 2);
  state = reconcileState(state, '2026-06-03');
  assert.equal(getTaskLists(state, '2026-06-03').todayItems[0].pendingCount, 2);
});

test('deleting a daily task removes open work while preserving earlier history', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(
    state,
    { text: 'Walk', kind: 'daily', schedule: 'everyday' },
    '2026-06-01'
  );
  const task = state.tasks[0];
  state = reconcileState(state, '2026-06-02');
  state = deleteTask(state, task.id, '2026-06-02');

  assert.equal(getTaskLists(state, '2026-06-02').todayItems.length, 0);
  assert.equal(getDaySummary(state, '2026-06-01').dailyRhythm, 'incomplete');
  assert.equal(getDaySummary(state, '2026-06-02').dailyRhythm, 'paused');
});

test('history records completed work by completion date', () => {
  let state = createEmptyState('2026-06-01');
  state = addTask(state, { text: 'Send note', kind: 'oneTime' }, '2026-06-01');
  state = addTask(
    state,
    { text: 'Breathe', kind: 'daily', schedule: 'everyday', accumulate: true },
    '2026-06-01'
  );
  state = completeListItem(state, getTaskLists(state, '2026-06-01').todayItems[0], '2026-06-01');
  state = reconcileState(state, '2026-06-02');
  state = completeListItem(state, getTaskLists(state, '2026-06-02').todayItems[0], '2026-06-02');
  state = completeListItem(state, getTaskLists(state, '2026-06-02').todayItems[0], '2026-06-02');

  const history = getHistoryEntries(state);
  const juneSecond = getHistoryDay(state, '2026-06-02');

  assert.equal(history.length, 3);
  assert.equal(juneSecond.entries.length, 2);
  assert.equal(juneSecond.entries[0].text, 'Breathe');
  assert.equal(juneSecond.entries[0].scheduledDate, '2026-06-01');
  assert.equal(juneSecond.summary.cleanSlate, 'complete');
});
