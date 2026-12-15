import { isUserInTestGroup } from '../../../ab-testing';
import type { OpponentSelectorRules, SpacefinderRules } from '../spacefinder';
import { minDistanceBetweenInlineAds } from './increased-ad-density';
import {
	adSlotContainerSelector,
	bodySelector,
	candidateSelector,
	headingSelector,
	horizontalRuleSelector,
	inlineFullWidthOpponentSelector,
	inlineOpponentSelector,
	leftColumnOpponentSelector,
	rightColumnOpponentSelector,
} from './selectors';

const isInRichLinkTest = isUserInTestGroup('commercial-rich-links', 'variant');

const isImmersive = window.guardian.config.page.isImmersive;

const isInteractive = window.guardian.config.page.contentType === 'Interactive';

/**
 * Sections that historically had no extra margin above headings.
 * Kept separate from the mobile ad density mechanism so that desktop
 * behaviour is unaffected by changes to it.
 */
const sectionsWithoutDesktopHeadingMargin = [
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

const hasDesktopHeadingMargin = !sectionsWithoutDesktopHeadingMargin.includes(
	window.guardian.config.page.section,
);

const desktopInline1OpponentSelectorRules: OpponentSelectorRules = {
	[headingSelector]: {
		marginBottom: 150, // don't place ads right after a heading
		marginTop: hasDesktopHeadingMargin ? 190 : 0,
	},
	[adSlotContainerSelector]: {
		marginBottom: 500,
		marginTop: 500,
	},
	[inlineOpponentSelector]: {
		marginBottom: 35,
		marginTop: 200,
	},
	[inlineFullWidthOpponentSelector]: {
		marginBottom: 200,
		marginTop: 200,
	},
	// At the desktop breakpoint, this content is rendered inline, but
	// does not take up the full width. It is floated to the left.
	[leftColumnOpponentSelector]: {
		marginBottom: 50,
		marginTop: 100,
	},
	[rightColumnOpponentSelector]: {
		marginBottom: 0,
		marginTop: 150,
	},
	['[data-spacefinder-role="supporting"]']: {
		marginBottom: 0,
		marginTop: 100,
	},
};

/**
 * Spacefinder rules for the inline1 advert between the desktop and the leftCol breakpoint.
 */
const desktopInline1: SpacefinderRules = {
	bodySelector,
	candidateSelector,
	minDistanceFromTop: isImmersive ? 700 : 300,
	minDistanceFromBottom: 300,
	opponentSelectorRules: desktopInline1OpponentSelectorRules,
};

/**
 * Spacefinder rules for the inline1 advert from the leftCol breakpoint
 */
const leftColInline1: SpacefinderRules = {
	...desktopInline1,
	opponentSelectorRules: {
		...desktopInline1OpponentSelectorRules,
		...(isInRichLinkTest
			? {
					[leftColumnOpponentSelector]: {
						isLeftColumnOpponent: true,
						distanceBetweenTops: 100,
					},
				}
			: {}),
	},
};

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

const mobileAndTabletInlines: SpacefinderRules = {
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

export { desktopInline1, leftColInline1, mobileAndTabletInlines };
