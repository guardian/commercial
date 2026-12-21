import { isUserInTestGroup } from '../../../../ab-testing';

export const isInRichLinkTest = isUserInTestGroup(
	'commercial-rich-links',
	'variant',
);
