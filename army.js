export const units = {
  infantry: {
    name: 'Infantry squad',
    tiers: [
      { name: 'Guardsmen', models: 5, move: 6, attacks: 1, hit: 4, save: 5, wounds: 1, points: 50 },
      { name: 'Marines', models: 5, move: 6, attacks: 1, hit: 3, save: 4, wounds: 2, points: 100 },
      { name: 'Terminators', models: 5, move: 5, attacks: 2, hit: 3, save: 3, wounds: 2, points: 150 }
    ]
  },
  vehicle: {
    name: 'Vehicle',
    tiers: [
      { name: 'Light vehicle', models: 1, move: 10, attacks: 3, hit: 4, save: 4, wounds: 4, points: 80 },
      { name: 'Battle vehicle', models: 1, move: 8, attacks: 4, hit: 4, save: 3, wounds: 6, points: 120 },
      { name: 'Heavy vehicle', models: 1, move: 6, attacks: 5, hit: 3, save: 3, wounds: 8, points: 180 }
    ]
  },
  character: {
    name: 'Character',
    tiers: [
      { name: 'Officer', models: 1, move: 6, attacks: 2, hit: 4, save: 5, wounds: 3, points: 40 },
      { name: 'Hero', models: 1, move: 6, attacks: 3, hit: 3, save: 4, wounds: 4, points: 70 },
      { name: 'Champion', models: 1, move: 5, attacks: 4, hit: 3, save: 3, wounds: 5, points: 100 }
    ]
  }
};

for (const unit of Object.values(units)) {
  for (const profile of unit.tiers) {
    profile.ranged = { range: 24, attacks: profile.attacks, damage: 1 };
    profile.melee = { range: 1, attacks: profile.attacks, damage: 1 };
  }
}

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

export function describeProfile(profile, models = profile.models) {
  return `${models} model${models === 1 ? '' : 's'} · Move ${profile.move}" · Hit ${profile.hit}+ · Save ${profile.save}+ · Wounds ${profile.wounds} · Ranged ${profile.ranged.range}", ${profile.ranged.attacks} attacks, ${profile.ranged.damage} damage · Melee ${profile.melee.range}", ${profile.melee.attacks} attacks, ${profile.melee.damage} damage`;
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

export function formatArmy(army) {
  const lines = [
    army.name,
    `Points: ${totalPoints(army.roster)} / ${army.limit}`,
    ''
  ];
  for (const entry of army.roster) {
    const profile = profileFor(entry);
    lines.push(`${entry.name || profile.name} — ${units[entry.type].name} / ${profile.name} · ${pointsFor(entry)} pts`);
    lines.push(describeProfile(profile, modelsFor(entry)), '');
  }
  if (!army.roster.length) lines.push('No units.');
  return lines.join('\n');
}
