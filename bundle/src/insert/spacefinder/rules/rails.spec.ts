import type { Page } from './test-utils';
import {
	adSlotContainerRule,
	candidate,
	findRule,
	loadRules,
} from './test-utils';

afterEach(() => {
	jest.resetModules();
});

describe('desktopRightRail', () => {
	const withImages = {
		lightboxImages: { images: [{}] },
	};

	it.each<[string, Page, boolean, number]>([
		['images and no special cases', withImages, false, 1000],
		['consentless', withImages, true, 1600],
		['paid content', { ...withImages, isPaidContent: true }, false, 1600],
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
		expect(findRule(rail, (key) => key.includes('"immersive"'))).toEqual({
			marginBottom: 0,
			marginTop: 600,
		});
	});

	it('requires 500px beyond a half page ad (600px) between winners', () => {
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
			findRule(interactiveRightRail, (key) => key.includes('*:not(p)')),
		).toEqual({ marginBottom: 0, marginTop: 600 });
	});

	it('requires 500px beyond a half page ad between winners', () => {
		const { filter } = loadRules().interactiveRightRail;
		expect(filter?.(candidate(0), undefined as never)).toBe(true);
		expect(filter?.(candidate(1100), candidate(0))).toBe(true);
		expect(filter?.(candidate(1099), candidate(0))).toBe(false);
	});
});
