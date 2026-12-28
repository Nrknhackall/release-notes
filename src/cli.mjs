import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = {
  feat: 'Features',
  fix: 'Fixes',
  perf: 'Performance',
  docs: 'Documentation',
  chore: 'Maintenance',
};

export function generateNotes(lines) {
  const groups = new Map();

  for (const line of lines.split(/\r?\n/).filter(Boolean)) {
    const match = line.match(/^[0-9a-f]+\s+([a-z]+)(?:\([^)]*\))?(!)?:\s+(.+)$/i);
    if (!match) continue;

    const [, type, breakingMarker, description] = match;
    const section = breakingMarker ? 'Breaking Changes' : TYPES[type.toLowerCase()] ?? 'Other';
    groups.set(section, [...(groups.get(section) ?? []), description]);
  }

  return [...groups.entries()]
    .map(([section, items]) => `## ${section}\n${items.map((item) => `- ${item}`).join('\n')}`)
    .join('\n\n');
}

async function readStdin() {
  process.stdin.setEncoding('utf8');
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  return input;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const input = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await readStdin();
  process.stdout.write(generateNotes(input) + '\n');
}
