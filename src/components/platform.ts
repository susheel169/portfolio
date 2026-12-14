export function modifier(platform = typeof navigator === 'undefined' ? '' : navigator.platform) {
  return /Mac|iPhone|iPad|iPod/i.test(platform) ? 'Cmd' : 'Ctrl'
}
