import { adSlotContainerClass } from '../../../lib/create-ad-slot';
import type { SpacefinderRules } from '../spacefinder';

type Page = Record<string, unknown>;

type Options = {
	page?: Page;
	tests?: string[];
	inAuOrNz?: boolean;
};

type Rules = (typeof import('.'))['rules'];

const SET2 = 'commercial-spacefinder-highvalue-sections-set2:variant';
const AU_NZ = 'commercial-spacefinder-highvalue-sections-aus-nz:variant';
const RICH_LINKS = 'commercial-rich-links:variant';

/**
 * The rules read `window.guardian` and AB test state at import time,
 * so each scenario needs a fresh copy of the module.
 */
const loadRules = ({
	page = {},
	tests = [],
	inAuOrNz = false,
}: Options = {}): Rules => {
	window.guardian = {
		config: { page: { section: 'news', ...page } },
	} as unknown as typeof window.guardian;

	let rules: Rules | undefined;
	jest.isolateModules(() => {
		jest.doMock('../../../ab-testing', () => ({
			isUserInTestGroup: (testId: string, variantId: string) =>
				tests.includes(`${testId}:${variantId}`),
		}));
		jest.doMock('@guardian/commercial-core/geo/geo-utils', () => ({
			isInAuOrNz: () => inAuOrNz,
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

describe('spacefinder rules', () => {
	afterEach(() => {
		jest.resetModules();
	});

	it('exposes the expected rule sets', () => {
		expect(Object.keys(loadRules()).sort()).toEqual([
			'desktopInline1',
			'desktopRightRail',
			'interactiveRightRail',
			'leftColInline1',
			'mobileAndTabletInlines',
		]);
	});

	describe('desktopInline1', () => {
		it('has the expected base rules', () => {
			const { desktopInline1 } = loadRules();
			expect(desktopInline1).toMatchObject({
				bodySelector: '.article-body-commercial-selector',
				candidateSelector:
					':scope > p, [data-spacefinder-role="nested"] > p',
				minDistanceFromTop: 300,
				minDistanceFromBottom: 300,
			});
		});

		it('requires more space above the first inline on immersive articles', () => {
			const { desktopInline1 } = loadRules({
				page: { isImmersive: true },
			});
			expect(desktopInline1.minDistanceFromTop).toBe(700);
		});

		it.each(['business', 'sport', 'games', 'commentisfree'])(
			'has no heading marginTop in original high value section %s',
			(section) => {
				const { desktopInline1 } = loadRules({ page: { section } });
				expect(desktopHeadingRule(desktopInline1)).toEqual({
					marginBottom: 150,
					marginTop: 0,
				});
			},
		);

		it.each(['news', 'film', 'tv-and-radio'])(
			'has a 190 heading marginTop in other section %s',
			(section) => {
				const { desktopInline1 } = loadRules({ page: { section } });
				expect(desktopHeadingRule(desktopInline1)).toEqual({
					marginBottom: 150,
					marginTop: 190,
				});
			},
		);

		it('is not affected by the expanded high value section tests', () => {
			const set2 = loadRules({
				page: { section: 'film' },
				tests: [SET2],
			});
			expect(desktopHeadingRule(set2.desktopInline1).marginTop).toBe(190);

			const auNz = loadRules({
				page: { section: 'film' },
				tests: [AU_NZ],
				inAuOrNz: true,
			});
			expect(desktopHeadingRule(auNz.desktopInline1).marginTop).toBe(190);
		});

		it('uses fixed margins for left column content', () => {
			const { desktopInline1 } = loadRules();
			expect(leftColumnRule(desktopInline1)).toEqual({
				marginBottom: 50,
				marginTop: 100,
			});
		});
	});

	describe('leftColInline1', () => {
		it('matches desktopInline1 outside the rich links test', () => {
			const { desktopInline1, leftColInline1 } = loadRules();
			expect(leftColInline1).toEqual(desktopInline1);
		});

		it('treats left column content as a left column opponent in the rich links test', () => {
			const { leftColInline1 } = loadRules({ tests: [RICH_LINKS] });
			expect(leftColumnRule(leftColInline1)).toEqual({
				isLeftColumnOpponent: true,
				distanceBetweenTops: 100,
			});
		});
	});

	describe('mobileAndTabletInlines', () => {
		it('has the expected base rules', () => {
			const { mobileAndTabletInlines } = loadRules();
			expect(mobileAndTabletInlines).toMatchObject({
				bodySelector: '.article-body-commercial-selector',
				minDistanceFromTop: 200,
				minDistanceFromBottom: 200,
			});
			expect(mobileAndTabletInlines.candidateSelector).toContain(
				':scope > h2',
			);
		});

		it('keeps ads away from headings', () => {
			const { mobileAndTabletInlines } = loadRules();
			expect(
				findRule(mobileAndTabletInlines, (key) =>
					key.includes('NumberedTitleBlockElement'),
				),
			).toEqual({ marginBottom: 100, marginTop: 0 });
		});

		describe.each([
			['news', 750, []],
			['business', 500, []],
			['sport', 500, []],
			// Set 2 test sections are only high value for variant users outside AU/NZ
			['film', 750, []],
			['film', 500, [SET2]],
			['film', 750, [AU_NZ]],
			['news', 750, [SET2]],
		])('in section %s with tests %j', (section, distance, tests) => {
			it(`requires ${distance}px between ads`, () => {
				const { mobileAndTabletInlines } = loadRules({
					page: { section },
					tests,
				});
				expect(adSlotContainerRule(mobileAndTabletInlines)).toEqual({
					marginBottom: distance,
					marginTop: distance,
				});

				const filter = mobileAndTabletInlines.filter;
				expect(filter?.(candidate(1000), undefined as never)).toBe(
					true,
				);
				expect(
					filter?.(candidate(1000 + distance), candidate(1000)),
				).toBe(true);
				expect(
					filter?.(candidate(1000 + distance - 1), candidate(1000)),
				).toBe(false);
			});
		});

		it('uses the AU/NZ high value sections for variant users in AU/NZ', () => {
			const inAuNz = loadRules({
				page: { section: 'film' },
				tests: [AU_NZ],
				inAuOrNz: true,
			});
			expect(
				adSlotContainerRule(inAuNz.mobileAndTabletInlines).marginTop,
			).toBe(500);

			const set2InAuNz = loadRules({
				page: { section: 'film' },
				tests: [SET2],
				inAuOrNz: true,
			});
			expect(
				adSlotContainerRule(set2InAuNz.mobileAndTabletInlines)
					.marginTop,
			).toBe(750);
		});

		it('uses smaller left column margins in the rich links test', () => {
			expect(
				asInlineRule(leftColumnRule(loadRules().mobileAndTabletInlines))
					.marginTop,
			).toBe(200);
			expect(
				asInlineRule(
					leftColumnRule(
						loadRules({ tests: [RICH_LINKS] })
							.mobileAndTabletInlines,
					),
				).marginTop,
			).toBe(100);
		});

		it('only adds horizontal rule margins for interactives', () => {
			const hasHorizontalRule = (rules: SpacefinderRules) =>
				Object.keys(rules.opponentSelectorRules ?? []).some((key) =>
					key.includes(':scope > hr'),
				);

			expect(hasHorizontalRule(loadRules().mobileAndTabletInlines)).toBe(
				false,
			);

			const { mobileAndTabletInlines } = loadRules({
				page: { contentType: 'Interactive' },
			});
			expect(hasHorizontalRule(mobileAndTabletInlines)).toBe(true);
			expect(
				findRule(mobileAndTabletInlines, (key) =>
					key.includes(':scope > hr'),
				),
			).toEqual({ marginBottom: 150, marginTop: 150 });
		});
	});

	describe('desktopRightRail', () => {
		const withImages = {
			lightboxImages: { images: [{}] },
		};

		it.each<[string, Page, boolean, number]>([
			['images and no special cases', withImages, false, 1000],
			['consentless', withImages, true, 1600],
			[
				'paid content',
				{ ...withImages, isPaidContent: true },
				false,
				1600,
			],
			['no images and no video', {}, false, 1600],
			[
				'showcase main element',
				{ ...withImages, hasShowcaseMainElement: true },
				false,
				1250,
			],
			['video but no images', { hasYouTubeAtom: true }, false, 1250],
		])('%s', (_name, page, isConsentless, expected) => {
			const { desktopRightRail } = loadRules({ page });
			expect(desktopRightRail(isConsentless).minDistanceFromTop).toBe(
				expected,
			);
		});

		it('has the expected base rules', () => {
			const rail = loadRules().desktopRightRail(false);
			expect(rail).toMatchObject({
				bodySelector: '.article-body-commercial-selector',
				minDistanceFromBottom: 300,
			});
			expect(adSlotContainerRule(rail)).toEqual({
				marginBottom: 500,
				marginTop: 500,
			});
			expect(
				findRule(rail, (key) => key.includes('"immersive"')),
			).toEqual({ marginBottom: 0, marginTop: 600 });
		});

		it('requires 500px beyond a half page ad between winners', () => {
			const { filter } = loadRules().desktopRightRail(false);
			expect(filter?.(candidate(0), undefined as never)).toBe(true);
			expect(filter?.(candidate(1100), candidate(0))).toBe(true);
			expect(filter?.(candidate(1099), candidate(0))).toBe(false);
		});
	});

	describe('interactiveRightRail', () => {
		it('has the expected base rules', () => {
			const { interactiveRightRail } = loadRules();
			expect(interactiveRightRail).toMatchObject({
				minDistanceFromTop: 250,
				minDistanceFromBottom: 300,
			});
			expect(
				findRule(interactiveRightRail, (key) =>
					key.includes('*:not(p)'),
				),
			).toEqual({ marginBottom: 0, marginTop: 600 });
		});

		it('requires 500px beyond a half page ad between winners', () => {
			const { filter } = loadRules().interactiveRightRail;
			expect(filter?.(candidate(0), undefined as never)).toBe(true);
			expect(filter?.(candidate(1100), candidate(0))).toBe(true);
			expect(filter?.(candidate(1099), candidate(0))).toBe(false);
		});
	});
});
