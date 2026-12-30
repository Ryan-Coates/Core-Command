export const units = {
  infantry: {
    name: 'Infantry squad',
    tiers: [
      { name: 'Guardsmen', models: 5, move: 6, attacks: 1, hit: 4, save: 5, toughness: 3, wounds: 1, points: 50,
        ranged: { range: 24, attacks: 1, strength: 3, ap: 0, damage: 1 },
        melee: { range: 1, attacks: 1, strength: 3, ap: 0, damage: 1 } },
      { name: 'Marines', models: 5, move: 6, attacks: 1, hit: 3, save: 4, toughness: 4, wounds: 2, points: 100,
        ranged: { range: 24, attacks: 1, strength: 4, ap: -1, damage: 1 },
        melee: { range: 1, attacks: 1, strength: 4, ap: 0, damage: 1 } },
      { name: 'Terminators', models: 5, move: 5, attacks: 2, hit: 3, save: 3, toughness: 5, wounds: 2, points: 150,
        ranged: { range: 24, attacks: 2, strength: 4, ap: -1, damage: 1 },
        melee: { range: 1, attacks: 2, strength: 8, ap: -2, damage: 2 } }
    ]
  },
  vehicle: {
    name: 'Vehicle',
    tiers: [
      { name: 'Light vehicle', models: 1, move: 10, attacks: 3, hit: 4, save: 4, toughness: 6, wounds: 4, points: 80,
        ranged: { range: 24, attacks: 3, strength: 5, ap: -1, damage: 2 },
        melee: { range: 1, attacks: 3, strength: 5, ap: 0, damage: 1 } },
      { name: 'Battle vehicle', models: 1, move: 8, attacks: 4, hit: 4, save: 3, toughness: 8, wounds: 6, points: 120,
        ranged: { range: 24, attacks: 4, strength: 8, ap: -2, damage: 3 },
        melee: { range: 1, attacks: 4, strength: 6, ap: 0, damage: 1 } },
      { name: 'Heavy vehicle', models: 1, move: 6, attacks: 5, hit: 3, save: 3, toughness: 9, wounds: 8, points: 180,
        ranged: { range: 24, attacks: 5, strength: 9, ap: -3, damage: 3 },
        melee: { range: 1, attacks: 5, strength: 7, ap: -1, damage: 2 } }
    ]
  },
  character: {
    name: 'Character',
    tiers: [
      { name: 'Officer', models: 1, move: 6, attacks: 2, hit: 4, save: 5, toughness: 3, wounds: 3, points: 40,
        ranged: { range: 24, attacks: 2, strength: 4, ap: 0, damage: 1 },
        melee: { range: 1, attacks: 2, strength: 4, ap: -1, damage: 1 } },
      { name: 'Hero', models: 1, move: 6, attacks: 3, hit: 3, save: 4, toughness: 4, wounds: 4, points: 70,
        ranged: { range: 24, attacks: 3, strength: 4, ap: -1, damage: 2 },
        melee: { range: 1, attacks: 3, strength: 5, ap: -2, damage: 2 } },
      { name: 'Champion', models: 1, move: 5, attacks: 4, hit: 3, save: 3, toughness: 5, wounds: 5, points: 100,
        ranged: { range: 24, attacks: 4, strength: 5, ap: -1, damage: 1 },
        melee: { range: 1, attacks: 4, strength: 6, ap: -2, damage: 3 } }
    ]
  }
};

// Points are per model and are starting values for playtesting.
export const bases = {
  infantry: { name: 'Infantry', models: 5, maxModels: 20, points: 4, strength: 3, toughness: 3, attacks: 1, move: 5, initiative: 3, leadership: 1, hit: 4, save: 6, wounds: 1, weapons: 'small' },
  character: { name: 'Character', models: 1, maxModels: 1, points: 10, strength: 3, toughness: 3, attacks: 1, move: 5, initiative: 3, leadership: 3, hit: 4, save: 6, wounds: 2, weapons: 'small' },
  lightVehicle: { name: 'Light vehicle', models: 1, maxModels: 1, points: 35, strength: 6, toughness: 6, attacks: 1, move: 10, initiative: 2, leadership: 2, hit: 4, save: 4, wounds: 4, weapons: 'heavy' },
  heavyVehicle: { name: 'Heavy vehicle', models: 1, maxModels: 1, points: 60, strength: 6, toughness: 8, attacks: 1, move: 8, initiative: 2, leadership: 2, hit: 4, save: 3, wounds: 6, weapons: 'heavy' },
  walker: { name: 'Walker', models: 1, maxModels: 1, points: 30, strength: 5, toughness: 5, attacks: 1, move: 5, initiative: 2, leadership: 2, hit: 4, save: 4, wounds: 4, weapons: 'heavy' },
  beast: { name: 'Beast', models: 5, maxModels: 20, points: 7, strength: 4, toughness: 4, attacks: 2, move: 8, initiative: 3, leadership: 1, hit: 4, save: 6, wounds: 1, weapons: 'beast' },
  monster: { name: 'Monster', models: 1, maxModels: 1, points: 45, strength: 6, toughness: 6, attacks: 3, move: 7, initiative: 2, leadership: 2, hit: 4, save: 5, wounds: 5, weapons: 'monster' },
  monsterCharacter: { name: 'Monster character', models: 1, maxModels: 1, points: 60, strength: 6, toughness: 6, attacks: 3, move: 7, initiative: 3, leadership: 3, hit: 3, save: 5, wounds: 6, weapons: 'monster' }
};

