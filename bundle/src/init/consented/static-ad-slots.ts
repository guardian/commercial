import type { SizeMapping } from '@guardian/commercial-core/ad-sizes';
import { adSizes, createAdSize } from '@guardian/commercial-core/ad-sizes';
import { isInUsa } from '@guardian/commercial-core/geo/geo-utils';
import { isNonNullable, log } from '@guardian/libs';
import { isUserInTestGroup } from '../../ab-testing';
import { createAdvert } from '../../define/create-advert';
import { displayAds } from '../../display/display-ads';
import { displayLazyAds } from '../../display/display-lazy-ads';
import { isAdFree } from '../../lib/ad-free';
import { getCurrentBreakpoint } from '../../lib/detect/detect-breakpoint';
import { dfpEnv } from '../../lib/dfp/dfp-env';
import { queueAdvert } from '../../lib/dfp/queue-advert';
import { setupPrebidOnce } from './prepare-prebid';
import { removeDisabledSlots } from './remove-slots';

const decideAdditionalSizes = (adSlot: HTMLElement): SizeMapping => {
	const { contentType } = window.guardian.config.page;
	const { name } = adSlot.dataset;
	const isInArticleEndHeaderBiddingTest = isUserInTestGroup(
		'commercial-article-end-header-bidding',
		'variant',
	);

	if (contentType === 'Gallery' && name?.includes('inline')) {
		return {
			desktop: [adSizes.billboard, createAdSize(900, 250)],
		};
	}

	if (contentType === 'LiveBlog' && name?.includes('inline')) {
		return name === 'inline1'
			? {
					mobile: [adSizes.outstreamOzone],
					phablet: [
						adSizes.outstreamOzone,
						adSizes.outstreamDesktop,
						adSizes.outstreamGoogleDesktop,
					],
					desktop: [
						adSizes.outstreamOzone,
						adSizes.outstreamDesktop,
						adSizes.outstreamGoogleDesktop,
					],
				}
			: {
					phablet: [
						adSizes.outstreamDesktop,
						adSizes.outstreamGoogleDesktop,
					],
					desktop: [
						adSizes.outstreamDesktop,
						adSizes.outstreamGoogleDesktop,
					],
				};
	}

	if (
		name === 'article-end' &&
		isInUsa() &&
		isInArticleEndHeaderBiddingTest
	) {
		return {
			mobile: [adSizes.mpu],
		};
	}

	return {};
};
const hasRightContainerOverlap = (): boolean => {
	const elementsThatCanAppearInRightColumn =
		':scope > [data-spacefinder-role="immersive"], [data-spacefinder-role="fullWidth"], [data-spacefinder-role="nested"] > [data-spacefinder-role="fullWidth"]';
	const articleBody = document.querySelector(
		'.article-body-commercial-selector',
	);
	if (!articleBody) {
		return false;
	}

	const candidateElements = Array.from(
		articleBody.querySelectorAll(elementsThatCanAppearInRightColumn),
	);
	const candidateRects = candidateElements.map((candidate) =>
		candidate.getBoundingClientRect(),
	);

	const mostViewedAndAdContainer = document.querySelector(
		'[data-container="most-viewed-right-container"]',
	);
	const mostViewedAndAdContainerWithRect =
		mostViewedAndAdContainer?.getBoundingClientRect();

	if (!mostViewedAndAdContainerWithRect) return false;

	const hasOverlap = candidateRects.some((candidateRect) => {
		const overlapsVertically =
			candidateRect.top <= mostViewedAndAdContainerWithRect.bottom &&
			candidateRect.bottom > mostViewedAndAdContainerWithRect.top;
		const reachesContainerLeft =
			candidateRect.right >= mostViewedAndAdContainerWithRect.left;

		return overlapsVertically && reachesContainerLeft;
	});

	return hasOverlap;
};

/**
 * Static ad slots that were rendered on the page by the server are collected here.
 *
 * For dynamic ad slots that are created at runtime, see:
 *  - article-body-adverts
 *  - high-merch
 */
const fillStaticAdvertSlots = async (): Promise<void> => {
	// This module has the following strict dependencies. These dependencies must be
	// fulfilled before this function can execute reliably. The bootstrap
	// initiates these dependencies, to speed up the init process. Bootstrap also captures the module performance.
	const dependencies: Array<Promise<void>> = [removeDisabledSlots()];

	await Promise.all(dependencies);

	// Prebid might not load if it does not have consent
	// TODO: use Promise.allSettled, once we have Node 12
	await setupPrebidOnce().catch((reason) =>
		log('commercial', 'could not load Prebid.js', reason),
	);

	// Quit if ad-free
	if (isAdFree()) {
		return Promise.resolve();
	}

	const isDCRMobile =
		window.guardian.config.isDotcomRendering &&
		getCurrentBreakpoint() === 'mobile';

	// Get all ad slots
	const adverts = [
		...document.querySelectorAll<HTMLElement>(dfpEnv.adSlotSelector),
	]
		.filter((adSlot) => !dfpEnv.adverts.has(adSlot.id))
		// TODO: find cleaner workaround
		// we need to not init top-above-nav on mobile view in DCR
		// as the DOM element needs to be removed and replaced to be inline
		// refer to: 3562dc07-78e9-4507-b922-78b979d4c5cb
		.filter(
			(adSlot) => !(isDCRMobile && adSlot.id === 'dfp-ad--top-above-nav'),
		)
		.filter((adSlot) => {
			if (isDCRMobile || adSlot.id !== 'dfp-ad--right') {
				return true;
			}
			return !hasRightContainerOverlap();
		})
		.map((adSlot) => {
			const additionalSizes = decideAdditionalSizes(adSlot);
			return createAdvert(adSlot, additionalSizes);
		})
		.filter(isNonNullable);

	for (const advert of adverts) {
		dfpEnv.adverts.set(advert.id, advert);
	}

	adverts.forEach(queueAdvert);
	if (dfpEnv.shouldLazyLoad()) {
		displayLazyAds();
	} else {
		displayAds();
	}
};

export { fillStaticAdvertSlots };
