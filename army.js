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

export function profileFor(entry) {
  if (!entry || !Object.hasOwn(units, entry.type) || !Number.isInteger(entry.tier)) return null;
  return units[entry.type].tiers[entry.tier] ?? null;
}

export function modelsFor(entry) {
  const profile = profileFor(entry);
  if (!profile) return null;
  if (entry.models === undefined) return profile.models;
  if (entry.type === 'infantry' && Number.isInteger(entry.models) && entry.models >= 3 && entry.models <= 20) return entry.models;
  return null;
}

export function pointsFor(entry) {
  const profile = profileFor(entry);
  const models = modelsFor(entry);
  return profile && models !== null ? profile.points * models / profile.models : 0;
}

export function totalPoints(roster) {
  return roster.reduce((total, entry) => total + pointsFor(entry), 0);
}

function describeWeapon({ range, attacks, strength, ap, damage }) {
  return `${range}", ${attacks} attacks, Strength ${strength}, AP ${ap}, ${damage} damage`;
}

export function describeProfile(profile, models = profile.models) {
  return `${models} model${models === 1 ? '' : 's'} · Move ${profile.move}" · Hit ${profile.hit}+ · Toughness ${profile.toughness} · Save ${profile.save}+ · Wounds ${profile.wounds} · Ranged ${describeWeapon(profile.ranged)} · Melee ${describeWeapon(profile.melee)}`;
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
  return `<tr><th scope="row">${label}</th><td>${weapon.range}"</td><td>${weapon.attacks}</td><td>${hit}+</td><td>${weapon.strength}</td><td>${weapon.ap}</td><td${weapon.damage > 1 ? ' class="multi"' : ''}>${weapon.damage}</td></tr>`;
}

function unitCard(entry) {
  const profile = profileFor(entry);
  return `<article class="unit-card">
<div class="unit-title">${unitIcons[entry.type]}<div><h4>${escapeHtml(entry.name || profile.name)}</h4><p>${units[entry.type].name} / ${profile.name}</p></div><strong class="unit-points">${pointsFor(entry)} pts</strong></div>
<table aria-label="Unit profile"><thead><tr><th>Models</th><th>Move</th><th>Toughness</th><th>Save</th><th>Wounds</th></tr></thead><tbody><tr><td>${modelsFor(entry)}</td><td>${profile.move}"</td><td>${profile.toughness}</td><td>${profile.save}+</td><td>${profile.wounds}</td></tr></tbody></table>
<table aria-label="Weapon profiles"><thead><tr><th>Weapon</th><th>Range</th><th>Attacks</th><th>Hit</th><th>Str</th><th>AP</th><th>Dmg</th></tr></thead><tbody>${weaponRow('Ranged', profile.ranged, profile.hit)}${weaponRow('Melee', profile.melee, profile.hit)}</tbody></table>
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
