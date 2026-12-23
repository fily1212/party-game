// Scopre i giochi leggendo le cartelle in src/games e scrive i due registri.
// Aggiungere un gioco = aggiungere una cartella: qui non si tocca nulla.
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', 'src', 'games');
const need = ['meta.ts', 'server.ts', 'Tv.tsx', 'Phone.tsx'];
const ids = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .sort();

for (const id of ids) {
  const missing = need.filter((f) => !existsSync(join(root, id, f)));
  if (missing.length) {
    console.error(`Il gioco "${id}" è incompleto: manca ${missing.join(', ')}`);
    process.exit(1);
  }
}

const head = '// File generato da scripts/gen-registry.mjs: non modificarlo a mano.\n';
const v = (id) => id.replace(/-(.)/g, (_, c) => c.toUpperCase());

writeFileSync(
  join(root, '_registry.server.ts'),
  head +
    "import type { GameMeta } from '@/lib/types';\nimport type { GameFactory } from '@/server/engine';\n" +
    ids.map((id) => `import ${v(id)}Meta from './${id}/meta';\nimport ${v(id)} from './${id}/server';`).join('\n') +
    '\n\nexport const serverGames: Record<string, { meta: GameMeta; create: GameFactory }> = {\n' +
    ids.map((id) => `  '${id}': { meta: ${v(id)}Meta, create: ${v(id)} },`).join('\n') +
    '\n};\n',
);

writeFileSync(
  join(root, '_registry.client.ts'),
  head +
    "import dynamic from 'next/dynamic';\nimport type { ComponentType } from 'react';\nimport type { GameMeta } from '@/lib/types';\nimport type { PhoneProps, TvProps } from '@/lib/props';\n" +
    ids.map((id) => `import ${v(id)}Meta from './${id}/meta';`).join('\n') +
    '\n\nexport const clientGames: Record<string, { meta: GameMeta; Tv: ComponentType<TvProps>; Phone: ComponentType<PhoneProps> }> = {\n' +
    ids
      .map(
        (id) =>
          `  '${id}': {\n    meta: ${v(id)}Meta,\n    Tv: dynamic<TvProps>(() => import('./${id}/Tv'), { ssr: false }),\n    Phone: dynamic<PhoneProps>(() => import('./${id}/Phone'), { ssr: false }),\n  },`,
      )
      .join('\n') +
    '\n};\n',
);
console.log(`Registro aggiornato: ${ids.length} giochi.`);
