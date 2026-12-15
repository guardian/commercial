import { adSizes } from '@guardian/commercial-core/ad-sizes';
import type { SpacefinderRules } from '../spacefinder';
import {
	adSlotContainerSelector,
	bodySelector,
	candidateSelector,
	rightColumnOpponentSelector,
} from './selectors';

/**
 * As estimation of the height of the most viewed island.
 * This appears from desktop breakpoints on the right-hand side.
 * Knowing the height of the element is useful when
 * calculating where to place ads in the right column.
 */
const MOST_VIEWED_HEIGHT = 600;

const hasImages = !!window.guardian.config.page.lightboxImages?.images.length;

const hasVideo = window.guardian.config.page.hasYouTubeAtom;

const isPaidContent = window.guardian.config.page.isPaidContent;

const hasShowcaseMainElement =
	window.guardian.config.page.hasShowcaseMainElement;

const minDistanceBetweenRightRailAds = 500;

const desktopRightRailMinAbove = (isConsentless: boolean) => {
	const base = 1000;

	/**
	 * In special cases, inline2 can overlap the "Most viewed" island, so
	 * we need to make an adjustment to move the inline2 further down the page
	 */
	if (isPaidContent || (!hasImages && !hasVideo) || isConsentless) {
		return base + MOST_VIEWED_HEIGHT;
	}

	if (hasShowcaseMainElement || (!hasImages && hasVideo)) {
		return base + 250;
	}

	return base;
};

export const desktopRightRail = (isConsentless: boolean): SpacefinderRules => ({
	bodySelector,
	candidateSelector,
	minDistanceFromTop: desktopRightRailMinAbove(isConsentless),
	minDistanceFromBottom: 300,
	opponentSelectorRules: {
		[adSlotContainerSelector]: {
			marginBottom: 500,
			marginTop: 500,
		},
		[rightColumnOpponentSelector]: {
			marginBottom: 0,
			marginTop: 600,
		},
	},
	/**
	 * Filter out any candidates that are too close to the last winner
	 * see https://github.com/guardian/commercial/tree/main/docs/spacefinder#avoiding-other-winning-candidates
	 * for more information
	 **/
	filter: (candidate, lastWinner) => {
		if (!lastWinner) {
			return true;
		}

		const largestSizeForSlot = adSizes.halfPage.height;
		const distanceBetweenAds =
			candidate.top - lastWinner.top - largestSizeForSlot;

		return distanceBetweenAds >= minDistanceBetweenRightRailAds;
	},
});

export const interactiveRightRail: SpacefinderRules = {
	bodySelector,
	candidateSelector,
	minDistanceFromTop: 250,
	minDistanceFromBottom: 300,
	opponentSelectorRules: {
		[adSlotContainerSelector]: {
			marginBottom: 500,
			marginTop: 500,
		},
		// we want to be more conservative with ad placement in interactives, anything that isn't a paragraph is an opponent
		[':scope > *:not(p)']: {
			marginBottom: 0,
			marginTop: 600,
		},
	},
	/**
	 * Filter out any candidates that are too close to the last winner
	 * see https://github.com/guardian/commercial/tree/main/docs/spacefinder#avoiding-other-winning-candidates
	 * for more information
	 **/
	filter: (candidate, lastWinner) => {
		if (!lastWinner) {
			return true;
		}
		const largestSizeForSlot = adSizes.halfPage.height;
		const distanceBetweenAds =
			candidate.top - lastWinner.top - largestSizeForSlot;
		return distanceBetweenAds >= minDistanceBetweenRightRailAds;
	},
};
