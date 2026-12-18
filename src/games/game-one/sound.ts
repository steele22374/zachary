import type { Fighter, Item, Special } from './game'
import { chime, note, rumble } from '../../shared/audio'

export function itemSound(item: Item) {
  switch (item) {
    case 'freezy': {
      // A cascade of little glass bells.
      const bells = [2093, 1568, 1319, 1047]
      bells.forEach((hz, i) => note(hz, hz * .98, .24, i * .065, .055))
      break
    }
    case 'bomb':
      note(680, 110, .38, 0, .14, 'triangle')
      note(205, 54, .16, .24, .13)
      break
    case 'dynamite':
      for (const delay of [0, .1, .2, .3]) {
        rumble(.08, 6200, delay)
        note(850, 240, .08, delay, .08, 'triangle')
      }
      break
    case 'nuke':
      note(130, 870, .4, 0, .12, 'triangle')
      note(196, 1305, .4, 0, .06)
      break
  }
}

export function launch(source: Fighter | Item, special: Special) {
  if (typeof source === 'string') return itemSound(source)
  if (special === 'miss') {
    note(780, 125, .43, 0, .13)
    return
  }
  if (special === 'charge') {
    for (const hz of [196, 294]) {
      note(hz, hz * 1.5, .32, 0, .11, 'triangle')
    }
    rumble(.4, 2400)
    return
  }
  if (source.name === 'dog') {
    for (const delay of [0, .14]) {
      note(325, 740, .055, delay, .1, 'triangle')
      note(740, 185, .13, delay + .035, .16, 'triangle')
    }
  } else {
    const pitch = { mini: 840, middle: 620, boss: 420 }[source.rank]
    note(pitch, 95, .32, 0, .15, 'triangle')
    note(pitch * 1.5, 150, .22, .065, .07)
    rumble(.24, 3400)
  }
}

export function impact(source: Fighter | Item, amount: number, reward: number, special: Special) {
  if (special === 'miss') {
    chime(reward, .16)
    return
  }
  if (special === 'distract') {
    for (const delay of [0, .08, .16]) note(580, 1100, .1, delay, .08)
  }
  if (source === 'freezy') {
    note(1661, 1661, .32)
    note(2217, 2217, .22, .04, .045)
    return
  }
  // Shield clang, with a longer ring for a complete block.
  note(520, 460, .17, 0, .12, 'triangle')
  note(1174, 1160, amount ? .13 : .4, .012, .065)
  if (typeof source === 'string') {
    const length = { bomb: .24, dynamite: .4, nuke: .66 }[source]
    rumble(length, 2100)
    note(180, 42, length, 0, .22)
    if (source === 'dynamite') rumble(.19, 2800, .095)
    if (source === 'nuke') note(96, 36, .55, .1, .19)
  }
  if (reward) chime(reward, .16)
}
