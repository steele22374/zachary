# Hub engine v1

New games use this engine. Keep the existing React games on their current paths until deliberately migrated.

## Build a scene

Use the working example in studio/scenes.mjs. Put a scene.json in a new game folder. Register a GameEntry with its id, title, creator and the properties returned by arcade(title, data) in Arcade.tsx. Studio writes the registration automatically. Edits to a scene replace only its validated JSON. GitHub history and the Pages build still provide versioning and publishing.

The root is the first level. Solo scenes can include up to seven more complete scenes in levels. Each has instructions, two hex background colors, a goal per player, seconds (zero disables the timer), sprites and rules. Two goals enable the hub's turn-based multiplayer with online rooms and local play. Multiplayer uses one untimed level. The timer starts on Start and pauses while the game is hidden.

Sprite coordinates and velocity use percentages of the square board and seconds. Tap a piece to emit its event. Set target to another sprite's zero-based index for drag or tap matching. The first matching rule whose minScore is met applies. Give each event a fallback. A rule adds points, shows a message and can hide the piece or shuffle slots. Include a scoring action for each score up to the goal. No script has access to the browser, network or storage. Text is rendered as text. Add new commands in runtime.ts with tests and update the Studio guide before deploying the Worker.

## Add a custom mechanic

Laser Ball (game-26355c2200bc) uses arena.json, a trusted renderer and a typed game adapter. The adapter uses simulate and ray for deterministic drops and beam collisions. It sends compact inputs and rebuilds scores with begin and dispatch using the same rules as the other player. Use frames and useDrag for animation and captured touch input. Keep trusted mechanics in reviewed code. Studio treats the custom adapter as a code game and supplies arena.json as read-only context.

Run npm test and npm run build before publishing. Exercise both portrait and landscape, replay, returning home, and two browser sessions for networked games.
