// Original ink drawings based on the two sides of the paper game board.
const fighters = {
  captain: <>
    <path d="M46 89l2 21m19-21 4 20M51 62L28 70 12 62m53 1 18 2 12-17" strokeWidth="8"/>
    <path d="M46 89l2 21m19-21 4 20M51 62L28 70 12 62m53 1 18 2 12-17" stroke="#f7d9b7" strokeWidth="3"/>
    <path fill="#8853ee" d="M51 106q-18-2-19 7 11 4 21 0zm23-1q-16 0-15 9 11 3 18-1z"/>
    <path fill="#f5c59e" d="M16 66C8 73 1 65 5 61q-3-8 5-6 6-7 8 5zm73-19q-2-7 4-7 1-7 7-2 10-2 6 6 3 8-11 9Z"/>
    <g className="wand">
    <path d="M99 45l2-33"/>
    <path fill="#ffcf39" d="M85 11l10 5 7-11 4 11 11-4-5 17-25-2Z"/>
    </g>
    <path fill="#8844ea" d="M51 50h11l22 44q-27 7-54 1z"/>
    <path stroke="#e5ceff" strokeWidth="5" d="M50 63l14-2M45 74l24-3M40 86l35-5"/>
    <path fill="#ffd8b1" d="M33 35C32 7 78 5 80 32S37 65 33 35Z"/>
    <path fill="#9255fc" d="M30 31l-7-4 10-7-5-7 13 1-1-10 12 7 6-9 5 10 13-4-3 8 12 3-5 14-9-9-7 4-5-7-9 8-5-6-12 12Z"/>
    <path d="M44 35l7 1m12-1 7-2M48 37v2m18-3v2m-14 6q5 7 11-1"/>
    <path d="M40 42l4 1m26-2 4-1" stroke="#ff927f"/>
  </>,
  tank: <>
    <path fill="#dc4154" d="M30 80l-1 32 22 1 2-31zm39 0 1 33 22-1-3-32z"/>
    <path fill="#ff7864" d="M25 111h26v5H22zm45-2h22l6 6H70Z"/>
    <path fill="#fb6658" d="M35 45L16 57 9 83l20 3 19-25zm48 5 19-9 9 21-21 13Z"/>
    <path fill="#ff7960" d="M41 41L19 85q40 13 80-1L76 40Z"/>
    <path fill="#e8494c" stroke="none" d="M30 76l58-8 8 15q-35 11-74 1Z"/>
    <path fill="#ffc533" d="M53 59l15-2-6 10h8L51 83l5-12h-8Z"/>
    <path fill="#ffb397" d="M32 27Q34 3 59 4t25 24q-1 25-27 24T32 27Z"/>
    <path d="M40 20l13 5m11-1 12-7M48 27l1 4m20-5-1 4"/>
    <path fill="white" d="M43 35l30-3q-15 24-30 3Z"/>
    <g transform="rotate(16 102 37)">
      <g className="cannon">
      <path fill="#656381" d="M94 8h16v18H94Z"/>
      <path fill="#b0acc7" d="M91 5h22v8H91Z"/>
      <path fill="#9c99b6" d="M89 21h26v43H89Z"/>
      <path fill="#5d5575" d="M89 52h26v12H89Z"/>
      <path fill="#ffce3d" d="M89 30h26v9H89Z"/>
      <path stroke="white" d="M95 44v3"/>
      </g>
    </g>
    <path fill="#ee3b51" d="M4 81l9-9 12 3 4 12-9 8-14-4Z"/>
    <path d="M11 88l-1-5m8 6-1-6"/>
  </>,
  ghost: <>
    <path fill="#ab71ff" d="M12 90q-2-12 10-15C17 9 94 1 97 68q26 10 9 30-22 14-40 5-20 13-33 0-22 6-21-13Z"/>
    <path fill="#cc9aff" stroke="none" d="M25 76C18 17 93 11 93 70q-18 23-68 6Z"/>
    <path fill="#36224e" d="M34 63l7-14 10 13zm32-2 11-14 6 13Zm-18 14 12-6 11 6-11 9Z"/>
    <path stroke="#fff" d="M34 44q4-7 13-9"/>
    <path d="M16 47l-9-5m19-12-7-9m25-5-3-9m47 23 8-8m2 20 10-4"/>
  </>,
  boxer: <>
    <path fill="#ea4e50" d="M35 79l-7 29 20 3 6-29zm30 2 8 29 21-3-8-30Z"/>
    <path fill="#ff9869" d="M60 10L19 88q41 11 82-3Z"/>
    <path fill="#ffcf54" d="M35 67l50-5 7 10-62 5Z"/>
    <path d="M49 44l6 3m16-4-7 4m-11 9q7-4 13-1"/>
    <path fill="#ff4557" d="M7 52C-1 29 22 22 28 35q15-3 10 18L27 70 14 68Zm106 0c8-23-15-30-21-17q-15-3-10 18l11 17 13-2Z"/>
    <path stroke="#ffbd9b" d="M10 43q1-7 8-7m80 0q8-1 10 6"/>
  </>,
  eye: <>
    <path fill="#9553ed" d="M61 6l8 15 13-10 2 18 18-4-6 16 16 4-10 13 13 11-16 7 7 17-19-2-1 17-15-9-9 16-9-15-16 10-2-17-18 2 6-17-17-6 12-12L5 48l16-6-6-17 19 4 1-17 15 10Z"/>
    <circle cx="60" cy="60" r="34" fill="white"/>
    <g className="pupil">
      <circle cx="67" cy="56" r="20" fill="#6232bf"/>
      <circle cx="72" cy="51" r="9" fill="white" stroke="none"/>
    </g>
    <path d="M48 80q12 9 24-1"/>
  </>,
  dog: <>
    <path className="tail" d="M78 70Q116 58 108 37C101 20 82 43 97 46Q113 49 115 25" strokeWidth="4.5"/>
    <path d="M58 67l3-19"/>
    <g transform="rotate(12 64 36)">
      <path fill="#ffda53" d="M46 19h36v34H46Z"/>
      <path className="dog-five" d="M71 25H58v10q13-4 13 6 0 9-14 5" strokeWidth="4.5"/>
    </g>
    <g strokeWidth="5">
      <path className="leg front" d="M29 85l-15 15"/>
      <path className="leg front alternate" d="M32 88l1 19"/>
      <path className="leg alternate" d="M70 87l-5 16"/>
      <path className="leg" d="M77 87l14 19"/>
    </g>
    <path fill="#b588ed" d="M20 44l7-4 19 24-8 6Z"/>
    <path fill="#d7baff" d="M25 64l54-1 3 23-62 4Z"/>
    <path fill="#9959e7" d="M28 64l12-1 24 24-13 1Zm28-1h12l13 14v9h-2Z"/>
    <g className="hug-paws" strokeWidth="5">
      <path d="M29 81Q-2 91-21 66M27 72Q4 73-12 56"/>
      <path fill="#d7baff" d="M-17 69q-12 1-10-8t12-1l2 6Zm9-10q-12 1-10-8t12-1l2 6Z"/>
    </g>
    <g className="dog-head">
      <path fill="#cba4ff" d="M8 26l9-6 13 2 7 10-2 12-9 6-13-1-7-11Z"/>
      <path fill="#9458df" d="M25 23L34 7l9 3-2 8-10 9Z"/>
      <path fill="currentColor" d="M4 35l7-1-3 5Z"/>
      <path className="dog-face" d="M18 30l7 2m-5 0v1m-8 11 9-2"/>
      <g className="hug-face">
        <path d="M16 31q4 5 9 0m-14 10q5 5 10 0"/>
        <path stroke="#ff7085" d="M25 39l4-1"/>
      </g>
    </g>
  </>,
  trio: <>
    <path d="M29 90l-9 14m25-12-2 16m28-15 4 14m13-18 11 12"/>
    <path d="M42 75L23 54m34 14 2-37m14 42 24-22" strokeWidth="12"/>
    <path d="M42 75L23 54m34 14 2-37m14 42 24-22" stroke="#a474fe" strokeWidth="5"/>
    <path fill="#b079f7" d="M20 89l38-35 39 34q-39 16-77 1Z"/>
    <path fill="#ffda56" d="M44 79l13-11 16 11-15 10Z"/>
    {[[21,47],[59,23],[99,46]].map(([x,y]) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <g className="head" style={{animationDelay: `-${x / 100}s`}}>
          <circle r="17" fill="#cc9cff"/>
          <path d="M-6-4v4M6-4v4m-10 6q4 4 8 0"/>
        </g>
      </g>
    )}
  </>,
}

