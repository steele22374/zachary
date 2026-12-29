import { BuildIssue } from './diagnostics.mjs'

export const artDirection = `Every game must feel cute, complete and made for this child's particular idea. Build an illustrated, playable world with original SVG or canvas art, expressive characters or objects, layered scenery, pleasing colors and animated feedback. Give the menu cover the same care. Never make a generic Arcade scene, a grid of emoji or labels, a flat field of floating icons, a reskinned clicker or a mockup. Reserve emoji for small UI accents. If a puzzle needs a grid, illustrate the pieces and environment.
Follow the child's actions literally. For a hidden-animal request, for example, selecting a habitat opens that environment and only touching a native animal concealed in the scenery earns points. Include the whole play loop, varied content, clear progress, satisfying success and replay or continued free play. Use forgiving touch targets, short illustrated instructions and phone/tablet layouts. Before returning, mentally play every requested action, a mistake, completion and a restart. Fix any dead controls, clipped art or placeholder behavior. Preserve these standards on updates.`

export const creationContract = `Build custom React files. Game.tsx must export function Game(props: GameControls) and function Cover(), plus export const players = '1 player' (or an accurate multiplayer label). Include an accessible <a href="#hub"> home link and <SoundButton {...props}/> in Game. Use named imports from react, same-folder files, ../../shared/types, ../../shared/SoundButton, ../../shared/Icons, ../../shared/audio or ../../shared/Multiplayer only. Use original inline SVG or canvas for the artwork, interactive handlers and actual changing game state. Use scoped CSS. Studio creates the registry. Never generate scene.json, index.ts or import Arcade.`

// Structural checks before saving or publishing, not an aesthetic judgment.
export function checkCreation(files) {
  const main=files['Game.tsx']??''
  const code=Object.values(files).join('\n')
  if(/engine\/Arcade|scene\.json|\barcade\s*\(/i.test(code))
    throw new BuildIssue('Generic Arcade templates are disabled. Generate a custom illustrated game.')
  for(const [,path] of code.matchAll(/\b(?:from|import)\s*['"]([^'"]+)['"]/g)){
    if(!/^(?:react|\.\/[\w-]+(?:\.(?:tsx?|css))?|\.\.\/\.\.\/shared\/(?:types|SoundButton|Icons|audio|Multiplayer))$/.test(path))
      throw new BuildIssue('Use only local game files and approved hub imports.')
  }
  if(!/export\s+function\s+Game\s*\(/.test(main)||!/export\s+function\s+Cover\s*\(/.test(main)||
     !/export\s+const\s+players\s*=/.test(main)||!code.includes('#hub')||!code.includes('<SoundButton'))
    throw new BuildIssue('Missing game, illustrated cover, player label, Home or sound control.')
  if(!(/<svg\b/.test(code)&&/<(?:path|circle|ellipse|rect|polygon)\b/.test(code) ||
       /<canvas\b/.test(code)&&/getContext\s*\(/.test(code))||
     !/\b(?:on(?:Click|Pointer\w+|Touch\w+|Change|Input)|addEventListener)\b/.test(code)||
     !/\b(?:useState|useReducer|useRef|Multiplayer)\b/.test(code))
    throw new BuildIssue('Missing custom artwork or interactive gameplay. Generate a complete illustrated game.')
}
