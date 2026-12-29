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
- Kashmir Division district directory covering all 10 districts and curated landmark/place lists
- District/place browser panel with destination label selection
- Schematic live player radar/minimap and in-game clock
- Chunk-streamed procedural rolling terrain with higher mesh detail and deterministic vertex colours
- Terrain-aligned instanced pine forest, boulder fields and low shrubs for richer environmental depth
- Sharper 2048px sun shadow map, tuned ACES colour output and refined cinematic contrast
- Day/night lighting cycle with dynamic sky/fog tint
- Snow/rain particle ambience and weather-driven visibility
- Local weather presets (clear, cloudy, fog, snow, rain); not connected to a live weather provider
- Guest nickname, graphics quality and look sensitivity settings saved locally
- First playable side objective: find and collect five valley supply crates
- Proximity interaction on keyboard (E) and Android touch button
- Mission progress persists locally in guest browser storage
- Keyboard shortcuts: M map, J districts, T weather, Escape close panels
- Return-to-menu control and responsive touch layout

## Run locally

Requires Node.js 20+ for validation. Run `npm run check` and `npm test` to validate source and prototype wiring.
Serve this folder with any static HTTP server, then open the local URL. ES modules require HTTP(S), not file://.

## Data and prototype limitations
The district directory is a curated name catalogue, not an imported GIS boundary/road dataset. Terrain is procedural and chunk-streamed, not elevation data derived from a real DEM. The radar is schematic and not geographically scaled. The supply-run objective is a local single-player prototype mission; it is not server-synced. District selection currently changes the directory and destination label only; it does not teleport the player between real districts. Weather controls are local visual presets and are not connected to a live weather provider.

## Next development milestones
- Real Kashmir geographic data and district/town coverage
- Import licensed Kashmir GIS boundaries, road networks and digital elevation models
- Expand procedural terrain with surveyed landmark placement and optimized world streaming
- Original supplied GTK logo and loading video/music (assets to be added when available in the repository)
- Guest save, missions, vehicles, location-based weather, multiplayer and social systems
- Browser/device testing and performance profiling

## Important
This remains an early playable foundation, not the completed open world. Vegetation and rocks are procedural scenery placed against the prototype terrain, not surveyed ecological data. The current mountain/lake scene is procedural placeholder scenery and is not yet a geographically accurate Kashmir map. Real-time weather and multiplayer require backend/API configuration and must be tested against free-tier limits. All third-party geographic data and assets will retain their required attribution and license notices.
