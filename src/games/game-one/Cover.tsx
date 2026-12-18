import { FighterArt } from './Art'
import './cover.css'

export default function GameOneCover() {
  return <span className="battle-cover">
    <FighterArt name="tank"/>
    <FighterArt name="captain"/>
    <FighterArt name="shades"/>
    <FighterArt name="ghost"/>
    <strong>VS</strong>
  </span>
}