// Upgrades are bought per model; hit and save improve as their target number falls.
export const upgrades = {
  strength: { name: 'Strength', cost: 2, increase: 3, cap: 10 },
  toughness: { name: 'Toughness', cost: 3, increase: 3, cap: 10 },
  attacks: { name: 'Attacks', cost: 2, increase: 3, cap: 6 },
  move: { name: 'Move', cost: 1, increase: 4, cap: 14 },
  initiative: { name: 'Initiative', cost: 1, increase: 3, cap: 6 },
  leadership: { name: 'Leadership', cost: 1, increase: 3, cap: 6 },
  hit: { name: 'Hit', cost: 3, increase: 0, cap: 2 },
  save: { name: 'Save', cost: 3, increase: 0, cap: 2 },
  wounds: { name: 'Wounds', cost: 4, increase: 3, cap: 10 }
};

export const weapons = {
  none: { name: 'None', slot: 'ranged', groups: ['small', 'heavy', 'beast', 'monster'], points: 0, range: 0, attacks: 0, strength: 0, ap: 0, damage: 0 },
  pistol: { name: 'Pistol', slot: 'ranged', groups: ['small', 'beast'], points: 1, range: 12, attacks: 1, bonus: 0, ap: 0, damage: 1 },
  rifle: { name: 'Rifle', slot: 'ranged', groups: ['small', 'beast'], points: 2, range: 24, attacks: 1, bonus: 1, ap: 0, damage: 1 },
  assaultGun: { name: 'Assault gun', slot: 'ranged', groups: ['small', 'beast'], points: 4, range: 18, attacks: 2, bonus: 1, ap: -1, damage: 1 },
  plasma: { name: 'Plasma gun', slot: 'ranged', groups: ['small'], points: 6, range: 24, attacks: 1, bonus: 4, ap: -2, damage: 2 },
  heavyGun: { name: 'Heavy gun', slot: 'ranged', groups: ['heavy', 'monster'], points: 10, range: 30, attacks: 3, bonus: -1, ap: -1, damage: 1 },
  cannon: { name: 'Cannon', slot: 'ranged', groups: ['heavy', 'monster'], points: 18, range: 36, attacks: 2, bonus: 2, ap: -2, damage: 3 },
  torrent: { name: 'Torrent weapon', slot: 'ranged', groups: ['heavy', 'monster'], points: 12, range: 12, attacks: 4, bonus: -1, ap: 0, damage: 1 },
  basic: { name: 'Basic weapon', slot: 'melee', groups: ['small', 'heavy', 'beast', 'monster'], points: 0, range: 1, ap: 0, damage: 1, bonus: 0 },
  blade: { name: 'Power blade', slot: 'melee', groups: ['small', 'beast'], points: 3, range: 1, ap: -1, damage: 1, bonus: 1 },
  fist: { name: 'Crushing weapon', slot: 'melee', groups: ['small', 'heavy', 'beast', 'monster'], points: 6, range: 1, ap: -2, damage: 2, bonus: 2 },
  talons: { name: 'Heavy talons', slot: 'melee', groups: ['heavy', 'monster'], points: 9, range: 1, ap: -2, damage: 3, bonus: 1 }
};

export function upgradeRange(base, stat) {
  const rule = upgrades[stat];
  if (stat === 'hit' || stat === 'save') return [rule.cap, base[stat]];
  return [base[stat], Math.min(rule.cap, base[stat] + rule.increase)];
}

export function durabilityPoints(stats) {
  return Math.ceil(stats.wounds * stats.toughness * 6 / (stats.save - 1));
}

