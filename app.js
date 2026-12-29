import { units, profileFor, totalPoints, describeProfile, readSavedArmy } from './army.js';

const type = document.querySelector('#unit-type');
const tier = document.querySelector('#unit-tier');
const name = document.querySelector('#unit-name');
const limit = document.querySelector('#points-limit');
const rosterList = document.querySelector('#roster');
const empty = document.querySelector('#empty-roster');
const warning = document.querySelector('#limit-warning');
const storageKey = 'core-command-army';

let saved;
try {
  saved = readSavedArmy(localStorage.getItem(storageKey));
} catch {
  saved = readSavedArmy(null);
}
let roster = saved.roster;
limit.value = saved.limit;

for (const [key, unit] of Object.entries(units)) {
  type.add(new Option(unit.name, key));
}

function updateTiers() {
  tier.replaceChildren(...units[type.value].tiers.map((profile, index) =>
    new Option(`${profile.name} — ${profile.points} pts`, index)
  ));
  updatePreview();
}

function updatePreview() {
  const profile = profileFor({ type: type.value, tier: Number(tier.value) });
  document.querySelector('#unit-preview').textContent = `${describeProfile(profile)} · ${profile.points} pts`;
}

function render() {
  const points = totalPoints(roster);
  const pointsLimit = Number(limit.value);
  const validLimit = Number.isInteger(pointsLimit) && pointsLimit >= 1 && pointsLimit <= 10000;
  document.querySelector('#points-total').textContent = `${points} / ${validLimit ? pointsLimit : '—'}`;
  warning.hidden = !validLimit || points <= pointsLimit;
  empty.hidden = roster.length > 0;
  rosterList.replaceChildren();
  roster.forEach((entry, index) => {
    const profile = profileFor(entry);
    const item = document.createElement('li');
    const details = document.createElement('div');
    const heading = document.createElement('strong');
    const description = document.createElement('p');
    const stats = document.createElement('p');
    const remove = document.createElement('button');
    heading.textContent = entry.name || profile.name;
    description.textContent = `${units[entry.type].name} / ${profile.name} · ${profile.points} pts`;
    stats.textContent = describeProfile(profile);
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${entry.name || profile.name}`);
    remove.addEventListener('click', () => {
      roster.splice(index, 1);
      render();
    });
    details.append(heading, description, stats);
    item.append(details, remove);
    rosterList.append(item);
  });
  try {
    localStorage.setItem(storageKey, JSON.stringify({ roster, limit: validLimit ? pointsLimit : 500 }));
  } catch {
    // The builder still works when browser storage is unavailable.
  }
}

type.addEventListener('change', updateTiers);
tier.addEventListener('change', updatePreview);
limit.addEventListener('input', render);
document.querySelector('#unit-form').addEventListener('submit', event => {
  event.preventDefault();
  roster.push({ type: type.value, tier: Number(tier.value), name: name.value.trim() });
  name.value = '';
  render();
});
document.querySelector('#clear-roster').addEventListener('click', () => {
  roster = [];
  render();
});

updateTiers();
render();
