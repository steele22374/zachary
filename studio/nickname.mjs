// A display label only. Access is always checked using the browser or match token.
export function nickname(value) {
  if(typeof value!=='string') return ''
  const label=value.trim()
  return label.length<=20 && /^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’'_\u002D]*$/u.test(label) ? label : ''
}
