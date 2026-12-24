import { scene } from '../src/engine/runtime.ts'
import { BuildIssue } from './diagnostics.mjs'

export const example = {
  version:1, instructions:'Tap the stars. Avoid the clouds!', colors:['#452680','#1758ad'],
  seconds:30, goals:[8],
  sprites:[
    {icon:'⭐', label:'Star', x:25, y:30, vx:14, event:'collect'},
    {icon:'☁️', label:'Cloud', x:70, y:65, vy:-12, event:'oops'}
  ],
  rules:[
    {on:'collect', add:1, message:'Star collected!', move:'shuffle'},
    {on:'oops', add:-1, message:'Cloudy!', move:'stay'}
  ]
}

export const guide = `Use only the hub scene engine. Return one edit with file "scene.json", before "", after a complete JSON string. Replace the whole scene even for updates. No code, markdown, or extra files. Use reference.example as the exact schema. Make an original layout suited to this request.
Version 1. Instructions 1-180 characters. Exactly two background colors #RRGGBB. One integer goal 1-100 per player. For multiplayer use two goals and seconds 0. The engine handles alternating turns, internet rooms, QR and local play. Solo seconds 0 (no timer) or 1-300. Keep player count when editing. For multi-level solo games add optional levels array of 1-7 more complete solo scenes (each same schema with version 1 and no nested levels). Root is level 1.
1-20 sprites with short emoji icon (max 12 characters), accessible label (max 32), distinct x,y centers in 9-91 percent, at least 18 apart, optional vx,vy (-60 to 60 percent per second, bounce at edges), event name (max 30). Optional target is the zero-based index of another sprite to drag onto or select then tap. Prefer stationary targets. Otherwise just tap. Provide event rules for every sprite, including inert targets (add 0).
1-40 rules. First matching on event with optional minScore 0-99 applies. Always end each event's rules with an unconditional rule. Integer add -10 to 10 points to acting player, message 1-70 characters. Optional move stay, shuffle (swap layout positions) or hide (deal again after clearing scoring pieces). Include at least one unconditional positive scoring sprite. Make the goal reachable. No other fields. Preserve existing scene on edits apart from requested changes.`

export function sceneFiles(edits, previous) {
  const edit=edits?.[0]
  if(!Array.isArray(edits)||edits.length!==1||edit?.file!=='scene.json'||edit.before!==''||
    typeof edit.after!=='string'||edit.after.length>24000)
    throw new BuildIssue('Expected one complete scene.json game definition. Retry the game request.')
  let data
  try { data=scene(JSON.parse(edit.after)) }
  catch { throw new BuildIssue('Game scene failed validation. Check goals, timer, pieces and event rules. Try a simpler request.') }
  if(previous && JSON.parse(previous).goals.length!==data.goals.length)
    throw new BuildIssue('Changing the player count requires a new game.')
  return {'scene.json':JSON.stringify(data,null,2)+'\n'}
}
