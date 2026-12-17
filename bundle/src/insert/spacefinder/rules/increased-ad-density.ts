import {
	holdbackDefaultMinDistanceBetweenInlineAds,
	holdbackHighValueMinDistanceBetweenInlineAds,
	holdbackHighValueSections,
	isInHoldback,
} from './holdback';

const defaultMinDistanceBetweenInlineAds = 500;

const getMinDistanceBetweenInlineAds = (section: string): number => {
	if (!isInHoldback) {
		return defaultMinDistanceBetweenInlineAds;
	}

	// section dependent logic maintained for holdback test
	return holdbackHighValueSections.includes(section)
		? holdbackHighValueMinDistanceBetweenInlineAds
		: holdbackDefaultMinDistanceBetweenInlineAds;
};

export const minDistanceBetweenInlineAds = getMinDistanceBetweenInlineAds(
	window.guardian.config.page.section,
);
