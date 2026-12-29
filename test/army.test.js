import test from 'node:test';
import assert from 'node:assert/strict';
import { units, profileFor, totalPoints, describeProfile, readSavedArmy } from '../army.js';

test('every base unit offers three complete upgrade profiles', () => {
  assert.deepEqual(Object.keys(units), ['infantry', 'vehicle', 'character']);
  for (const [type, unit] of Object.entries(units)) {
    assert.equal(unit.tiers.length, 3);
    unit.tiers.forEach((profile, tier) => {
      assert.equal(profileFor({ type, tier }), profile);
      for (const stat of ['models', 'move', 'attacks', 'hit', 'save', 'wounds', 'points']) {
        assert.ok(Number.isInteger(profile[stat]) && profile[stat] > 0);
      }
      assert.ok(profile.hit <= 6 && profile.save <= 6);
      if (tier) assert.ok(profile.points > unit.tiers[tier - 1].points);
    });
  }
});

test('calculates whole-unit costs including duplicate units and upgrades', () => {
  const roster = [
    { type: 'infantry', tier: 0 },
    { type: 'infantry', tier: 2 },
    { type: 'vehicle', tier: 1 },
    { type: 'character', tier: 2 },
    { type: 'infantry', tier: 0 }
  ];
  assert.equal(totalPoints(roster), 470);
  assert.equal(totalPoints([]), 0);
  assert.match(describeProfile(profileFor(roster[0])), /^5 models · Move 6"/);
  assert.match(describeProfile(profileFor(roster[2])), /^1 model ·/);
});

test('rejects invalid saved units and falls back safely for damaged storage', () => {
  const valid = { type: 'character', tier: 1, name: 'Commander' };
  assert.deepEqual(readSavedArmy(JSON.stringify({
    roster: [valid, { type: '__proto__', tier: 0, name: '' }, { type: 'infantry', tier: 9, name: '' }, null],
    limit: 750
  })), { roster: [valid], limit: 750 });
  assert.deepEqual(readSavedArmy('{'), { roster: [], limit: 500 });
  assert.deepEqual(readSavedArmy(JSON.stringify({ roster: [], limit: -1 })), { roster: [], limit: 500 });
  assert.equal(profileFor({ type: 'infantry', tier: '0' }), null);
});
