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

export function profileFor(entry) {
  if (!entry || !Object.hasOwn(units, entry.type) || !Number.isInteger(entry.tier)) return null;
  return units[entry.type].tiers[entry.tier] ?? null;
}

export function totalPoints(roster) {
  return roster.reduce((total, entry) => total + (profileFor(entry)?.points ?? 0), 0);
}

export function describeProfile(profile) {
  return `${profile.models} model${profile.models === 1 ? '' : 's'} · Move ${profile.move}" · Attacks ${profile.attacks} · Hit ${profile.hit}+ · Save ${profile.save}+ · Wounds ${profile.wounds}`;
}

export function readSavedArmy(raw) {
  try {
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') throw new Error('Invalid army');
    const roster = Array.isArray(saved.roster) ? saved.roster.filter(entry =>
      profileFor(entry) && typeof entry.name === 'string' && entry.name.length <= 60
    ) : [];
    const limit = Number.isInteger(saved.limit) && saved.limit >= 1 && saved.limit <= 10000 ? saved.limit : 500;
    return { roster, limit };
  } catch {
    return { roster: [], limit: 500 };
  }
}
