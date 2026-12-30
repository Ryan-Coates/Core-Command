import { units, bases, upgrades, weapons, upgradeRange, profileFor, modelsFor, pointsFor, totalPoints, describeProfile, readSavedArmies, formatArmy, armySheet, sheetStyles, unitIcons } from './army.js';

const type = document.querySelector('#unit-type');
const models = document.querySelector('#unit-models');
const stats = document.querySelector('#unit-stats');
const ranged = document.querySelector('#unit-ranged');
const melee = document.querySelector('#unit-melee');
const name = document.querySelector('#unit-name');
const limit = document.querySelector('#points-limit');
const rosterList = document.querySelector('#roster');
const empty = document.querySelector('#empty-roster');
const warning = document.querySelector('#limit-warning');
const storageWarning = document.querySelector('#storage-warning');
const armySelect = document.querySelector('#army-select');
const armyName = document.querySelector('#army-name');
const sheet = document.querySelector('#army-sheet');
const storageKey = 'core-command-armies';

const style = document.createElement('style');
style.textContent = sheetStyles;
document.head.append(style);

let state;
try {
  state = readSavedArmies(localStorage.getItem(storageKey), localStorage.getItem('core-command-army'));
} catch {
  state = readSavedArmies(null, null);
}

const currentArmy = () => state.armies[state.active];

for (const [key, base] of Object.entries(bases)) {
  type.add(new Option(`${base.name} — ${base.points} pts/model`, key));
}

function updateBase() {
  const base = bases[type.value];
  models.hidden = base.maxModels === 1;
  models.disabled = models.hidden;
  document.querySelector('#models-label').hidden = models.hidden;
  models.max = base.maxModels;
  models.value = base.models;
  stats.replaceChildren();
  for (const [stat, rule] of Object.entries(upgrades)) {
    const label = document.createElement('label');
    const select = document.createElement('select');
    const [min, max] = upgradeRange(base, stat);
    label.textContent = `${rule.name} (+${rule.cost} pts per improvement/model)`;
    select.id = `stat-${stat}`;
    label.htmlFor = select.id;
    for (let value = min; value <= max; value++) {
      select.add(new Option(`${value}${stat === 'hit' || stat === 'save' ? '+' : ''}${value === base[stat] ? ' (base)' : ''}`, value));
    }
    select.value = String(base[stat]);
    stats.append(label, select);
  }
  for (const [slot, select] of [['ranged', ranged], ['melee', melee]]) {
    select.replaceChildren(...Object.entries(weapons)
      .filter(([, weapon]) => weapon.slot === slot && weapon.groups.includes(base.weapons))
      .map(([id, weapon]) => new Option(`${weapon.name} — ${weapon.points} pts/model`, id)));
  }
  updatePreview();
}

function selectedEntry() {
  return {
    base: type.value,
    models: Number(models.value),
    stats: Object.fromEntries(Object.keys(upgrades).map(stat => [stat, Number(document.querySelector(`#stat-${stat}`).value)])),
    ranged: ranged.value,
    melee: melee.value
  };
}

function updatePreview() {
  const entry = selectedEntry();
  const profile = profileFor(entry);
  const count = modelsFor(entry);
  document.querySelector('#unit-preview').textContent = count === null
    ? 'Choose a valid profile and squad size.'
    : `${describeProfile(profile, count)} · ${pointsFor(entry)} pts`;
}

function render() {
  const army = currentArmy();
  const points = totalPoints(army.roster);
  const pointsLimit = Number(limit.value);
  const validLimit = Number.isInteger(pointsLimit) && pointsLimit >= 1 && pointsLimit <= 10000;
  if (validLimit) army.limit = pointsLimit;
  document.querySelector('#points-total').textContent = `${points} / ${validLimit ? pointsLimit : '—'}`;
  warning.hidden = !validLimit || points <= pointsLimit;
  empty.hidden = army.roster.length > 0;
  armySelect.replaceChildren(...state.armies.map((saved, index) => new Option(saved.name, index)));
  armySelect.value = String(state.active);
  rosterList.replaceChildren();
  sheet.innerHTML = armySheet(army);
  army.roster.forEach((entry, index) => {
    const profile = profileFor(entry);
    const item = document.createElement('li');
    const details = document.createElement('div');
    const heading = document.createElement('strong');
    const description = document.createElement('p');
    const remove = document.createElement('button');
    heading.textContent = entry.name || profile.name;
    description.textContent = `${entry.base ? bases[entry.base].name : `${units[entry.type].name} / ${profile.name}`} · ${pointsFor(entry)} pts`;
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${entry.name || profile.name}`);
    remove.addEventListener('click', () => {
      army.roster.splice(index, 1);
      render();
    });
    details.append(heading, description);
    const icon = entry.base ? (entry.base === 'infantry' || entry.base === 'beast' ? 'infantry' : entry.base === 'character' || entry.base === 'monsterCharacter' ? 'character' : 'vehicle') : entry.type;
    item.innerHTML = unitIcons[icon];
    item.append(details, remove);
    rosterList.append(item);
  });
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageWarning.hidden = true;
  } catch {
    storageWarning.hidden = false;
  }
}

function loadArmy() {
  armyName.value = currentArmy().name;
  limit.value = currentArmy().limit;
  render();
}

type.addEventListener('change', updateBase);
stats.addEventListener('change', updatePreview);
ranged.addEventListener('change', updatePreview);
melee.addEventListener('change', updatePreview);
models.addEventListener('input', updatePreview);
limit.addEventListener('input', render);
armyName.addEventListener('input', () => {
  currentArmy().name = armyName.value.trim() || 'Untitled army';
  render();
});
armySelect.addEventListener('change', () => {
  state.active = Number(armySelect.value);
  loadArmy();
});
document.querySelector('#new-army').addEventListener('click', () => {
  state.armies.push({ name: 'New army', roster: [], limit: 500 });
  state.active = state.armies.length - 1;
  loadArmy();
});
document.querySelector('#delete-army').addEventListener('click', () => {
  if (!confirm(`Delete "${currentArmy().name}"?`)) return;
  state.armies.splice(state.active, 1);
  if (!state.armies.length) state.armies.push({ name: 'My army', roster: [], limit: 500 });
  state.active = Math.min(state.active, state.armies.length - 1);
  loadArmy();
});
document.querySelector('#export-army').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([formatArmy(currentArmy())], { type: 'text/html;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'core-command-army.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
document.querySelector('#print-army').addEventListener('click', () => window.print());
document.querySelector('#unit-form').addEventListener('submit', event => {
  event.preventDefault();
  const entry = selectedEntry();
  if (modelsFor(entry) === null) return;
  currentArmy().roster.push({ ...entry, name: name.value.trim() });
  name.value = '';
  render();
});
document.querySelector('#clear-roster').addEventListener('click', () => {
  currentArmy().roster = [];
  render();
});

updateBase();
loadArmy();
