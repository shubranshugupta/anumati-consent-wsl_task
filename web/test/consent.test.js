import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consentReducer as reduce, formatDate, makeToken, unsaved, unsubmitted } from '../src/data/consent.js';
import { createInitialState } from '../src/data/mock.js';

const find = (s, id) => s.obligations.find((o) => o.id === id);
const play = (...actions) => actions.reduce(reduce, createInitialState());

const pick = { type: 'pick', role: 'host', id: 'ob-1', resourceId: 'res-101' };
const submit = { type: 'submit', role: 'host', on: '09 Dec 2026', tokens: { 'ob-1': 'tok_test' } };
const approve = { type: 'decide', role: 'guest', id: 'ob-1', value: 'approved' };
const save = { type: 'save', role: 'guest' };
const revoke = { type: 'revoke', role: 'guest', on: '09 Dec 2026' };

test('host picks and submits: the artefact gets a token and waits for the guest', () => {
  assert.equal(unsubmitted(play(pick)).length, 1);
  const s = play(pick, submit);
  assert.deepEqual(find(s, 'ob-1').shared, { resourceId: 'res-101', token: 'tok_test', on: '09 Dec 2026' });
  assert.equal(find(s, 'ob-1').status, 'pending');
  assert.equal(unsubmitted(s).length, 0);
});

test('a guest decision counts only after Save', () => {
  const chosen = play(pick, submit, approve);
  assert.equal(find(chosen, 'ob-1').status, 'pending');
  assert.equal(unsaved(chosen).length, 1);
  assert.equal(find(play(pick, submit, approve, save), 'ob-1').status, 'approved');
});

test('each role can only do its own job', () => {
  assert.equal(find(play({ ...pick, role: 'guest' }), 'ob-1').picked, null);
  assert.equal(find(play(pick, { ...submit, role: 'guest' }), 'ob-1').shared, null);
  assert.equal(find(play(pick, submit, { ...approve, role: 'host' }), 'ob-1').draft, null);
  assert.equal(find(play(approve), 'ob-1').draft, null, 'nothing to decide before submission');
  assert.equal(find(play(pick, submit, { ...approve, value: 'pending' }), 'ob-1').draft, null);
});

test('submitting a different resource asks the guest again', () => {
  const s = play(pick, submit, approve, save, { ...pick, resourceId: 'res-102' }, submit);
  assert.equal(find(s, 'ob-1').status, 'pending');
  assert.equal(find(s, 'ob-1').shared.resourceId, 'res-102');
});

test('a revoked connection ignores every action and drops unsent work', () => {
  const s = play(pick, submit, { ...pick, resourceId: 'res-104' }, revoke);
  assert.deepEqual(s.revoked, { by: 'guest', on: '09 Dec 2026' });
  assert.equal(find(s, 'ob-1').picked, 'res-101', 'unsent pick rolled back');
  for (const action of [pick, submit, approve, save, revoke]) {
    assert.equal(reduce(s, action), s);
  }
});

test('token and date formats', () => {
  assert.match(makeToken(), /^tok_[0-9a-f]{16}$/);
  assert.equal(formatDate(new Date(2026, 11, 9)), '09 Dec 2026');
});
