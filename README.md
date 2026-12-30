# Core Command

A miniature-agnostic army builder and a simple D6 tabletop wargame. Build a force from infantry, vehicles and characters, choose an activation style, and play a mission on one of two battlefield layouts. Army lists are saved in the current browser on the current device.

Use **New army** and the saved-armies menu to manage multiple lists; changes save automatically. Existing single-army saves and tier-based units are carried forward with their original profiles and costs. **View army** shows each unit with its icon and full profiles. **Export HTML** saves a styled, self-contained army sheet to share or archive, or use **Print** to print the sheet. Browser data can be cleared, so export lists you want to keep.

Choose an infantry, character, light or heavy vehicle, walker, beast, monster or monster character base. Infantry and beasts have 3–20 models; other units are single models. Every model in a unit shares its core characteristics. Choose squad-wide weapons, or enable **Customize individual weapons** to equip each model separately; changing a squad-wide weapon replaces that slot for all models, and newly added models use these defaults. Every base supports up to **two ranged and two melee weapons per model**, each charged separately. The second weapon in either category is optional; the first melee weapon defaults to a free **Basic weapon**, and ranged weapons may be omitted. Beasts can use pistols, rifles and assault guns. A model may fire both ranged weapons at the unit's chosen target (checking each weapon's range), but chooses just one melee weapon for all its attacks in a fight; a second melee weapon does not double its Attacks. Use **Edit** beside a roster entry to change it, then **Save changes** or **Cancel edit**. Legacy tier units support name and squad-size edits while keeping their original equipment, stats and pricing.

The displayed base, characteristic and equipment prices are per model. Weapons use model-relative Strength: **S** matches the model, **S+1** adds one, and **S-1** subtracts one. The preview and army sheet show both the modifier and resolved Strength; melee weapons also use the model's Attacks. For example, a Strength 4 model's rifle (S+1) has Strength 5. Initiative determines fight order and Leadership is used for depleted squads as described in the core rules.

A five-model infantry squad with rifles costs 30 points (5 × (4 base + 2 rifle)); improving each model's Toughness from 3 to 4 adds 15 points. Replacing just one rifle with a plasma gun adds 4 points, not 20.

Light/heavy vehicles and walkers cost their chassis price (35/60/30), plus characteristic upgrades and weapons, plus a durability premium of **ceil(Wounds × Toughness × 6 ÷ (Save − 1))**, calculated from their upgraded stats. This combines wounds, toughness and the inverse chance of failing an unmodified armour save, so stacking defensive upgrades becomes progressively more expensive. Default light/heavy vehicles and walkers cost 83/204/70 points before equipment; a light vehicle with a cannon costs 101 points. The builder's base prices already include the default durability premium. Existing customizable vehicles are repriced automatically; fixed legacy tiers are unchanged. Costs and limits are provisional starting points for playtesting, not established competitive balance; the formula does not model every weapon matchup or AP value. Agree adjustments with your opponent.

## Run locally

Serve the repository as static files, for example:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. No installation or build is required. Run the army-builder tests with `npm test` (Node.js 18 or newer).

## Publish

In the repository's **Settings → Pages**, set the source to **GitHub Actions**. The Pages workflow publishes the static site on pushes to `main`, and can also be run manually from the Actions tab. All site paths are relative so it also works at a GitHub Pages project URL.
