#!/usr/bin/env bash
set -euo pipefail
set +x
cd "$(dirname "$0")"
node -e "if (+process.versions.node.split('.')[0]<22) throw Error('Install Node 22 or newer first')"
wrangler() { npx --yes wrangler@4.176.0 "$@"; }
echo "Sign in to Cloudflare and select the account for zb-game-studio."
wrangler login
wrangler deploy
echo 'Enter secrets here only. Inputs are hidden.'
read -rs -p 'Dedicated OpenAI project API key: ' api
echo
read -rs -p 'Fine-grained GitHub token for steele22374/zachary: ' github
echo
read -rs -p 'New parent key (use a random password of at least 12 characters and save it): ' parent
echo
read -rs -p 'Repeat parent key: ' again
echo
[[ -n "$api" && -n "$github" && "${#parent}" -ge 12 && "$again" == "$parent" ]] || { echo 'Missing secret or invalid parent key'; exit 1; }
read -r -p 'Automatically merge AI-generated game code after tests? Type yes to enable, otherwise review PRs manually: ' mode
if [[ "$mode" != yes ]]; then mode=no; fi
printf '%s\0' "$api" "$github" "$parent" "$mode" | node -e '
const [OPENAI_API_KEY,GITHUB_TOKEN,PARENT_KEY,AUTO_MERGE]=require("fs").readFileSync(0,"utf8").split("\0")
process.stdout.write(JSON.stringify({OPENAI_API_KEY,GITHUB_TOKEN,PARENT_KEY,AUTO_MERGE}))
' | wrangler secret bulk
unset parent again api github
echo 'Share ONLY the public https://zb-game-studio.…workers.dev address from the deploy output to connect the hub.'
