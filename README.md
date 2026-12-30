# Core Command

A miniature-agnostic army builder and a simple D6 tabletop wargame. Build a force from infantry, vehicles and characters, choose an activation style, and play a mission on one of two battlefield layouts. Army lists are saved in the current browser on the current device.

Use **New army** and the saved-armies menu to manage multiple lists; changes save automatically. Existing single-army saves and tier-based units are carried forward with their original profiles and costs. **View army** shows each unit with its icon and full profiles. **Export HTML** saves a styled, self-contained army sheet to share or archive, or use **Print** to print the sheet. Browser data can be cleared, so export lists you want to keep.

Choose an infantry, character, light or heavy vehicle, walker, beast, monster or monster character base. Infantry and beasts have 3–20 models; other units are single models. Every model in a unit shares its profile and loadout; use separate units for different equipment. Improve any characteristic within the builder's limits and choose one ranged and one melee option. A unit may have no ranged weapon. The displayed base, characteristic and equipment prices are per model; melee weapons use the model's Attacks and Strength plus their indicated bonus. Characteristic and weapon profiles appear in the preview and army sheet.

For example, a five-model infantry squad with rifles costs 30 points (5 × (4 base + 2 rifle)); improving each model's Toughness from 3 to 4 adds 15 points. A light vehicle with a cannon costs 53 points. Costs and limits are provisional starting points for playtesting, not established competitive balance; agree adjustments with your opponent. Initiative determines fight order and Leadership is used for depleted squads as described in the core rules.

## Run locally

Serve the repository as static files, for example:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. No installation or build is required. Run the army-builder tests with `npm test` (Node.js 18 or newer).

## Publish

In the repository's **Settings → Pages**, set the source to **GitHub Actions**. The Pages workflow publishes the static site on pushes to `main`, and can also be run manually from the Actions tab. All site paths are relative so it also works at a GitHub Pages project URL.
