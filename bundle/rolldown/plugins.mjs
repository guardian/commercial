import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { minify as minifyHtml } from 'html-minifier-terser';

/**
 * Raw text import of svg files, the equivalent of webpack's `raw-loader`.
 *
 * @returns {import('rolldown').Plugin}
 */
export const svgRaw = () => ({
	name: 'svg-raw',
	transform(_code, id) {
		if (!id.endsWith('.svg')) return;
		return {
			code: `export default ${JSON.stringify(readFileSync(id, 'utf8'))};`,
			map: null,
		};
	},
});

/**
 * Rolldown has no support for webpack's `/* webpackChunkName: "x" *\/` magic
 * comments, so this plugin reads them from dynamic imports and names the
 * resulting chunks, e.g. `import(/* webpackChunkName: "Prebid.js" *\/ './x')`
 * emits `graun.Prebid.js.commercial.js`.
 *
 * Chunks without a magic comment are named by Rolldown after the module they
 * were created for, rather than webpack's numeric ids (`graun.757...`).
 *
 * @returns {{ plugin: import('rolldown').Plugin, chunkName: (chunk: { name: string, facadeModuleId?: string | null, isEntry: boolean, isDynamicEntry: boolean }) => string }}
 */
export const webpackChunkNames = () => {
	/** @type {Map<string, string>} */
	const namesByModuleId = new Map();
	const dynamicImportWithChunkName =
		/import\(\s*\/\*\s*webpackChunkName:\s*["']([^"']+)["']\s*\*\/\s*(['"`])([^'"`]+)\2\s*\)/g;

	return {
		plugin: {
			name: 'webpack-chunk-names',
			async transform(code, id) {
				if (id.includes('node_modules') || !/\.[cm]?[jt]sx?$/.test(id))
					return;
				for (const [, chunkName, , specifier] of code.matchAll(
					dynamicImportWithChunkName,
				)) {
					const resolved = await this.resolve(specifier ?? '', id);
					if (resolved && !resolved.external) {
						namesByModuleId.set(resolved.id, chunkName ?? '');
					}
				}
			},
		},
		chunkName: (chunk) => {
			const explicitName = chunk.facadeModuleId
				? namesByModuleId.get(chunk.facadeModuleId)
				: undefined;
			if (explicitName) return explicitName;
			// Chunks that are not an entry or a dynamic import's target hold code
			// shared between chunks. Rolldown names them after one of their modules,
			// so make it obvious that's all the name tells us.
			return chunk.isEntry || chunk.isDynamicEntry
				? chunk.name
				: `shared-${chunk.name}`;
		},
	};
};

/**
 * Emits the (minified) third party cookie test iframe page, the equivalent of
 * `html-webpack-plugin` in the webpack config.
 *
 * @param {{ template: string, fileName: string }} options
 * @returns {import('rolldown').Plugin}
 */
export const htmlPage = ({ template, fileName }) => ({
	name: 'html-page',
	async buildStart() {
		this.addWatchFile(template);
	},
	async generateBundle() {
		const source = await minifyHtml(readFileSync(template, 'utf8'), {
			collapseWhitespace: true,
			removeComments: true,
			removeRedundantAttributes: true,
			removeScriptTypeAttributes: true,
			removeStyleLinkTypeAttributes: true,
			useShortDoctype: true,
			minifyJS: true,
		});
		this.emitFile({ type: 'asset', fileName, source });
	},
});

/**
 * Writes the commit hash to `<out>/commercial/prout`.
 *
 * @returns {import('rolldown').Plugin}
 */
export const proutFile = () => ({
	name: 'prout-file',
	writeBundle(options) {
		const commitSHA = execSync('git rev-parse HEAD').toString().trim();
		const outputPath = join(options.dir ?? '', 'commercial', 'prout');
		mkdirSync(dirname(outputPath), { recursive: true });
		writeFileSync(
			outputPath,
			`Commercial bundle commit hash: ${commitSHA}`,
		);
	},
});

/**
 * Writes the cloudformation that updates the SSM parameters frontend reads to
 * find the bundle path, to `<out>/../cloudformation/{code,prod}.json`.
 *
 * @returns {import('rolldown').Plugin}
 */
export const updateParameterStore = () => ({
	name: 'update-parameter-store',
	writeBundle(options, bundle) {
		const entry = Object.values(bundle).find(
			(file) => file.type === 'chunk' && file.isEntry,
		);
		if (!entry) {
			throw new Error('Could not find the hashed commercial entry file');
		}
		const hashedFilePath = entry.fileName;

		for (const stage of ['code', 'prod']) {
			const cloudformation = {
				Resources: {
					BundlePath: {
						Type: 'AWS::SSM::Parameter',
						Properties: {
							Name: `/frontend/${stage}/commercial.bundlePath`,
							Type: 'String',
							Value: hashedFilePath,
						},
					},
					// If we're in prod, we also want to update the dev bundle path
					...(stage === 'prod' && {
						DevBundlePath: {
							Type: 'AWS::SSM::Parameter',
							Properties: {
								Name: '/frontend/dev/commercial.bundlePath',
								Type: 'String',
								Value: hashedFilePath,
							},
						},
					}),
				},
			};

			const outputDir = join(options.dir ?? '', '..', 'cloudformation');
			mkdirSync(outputDir, { recursive: true });
			writeFileSync(
				join(outputDir, `${stage}.json`),
				JSON.stringify(cloudformation, null, 2),
			);
		}
	},
});
