import { adSlotContainerClass } from '../../../lib/create-ad-slot';
import type { SpacefinderRules } from '../spacefinder';

type Page = Record<string, unknown>;

type Options = {
	page?: Page;
	tests?: string[];
};

type Rules = (typeof import('.'))['rules'];

export type { Page };

export const HOLDBACK_CONTROL =
	'commercial-spacefinder-mobile-ad-density:control';

export const HOLDBACK_VARIANT =
	'commercial-spacefinder-mobile-ad-density:variant';

/**
 * The original high value sections, which the holdback control group must
 * keep treating as high value (500px on mobile, no desktop heading margin).
 */
export const originalHighValueSections = [
	'business',
	'environment',
	'music',
	'money',
	'artanddesign',
	'science',
	'stage',
	'travel',
	'wellness',
	'games',
	'commentisfree',
	'football',
	'lifeandstyle',
	'politics',
	'sport',
];

export const otherSections = [
	'news',
	'film',
	'tv-and-radio',
	'culture',
	'world',
];

export const RICH_LINKS = 'commercial-rich-links:variant';

/**
 * The rules read `window.guardian` and AB test state at import time,
 * so each scenario needs a fresh copy of the module.
 */
export const loadRules = ({ page = {}, tests = [] }: Options = {}): Rules => {
	window.guardian = {
		config: { page: { section: 'news', ...page } },
	} as unknown as typeof window.guardian;

	let rules: Rules | undefined;
	jest.isolateModules(() => {
		jest.doMock('../../../ab-testing', () => ({
			isUserInTestGroup: (testId: string, variantId: string) =>
				tests.includes(`${testId}:${variantId}`),
		}));
		// eslint-disable-next-line @typescript-eslint/no-require-imports -- isolated import
		rules = (require('.') as { rules: Rules }).rules;
	});
	if (!rules) throw new Error('rules failed to load');
	return rules;
};

export const asInlineRule = (rule: ReturnType<typeof findRule>) => {
	if (rule.isLeftColumnOpponent) {
		throw new Error('Expected an inline rule, got a left column rule');
	}
	return rule;
};

export const findRule = (
	rules: SpacefinderRules,
	matcher: (key: string) => boolean,
) => {
	const entry = Object.entries(rules.opponentSelectorRules ?? []).find(
		([key]) => matcher(key),
	);
	if (!entry) throw new Error('No matching opponent selector rule');
	return entry[1];
};

export const adSlotContainerRule = (rules: SpacefinderRules) =>
	asInlineRule(findRule(rules, (key) => key === `.${adSlotContainerClass}`));

export const desktopHeadingRule = (rules: SpacefinderRules) =>
	asInlineRule(findRule(rules, (key) => key.includes(':scope > h2')));

export const leftColumnRule = (rules: SpacefinderRules) =>
	findRule(rules, (key) => key.includes('"richLink"'));

export const candidate = (top: number) => ({ top }) as never;
