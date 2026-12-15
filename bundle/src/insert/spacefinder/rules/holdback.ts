import { isUserInTestGroup } from '../../../ab-testing';

/**
 * Holdback for the global 500px mobile inline ad distance rollout.
 *
 * Everyone gets the new default (500px) except users in the `control` group,
 * who keep the original 750px default. 500px in the original high value sections,
 * and no extra desktop heading margin in those sections.
 */
export const isInHoldback = isUserInTestGroup(
	'commercial-spacefinder-mobile-ad-density',
	'control',
);

export const holdbackDefaultMinDistanceBetweenInlineAds = 750;

export const holdbackHighValueMinDistanceBetweenInlineAds = 500;

export const holdbackHighValueSections = [
	'artanddesign',
	'business',
	'commentisfree',
	'environment',
	'football',
	'games',
	'lifeandstyle',
	'money',
	'music',
	'politics',
	'science',
	'sport',
	'stage',
	'travel',
	'wellness',
];