export function strengthLabel(weapon) {
  return weapon.bonus === undefined ? String(weapon.strength) : `S${weapon.bonus > 0 ? '+' : ''}${weapon.bonus || ''}`;
}

function customProfile(entry) {
  if (!Object.hasOwn(bases, entry.base) || !entry.stats || typeof entry.stats !== 'object' || Array.isArray(entry.stats)) return null;
  const base = bases[entry.base];
  if (Object.keys(entry.stats).some(stat => !Object.hasOwn(upgrades, stat))) return null;
  let cost = base.points;
  const stats = {};
  for (const [stat, rule] of Object.entries(upgrades)) {
    const value = entry.stats[stat];
    const [min, max] = upgradeRange(base, stat);
    if (!Number.isInteger(value) || value < min || value > max) return null;
    stats[stat] = value;
    cost += Math.abs(value - base[stat]) * rule.cost;
  }
  if (base.weapons === 'heavy') cost += durabilityPoints(stats);
  const count = entry.models === undefined ? base.models : entry.models;
  if (!Number.isInteger(count) || count < (base.maxModels > 1 ? 3 : 1) || count > base.maxModels) return null;
  function equip(loadout) {
    if (!loadout || typeof loadout !== 'object' || Array.isArray(loadout)) return null;
    const selected = { points: cost };
    for (const slot of ['ranged', 'melee']) {
      const ids = Array.isArray(loadout[slot]) ? loadout[slot] : [loadout[slot]];
      if (ids.length < 1 || ids.length > 2) return null;
      const equipped = [];
      for (const savedId of ids) {
        // Keep old saved basic weapons compatible without offering the old name.
        const id = savedId === 'claws' ? 'basic' : savedId;
        if (typeof id !== 'string' || !Object.hasOwn(weapons, id)) return null;
        const weapon = weapons[id];
        if (weapon.slot !== slot || !weapon.groups.includes(base.weapons)) return null;
        selected.points += weapon.points;
        equipped.push({
          ...weapon,
          strength: id === 'none' ? 0 : stats.strength + weapon.bonus,
          attacks: slot === 'melee' ? stats.attacks : weapon.attacks
        });
      }
      selected[slot] = equipped[0];
      selected[`${slot}Weapons`] = equipped;
    }
    return selected;
  }
  const selected = equip(entry);
  if (!selected) return null;
  if (entry.loadouts !== undefined && (!Array.isArray(entry.loadouts) || entry.loadouts.length !== count)) return null;
  const loadouts = Array.from({ length: count }, (_, index) => {
    if (entry.loadouts === undefined) return selected;
    const loadout = entry.loadouts[index];
    if (!loadout || Object.keys(loadout).some(key => key !== 'ranged' && key !== 'melee')) return null;
    return equip(loadout);
  });
  if (loadouts.some(loadout => !loadout)) return null;
  return { ...base, ...stats, ...selected, loadouts };
}

export function profileFor(entry) {
  if (entry && Object.hasOwn(entry, 'base')) return customProfile(entry);
  if (!entry || !Object.hasOwn(units, entry.type) || !Number.isInteger(entry.tier)) return null;
  return units[entry.type].tiers[entry.tier] ?? null;
}

export function modelsFor(entry) {
  const profile = profileFor(entry);
  if (!profile) return null;
  if (entry.models === undefined) return profile.models;
  if (Object.hasOwn(entry, 'base')) {
    return Number.isInteger(entry.models) && entry.models >= (profile.maxModels > 1 ? 3 : 1) && entry.models <= profile.maxModels ? entry.models : null;
  }
  if (entry.type === 'infantry' && Number.isInteger(entry.models) && entry.models >= 3 && entry.models <= 20) return entry.models;
  return null;
}

export function pointsFor(entry) {
  const profile = profileFor(entry);
  const models = modelsFor(entry);
  if (!profile || models === null) return 0;
  return entry.base ? profile.loadouts.reduce((total, loadout) => total + loadout.points, 0) : profile.points * models / profile.models;
}

export function totalPoints(roster) {
  return roster.reduce((total, entry) => total + pointsFor(entry), 0);
}

function describeWeapon(weapon) {
  if (!weapon.attacks) return 'None';
  return `${weapon.range}", ${weapon.attacks} attacks, Strength ${strengthLabel(weapon)}${weapon.bonus === undefined ? '' : ` (${weapon.strength})`}, AP ${weapon.ap}, ${weapon.damage} damage`;
}

