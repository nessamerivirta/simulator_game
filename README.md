# BENEATH

BENEATH is a first-person mystery and exploration adventure set in an underground world where people have lived for thousands of years without seeing the sky. When a living green leaf falls through a crack above Lantern Hollow, it raises a question the settlement would rather leave buried.

Exploration is driven by curiosity. Follow a light on the far side of the water, read what someone left behind, or take another road into the caves. Clues can make a place you have already visited worth returning to.

## Run locally

Use Node.js 20.19+ on the 20.x line, or Node.js 22.12 or newer, and npm.

```sh
npm ci
npm run dev
```

Open the URL Vite prints in a desktop browser. Choose **Enter Lantern Hollow** from the main menu, then click the game for mouse look. The game fills the browser viewport, and the pause menu includes the controls guide.

| Control | Action |
| --- | --- |
| WASD | Walk and strafe |
| Mouse | Look horizontally and vertically |
| Arrow keys | Move forward or backward and turn without mouse capture |
| Space / Shift / Ctrl | Jump / hold to sprint / hold to crouch |
| Q / primary click with mouse look active | Ward pulse |
| E / 1–4 | Interact or advance dialogue / choose a reply or an action |
| Tab / J | Inventory / discovery journal |
| Esc | Close dialogue or a menu, or pause and release the mouse |
| F | Toggle fullscreen |

The pause menu also has fullscreen, mouse sensitivity, horizontal field of view, and sound controls.

```sh
npm run build
npm run preview
```

The build type-checks TypeScript and generates a static site in `dist/`. The relative Vite base supports serving from a repository subpath on GitHub Pages. The game runs entirely in the browser.

## Current development status

Lantern Hollow and Glassreach share one low-poly 3D world. Homes are carved into rock under a faceted cavern ceiling, with stairs rising to the upper dwellings and a raised crossing beneath an inscribed beacon arch. Luminous fungi shelter the plaza, while drifting spores, layered mist, and animated river glints carry the glow toward the crossing. The existing river crossing and its two residents remain playable. The raycaster is the compatibility fallback when the 3D renderer cannot start. The Vein Tree anchors the plaza. Its local light, the beacon, and nearby fungi light the stone, while residents have individual clothing and idle poses. Static shadow maps and material batching keep much of the scene reusable. On slower hardware the 3D view reduces resolution and can skip the bloom pass. Two routes lead into Glassreach. Explore the cliffs and dark, rippling lake and drowned stone arch of the High Shelf, descend beneath the glowing canopy and drifting filaments of Gloam Grove, or cross the ravine on the elevated stone Needle Crossing. East of Needle Crossing, the Glowbeds are an open cavern garden where people grow fungi to light their homes. You can speak with Sela, who still tends the beds. The Echo Niche sits behind a broken wall north of the Glowbeds. You can approach its mechanism or gather clues and a key item in any order. Inspections and discoveries enter the journal. Press **J** and look under **Where to look next** for a suggestion based on your discoveries and unlocked routes. Actions that open gates affect rendering and collision together.

The beacon has started missing a beat, and Iven disappeared while investigating it. Ask Mara or Oren about either, or follow the physical clues around Stillwater Lake and Gloam Grove. Neri can explain life in Lantern Hollow before you follow the mystery. The archive on the southeast trail is open. Find Iven’s recording, clear the jammed winch, and crank open its north door. In the Overgrowth, turn the water gate to drain the conduit stair. Follow the yellow stripe around the bends of the restricted Upper Conduit to find Iven, then reconnect power to the lift and ride up together. At Stillwater Lake, you can also free a stuck sluice to uncover an old survey marker. Choose **Return below** to revisit the underground with your completed journal and unlocked routes. The Silt Cut, Rain Pocket, Quiet Nursery, and Cistern Steps are optional detours. Collect found artifacts and inspect unusual plants under **Field discoveries** in the journal. The major caverns extend into larger connected districts, from the warm southern terraces in Lantern Hollow to the Overgrowth’s optional Singing Geodes cavern. Open the journal’s **Side routes and landmarks** for directions to the bakehouse lane, Stillwater landing, spore station, seed exchange, and other optional discoveries. In Lantern Hollow, the warm stone path branches west to the Cloth Market and continues south to the Wash Garden, while the lane by the homes leads to Bell Court, the Water Steps, and other shared places. Follow warm paving through Lantern Hollow’s lived-in lanes, pale stone toward the crossing and lake, and green-grey paths through the growers’ neighborhood. Smaller field sites such as the glaze kiln, rain harp, and split-light window reward exploring the side lanes and farther ends of each district. Needle Crossing spans a luminous stream with continuous stone banks. Veil gliders and lantern slugs are peaceful. Shellbacks stay near their pools, and a short-range ward pulse or a quick retreat makes them back off. When a shellback lands a hit, the edge of the screen turns red, a low sound plays, and the camera briefly sways. The sway respects reduced-motion settings. Lantern Hollow restores vitality. If you are overwhelmed, you recover there with your discoveries and inventory intact. Wildlife resets on reload.

Progress autosaves to one local slot in the current browser. Use **Save expedition** in the pause menu for a manual save, or choose **Continue expedition** after reloading. The save records your position, clues, inventory, opened passages, and the surface discovery. Graphical and audio settings are session-based. Walking adds a gentle side-to-side and vertical sway on each step. Footfalls change with stone, bridge decking, and moss, and sprinting or crouching changes their rhythm and weight. Reduced-motion mode keeps the camera steady while preserving footstep audio. The renderer draws slopes, ledges, and a lowered chasm floor from the terrain height field. The player follows the ground elevation, with planar collision keeping the chasm edges solid. Jump and crouch affect eye height and movement, without stacked walkable levels or falling into the chasm. The region uses original low-poly art and synthesized sound. Its sections are authored separately and share one runtime map.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/main.ts` | Phaser input, scene lifecycle, and Arcade Physics configuration |
| `src/scenes/WorldScene.ts` | Connects input, movement, region data, and interactions |
| `src/entities/Player.ts` | Player movement, eye height, physics body, and health |
| `src/world/settlement.ts`, `glassreach.ts`, `finale.ts` | Authored areas, terrain, inhabitants, and puzzle objects |
| `src/world/three/` | Three.js settlement geometry, lighting, and viewport renderer |
| `src/world/FirstPersonView.ts`, `CavernBackdrop.ts`, `collision.ts` | First-person rendering, illustrated panorama, and static colliders |
| `src/exploration/` | Items, discoveries, gates, local saves, and synthesized ambience |
| `src/ui/` | HUD, dialogue, journal, inventory, and pause settings |

Add world objects through the typed interaction records in `src/world/types.ts`. A mechanism can require a named item, reveal a gate by ID, and record a discovery. Additional regions can supply their own terrain and content without changing the player or UI modules.

[Development roadmap](ROADMAP.md)
