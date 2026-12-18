# Game One

A turn-based paper battle game built with React, TypeScript, and Vite.

Two players share one screen. Purple goes first. Pick a fighter from your team, then tap an opponent to attack. Pass the turn to the other player. The heart shows life and the sword shows damage. Beat all five opponents to win.

Press **1–5** to select your fighter from left to right. The numbers then move to the opposing row. Press **1–5** again to attack. For example, on Purple’s first turn press **1** twice to attack the first red minion with the dog. Press **Esc** to cancel a selection.

Buying an item selects it right away. Press **Esc** to save it. To use an item from your inventory, press its letter and then the target’s number.

| Item | Buy | Use |
| --- | --- | --- |
| Freezy | 7 | F |
| Bomb | 8 | B |
| Dynamite | 9 | D |
| Nuke | 0 | N |

Tap the speaker at the top to mute or unmute the game. The browser generates the sound effects locally with Web Audio.

Minions can attack right away. On each team, the mini boss loses its shield once all three minions are out. The boss loses its shield once the mini boss is out. Shielded fighters cannot attack or be targeted by fighters or items.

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

Vite uses relative asset paths so the site can run under a GitHub Pages project URL. Deployment is still manual and the project is local.
