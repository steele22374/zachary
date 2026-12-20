import { Creator } from '../menu/Creator'
import { Icon } from './Icons'
import type { GameControls } from './types'

export function SoundButton({ muted, toggleSound, home }: GameControls & { home?: boolean }) {
  return <>
    {!home && <Creator/>}
    <button className="circle" aria-label={muted ? 'Turn sound on' : 'Mute sound'} onClick={toggleSound}>
      <Icon name={muted ? 'quiet' : 'sound'}/>
    </button>
  </>
}