function groupedLoadouts(profile) {
  const groups = new Map();
  for (const loadout of profile.loadouts) {
    const key = JSON.stringify([loadout.rangedWeapons, loadout.meleeWeapons]);
    if (!groups.has(key)) groups.set(key, { ...loadout, count: 0 });
    groups.get(key).count++;
  }
  return [...groups.values()];
}

export function describeProfile(profile, models = profile.models) {
  const extra = profile.initiative === undefined ? '' : ` · Strength ${profile.strength} · Attacks ${profile.attacks} · Initiative ${profile.initiative} · Leadership ${profile.leadership}`;
  const equipment = profile.loadouts
    ? groupedLoadouts(profile).map(loadout => `${loadout.count} × ${['ranged', 'melee'].map(slot =>
      loadout[`${slot}Weapons`].map(weapon => `${slot === 'ranged' ? 'Ranged' : 'Melee'} ${weapon.name}: ${describeWeapon(weapon)}`).join(' · ')
    ).join(' · ')}`).join(' · ')
    : `Ranged ${describeWeapon(profile.ranged)} · Melee ${describeWeapon(profile.melee)}`;
  return `${models} model${models === 1 ? '' : 's'} · Move ${profile.move}" · Hit ${profile.hit}+ · Toughness ${profile.toughness} · Save ${profile.save}+ · Wounds ${profile.wounds}${extra} · ${equipment}`;
}

export function readSavedArmy(raw) {
  try {
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') throw new Error('Invalid army');
    const roster = Array.isArray(saved.roster) ? saved.roster.filter(entry =>
      modelsFor(entry) !== null && typeof entry.name === 'string' && entry.name.length <= 60
    ) : [];
    const limit = Number.isInteger(saved.limit) && saved.limit >= 1 && saved.limit <= 10000 ? saved.limit : 500;
    return { roster, limit };
  } catch {
    return { roster: [], limit: 500 };
  }
}

export function readSavedArmies(raw, legacy) {
  try {
    const saved = JSON.parse(raw);
    if (Array.isArray(saved?.armies) && saved.armies.length) {
      const armies = saved.armies.map(army => ({
        name: typeof army?.name === 'string' && army.name.trim() ? army.name.slice(0, 60) : 'Untitled army',
        ...readSavedArmy(JSON.stringify(army))
      }));
      const active = Number.isInteger(saved.active) && saved.active >= 0 && saved.active < armies.length ? saved.active : 0;
      return { armies, active };
    }
  } catch {
    // Fall back to the original single-army format.
  }
  return { armies: [{ name: 'My army', ...readSavedArmy(legacy) }], active: 0 };
}

