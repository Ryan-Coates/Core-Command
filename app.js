import { units, bases, upgrades, weapons, upgradeRange, durabilityPoints, strengthLabel, profileFor, modelsFor, pointsFor, totalPoints, describeProfile, readSavedArmies, formatArmy, armySheet, sheetStyles, unitIcons } from './army.js';

const type = document.querySelector('#unit-type');
const models = document.querySelector('#unit-models');
const stats = document.querySelector('#unit-stats');
const ranged = document.querySelector('#unit-ranged');
const melee = document.querySelector('#unit-melee');
const rangedExtra = document.querySelector('#unit-ranged-extra');
const meleeExtra = document.querySelector('#unit-melee-extra');
const weaponSelects = [
  ['ranged', ranged, false], ['ranged', rangedExtra, true],
  ['melee', melee, false], ['melee', meleeExtra, true]
];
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
const individual = document.querySelector('#individual-weapons');
const loadouts = document.querySelector('#model-loadouts');
let editIndex = null;
let legacyEntry = null;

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
  type.add(new Option(`${base.name} — ${base.points + (base.weapons === 'heavy' ? durabilityPoints(base) : 0)} pts/model`, key));
}

function weaponOptions(slot, extra = false) {
  const options = Object.entries(weapons)
    .filter(([id, weapon]) => weapon.slot === slot && weapon.groups.includes(bases[type.value].weapons) && (!extra || id !== 'none'))
    .map(([id, weapon]) => new Option(`${weapon.name}${id === 'none' ? '' : ` (${strengthLabel(weapon)})`} — ${weapon.points} pts/model`, id));
  return extra ? [new Option('No second weapon', ''), ...options] : options;
}

function weaponChoice(first, second) {
  return second ? [first, second] : first;
}

function readLoadout(row) {
  return Object.fromEntries(['ranged', 'melee'].map(slot => [slot, weaponChoice(
    row.querySelector(`[data-slot="${slot}"]`).value,
    row.querySelector(`[data-slot="${slot}Extra"]`).value
  )]));
}

function setWeapons(select, extraSelect, choice) {
  const ids = Array.isArray(choice) ? choice : [choice];
  select.value = ids[0] === 'claws' ? 'basic' : ids[0];
  extraSelect.value = ids[1] === 'claws' ? 'basic' : ids[1] || '';
}

function updateLoadouts(saved) {
  const previous = saved || [...loadouts.children].map(readLoadout);
  const count = Number(models.value);
  loadouts.hidden = !individual.checked || !Number.isInteger(count) || count < 3 || count > bases[type.value].maxModels;
  if (loadouts.hidden) return;
  loadouts.replaceChildren();
  for (let index = 0; index < count; index++) {
    const row = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = `Model ${index + 1}`;
    row.append(legend);
    for (const [slot, defaultSelect, extra] of weaponSelects) {
      const label = document.createElement('label');
      const select = document.createElement('select');
      const key = `${slot}${extra ? 'Extra' : ''}`;
      label.textContent = `${slot === 'ranged' ? 'Ranged' : 'Melee'} weapon ${extra ? '2 (optional)' : '1'}`;
      select.id = `model-${index}-${key}`;
      select.dataset.slot = key;
      label.htmlFor = select.id;
      select.replaceChildren(...weaponOptions(slot, extra));
      const choice = previous[index]?.[slot];
      const ids = Array.isArray(choice) ? choice : [choice];
      const value = choice === undefined ? defaultSelect.value : ids[extra ? 1 : 0] || '';
      select.value = value === 'claws' ? 'basic' : value;
      row.append(label, select);
    }
    loadouts.append(row);
  }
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
    const premium = base.weapons === 'heavy' && ['wounds', 'toughness', 'save'].includes(stat) ? ', plus durability premium' : '';
    label.textContent = `${rule.name} (+${rule.cost} pts per improvement/model${premium})`;
    select.id = `stat-${stat}`;
    label.htmlFor = select.id;
    for (let value = min; value <= max; value++) {
      select.add(new Option(`${value}${stat === 'hit' || stat === 'save' ? '+' : ''}${value === base[stat] ? ' (base)' : ''}`, value));
    }
    select.value = String(base[stat]);
    stats.append(label, select);
  }
  for (const [slot, select, extra] of weaponSelects) {
    select.replaceChildren(...weaponOptions(slot, extra));
  }
  individual.checked = false;
  document.querySelector('#individual-options').hidden = base.maxModels === 1;
  loadouts.replaceChildren();
  updateLoadouts();
  updatePreview();
}

