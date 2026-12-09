import browserslist from 'browserslist';

/**
 * Maps browserslist browser names to the names understood by oxc/Rolldown's
 * `transform.target` option. Browsers without an equivalent (e.g. `op_mob`,
 * `samsung`, `kaios`) are skipped; their engines are covered by the Chromium
 * based entries that browserslist also includes.
 */
const BROWSER_NAMES = {
	chrome: 'chrome',
	and_chr: 'chrome',
	edge: 'edge',
	firefox: 'firefox',
	and_ff: 'firefox',
	safari: 'safari',
	ios_saf: 'ios',
	opera: 'opera',
};

/**
 * Resolves the project's browserslist config (the `browserslist` field in
 * package.json) to the lowest supported version of each browser,
 * e.g. `['chrome98', 'edge131', 'firefox78', 'safari13.1', 'ios12.2']`.
 *
 * @param {string} path a directory whose browserslist config to resolve
 * @returns {string[]}
 */
export const getBrowserslistTargets = (path) => {
	/** @type {Map<string, number>} */
	const lowest = new Map();
	/** @type {Map<string, string>} */
	const lowestLabel = new Map();

	for (const entry of browserslist(undefined, {
		path: import.meta.dirname,
	})) {
		const [browser, versionRange] = entry.split(' ');
		const name = BROWSER_NAMES[browser ?? ''];
		// ranges are expressed as e.g. `12.2-12.5`, the lowest is what matters
		const version = versionRange?.split('-')[0];
		if (!name || !version || Number.isNaN(parseFloat(version))) continue;

		const current = lowest.get(name);
		if (current === undefined || parseFloat(version) < current) {
			lowest.set(name, parseFloat(version));
			lowestLabel.set(name, version);
		}
	}

	return [...lowestLabel].map(([name, version]) => `${name}${version}`);
};