const svg = body => `<svg class="unit-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const unitIcons = {
  infantry: svg('<path d="M10 25a14 14 0 0 1 28 0v4H10z"/><path d="M14 29v7l10 6 10-6v-7M24 11V6"/>'),
  vehicle: svg('<path d="M8 30h32a6 6 0 0 1 0 12H8a6 6 0 0 1 0-12zM12 30l4-9h16l4 9M28 21v-6h15"/><path d="M12 36h0M24 36h0M36 36h0"/>'),
  character: svg('<path d="m24 5 5.6 11.6 12.7 1.8-9.2 8.9 2.2 12.7L24 34l-11.3 6 2.2-12.7-9.2-8.9 12.7-1.8z"/>')
};

export const sheetStyles = `
.army-sheet { color: #e8eee9; }
.army-sheet header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: .5rem 1rem; border-bottom: 3px solid #a9d581; margin-bottom: 1rem; }
.army-sheet h3 { font-size: 1.6rem; margin: 0 0 .5rem; overflow-wrap: anywhere; }
.army-sheet h4 { font-size: 1.15rem; margin: 0; }
.army-sheet p { margin: 0 0 .5rem; }
.unit-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr)); gap: 1rem; }
.unit-card { background: #1a282b; border: 1px solid #344640; border-top: 4px solid #a9d581; border-radius: .5rem; padding: 1rem; break-inside: avoid; overflow-wrap: anywhere; }
.unit-title { display: flex; gap: .75rem; align-items: center; margin-bottom: .75rem; }
.unit-title div { flex: 1; min-width: 0; }
.unit-title p { color: #b6c4bd; font-size: .8rem; margin: 0; }
.unit-icon { width: 3rem; height: 3rem; flex-shrink: 0; color: #a9d581; }
.unit-points { color: #a9d581; white-space: nowrap; }
.unit-card table { width: 100%; border-collapse: collapse; font-size: .8rem; text-align: center; margin-top: .5rem; }
.unit-card th, .unit-card td { border: 1px solid #344640; padding: .3rem .15rem; }
.unit-card thead th { background: #101a20; color: #a9d581; }
.unit-card .multi { background: #ffd58a; color: #111a20; font-weight: 800; }
@media print {
  .army-sheet, .unit-card thead th { color: #000; background: #fff; }
  .unit-card { background: #fff; border-color: #555; }
  .unit-card th, .unit-card td { border-color: #777; }
  .unit-title p, .unit-icon, .unit-points { color: #000; }
  .unit-card .multi { border: 2px solid #000; }
}
`;

function escapeHtml(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function weaponRow(label, weapon, hit) {
  if (!weapon.attacks) return `<tr><th scope="row">${label}</th><td colspan="6">None</td></tr>`;
  if (weapon.name) label += `: ${weapon.name}`;
  return `<tr><th scope="row">${label}</th><td>${weapon.range}"</td><td>${weapon.attacks}</td><td>${hit}+</td><td>${strengthLabel(weapon)}${weapon.bonus === undefined ? '' : ` (${weapon.strength})`}</td><td>${weapon.ap}</td><td${weapon.damage > 1 ? ' class="multi"' : ''}>${weapon.damage}</td></tr>`;
}

function unitCard(entry) {
  const profile = profileFor(entry);
  const typeName = entry.base ? bases[entry.base].name : units[entry.type].name;
  const icon = entry.base ? (entry.base === 'infantry' || entry.base === 'beast' ? 'infantry' : entry.base === 'character' || entry.base === 'monsterCharacter' ? 'character' : 'vehicle') : entry.type;
  const extraStats = entry.base ? `<table aria-label="Additional characteristics"><thead><tr><th>Strength</th><th>Attacks</th><th>Initiative</th><th>Leadership</th></tr></thead><tbody><tr><td>${profile.strength}</td><td>${profile.attacks}</td><td>${profile.initiative}</td><td>${profile.leadership}</td></tr></tbody></table>` : '';
  const weaponRows = profile.loadouts
    ? groupedLoadouts(profile).map(loadout => ['ranged', 'melee'].map(slot =>
      loadout[`${slot}Weapons`].map((weapon, index) => weaponRow(`${loadout.count} × ${slot === 'ranged' ? 'Ranged' : 'Melee'}${index ? ' 2' : ''}`, weapon, profile.hit)).join('')
    ).join('')).join('')
    : weaponRow('Ranged', profile.ranged, profile.hit) + weaponRow('Melee', profile.melee, profile.hit);
  return `<article class="unit-card">
<div class="unit-title">${unitIcons[icon]}<div><h4>${escapeHtml(entry.name || profile.name)}</h4><p>${typeName}${entry.base ? '' : ` / ${profile.name}`}</p></div><strong class="unit-points">${pointsFor(entry)} pts</strong></div>
<table aria-label="Unit profile"><thead><tr><th>Models</th><th>Move</th><th>Toughness</th><th>Save</th><th>Wounds</th></tr></thead><tbody><tr><td>${modelsFor(entry)}</td><td>${profile.move}"</td><td>${profile.toughness}</td><td>${profile.save}+</td><td>${profile.wounds}</td></tr></tbody></table>
${extraStats}
<table aria-label="Weapon profiles"><thead><tr><th>Weapon</th><th>Range</th><th>Attacks</th><th>Hit</th><th>Str</th><th>AP</th><th>Dmg</th></tr></thead><tbody>${weaponRows}</tbody></table>
</article>`;
}

export function armySheet(army) {
  const points = totalPoints(army.roster);
  return `<div class="army-sheet">
<header><h3>${escapeHtml(army.name)}</h3><p>Points: <strong>${points} / ${army.limit}</strong>${points > army.limit ? ' · Over the points limit' : ''}</p></header>
${army.roster.length ? `<div class="unit-cards">${army.roster.map(unitCard).join('\n')}</div>` : '<p>No units.</p>'}
</div>`;
}

export function formatArmy(army) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(army.name)} — Core Command</title>
<style>
body { margin: 0; padding: 1.5rem; background: #111a20; font-family: system-ui, sans-serif; line-height: 1.5; }
main { max-width: 70rem; margin: 0 auto; }
* { box-sizing: border-box; }
@media print { body { background: #fff; padding: 0; } }
${sheetStyles}</style>
</head>
<body>
<main>
${armySheet(army)}
</main>
</body>
</html>
`;
}