function selectedEntry() {
  if (legacyEntry) return legacyEntry.type === 'infantry' ? { ...legacyEntry, models: Number(models.value) } : { ...legacyEntry };
  return {
    base: type.value,
    models: Number(models.value),
    stats: Object.fromEntries(Object.keys(upgrades).map(stat => [stat, Number(document.querySelector(`#stat-${stat}`).value)])),
    ranged: weaponChoice(ranged.value, rangedExtra.value),
    melee: weaponChoice(melee.value, meleeExtra.value),
    ...(individual.checked ? { loadouts: [...loadouts.children].map(readLoadout) } : {})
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

function resetEditor() {
  editIndex = null;
  legacyEntry = null;
  name.value = '';
  type.disabled = false;
  stats.hidden = false;
  document.querySelector('#shared-stats').hidden = false;
  document.querySelector('#weapon-options').hidden = false;
  document.querySelector('#legacy-note').hidden = true;
  document.querySelector('#unit-form-title').textContent = 'Add a unit';
  document.querySelector('#save-unit').textContent = 'Add to army';
  document.querySelector('#cancel-edit').hidden = true;
  updateBase();
}

function editUnit(index) {
  resetEditor();
  editIndex = index;
  const entry = currentArmy().roster[index];
  if (entry.base) {
    type.value = entry.base;
    updateBase();
    models.value = modelsFor(entry);
    for (const stat of Object.keys(upgrades)) document.querySelector(`#stat-${stat}`).value = entry.stats[stat];
    const defaults = bases[entry.base].maxModels === 1 ? entry.loadouts?.[0] || entry : entry;
    setWeapons(ranged, rangedExtra, defaults.ranged);
    setWeapons(melee, meleeExtra, defaults.melee);
    individual.checked = bases[entry.base].maxModels > 1 && entry.loadouts !== undefined;
    updateLoadouts(entry.loadouts);
  } else {
    legacyEntry = entry;
    type.disabled = true;
    stats.hidden = true;
    document.querySelector('#shared-stats').hidden = true;
    document.querySelector('#weapon-options').hidden = true;
    document.querySelector('#legacy-note').hidden = false;
    models.hidden = entry.type !== 'infantry';
    models.disabled = models.hidden;
    document.querySelector('#models-label').hidden = models.hidden;
    models.max = 20;
    models.value = modelsFor(entry);
  }
  name.value = entry.name;
  document.querySelector('#unit-form-title').textContent = 'Edit unit';
  document.querySelector('#save-unit').textContent = 'Save changes';
  document.querySelector('#cancel-edit').hidden = false;
  updatePreview();
  document.querySelector('#unit-form-title').scrollIntoView({ block: 'start' });
  name.focus({ preventScroll: true });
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
    const edit = document.createElement('button');
    const remove = document.createElement('button');
    heading.textContent = entry.name || profile.name;
    description.textContent = `${entry.base ? bases[entry.base].name : `${units[entry.type].name} / ${profile.name}`} · ${pointsFor(entry)} pts`;
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${entry.name || profile.name}`);
    remove.addEventListener('click', () => {
      army.roster.splice(index, 1);
      if (editIndex === index) resetEditor();
      else if (editIndex !== null && editIndex > index) editIndex--;
      render();
    });
    edit.type = 'button';
    edit.className = 'remove';
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', `Edit ${entry.name || profile.name}`);
    edit.addEventListener('click', () => editUnit(index));
    details.append(heading, description);
    const icon = entry.base ? (entry.base === 'infantry' || entry.base === 'beast' ? 'infantry' : entry.base === 'character' || entry.base === 'monsterCharacter' ? 'character' : 'vehicle') : entry.type;
    item.innerHTML = unitIcons[icon];
    item.append(details, edit, remove);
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
  resetEditor();
  armyName.value = currentArmy().name;
  limit.value = currentArmy().limit;
  render();
}

type.addEventListener('change', updateBase);
stats.addEventListener('change', updatePreview);
for (const [slot, select, extra] of weaponSelects) {
  select.addEventListener('change', () => {
    for (const modelSelect of loadouts.querySelectorAll(`[data-slot="${slot}${extra ? 'Extra' : ''}"]`)) modelSelect.value = select.value;
    updatePreview();
  });
}
individual.addEventListener('change', () => {
  updateLoadouts();
  updatePreview();
});
loadouts.addEventListener('change', updatePreview);
models.addEventListener('input', () => {
  if (!legacyEntry) updateLoadouts();
  updatePreview();
});
document.querySelector('#cancel-edit').addEventListener('click', resetEditor);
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
  const saved = { ...entry, name: name.value.trim() };
  if (editIndex === null) currentArmy().roster.push(saved);
  else currentArmy().roster[editIndex] = saved;
  resetEditor();
  render();
});
document.querySelector('#clear-roster').addEventListener('click', () => {
  currentArmy().roster = [];
  resetEditor();
  render();
});

loadArmy();
