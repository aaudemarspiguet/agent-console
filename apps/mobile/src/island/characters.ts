import { assignCharacter, type Character } from './clay';
import type { Session } from './demo';

/**
 * Which clay character each running session has (A-11). A session gets one when it is first shown and keeps it
 * until it ends; no two running sessions share a colour or a hair or hat. The seed comes from the session's id,
 * so a session keeps the same face if the app restarts while it runs.
 */
interface Held {
  K: Character;
  born: number;
}
const held = new Map<string, Held>();

const keyOf = (n: number, s: Session) => s.id ?? `${n}:${s.project}:${s.agent}`;

/** FNV-1a, for a stable seed from a session's key. */
function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0) % 1e9;
}

/** The character of the session on key or row `n`, and when it was dealt (for the pop-in). */
export function characterFor(sessions: Record<number, Session | null>, n: number): Held | null {
  const session = sessions[n];
  if (!session) return null;
  // free the characters of sessions that have ended
  const live = new Set(Object.entries(sessions).flatMap(([k, s]) => (s ? [keyOf(Number(k), s)] : [])));
  for (const k of held.keys()) if (!live.has(k)) held.delete(k);
  const key = keyOf(n, session);
  let h = held.get(key);
  if (!h) {
    h = { K: assignCharacter([...held.values()].map((x) => x.K), hash(key)), born: Date.now() };
    held.set(key, h);
  }
  return h;
}
