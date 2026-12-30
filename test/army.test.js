import test from 'node:test';
import assert from 'node:assert/strict';
import { units, bases, upgrades, weapons, upgradeRange, profileFor, modelsFor, pointsFor, totalPoints, describeProfile, readSavedArmy, readSavedArmies, formatArmy, armySheet } from '../army.js';

function custom(base, overrides = {}) {
  return {
    base, models: bases[base].models,
    stats: Object.fromEntries(Object.keys(upgrades).map(stat => [stat, bases[base][stat]])),
    ranged: 'none', melee: 'claws', name: '',
    ...overrides
  };
}

test('all customizable bases have valid profiles, limits and suitable weapons', () => {
  assert.deepEqual(Object.keys(bases), ['infantry', 'character', 'lightVehicle', 'heavyVehicle', 'walker', 'beast', 'monster', 'monsterCharacter']);
  for (const [id, base] of Object.entries(bases)) {
    const entry = custom(id);
    assert.equal(pointsFor(entry), base.points * base.models);
    assert.equal(profileFor(entry).melee.strength, base.strength);
    assert.equal(profileFor(entry).melee.attacks, base.attacks);
    for (const stat of Object.keys(upgrades)) {
      const [min, max] = upgradeRange(base, stat);
      for (const value of [min, max]) {
        const upgraded = custom(id, { stats: { ...entry.stats, [stat]: value } });
        assert.equal(pointsFor(upgraded), (base.points + Math.abs(value - base[stat]) * upgrades[stat].cost) * base.models);
      }
      for (const value of [min - 1, max + 1, 1.5, '3']) {
        assert.equal(profileFor(custom(id, { stats: { ...entry.stats, [stat]: value } })), null);
      }
    }
    for (const slot of ['ranged', 'melee']) {
      for (const [weaponId, weapon] of Object.entries(weapons).filter(([, weapon]) => weapon.slot === slot)) {
        const equipped = custom(id, { [slot]: weaponId });
        assert.equal(profileFor(equipped) !== null, weapon.groups.includes(base.weapons));
      }
    }
  }
});

test('custom upgrades and weapons scale per model and are shown on the sheet', () => {
  const entry = custom('infantry', { ranged: 'rifle', melee: 'blade' });
  entry.stats.toughness = 4;
  entry.stats.strength = 4;
  entry.stats.attacks = 2;
  assert.equal(pointsFor(entry), 5 * (4 + 2 + 3 + 3 + 2 + 2));
  assert.equal(profileFor(entry).melee.strength, 5);
  assert.equal(profileFor(entry).melee.attacks, 2);
  const sheet = armySheet({ name: 'Test', limit: 500, roster: [entry, custom('lightVehicle', { ranged: 'cannon' })] });
  assert.match(sheet, /Ranged: Rifle/);
  assert.match(sheet, /Melee: Power blade/);
  assert.match(sheet, /Initiative<\/th><th>Leadership/);
  assert.match(sheet, /53 pts/);
  assert.match(armySheet({ name: 'Test', limit: 500, roster: [custom('beast')] }), /colspan="6">None/);
});

test('validates and restores customized entries without accepting invalid equipment or stats', () => {
  const entry = custom('beast', { models: 3, name: 'Pack' });
  const saved = readSavedArmy(JSON.stringify({ roster: [
    entry,
    custom('infantry', { ranged: 'cannon' }),
    custom('infantry', { melee: 'none' }),
    custom('infantry', { models: 21 }),
    custom('character', { models: 2 }),
    custom('infantry', { stats: {} }),
    custom('infantry', { stats: { ...entry.stats, unexpected: 1 } })
  ], limit: 500 }));
  assert.deepEqual(saved.roster, [entry]);
  assert.equal(pointsFor(entry), 21);
  assert.deepEqual(readSavedArmies(JSON.stringify({ armies: [{ name: 'Pack', ...saved }], active: 0 })).armies[0].roster, [entry]);
});

