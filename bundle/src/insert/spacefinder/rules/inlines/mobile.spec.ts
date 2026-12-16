import type { SpacefinderRules } from '../../spacefinder';
import {
	adSlotContainerRule,
	asInlineRule,
	candidate,
	expandedHighValueSections,
	findRule,
	HOLDBACK_CONTROL,
	HOLDBACK_VARIANT,
	leftColumnRule,
	loadRules,
	originalHighValueSections,
	otherSections,
	RICH_LINKS,
} from '../test-utils';

afterEach(() => {
	jest.resetModules();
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

	const expectMinDistanceBetweenAds = (
		rules: SpacefinderRules,
		distance: number,
	) => {
		expect(adSlotContainerRule(rules)).toEqual({
			marginBottom: distance,
			marginTop: distance,
		});

		const filter = rules.filter;
		expect(filter?.(candidate(1000), undefined as never)).toBe(true);
		expect(filter?.(candidate(1000 + distance), candidate(1000))).toBe(
			true,
		);
		expect(filter?.(candidate(1000 + distance - 1), candidate(1000))).toBe(
			false,
		);
	};

	describe.each([
		['everyone outside the holdback', []],
		['the holdback variant', [HOLDBACK_VARIANT]],
		['users in unrelated tests', [RICH_LINKS]],
	])('for %s', (_name, tests) => {
		it.each([
			...originalHighValueSections,
			...expandedHighValueSections,
			...otherSections,
		])('requires 500px between ads in section %s', (section) => {
			const { mobileAndTabletInlines } = loadRules({
				page: { section },
				tests,
			});
			expectMinDistanceBetweenAds(mobileAndTabletInlines, 500);
		});
	});

	describe('for the holdback control', () => {
		it.each(originalHighValueSections)(
			'keeps 500px between ads in original high value section %s',
			(section) => {
				const { mobileAndTabletInlines } = loadRules({
					page: { section },
					tests: [HOLDBACK_CONTROL],
				});
				expectMinDistanceBetweenAds(mobileAndTabletInlines, 500);
			},
		);

		it.each([...expandedHighValueSections, ...otherSections])(
			'keeps the original 750px between ads in section %s',
			(section) => {
				const { mobileAndTabletInlines } = loadRules({
					page: { section },
					tests: [HOLDBACK_CONTROL],
				});
				expectMinDistanceBetweenAds(mobileAndTabletInlines, 750);
			},
		);
	});

	it('uses smaller left column margins in the rich links test', () => {
		expect(
			asInlineRule(leftColumnRule(loadRules().mobileAndTabletInlines))
				.marginTop,
		).toBe(200);
		expect(
			asInlineRule(
				leftColumnRule(
					loadRules({ tests: [RICH_LINKS] }).mobileAndTabletInlines,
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
