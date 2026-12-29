# GTK — GRAND THEFT KASHMIR

A free-to-play, browser-based 3D open-world game inspired by Kashmir. Target platforms: Android browsers and desktop browsers. Landscape 16:9 is the intended gameplay format.

## Current prototype
- Responsive cinematic title/menu screen
- Three.js WebGL scene with procedural mountain ridgelines, lake, pine forest, winding asphalt road with edge/centre markings, and illustrative roadside cabins
- Desktop keyboard movement (WASD / arrow keys)
- Touch joystick for Android movement
- Drag-to-look third-person camera
- Sprint with stamina drain/recovery and jump
- Gameplay HUD with location, stamina and movement state
- Return-to-menu control and responsive touch layout

## Run locally
Serve this folder with any static HTTP server, then open the local URL. ES modules require HTTP(S), not file://.

## Next development milestones
- Real Kashmir geographic data and district/town coverage
- Better terrain, roads, buildings, landmarks and optimized world streaming
- Original supplied GTK logo and loading video/music (assets to be added when available in the repository)
- Guest save, missions, vehicles, location-based weather, multiplayer and social systems
- Browser/device testing and performance profiling

## Important
This remains an early playable foundation, not the completed open world. The current mountain/lake scene is procedural placeholder scenery and is not yet a geographically accurate Kashmir map. Real-time weather and multiplayer require backend/API configuration and must be tested against free-tier limits. All third-party geographic data and assets will retain their required attribution and license notices.
