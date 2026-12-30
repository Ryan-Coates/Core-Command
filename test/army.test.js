import test from 'node:test';
import assert from 'node:assert/strict';
import { units, bases, upgrades, weapons, upgradeRange, profileFor, modelsFor, pointsFor, totalPoints, describeProfile, readSavedArmy, readSavedArmies, formatArmy, armySheet } from '../army.js';

function custom(base, overrides = {}) {
  return {
    base, models: bases[base].models,
    stats: Object.fromEntries(Object.keys(upgrades).map(stat => [stat, bases[base][stat]])),
    ranged: 'none', melee: 'basic', name: '',
    ...overrides
  };
}

test('all customizable bases have valid profiles, limits and suitable weapons', () => {
  assert.deepEqual(Object.keys(bases), ['infantry', 'character', 'lightVehicle', 'heavyVehicle', 'walker', 'beast', 'monster', 'monsterCharacter']);
  for (const [id, base] of Object.entries(bases)) {
    const entry = custom(id);
    const durability = stats => base.weapons === 'heavy' ? Math.ceil(stats.wounds * stats.toughness * 6 / (stats.save - 1)) : 0;
    assert.equal(pointsFor(entry), (base.points + durability(base)) * base.models);
    assert.equal(profileFor(entry).melee.strength, base.strength);
    assert.equal(profileFor(entry).melee.attacks, base.attacks);
    for (const stat of Object.keys(upgrades)) {
      const [min, max] = upgradeRange(base, stat);
      for (const value of [min, max]) {
        const upgraded = custom(id, { stats: { ...entry.stats, [stat]: value } });
        assert.equal(pointsFor(upgraded), (base.points + durability(upgraded.stats) + Math.abs(value - base[stat]) * upgrades[stat].cost) * base.models);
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
  assert.match(sheet, /101 pts/);
  assert.match(armySheet({ name: 'Test', limit: 500, roster: [custom('beast')] }), /colspan="6">None/);
});

test('individual weapons share squad stats and price only the models carrying them', () => {
  const entry = custom('infantry', {
    models: 3, ranged: 'rifle',
    loadouts: [
      { ranged: 'rifle', melee: 'basic' },
      { ranged: 'plasma', melee: 'basic' },
      { ranged: 'none', melee: 'blade' }
    ]
  });
  entry.stats.strength = 4;
  entry.stats.attacks = 2;
  const profile = profileFor(entry);
  assert.equal(pointsFor(entry), 3 * (4 + 2 + 2) + 2 + 6 + 3);
  assert.deepEqual(profile.loadouts.map(loadout => loadout.ranged.strength), [5, 8, 0]);
  assert.deepEqual(profile.loadouts.map(loadout => loadout.melee.strength), [4, 4, 5]);
  assert.deepEqual(profile.loadouts.map(loadout => loadout.melee.attacks), [2, 2, 2]);
  assert.match(describeProfile(profile, 3), /Strength S\+1 \(5\)/);
  assert.match(describeProfile(profile, 3), /Plasma gun/);
  const army = { name: 'Mixed squad', limit: 500, roster: [entry] };
  assert.deepEqual(readSavedArmy(JSON.stringify(army)).roster, [entry]);
  for (const html of [armySheet(army), formatArmy(army)]) {
    assert.match(html, /1 × Ranged: Plasma gun/);
    assert.equal(html.match(/1 × Melee: Basic weapon/g).length, 2);
    assert.match(html, /S\+4 \(8\)/);
    assert.match(html, /S\+1 \(5\)/);
  }
});

test('every base supports two ranged and two melee weapons, charging for each copy', () => {
  for (const [id, base] of Object.entries(bases)) {
    const ranged = Object.keys(weapons).find(key => weapons[key].slot === 'ranged' && key !== 'none' && weapons[key].groups.includes(base.weapons));
    const melee = Object.keys(weapons).find(key => weapons[key].slot === 'melee' && key !== 'basic' && weapons[key].groups.includes(base.weapons));
    const entry = custom(id, { ranged: [ranged, ranged], melee: ['basic', melee] });
    const profile = profileFor(entry);
    assert.equal(profile.rangedWeapons.length, 2);
    assert.equal(profile.meleeWeapons.length, 2);
    assert.equal(pointsFor(entry), pointsFor(custom(id)) + base.models * (2 * weapons[ranged].points + weapons[melee].points));
    assert.deepEqual(profile.rangedWeapons.map(weapon => weapon.strength), [base.strength + weapons[ranged].bonus, base.strength + weapons[ranged].bonus]);
    assert.deepEqual(readSavedArmy(JSON.stringify({ roster: [entry] })).roster, [entry]);
    const sheet = armySheet({ name: 'Two of each', limit: 500, roster: [entry] });
    assert.match(sheet, new RegExp(`Ranged 2: ${weapons[ranged].name}`));
    assert.match(sheet, new RegExp(`Melee 2: ${weapons[melee].name}`));
  }
});

test('multiple per-model weapons retain shared stats and distinct full loadouts in exports', () => {
  const first = { ranged: ['rifle', 'pistol'], melee: ['basic', 'blade'] };
  const second = { ranged: ['rifle', 'plasma'], melee: ['fist', 'blade'] };
  const entry = custom('infantry', { models: 3, loadouts: [first, first, second] });
  entry.stats.strength = 4;
  entry.stats.attacks = 2;
  assert.equal(pointsFor(entry), 41 + 3 * (2 + 2));
  const profile = profileFor(entry);
  assert.deepEqual(profile.loadouts[2].rangedWeapons.map(weapon => weapon.strength), [5, 8]);
  assert.deepEqual(profile.loadouts[2].meleeWeapons.map(weapon => weapon.strength), [6, 5]);
  assert.deepEqual(profile.loadouts[2].meleeWeapons.map(weapon => weapon.attacks), [2, 2]);
  const army = { name: 'Mixed weapons', roster: [entry], limit: 500 };
  assert.deepEqual(readSavedArmy(JSON.stringify(army)).roster, [entry]);
  assert.match(describeProfile(profile, 3), /Plasma gun.*S\+4 \(8\)/);
  for (const html of [armySheet(army), formatArmy(army)]) {
    assert.match(html, /2 × Ranged 2: Pistol/);
    assert.match(html, /1 × Ranged 2: Plasma gun/);
    assert.match(html, /2 × Melee: Basic weapon/);
    assert.match(html, /1 × Melee: Crushing weapon/);
  }
});

test('validates the two-weapon limit and slot eligibility for every equipped weapon', () => {
  for (const overrides of [
    { ranged: [] }, { melee: [] },
    { ranged: ['rifle', 'pistol', 'plasma'] }, { melee: ['basic', 'blade', 'fist'] },
    { ranged: ['rifle', 'cannon'] }, { melee: ['basic', 'pistol'] },
    { ranged: ['rifle', null] }, { melee: ['basic', '__proto__'] },
    { ranged: [['rifle']] }, { melee: ['basic', {}] },
    { ranged: ['rifle', ,] }
  ]) {
    for (const entry of [
      custom('infantry', overrides),
      custom('infantry', { models: 3, loadouts: [
        { ranged: 'rifle', melee: 'basic' },
        { ranged: 'rifle', melee: 'basic', ...overrides },
        { ranged: 'rifle', melee: 'basic' }
      ] })
    ]) {
      assert.equal(profileFor(entry), null);
      assert.equal(pointsFor(entry), 0);
      assert.deepEqual(readSavedArmy(JSON.stringify({ roster: [entry] })).roster, []);
    }
  }
  const old = custom('beast', { melee: ['claws', 'blade'], ranged: ['none'] });
  assert.equal(profileFor(old).meleeWeapons[0].name, 'Basic weapon');
});

test('rejects malformed or ineligible per-model loadouts rather than dropping models', () => {
  const valid = { ranged: 'rifle', melee: 'basic' };
  for (const loadouts of [
    null, {}, [], [valid], [valid, valid, valid, valid],
    [valid, null, valid], [valid, , valid],
    [valid, { ranged: 'cannon', melee: 'basic' }, valid],
    [valid, { ranged: 'rifle', melee: 'none' }, valid],
    [valid, { ...valid, stats: { strength: 10 } }, valid],
    [valid, { ...valid, ranged: '__proto__' }, valid]
  ]) {
    const entry = custom('infantry', { models: 3, loadouts });
    assert.equal(profileFor(entry), null);
    assert.equal(pointsFor(entry), 0);
    assert.deepEqual(readSavedArmy(JSON.stringify({ roster: [entry] })).roster, []);
  }
});

test('old basic weapon saves remain usable and beasts can carry ranged weapons', () => {
  const old = custom('beast', { melee: 'claws' });
  assert.equal(profileFor(old).melee.name, 'Basic weapon');
  assert.deepEqual(readSavedArmy(JSON.stringify({ roster: [old] })).roster, [old]);
  assert.doesNotMatch(armySheet({ name: 'Old pack', limit: 500, roster: [old] }), /claws/i);
  for (const ranged of ['pistol', 'rifle', 'assaultGun']) {
    const entry = custom('beast', { ranged });
    assert.equal(pointsFor(entry), 5 * (7 + weapons[ranged].points));
    assert.equal(profileFor(entry).ranged.strength, 4 + weapons[ranged].bonus);
    entry.stats.strength = 5;
    assert.equal(profileFor(entry).ranged.strength, 5 + weapons[ranged].bonus);
  }
});

test('vehicle prices compound durability and increase with every permitted upgrade', () => {
  for (const [base, expected] of [['lightVehicle', 83], ['heavyVehicle', 204], ['walker', 70]]) {
    const entry = custom(base);
    assert.equal(pointsFor(entry), expected);
    assert.equal(pointsFor({ ...entry, ranged: 'cannon' }), expected + 18);
    for (const stat of Object.keys(upgrades)) {
      const [min, max] = upgradeRange(bases[base], stat);
      const values = Array.from({ length: max - min + 1 }, (_, index) => min + index);
      if (stat === 'hit' || stat === 'save') values.reverse();
      let previous = -1;
      for (const value of values) {
        const price = pointsFor({ ...entry, stats: { ...entry.stats, [stat]: value } });
        assert.ok(Number.isInteger(price) && price > previous);
        previous = price;
      }
    }
    const improved = { ...entry, stats: { ...entry.stats, wounds: entry.stats.wounds + 1, toughness: entry.stats.toughness + 1, save: 2 } };
    assert.ok(pointsFor(improved) > expected + 7 + (entry.stats.save - 2) * 3);
  }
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
