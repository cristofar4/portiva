/**
 * Tiny signal so the hero knows when the opening curtain has lifted and its
 * first frame can begin. Subscribers added after the fact still fire.
 */

let complete = false;
const listeners = new Set<() => void>();

export function markIntroComplete(): void {
  if (complete) return;
  complete = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
}

export function onIntroComplete(listener: () => void): () => void {
  if (complete) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isIntroComplete(): boolean {
  return complete;
}
