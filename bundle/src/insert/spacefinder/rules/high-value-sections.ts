import { isInAuOrNz } from '@guardian/commercial-core/geo/geo-utils';
import { isUserInTestGroup } from '../../../ab-testing';

const isInHighValueSectionsSet2Variant = isUserInTestGroup(
	'commercial-spacefinder-highvalue-sections-set2',
	'variant',
);

const isInHighValueSectionsAusAndNzVariant = isUserInTestGroup(
	'commercial-spacefinder-highvalue-sections-aus-nz',
	'variant',
);

const isEligibleForHighValueSectionsSet2 =
	isInHighValueSectionsSet2Variant && !isInAuOrNz();

const isEligibleForHighValueSectionsAusAndNz =
	isInHighValueSectionsAusAndNzVariant && isInAuOrNz();

const originalHighValueSections = [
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

const AusAndNzSections = [
	'global-development',
	'media',
	'society',
	'books',
	'technology',
	'news',
	'tv-and-radio',
	'australia-news',
	'food',
	'uk-news',
	'film',
	'law',
	'world',
	'education',
	'us-news',
	'culture',
	'fashion',
	'profile',
	'tone',
];

const highValueSections = [
	...originalHighValueSections,
	...(isEligibleForHighValueSectionsSet2
		? ['tv-and-radio', 'film', 'society', 'culture', 'food']
		: []),
	...(isEligibleForHighValueSectionsAusAndNz ? AusAndNzSections : []),
];

export const isInHighValueSections = highValueSections.includes(
	window.guardian.config.page.section,
);

// desktop only — excludes test sections so variant doesn't affect heading margins
export const isInOriginalHighValueSections = originalHighValueSections.includes(
	window.guardian.config.page.section,
);
