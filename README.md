# Core Command

A miniature-agnostic army builder and a simple D6 tabletop wargame. Build a force from infantry, vehicles and characters, choose an activation style, and play a mission on one of two battlefield layouts. Army lists are saved in the current browser on the current device.

Use **New army** and the saved-armies menu to manage multiple lists; changes save automatically. Existing single-army saves are carried forward. **View army** shows each unit with its icon and full profiles, including Toughness, Strength, Armour Penetration and Damage. **Export HTML** saves a styled, self-contained army sheet to share or archive, or use **Print** to print the sheet. Browser data can be cleared, so export lists you want to keep. Infantry squads can contain 3–20 models, with points scaled from the five-model tier price.

## Run locally

Serve the repository as static files, for example:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. No installation or build is required. Run the army-builder tests with `npm test` (Node.js 18 or newer).

## Publish

In the repository's **Settings → Pages**, set the source to **GitHub Actions**. The Pages workflow publishes the static site on pushes to `main`, and can also be run manually from the Actions tab. All site paths are relative so it also works at a GitHub Pages project URL.
