# Zachary’s Game Hub

[Play the games](https://steele22374.github.io/zachary/) in a browser. On iPad, open that link in Safari, tap **Share**, then **Add to Home Screen**. Look under **View More** if needed. Turn on **Open as Web App** if offered and tap **Add**.

Tap a tile to play. The house button returns to the hub. A Game One match stays in memory while the page is open. Reloading the page starts a new match.

## Add or revise a game from an iPad

1. Sign in to [ChatGPT](https://chatgpt.com/). Connect GitHub in **Settings → Plugins → GitHub** and give access to the `steele22374/zachary` repository. The GitHub account needs permission to contribute.
2. Start a [Codex Cloud](https://learn.chatgpt.com/docs/cloud) task. On the web choose **Work in → Cloud**. In the mobile app open **Codex**. Choose a cloud environment with this repository, or ask Codex to check it out in the default environment.
3. Describe the game, how to play it and what winning looks like. For example, try this prompt.

   > In steele22374/zachary, add a game called Star Catch. Drag a basket to catch ten falling stars before time runs out. Give it its own art and tile in the hub. Include a Home button and a Play Again button. Test both iPad orientations, run npm test and npm run build, and prepare a pull request.

4. Review the changes and open a pull request. Check the test and build results on [GitHub](https://github.com/steele22374/zachary/pulls). Merge into `main` when ready. [GitHub Actions](https://github.com/steele22374/zachary/actions) publishes successful builds automatically. Refresh the hub after deployment.

## How to add a tile

The hub uses React, TypeScript and Vite. Add a component for the new game and an entry to `games` in [src/Hub.tsx](src/Hub.tsx). Give it a unique URL-safe id, title, player count, cover artwork and game component. Each game can have its own theme. The hub wraps tiles onto new rows as the collection grows.

Use a link to `#hub` for Home. Use the shared sound controls and keep styles local to the game. Clean up listeners and timers in React effects so they stop while the game is hidden. Keep assets relative for GitHub Pages. Test touch input, including returning to the menu and reopening the game.

## [Game One](https://steele22374.github.io/zachary/#game-one)

A turn-based battle based on a paper game.

Two players share one screen. Purple goes first. Pick a fighter from your team, then tap an opponent to attack. Pass the turn to the other player. The heart shows life and the sword shows damage. Beat all five opponents to win.

Press **1–5** to select your fighter from left to right. The numbers then move to the opposing row. Press **1–5** again to attack. For example, on Purple’s first turn press **1** twice to attack the first red minion with the dog. Press **Esc** to cancel a selection.

Buying an item selects it right away. Tap the selected item in your bag or press **Esc** to save it. To use an item from your inventory, press its letter and then the target’s number.

| Item | Buy | Use |
| --- | --- | --- |
| Freezy | 7 | F |
| Bomb | 8 | B |
| Dynamite | 9 | D |
| Nuke | 0 | N |

Tap the speaker at the top to mute or unmute the game. The browser generates the sound effects locally with Web Audio.

Minions can attack right away. On each team, the mini boss loses its shield once all three minions are out. The boss loses its shield once the mini boss is out. Shielded fighters cannot attack or be targeted by fighters or items.

Each team's special move is ready on its own turns **2, 4, 6** and so on. Look for a gold badge and attack normally with that fighter. Using an item counts as a turn. Buying one does not.

- **Purple dog (1)** deals its usual damage and gives its target **Cuddles**. The cuddled fighter misses its next attack, even a horn charge. It still earns attack diamonds. Picking a different fighter leaves Cuddles in place.
- **Orange horns (5)** on Red throws both horns like boomerangs for 4 damage total instead of 2. Each Freezy still takes 2 off the attack.

Each attack has an equal chance to earn 1, 2 or 3 diamonds, including attacks with damaging items. A knockout earns the bonus below.

| Fighter | Life | Damage | Knockout bonus |
| --- | ---: | ---: | ---: |
| Minion | 6 | 2 | 5 |
| Mini boss | 10 | 3 | 5 |
| Boss | 100 | 10 | 15 |

Each team keeps its own diamonds and inventory. On each turn, attack with a fighter or use an item. Either move passes the turn to the other player. Buying and saving items does not end your turn. Bomb, Dynamite and Nuke cost 5, 10 and 15 diamonds and deal that much damage.

Freezies cost 2 diamonds each. Use one to reduce a fighter’s next attack by 2. With two in your inventory, select Freezy and tap **Use 2** or press **F** again before choosing a target. This uses both in one turn to reduce the next attack by 4. Damage cannot go below zero. Both Freezies wear off after that fighter attacks. Using a Freezy earns no attack diamond.

## Run locally

With Node.js 24 and npm installed, run `npm ci` once, then `npm run dev`. Open the local URL Vite prints. Press Ctrl+C in the terminal to stop the server.

The battle rules live in `src/game.ts`. Edit `src/Art.tsx` to change the fighters and `src/App.tsx` to change the board.

## Check the build

Run `npm test` to check the game rules. Run `npm run build` to check TypeScript and create the static site in `dist/`. Use `npm run preview` to try that build locally.

Vite uses relative asset paths so the site can run under a GitHub Pages project URL. The [Pages workflow](.github/workflows/pages.yml) runs the same tests and build for pull requests and deploys only from `main`.
