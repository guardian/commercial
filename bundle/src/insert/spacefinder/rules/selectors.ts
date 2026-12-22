import { adSlotContainerClass } from '../../../lib/create-ad-slot';

export const adSlotContainerSelector = `.${adSlotContainerClass}`;

export const bodySelector = '.article-body-commercial-selector';

export const candidateSelector =
	':scope > p, [data-spacefinder-role="nested"] > p';

export const headingSelector = `:scope > h2, [data-spacefinder-role="nested"] > h2, :scope > h3, [data-spacefinder-role="nested"] > h3`;

export const horizontalRuleSelector =
	':scope > hr, [data-spacefinder-role="nested"] > hr';

export const inlineFullWidthOpponentSelector = `:scope > [data-spacefinder-role="fullWidth"], [data-spacefinder-role="nested"] > [data-spacefinder-role="fullWidth"]`;

export const inlineOpponentSelector = [
	'inline',
	'supporting',
	'showcase',
	'halfWidth',
]
	.map(
		(role) =>
			`:scope > [data-spacefinder-role="${role}"], [data-spacefinder-role="nested"] > [data-spacefinder-role="${role}"]`,
	)
	.join(',');

export const leftColumnOpponentSelector = ['richLink', 'thumbnail']
	.map((role) => `:scope > [data-spacefinder-role="${role}"]`)
	.join(',');

export const rightColumnOpponentSelector =
	':scope > [data-spacefinder-role="immersive"]';
