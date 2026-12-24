export const studio: string = 'https://zb-game-studio.steele22374.workers.dev'
export const hubURL = 'https://zb-game-hub.pages.dev/'
export const legacyURL = 'https://steele22374.github.io/zachary/'
export const studioPopup = studio + (location.origin === new URL(hubURL).origin ? '/?hub=cloudflare' : '/')
