import { execSync } from 'node:child_process';
import { join } from 'node:path';
import {
	htmlPage,
	proutFile,
	svgRaw,
	updateParameterStore,
	webpackChunkNames,
} from './rolldown/plugins.mjs';
import { getBrowserslistTargets } from '../scripts/browserslist-targets.mjs';

const gitCommitSHA = () => {
	try {
		return execSync('git rev-parse HEAD').toString().trim();
	} catch (_) {
		return;
	}
};

/**
 * Shared Rolldown config for the commercial bundle.
 *
 * - `prod`: hashed, minified artifacts for deployment, plus the cloudformation
 *   and prout files riff-raff needs.
 * - `dev`: unhashed, un-minified output with inline source maps, for `pnpm serve`.
 *
 * @param {{ mode: 'dev' | 'prod' }} options
 * @returns {import('rolldown').RolldownOptions}
 */
export const createConfig = ({ mode }) => {
	// the lowest version of each browser in the browserslist config
	const targets = getBrowserslistTargets(import.meta.dirname);
	const isProd = mode === 'prod';
	const chunkNames = webpackChunkNames();

	// Each file lives in its own content hashed directory, as before, e.g.
	// commercial/<20 char hash>/graun.standalone.commercial.js
	const prefix = isProd
		? (process.env.BUNDLE_PREFIX ?? 'commercial/[hash:20]/')
		: '';

	return {
		input: {
			standalone: join(import.meta.dirname, 'src', 'commercial.ts'),
		},
		cwd: import.meta.dirname,
		platform: 'browser',
		resolve: {
			// modules in src can be imported without a relative path,
			// e.g. `import { x } from 'lib/y'`
			modules: [join(import.meta.dirname, 'src'), 'node_modules'],
			extensions: ['.ts', '.tsx', '.js', '.mjs'],
			alias: {
				svgs: join(import.meta.dirname, 'static', 'svg'),
				lodash: 'lodash-es',
				'@guardian/commercial-core': join(
					import.meta.dirname,
					'..',
					'core',
					'src',
				),
				// prebid alias, keep in sync with tsconfig.json paths and jest.config.js
				'prebid.js/dist': join(
					import.meta.dirname,
					'node_modules',
					'prebid.js',
					'dist',
					'src',
				),
			},
		},
		transform: {
			target: targets,
			define: {
				'process.env.NODE_ENV': JSON.stringify(
					isProd ? 'production' : 'development',
				),
				'process.env.COMMIT_SHA': JSON.stringify(gitCommitSHA()),
				'process.env.SDC_URL': process.env.SDC_URL
					? JSON.stringify(process.env.SDC_URL)
					: 'undefined',
				// Used for logging, a chunk's location is relative to the module
				// that imports it so there is no longer a webpack public path
				__webpack_public_path__: 'new URL(".", import.meta.url).href',
			},
		},
		checks: { circularDependency: true },
		onLog(level, log, defaultHandler) {
			if (log.code === 'CIRCULAR_DEPENDENCY') {
				// Circular dependencies in node_modules (e.g. prebid) are ignored,
				// circular dependencies in our own code fail the build
				if (log.ids?.some((id) => id.includes('node_modules'))) return;
				throw new Error(log.message);
			}
			defaultHandler(level, log);
		},
		plugins: [
			svgRaw(),
			chunkNames.plugin,
			htmlPage({
				template: join(
					import.meta.dirname,
					'static',
					'tpc-test-iframe',
					'v2',
					'index.html',
				),
				fileName: `commercial/tpc-test/v2/index.html`,
			}),
			...(isProd ? [proutFile(), updateParameterStore()] : []),
		],
		output: {
			dir: isProd
				? join(import.meta.dirname, 'dist', 'prod', 'artifacts')
				: join(import.meta.dirname, 'dist', 'bundle', 'dev'),
			cleanDir: true,
			format: 'esm',
			minify: isProd,
			sourcemap: isProd ? true : 'inline',
			hashCharacters: 'hex',
			entryFileNames: `${prefix}graun.standalone.commercial.js`,
			chunkFileNames: (chunk) =>
				`${prefix}graun.${chunkNames.chunkName(chunk)}.commercial.js`,
		},
	};
};

export default createConfig({ mode: 'prod' });