export const horns = [
  { x: 28, y: 21, path: 'M27 34Q10 29 15 8l28 14Z' },
  { x: 89, y: 21, path: 'M75 21L102 7q6 21-12 27Z' },
]

function Mini({ variant }: { variant: 'shades' | 'ninja' | 'horns' }) {
  return <>
    <path d="M48 73l-5 30-11 1m39-30 6 28 11 1M34 63L15 77m72-14 17 12" strokeWidth="6"/>
    <ellipse cx="60" cy="54" rx="36" ry="39" fill="#ff7664"/>
    <path fill="#ff9e75" stroke="none" d="M27 49q3-32 34-31t31 31Q62 69 27 49Z"/>
    <path d="M47 68q13-8 24 1"/>
    {variant === 'shades' ? <>
      <path fill="#352b46" d="M22 39l76 1-7 16-23 1-8-12-9 12-20-1Z"/>
      <path stroke="white" d="M38 45l-4 4m43-4-4 4"/>
    </> : <>
      <path d="M39 40l13 5m14 0 14-6M48 48v5m22-5v5"/>
      {variant === 'ninja' ?
        <path fill="#ffcf4e" d="M28 30L14 17l-5 13 13 6-14 5 6 10 13-14 67-9-6-10Z"/> :
        <g className="horns" fill="#ffce58">
          {horns.map(horn => <path key={horn.x} d={horn.path}/>)}
        </g>}
    </>}
  </>
}

export type Character = keyof typeof fighters | 'shades' | 'ninja' | 'horns'

export function FighterArt({ name }: { name: Character }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="3.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === 'shades' || name === 'ninja' || name === 'horns'
        ? <Mini variant={name}/> : fighters[name]}
    </svg>
  )
}
