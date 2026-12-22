import { adSlotContainerClass } from '../../../lib/create-ad-slot';
import type { SpacefinderRules } from '../spacefinder';

type Page = Record<string, unknown>;

type Options = {
	page?: Page;
	tests?: string[];
};

type Rules = (typeof import('.'))['rules'];

const HOLDBACK_CONTROL = 'commercial-spacefinder-mobile-ad-density:holdback';

const HOLDBACK_VARIANT = 'commercial-spacefinder-mobile-ad-density:variant';

/**
 * The original high value sections, which the holdback control group must
 * keep treating as high value (500px on mobile, no desktop heading margin).
 */
const originalHighValueSections = [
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
];

/**
 * Sections added to the high value list later on. They have no desktop heading
 * margin by default, but are not high value for the holdback control group.
 */
const expandedHighValueSections = [
	'commentisfree',
	'football',
	'lifeandstyle',
	'politics',
	'sport',
];

const otherSections = ['news', 'film', 'tv-and-radio', 'culture', 'world'];

const RICH_LINKS_VARIANT = 'commercial-rich-links:variant';

/**
 * The rules read `window.guardian` and AB test state at import time,
 * so each scenario needs a fresh copy of the module.
 */
const loadRules = ({ page = {}, tests = [] }: Options = {}): Rules => {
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

const asInlineRule = (rule: ReturnType<typeof findRule>) => {
	if (rule.isLeftColumnOpponent) {
		throw new Error('Expected an inline rule, got a left column rule');
	}
	return rule;
};

const findRule = (
	rules: SpacefinderRules,
	matcher: (key: string) => boolean,
) => {
	const entry = Object.entries(rules.opponentSelectorRules ?? []).find(
		([key]) => matcher(key),
	);
	if (!entry) throw new Error('No matching opponent selector rule');
	return entry[1];
};

const adSlotContainerRule = (rules: SpacefinderRules) =>
	asInlineRule(findRule(rules, (key) => key === `.${adSlotContainerClass}`));

const desktopHeadingRule = (rules: SpacefinderRules) =>
	asInlineRule(findRule(rules, (key) => key.includes(':scope > h2')));

const leftColumnRule = (rules: SpacefinderRules) =>
	findRule(rules, (key) => key.includes('"richLink"'));

const candidate = (top: number) => ({ top }) as never;

export type { Page };
export {
	adSlotContainerRule,
	asInlineRule,
	candidate,
	desktopHeadingRule,
	expandedHighValueSections,
	findRule,
	HOLDBACK_CONTROL,
	HOLDBACK_VARIANT,
	leftColumnRule,
	loadRules,
	originalHighValueSections,
	otherSections,
	RICH_LINKS_VARIANT,
};
