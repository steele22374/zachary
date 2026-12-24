# Zachary and Becca’s Game Hub

[Play the games](https://zb-game-hub.pages.dev/) in a browser. On iPad, open that link in Safari, tap **Share**, then **Add to Home Screen**. Look under **View More** if needed. Turn on **Open as Web App** if offered and tap **Add**.

Moving from the [old hub](https://steele22374.github.io/zachary/)? In the same browser on each device, open **Copy my saves** and tap **Copy from old hub** before playing. This keeps the originals and skips existing saves. Sign in again for family sharing.

Choose **All**, **Zachary**, **Becca**, **Ayden**, **Evie**, **Friends** or **Dad** to browse by creator. Friends includes Rose and other guest creators. Games start in newest-first order. You can also choose **Oldest first** or **Favorites first**. Favorites first puts starred games at the top of the selected tab and shows the newest games in each group first.

Tap a game’s star to add or remove it from your favorites. Use **Family sign in** to keep your stars across devices. On a shared iPad, tap **Playing as** and then **Switch player** to sign in as someone else. Guest stars stay in the current browser under the device nickname, separate from family favorites.

Tap a tile to play. The house button returns to the hub. Purple vs Red starts in same-device mode and keeps your local board while the page stays open.

When a new version is live, the menu shows **Update ready!** Tap **Refresh** to load it. The menu checks when you return and every 30 seconds while visible. Finish any open matches before refreshing. Saved games and ideas on this device stay in browser storage.

## [Make and Bake](https://zb-game-hub.pages.dev/#make-and-bake) by Becca

Tap the ingredients on the recipe, mix three times and start the oven. Tap **Take out** when the marker reaches green for three extra coins. If you miss it, the oven finishes on its own.

Draw icing on the treat with your finger, drag to scatter sprinkles and tap to place toppings. Use **Undo** to remove the last stroke or **Clear** to start over. Include the customer's favorite for two extra coins, then tap **Sell**.

Start with cookies and cupcakes. Each sale brings you closer to unlocking all ten recipes. Open the recipe book before adding ingredients to choose an order. Tap your coins to shop for decorations and kitchen colors. You can reuse every purchase on future orders. Recipes, coins and purchases are saved in this browser under the device nickname.

## [Astra Bot](https://zb-game-hub.pages.dev/#chip-dash) by Dad

Tap the name on the title screen to switch runners. Choose **Left** or **Right** to put the controls on that side. The choice is saved for each nickname on this browser. Tap **Jump** (↑ or Space) to leap over obstacles. Tap **Duck** (↓) to slide under low drones and cards or dive out of a jump.

Store up to three power-ups above Jump. Tap an icon or press **1**, **2** or **3** to use it and free its slot. **X** uses the first occupied slot. New pickups pass by when all three slots are full.

Flight turns Jump into Fly. Hold Fly to climb and release to descend. Shield breaks on the first hit, even during Shock. Shock turns each obstacle you hit into five chips (ten with Double). Magnet makes nearby chips fly into the robot and Double doubles their value. The city changes every 250 metres.

The leaderboard ranks distance first and chips second. **On device** keeps each nickname’s best, and **Recent** keeps the last 30 finishes. Choose **Replay** to watch a run or **Race ghost** to chase its pink robot. Each recording contains the course seed and timed button presses. Both runners have their own chips and powers.

For different devices, join each browser through **Parent Hub → Family**. Existing family picture book members are already connected. Choose **Post to family** to share a run, then **Leaderboard → Family** on another device to race it. The family board keeps the best verified run per nickname per browser and shows the top 50. Use **Unshare** on the original browser to remove it. Runs over 30 minutes are local only.

## Play Purple vs Red online

1. Both players open Purple vs Red and tap Play online. One chooses Start a game as Purple.
2. Share the four-digit code privately with the other player. They enter it and choose Join as Red. The first player to enter the code takes that seat. No family login is needed.
3. Purple moves first. Each player controls their own team. The room waits ten minutes for an opponent and expires after an hour without a move. Reload the same tab to reconnect. Leave ends the match for both players. At the end both players can choose Rematch.

## Add or revise a game from an iPad

1. Sign in to [ChatGPT](https://chatgpt.com/). Connect GitHub in **Settings → Plugins → GitHub** and give access to the `steele22374/zachary` repository. The GitHub account needs permission to contribute.
2. Start a [Codex Cloud](https://learn.chatgpt.com/docs/cloud) task. On the web choose **Work in → Cloud**. In the mobile app open **Codex**. Choose a cloud environment with this repository, or ask Codex to check it out in the default environment.
3. Describe the game, how to play it and what winning looks like. For example, try this prompt.

   > In steele22374/zachary, add a game called Star Catch. Drag a basket to catch ten falling stars before time runs out. Give it its own art and tile in the hub. Include a Home button and a Play Again button. Test both iPad orientations, run npm test and npm run build, and prepare a pull request.

4. Review the changes and open a pull request. Check the test and build results on [GitHub](https://github.com/steele22374/zachary/pulls). Merge into `main` when ready. [GitHub Actions](https://github.com/steele22374/zachary/actions) publishes successful builds automatically. Refresh the hub after deployment.

## Project layout

The hub uses React, TypeScript and Vite. [src/main.tsx](src/main.tsx) loads the shared styles and starts the hub.

- [src/menu](src/menu) contains the hub, navigation, game list and space backgrounds.
- [src/games](src/games) has one folder per game. Each game owns its cover, board, rules, artwork, sounds, styles and tests.
- [src/shared](src/shared) contains reusable icons, the sound button, audio helpers, common styles and TypeScript types.

## How to add a game

1. Create a folder under `src/games` using a unique URL-safe name.
2. Export a `GameEntry` from its `index.ts` with an id, title, creator, player count, cover and game component. See [Purple vs Red](src/games/game-one/index.ts) for an example.
3. Import the entry in [src/menu/games.ts](src/menu/games.ts) and append it to the end of the `games` array. Keep that list in release order, oldest first. The hub builds the tile and URL from that entry.
4. Put tests next to the game code in files ending in `.test.ts`. Run `npm test` and `npm run build`.

Use a link to `#hub` for Home. Use the shared sound controls and keep styles local to the game. Clean up listeners and timers in React effects so they stop while the game is hidden. Keep assets relative for GitHub Pages. Test touch input, including returning to the menu and reopening the game.

## [Purple vs Red](https://zb-game-hub.pages.dev/#game-one)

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

Minions power up every second team turn, mini bosses every third and bosses every fourth. Look for a gold badge and attack normally with that fighter. Using an item counts as a turn. Buying one does not.

- **Purple dog (1)** deals its usual damage and gives its target **Cuddles**. The cuddled fighter misses its next attack, even a horn charge. It still earns attack diamonds. Picking a different fighter leaves Cuddles in place.
- **Orange horns (5)** on Red throws both horns like boomerangs for 4 damage total instead of 2. Each Freezy still takes 2 off the attack.
- Purple’s eye hits for 4 and adds a Freezy. The trio earns 3 extra diamonds. The ghost heals up to 2 life. The captain hits for 15 and heals up to 3 life.
- Red’s shades hit for 3 and earn 1 extra diamond. The ninja steals up to 2 diamonds. The boxer hits for 6 and the tank hits for 18.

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

Purple vs Red lives in [src/games/game-one](src/games/game-one). Edit [game.ts](src/games/game-one/game.ts) for the rules, [Art.tsx](src/games/game-one/Art.tsx) for the fighters and [GameOne.tsx](src/games/game-one/GameOne.tsx) for the board.

## Check the build

Run `npm test` to check the game rules. Run `npm run build` to check TypeScript and create the static site in `dist/`. Use `npm run preview` to try that build locally.

Cloudflare Pages publishes the main site after `npm test && npm run build` succeeds. Relative asset paths keep the GitHub Pages mirror working for old bookmarks and save transfers. Compare `release.txt` on both sites with the latest commit on `main` to verify a release. The [Pages workflow](.github/workflows/pages.yml) runs the same tests and build for pull requests and deploys only from `main`.
