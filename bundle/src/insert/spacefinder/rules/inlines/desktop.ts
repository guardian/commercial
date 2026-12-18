import type {
	OpponentSelectorRules,
	SpacefinderRules,
} from '../../spacefinder';
import { holdbackHighValueSections, isInHoldback } from '../holdback';
import {
	adSlotContainerSelector,
	bodySelector,
	candidateSelector,
	headingSelector,
	inlineFullWidthOpponentSelector,
	inlineOpponentSelector,
	leftColumnOpponentSelector,
	rightColumnOpponentSelector,
} from '../selectors';
import { isInRichLinkTest } from './rich-link-test';

const { isImmersive, section: currentSection } = window.guardian.config.page;

/**
 * Sections that historically had no extra margin above headings.
 * Kept separate from the mobile ad density mechanism so that desktop
 * behaviour is unaffected by changes to it.
 */
const currentSectionsWithoutHeadingMargin = [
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

// The holdback keeps the original high value sections' behaviour
const sectionsWithoutHeadingMargin = isInHoldback
	? holdbackHighValueSections
	: currentSectionsWithoutHeadingMargin;

const hasHeadingMargin = !sectionsWithoutHeadingMargin.includes(currentSection);

const inline1OpponentSelectorRules: OpponentSelectorRules = {
	[headingSelector]: {
		marginBottom: 150, // don't place ads right after a heading
		marginTop: hasHeadingMargin ? 190 : 0,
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
export const desktopInline1: SpacefinderRules = {
	bodySelector,
	candidateSelector,
	minDistanceFromTop: isImmersive ? 700 : 300,
	minDistanceFromBottom: 300,
	opponentSelectorRules: inline1OpponentSelectorRules,
};

/**
 * Spacefinder rules for the inline1 advert from the leftCol breakpoint
 */
export const leftColInline1: SpacefinderRules = {
	...desktopInline1,
	opponentSelectorRules: {
		...inline1OpponentSelectorRules,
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
