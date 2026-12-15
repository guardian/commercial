import type {
	OpponentSelectorRules,
	SpacefinderRules,
} from '../../spacefinder';
import { minDistanceBetweenInlineAds } from '../increased-ad-density';
import {
	adSlotContainerSelector,
	bodySelector,
	headingSelector,
	horizontalRuleSelector,
	inlineFullWidthOpponentSelector,
	inlineOpponentSelector,
	leftColumnOpponentSelector,
	rightColumnOpponentSelector,
} from '../selectors';
import { isInRichLinkTest } from './rich-link-test';

const isInteractive = window.guardian.config.page.contentType === 'Interactive';

const mobileMinDistanceFromArticleTop = 200;

const mobileCandidateSelector =
	':scope > p, :scope > h2, :scope > [data-spacefinder-type$="NumberedTitleBlockElement"], [data-spacefinder-role="nested"] > p';

const mobileHeadingSelector = `${headingSelector}, :scope > [data-spacefinder-type$="NumberedTitleBlockElement"]`;

const mobileOpponentSelectorRules: OpponentSelectorRules = {
	[mobileHeadingSelector]: {
		marginBottom: 100, // don't place ads right after a heading
		marginTop: 0,
	},
	[adSlotContainerSelector]: {
		marginBottom: minDistanceBetweenInlineAds,
		marginTop: minDistanceBetweenInlineAds,
	},
	[inlineOpponentSelector]: {
		marginBottom: 35,
		marginTop: 200,
		/**
		 * Usually we don't want an ad right before videos, embeds and atoms etc. so that we don't break up
		 * related content too much. But if we have a heading above, anything above the heading won't be related
		 * to the current content, so we can place an ad there.
		 */
		bypassMinTop: 'h2,[data-spacefinder-type$="NumberedTitleBlockElement"]',
	},
	/**
	 * Left column content isn't full width, so has less visual weight than other inline content.
	 */
	[leftColumnOpponentSelector]: {
		marginBottom: 35,
		marginTop: isInRichLinkTest ? 100 : 200,
	},
	[inlineFullWidthOpponentSelector]: {
		marginBottom: 200,
		marginTop: 200,
	},
	[rightColumnOpponentSelector]: {
		marginBottom: 35,
		marginTop: 200,
		/**
		 * Usually we don't want an ad right before videos, embeds and atoms etc. so that we don't break up
		 * related content too much. But if we have a heading above, anything above the heading won't be related
		 * to the current content, so we can place an ad there.
		 */
		bypassMinTop: 'h2,[data-spacefinder-type$="NumberedTitleBlockElement"]',
	},
};

const interactiveMobileOpponentSelectorRules: OpponentSelectorRules = {
	...mobileOpponentSelectorRules,
	// Ensure a reasonable gap around horizontal rules
	[horizontalRuleSelector]: {
		marginBottom: 150,
		marginTop: 150,
	},
};

export const mobileAndTabletInlines: SpacefinderRules = {
	bodySelector,
	candidateSelector: mobileCandidateSelector,
	minDistanceFromTop: mobileMinDistanceFromArticleTop,
	minDistanceFromBottom: 200,
	opponentSelectorRules: isInteractive
		? interactiveMobileOpponentSelectorRules
		: mobileOpponentSelectorRules,
	/**
	 * Filter out any candidates that are too close to the last winner
	 * see https://github.com/guardian/commercial/tree/main/docs/spacefinder#avoiding-other-winning-candidates
	 * for more information
	 **/
	filter: (candidate, lastWinner) => {
		if (!lastWinner) {
			return true;
		}

		const distanceBetweenAds = candidate.top - lastWinner.top;

		return distanceBetweenAds >= minDistanceBetweenInlineAds;
	},
};
