# Family Game Studio

The hub works without setup. Unsubmitted ideas stay in the browser on this device. Use keyboard dictation for speech. Save before closing. Each game has its own idea book.

## Connect the family account once

Use Node 24 and run `npm ci` in a fresh copy of this repository before deploying. You can download the main branch ZIP and unzip it without configuring Git.

1. In [OpenAI](https://platform.openai.com/api-keys), create a dedicated project key with Responses API access. Verify the linked organization's credits and payment settings. For credit-only use, keep paid billing and automatic recharge off and verify no purchased balance can be spent.
2. Create a [fine-grained GitHub token](https://github.com/settings/personal-access-tokens/new) restricted to steele22374/zachary. Select repository Contents and Pull requests read/write and Actions read. Keep the expiration short. No workflow write or administration permissions are needed.
3. From the repository root run `bash studio/setup.sh`. Sign in to Cloudflare in your browser. This creates or updates the zb-game-studio Worker and binds zb-game-requests D1. Set up workers.dev if prompted. Enter the keys at the hidden prompts. Keep your random parent password in a password manager. Never put secrets in the repo, chat or game. Review mode is the default. Opt in to automatic publishing only if you accept the risks of running generated code.
4. Supply only the public Worker origin to the hub maintainer. Set the string in src/menu/studio.ts to that HTTPS origin with no trailing slash and deploy the hub. Verify the exact origin before entering a parent key. For the first test, submit a small color change with automatic merging off.

## Operation

Use the wand → **Update my game** for an edit or Create a Game → **Build my game** for a new game. This saves locally and opens Studio. Trusted browsers submit immediately after the hub confirms the exact draft to that tab. The draft travels in a URL fragment that Studio removes on load. A copied link or browser without an opener requires a separate tap in Studio. Untrusted devices need the parent key and flagged prompts still need parent review. Use **Save idea** to save without submitting. A saved idea’s **Last request status** link reopens its most recent confirmed submission. Do not include child personal data. Only the game request and relevant source go into the model input. No game saves are sent. The resulting code, title and creator badge will be public. Bookmark the build status page to revisit. The link contains a random job identifier. No login is needed to read that status.

New games, edits, approved revisions and retries start in submission order. In **Parent Hub → Request queue**, use **Up** or **Down** to change which waiting request runs next. Use **Cancel** and confirm to remove a waiting request. A cancellation clears the queued draft, keeps the prompt log and history, and releases the unused daily and monthly slot. Canceling a pending resume preserves the original generation’s usage and cost. Building, testing and publishing are already underway and cannot be moved or canceled here.

Choose **Edit** to revise a waiting request or rename a new game. **Save changes** keeps its place, status link, creator, model and request allowance. Earlier wording stays in the parent prompt log. The saved idea on the original device stays unchanged. Studio holds the request for up to five minutes while you edit. If it reaches the front, the line waits for it. **Discard** releases the hold immediately. If the timer expires, Studio can use the last saved version. Builds that have started and resumes of already generated changes cannot be edited.

The status page shows how many requests are ahead. Parent Hub shows the full queue. A minute timer processes one request at a time through generation, testing and publishing. Each new generation reads the latest main branch when it starts, removes the queued text, calls the Responses API once and opens a PR. It checks the existing GitHub Actions run for the exact commit. With AUTO_MERGE=yes, it merges a successful PR only if main and the PR head still match, then waits for the Pages workflow. Review mode or a changed base leaves the PR for human review. Failed builds require a new request or manual repair. The 30-minute timeout starts when processing begins. Waiting time does not count. A failure or timeout releases the next request on the next timer tick. Timing out does not cancel an existing GitHub run. Job metadata remains in D1.

Under **Parent Hub → Request queue → Request limits**, set the daily and monthly request counts, monthly dollar budget and pause switch. The defaults are five submissions per UTC day and 30 per UTC month, including queued requests. Both counts apply to new submissions, including approved revisions and retries. Setting either count to zero stops new submissions. Lowering a count does not stop previously accepted work. Pausing or reaching the monthly budget holds waiting generations in line until the pause is lifted or the budget is available. Resuming saved edits reuses the original quota and cost. These are request counts, not a dollar cap. Output is limited to 8,000 tokens per edit or 16,000 per new game. A free Worker can exceed CPU limits on large games. Single-pass generation is best for focused changes. The generator cannot modify shared infrastructure, dependencies, existing tests or workflows. File checks and tests do not guarantee safe generated behavior. Review public code before merging, especially changes affecting saved games. Use GitHub Revert on a merged PR to undo it.

To pause jobs, disable the cron trigger in Cloudflare and remove the API key. Rotate secrets with Wrangler or the Cloudflare dashboard. Keep the same D1 database when redeploying. Run `node --test studio/studio.test.mjs` for local checks. The workflow id and repository name in agent.mjs are specific to this hub.

The parent password must be at least 12 characters. Use a unique random password. On a family device choose Trust this browser to allow builds for 90 days without typing it again. A Secure, HttpOnly cookie expires with the server-side record. Forget this browser revokes the current session. Change PARENT_KEY in Cloudflare to invalidate all previously trusted browsers. Keep the password private and use Build just this once on shared devices. Five failed attempts from an address trigger a cooldown of up to ten minutes.

## Parent dashboard

Open /parents on the Worker, or follow Parent dashboard in the hub. Use the parent key once to set a six-digit PIN or to reset it after a key rotation. The PIN is checked on the server, independently of browser trust. Five wrong guesses trigger a shared cooldown of up to 15 minutes. A parent session lasts five minutes. On a private browser only, check **Stay signed in for 30 days** before signing in with either method. Anyone using that browser can then manage the family, view submissions and approve builds. Sign out before sharing a device. Under Parent sign-in, **Sign out everywhere** revokes all parent sessions without changing family or Studio access.

### Link Google once

1. Sign in with your PIN and open **Parent sign-in → Set up Google**. In [Google Auth Platform](https://console.cloud.google.com/auth/clients), select or create a project. Configure branding and audience if prompted. If using test mode, add your parent account as a test user.
2. Create a Web application client with the authorized JavaScript origin `https://zb-game-studio.steele22374.workers.dev` (or your own Worker origin). No redirect URI or client secret is needed for the Google button. See [Google’s setup guide](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid).
3. Paste only the public client ID into Parent Hub, confirm the PIN, choose **Link Google account** and select your account. Later, choose **Continue with Google**. A single linked account has full parent access. The Worker checks the signed Google token against the client, one-time challenge and linked account ID. It stores the public client ID, a keyed fingerprint of the Google user ID and the email for display.
4. To switch accounts, disconnect Google using the PIN and link the new one. Resetting the PIN with the parent key also disconnects Google and signs out all parent sessions. The PIN remains available for recovery.

The dashboard groups requests by month. The parent-only prompt log retains submitted ideas alongside game, creator, sender, time, status and review decisions. Parent Hub → AI settings controls new games and updates independently. Both default to GPT-6.3 Astra at medium reasoning. Each request captures the settings on submission. History records the model and effort for new generation attempts. Cost estimates use the selected model’s standard rates before credits. Failed new builds can reopen the saved idea by title on the original browser. For older requests that predate the log, recovery requires the original browser copy. Missing usage is shown as a dash. Keep the pricing in parents.mjs in sync when changing models. The local limit starts at $50 when a PIN is set. It pauses new builds once the estimate reaches the limit, separate from OpenAI billing. An in-flight build can exceed it. Pause and browser revocation do not cancel builds already in progress.

## Family picture books

Open **Parent Hub → Family** to invite one browser to both picture books. Enter an optional private label, create a one-use link and send it privately within 24 hours. The recipient opens it, chooses a nickname and taps **Join family books**. No Google account, PIN or Studio trust is needed. Direct members can see and share pictures until removed. They cannot invite others, approve builds or access parent settings with that link.

Use **Refresh list** to see accepted invitations. Parents can cancel pending links, rename entries privately, remove a browser from both books, or forget an individual trusted Studio browser. Removing book access also cancels that browser’s outstanding invite. Existing pictures and credits stay in place. A browser trusted separately for builds can reconnect through Studio until you forget that registration too.

For existing Studio devices, in either book select Family pictures, then Already trusted for game builds? → Connect with Game Studio. A trusted Studio browser can issue a one-use pass valid for five minutes. If the new window doesn’t return automatically, enter its code in the book. Keep the code private. The hub stores a separate random album credential. That credential cannot authorize builds or view parent settings.

Only photos explicitly shared appear in D1. The gallery is a read-only snapshot for viewers. Room pictures omit other rooms and outside pictures omit the interior. Removing the local original does not unshare the copy. Use Stop sharing in the original browser before clearing browser data. Forgetting a trusted device or revoking it in the parent dashboard blocks its linked gallery access. Reconnect when trust expires. For a different host update both the allowed origin and the Studio message target.

In Family pictures, a Studio-linked browser can open Invite family and create a one-use link for both books. A new link replaces that browser’s last unused link. Cancel unused link also works after closing the book. The link expires after 24 hours or when the original Studio trust ends, whichever comes first. Opening the link does not claim it. The first new browser that taps Join family books claims it. All descendants depend on the original trusted device. Only send links to people who should also be able to invite others.

Name this device saves a nickname in the current browser. A player can change it before sharing a picture or entering an online match. Previous pictures keep their labels. Nicknames are display labels only and may repeat.

## Purple vs Red multiplayer

The /pvr endpoint runs the same game.ts rules as local play, with D1 holding temporary matches. Deploy this Worker with Wrangler whenever game-one/game.ts changes so both sides stay in sync. The Worker import resolves relative to the repository. Run `node --test studio/*.test.mjs` from the root with Node 24.

A random four-digit room code is valid for the first guest only. Hosting and joining are limited to twelve attempts per minute per address. A separate private token kept in each tab identifies its seat. The server validates each move against the room revision. No family credential or API credit is required. Leave deletes the match. Expired matches are inaccessible and cleaned up on subsequent room creation or join.

## Parent hub

Open the hub’s /parent shortcut or the Worker’s /parent route. /parents remains available for older bookmarks. Reload to refresh the dashboard during a session. The family roster lists active album registrations separately from trusted Studio browsers. Studio receives the nickname when trusting, connecting books or building. The same browser may be listed twice. Names and previous picture credits are display labels, not verified identities.

Game activity counts entries and reloads by UTC day and game, including guests. The public counter is best effort, rate limited and independent of builds. It stores no individual play history. Family browsers also update their name and last visit. The dashboard excludes revoked registrations. API figures come from Studio’s recorded token usage and estimated cost at build time. Missing usage, other API projects and ChatGPT activity are outside these totals.


## Prompt log and approvals

Valid submissions from authenticated browsers are recorded in D1 before scheduling, including flagged requests and submissions blocked by limits. The nickname and creator are self-reported. The browser label is a separate pseudonymous reference derived from the trusted session. A one-time key submission is marked Parent key. Status links omit the text, identity and reason. The log has no automatic deletion. Never put secrets or private identifying information in a prompt.

The local check holds clear cases before any model call. The generator also screens the content in context and must explicitly mark it safe. This second check can use API credits. Neither check guarantees detection. Cartoon slapstick and fantasy combat are allowed. Realistic violence, graphic injuries and mature content require review. In Parent Hub, expand a flag, decline it or submit a child-friendly version for a new build. Confirm the action while signed in. The original stays in the log, linked to the new submission. Approval never bypasses safety checks, budget rules or quotas. A failed build without a pull request can also be retried from the log.

## Build diagnostics and recovery

Request history and Studio status show the last operation and a sanitized error. The parent prompt log links to GitHub checks where available. The model receives the game files for edits plus a read-only component example and current shared types, sound button and base styles from the same revision. New games get the shared context and an empty game folder. Studio owns the menu and entry files.

Once the proposed edits pass validation, Studio saves them in D1 for up to seven days or until a pull request is opened. On a pre-PR failure, use Resume saved build in the parent prompt log to recheck the changes and continue publishing without calling OpenAI. This requires the same main revision and an unchanged branch. It preserves the original cost, quota and request ID. If validation failed, the saved changes expired or the base changed, Generate again uses API credits. If a PR already exists, inspect that PR and its checks.

## Astra Bot family races

The family picture book registration also grants access to the Astra Bot family leaderboard. Only runs explicitly posted are shared. The Worker replays the seed and taps and checks the final tick and chip count before saving a best per browser and runner nickname. The sharing browser can remove it. Local runs stay playable without registration. Deploy the Worker with the hub whenever the versioned simulation in src/games/chip-dash/game.ts changes.
