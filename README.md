# BENEATH

BENEATH is a top-down pixel-art RPG set in an underground world where people have lived for thousands of years without seeing the sky. Cavern settlements live by lantern light, glowing minerals, and strange organisms. Seeking the surface is forbidden. When a living green leaf falls through a crack above the protagonist’s hometown, it raises a question the settlement would rather leave buried.

The long-term goal is an interconnected world the player can explore freely, with a main story about discovering what lies above and optional ways to make a life below.

## Run locally

Use Node.js 20.19+ on the 20.x line, or Node.js 22.12 or newer, and npm.

```sh
npm ci
npm run dev
```

Open the URL Vite prints in a desktop browser. Move with **WASD** or **arrow keys**. Press **E** near a resident to talk or advance dialogue, and **Esc** to close the conversation.

```sh
npm run build
npm run preview
```

The build type-checks TypeScript and generates a static site in `dist/`. The relative Vite base supports serving it from a repository subpath on GitHub Pages. The game runs entirely in the browser.

## Current development status

Milestone 1 is playable. Lantern Hollow is larger than the camera viewport and has walkable paths, buildings, cavern walls, a bridge, and solid obstacles. Two residents have short conversations. The HUD displays the player's starting health. The placeholder artwork is drawn from original pixel shapes and uses animated lantern light, crystals, and cavern particles.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/main.ts` | Phaser and Arcade Physics configuration |
| `src/scenes/WorldScene.ts` | Connects the world, camera, input, and interaction |
| `src/entities/Player.ts` | Player movement, physics body, and health |
| `src/world/types.ts` and `settlement.ts` | Map schema and Lantern Hollow content |
| `src/world/art.ts`, `lighting.ts`, and `collision.ts` | Placeholder rendering, animated light, and static colliders |
| `src/ui/` | HUD and reusable dialogue view |

To add a resident, add an entry with a unique ID, position, palette, and dialogue lines to the map’s residents. A new area can supply another `WorldMap` with its own floor layout, spawn point, buildings, props, and residents. The art module is separate from movement and collision so the placeholder visuals can be replaced incrementally.

[Development roadmap](ROADMAP.md)