test('every base unit offers three complete upgrade profiles', () => {
  assert.deepEqual(Object.keys(units), ['infantry', 'vehicle', 'character']);
  for (const [type, unit] of Object.entries(units)) {
    assert.equal(unit.tiers.length, 3);
    unit.tiers.forEach((profile, tier) => {
      assert.equal(profileFor({ type, tier }), profile);
      for (const stat of ['models', 'move', 'attacks', 'hit', 'toughness', 'save', 'wounds', 'points']) {
        assert.ok(Number.isInteger(profile[stat]) && profile[stat] > 0);
      }
      assert.ok(profile.hit <= 6 && profile.save <= 6);
      for (const attack of [profile.ranged, profile.melee]) {
        for (const stat of ['range', 'attacks', 'strength', 'damage']) assert.ok(Number.isInteger(attack[stat]) && attack[stat] > 0);
        assert.ok(Number.isInteger(attack.ap) && attack.ap <= 0);
      }
      if (tier) assert.ok(profile.points > unit.tiers[tier - 1].points);
    });
  }
});

test('scales infantry costs for valid squad sizes and rejects invalid sizes', () => {
  for (const [models, points] of [[3, 30], [5, 50], [20, 200]]) {
    const entry = { type: 'infantry', tier: 0, name: '', models };
    assert.equal(modelsFor(entry), models);
    assert.equal(pointsFor(entry), points);
    assert.match(describeProfile(profileFor(entry), models), new RegExp(`^${models} models`));
  }
  for (const models of [0, 2, 21, 3.5, '5', null]) {
    const entry = { type: 'infantry', tier: 0, name: '', models };
    assert.equal(modelsFor(entry), null);
    assert.equal(readSavedArmy(JSON.stringify({ roster: [entry] })).roster.length, 0);
  }
  assert.equal(modelsFor({ type: 'vehicle', tier: 0, models: 3 }), null);
  assert.equal(modelsFor({ type: 'infantry', tier: 0 }), 5);
});

test('migrates the old roster and restores independent saved armies', () => {
  const legacy = { roster: [{ type: 'infantry', tier: 0, name: 'Guard' }], limit: 750 };
  assert.deepEqual(readSavedArmies(null, JSON.stringify(legacy)), {
    armies: [{ name: 'My army', ...legacy }], active: 0
  });
  const state = {
    armies: [
      { name: 'First', ...legacy },
      { name: 'Second', roster: [{ type: 'infantry', tier: 1, name: '', models: 3 }], limit: 300 }
    ],
    active: 1
  };
  assert.deepEqual(readSavedArmies(JSON.stringify(state)), state);
  state.active = 10;
  assert.equal(readSavedArmies(JSON.stringify(state)).active, 0);
  assert.equal(readSavedArmies('{', JSON.stringify(legacy)).armies[0].roster[0].name, 'Guard');
});

test('exports a standalone HTML army sheet with icons, costs and both attack profiles', () => {
  const html = formatArmy({
    name: 'First army', limit: 500,
    roster: [{ type: 'infantry', tier: 2, name: 'Guard', models: 3 }]
  });
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<style>[\s\S]*\.unit-card/);
  assert.match(html, /<svg class="unit-icon"/);
  assert.match(html, /Points: <strong>90 \/ 500<\/strong>/);
  assert.match(html, /<h4>Guard<\/h4><p>Infantry squad \/ Terminators/);
  assert.match(html, /Ranged<\/th><td>24"<\/td><td>2<\/td><td>3\+<\/td><td>4<\/td><td>-1<\/td><td>1<\/td>/);
  assert.match(html, /Melee<\/th>.*<td>8<\/td><td>-2<\/td><td class="multi">2<\/td>/);
  assert.match(formatArmy({ name: 'Empty', limit: 500, roster: [] }), /No units\./);
});

test('escapes user-entered names and flags armies over the limit', () => {
  const army = { name: '<script>"&', limit: 10, roster: [{ type: 'character', tier: 0, name: "<img src=x onerror='a'>" }] };
  for (const html of [armySheet(army), formatArmy(army)]) {
    assert.doesNotMatch(html, /<script|<img/);
    assert.match(html, /&lt;script&gt;&quot;&amp;/);
    assert.match(html, /&lt;img src=x onerror=&#39;a&#39;&gt;/);
    assert.match(html, /Over the points limit/);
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
  assert.match(describeProfile(profileFor(roster[2])), /^1 model ·.*Toughness 8.*Strength 8, AP -2, 3 damage/);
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
