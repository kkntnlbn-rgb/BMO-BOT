// Bundles the panel; only the bare `remotion` import is swapped for shim.ts (its staticFile serves the panel's files).
import {build} from '../../meraki/node_modules/esbuild/lib/main.js';
import path from 'node:path';
const shim = path.resolve('shim.ts');
await build({
  entryPoints: ['main.tsx'], bundle: true, outfile: 'dist/app.js', format: 'iife', target: 'es2020', jsx: 'automatic',
  define: {'process.env.NODE_ENV': '"production"'}, minifySyntax: true, logLevel: 'warning',
  plugins: [{name: 'remotion-shim', setup(b) { b.onResolve({filter: /^remotion$/}, (a) => (a.importer === shim ? undefined : {path: shim})); }}],
});
