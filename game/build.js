import { build } from 'esbuild';
import { rmSync } from 'fs';

rmSync('dist', { recursive: true, force: true });

await build({
  entryPoints: { index: 'src/client/index.ts', server: 'src/server/index.ts' },
  outdir: 'dist',
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'node',
  logLevel: 'info',
  watch: process.argv.includes('--watch'),
});
