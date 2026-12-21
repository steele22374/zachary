import type { Sticker } from './hunt'

const paths = {
  Star:'M0 -12L3 -4 12 -4 5 2 8 11 0 6 -8 11 -5 2 -12 -4 -3 -4Z',
  Heart:'M0 11C-25 -5 -7 -15 0 -6C7 -15 25 -5 0 11Z',
  Bunny:'M-7 -2C-15 -18 -4 -18 -2 -4H2C4 -18 15 -18 7 -2C19 15 -19 15 -7 -2Z',
  Flower:'M-4 -5C-5 -15 5 -15 4 -5C14 -10 15 2 7 2C15 10 4 14 0 6C-4 14 -15 10 -7 2C-15 2 -14 -10 -4 -5Z',
  Moon:'M5 -11A12 12 0 1 0 11 6Q-6 6 5 -11Z',
  Butterfly:'M0 -3C-17 -21 -13 3 -7 1C-16 12 -3 13 0 5C3 13 16 12 7 1C13 3 17 -21 0 -3Z'
}

export function Shape({shape,fill}:{shape:Sticker['shape'],fill?:string}){
  return <path d={paths[shape]} fill={fill??'#ffed77'} stroke={fill?'#50295566':'#603161'}
    strokeWidth={fill ? .8 : 1.6} strokeLinejoin="round" strokeDasharray={fill?undefined:'3 1'}/>
}
