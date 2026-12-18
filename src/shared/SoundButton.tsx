import { Icon } from './Icons'
import type { GameControls } from './types'

export function SoundButton({ muted, toggleSound }: GameControls) {
  return (
    <button className="circle" aria-label={muted ? 'Turn sound on' : 'Mute sound'} onClick={toggleSound}>
      <Icon name={muted ? 'quiet' : 'sound'}/>
    </button>
  )
}
