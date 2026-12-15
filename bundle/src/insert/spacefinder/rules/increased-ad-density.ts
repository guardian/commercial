/**
 * Mechanism for temporarily increasing mobile ad density in specific sections.
 *
 * Add section names to `increasedAdDensitySections` to reduce the minimum
 * distance between mobile inline ads in those sections from the global
 * default to `increasedDensityMinDistanceBetweenInlineAds`.
 */

const defaultMinDistanceBetweenInlineAds = 500;

// note: this increased density is not currently decided upon
// as the default minimum distance (500px) is an increase on the
// previous minimum distance (which was 750px)
const increasedDensityMinDistanceBetweenInlineAds = 400;

const increasedAdDensitySections: string[] = [];

const isInIncreasedAdDensitySection = increasedAdDensitySections.includes(
	window.guardian.config.page.section,
);

export const minDistanceBetweenInlineAds = isInIncreasedAdDensitySection
	? increasedDensityMinDistanceBetweenInlineAds
	: defaultMinDistanceBetweenInlineAds;
