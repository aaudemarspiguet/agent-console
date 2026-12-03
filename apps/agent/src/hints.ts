// Hint phrases for the phone's speech recogniser (brief V-7): the project's name and the
// names of the files and folders it works with, so "use the staging config" or "fix
// keySound" come out as the words in the project. Apple's recogniser takes them as
// `contextualStrings`; the brief caps them at 100.
import { readdirSync } from 'node:fs';
import { basename, extname } from 'node:path';

export const MAX_HINTS = 100;

const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'target', 'coverage', '__pycache__']);

/** "product-brief.md" -> "product brief", "keySound.ts" -> "keySound". Null for names that say nothing. */
export function hintFor(name: string): string | null {
  const base = basename(name.replace(/[\\/]+$/, ''));
  if (!base || base.startsWith('.')) return null;
  const stem = extname(base) && extname(base) !== base ? base.slice(0, -extname(base).length) : base;
  const words = stem.replace(/[-_.]+/g, ' ').trim();
  // Too short to help, or a number or hash.
  if (words.length < 3 || !/[a-z]/i.test(words) || /^[0-9a-f]{12,}$/i.test(words)) return null;
  return words;
}

/** The project's name, then the names in its folder's top level, without repeats. */
export function folderHints(cwd: string, project: string): string[] {
  const out = new Set<string>();
  const first = hintFor(project);
  if (first) out.add(first);
  if (!cwd) return [...out];
  try {
    for (const entry of readdirSync(cwd, { withFileTypes: true })) {
      if (out.size >= MAX_HINTS) break;
      if (entry.isDirectory() && SKIP.has(entry.name)) continue;
      const hint = hintFor(entry.name);
      if (hint) out.add(hint);
    }
  } catch {
    // A folder that cannot be read gives only the project's name.
  }
  return [...out];
}

/** Adds a file the session touched, newest kept; the folder's own names make way first. */
export function addHint(hints: string[], path: string): string[] {
  const hint = hintFor(path);
  if (!hint || hints.includes(hint)) return hints;
  const next = [...hints, hint];
  // Keep the project's name (first); drop the oldest folder name when full.
  if (next.length > MAX_HINTS) next.splice(1, 1);
  return next;
}
