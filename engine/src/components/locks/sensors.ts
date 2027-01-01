// Sensor callbacks can arrive after scrolling the archive or closing an
// instrument. Keep the reading, but avoid signalling it on another puzzle.
export function sensorInView(element: HTMLElement | null) {
  if (!element?.isConnected || document.hidden) return false;
  const { top, bottom, left, right } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight && right > 0 && left < window.innerWidth;
}
