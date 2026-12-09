import { join } from 'node:path';
import { defineConfig } from 'rolldown';
import { getBrowserslistTargets } from '../scripts/browserslist-targets.mjs';
import pkg from './package.json' with { type: 'json' };

// the lowest version of each browser in the browserslist config, and ES2018,
// the language version `es-check checkBrowser` derives for them: oxc leaves
// syntax such as `catch {}` that every listed browser supports but ES2018 lacks
const targets = ['es2018', ...getBrowserslistTargets(import.meta.dirname)];

/**
 * Builds `@guardian/commercial-core` to a single minified ES module,
 * `dist/index.js`. Declarations are emitted separately by `tsc`
 * (see `build:types`).
 */
export default defineConfig({
	input: join(import.meta.dirname, 'src', 'index.ts'),
	cwd: import.meta.dirname,
	platform: 'browser',
	// dependencies are left for the consumer's bundler to resolve
	external: [
		...Object.keys(pkg.dependencies),
		...Object.keys(pkg.peerDependencies),
	].map((name) => new RegExp(`^${name}(/|$)`)),
	transform: { target: targets },
	output: {
		dir: join(import.meta.dirname, 'dist'),
		cleanDir: true,
		format: 'esm',
		entryFileNames: 'index.js',
		minify: { compress: { target: targets } },
		sourcemap: true,
	},
});
