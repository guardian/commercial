import {
	desktopHeadingRule,
	expandedHighValueSections,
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

	describe.each([
		[
			'everyone outside the holdback',
			[],
			[...originalHighValueSections, ...expandedHighValueSections],
			otherSections,
		],
		[
			'the holdback variant',
			[HOLDBACK_VARIANT],
			[...originalHighValueSections, ...expandedHighValueSections],
			otherSections,
		],
		[
			'the holdback control',
			[HOLDBACK_CONTROL],
			originalHighValueSections,
			[...expandedHighValueSections, ...otherSections],
		],
	])('for %s', (_name, tests, sectionsWithoutMargin, sectionsWithMargin) => {
		it.each(sectionsWithoutMargin)(
			'has no heading marginTop in section %s',
			(section) => {
				const { desktopInline1 } = loadRules({
					page: { section },
					tests,
				});
				expect(desktopHeadingRule(desktopInline1)).toEqual({
					marginBottom: 150,
					marginTop: 0,
				});
			},
		);

		it.each(sectionsWithMargin)(
			'has a 190 heading marginTop in section %s',
			(section) => {
				const { desktopInline1 } = loadRules({
					page: { section },
					tests,
				});
				expect(desktopHeadingRule(desktopInline1)).toEqual({
					marginBottom: 150,
					marginTop: 190,
				});
			},
		);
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
