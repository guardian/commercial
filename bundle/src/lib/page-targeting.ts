import type {
	PageTargeting,
	UserId,
} from '@guardian/commercial-core/targeting/build-page-targeting';
import { buildPageTargeting } from '@guardian/commercial-core/targeting/build-page-targeting';
import type { ConsentState } from '@guardian/consent-manager';
import { log } from '@guardian/libs';
import { once } from 'lodash-es';
import { getParticipations } from '../ab-testing';
import { isAdFree } from './ad-free';
import { sdc } from './header-bidding/sdc/sdc';
import { removeFalsyValues } from './header-bidding/utils';

const formatAppNexusTargeting = (obj: Record<string, string | string[]>) => {
	const asKeyValues = Object.entries(obj).map((entry) => {
		const [key, value] = entry;
		return Array.isArray(value)
			? value.map((nestedValue) => `${key}=${nestedValue}`)
			: `${key}=${value}`;
	});

	const flattenDeep = Array.prototype.concat.apply([], asKeyValues);
	return flattenDeep.join(',');
};

const buildAppNexusTargetingObject = once(
	(pageTargeting: PageTargeting): Record<string, string | string[]> =>
		removeFalsyValues({
			sens: pageTargeting.sens,
			pt1: pageTargeting.url,
			pt2: pageTargeting.edition,
			pt3: pageTargeting.ct,
			pt4: pageTargeting.p,
			pt5: pageTargeting.k,
			pt6: pageTargeting.su,
			pt7: pageTargeting.bp,
			pt9: [pageTargeting.pv, pageTargeting.co, pageTargeting.tn].join(
				'|',
			),
			permutive: pageTargeting.permutive,
		}),
);

const buildAppNexusTargeting = once((pageTargeting: PageTargeting): string =>
	formatAppNexusTargeting(buildAppNexusTargetingObject(pageTargeting)),
);

const getPageTargeting = (
	consentState: ConsentState,
	isSignedIn: boolean,
): PageTargeting => {
	const { page } = window.guardian.config;
	const pbjsConfig =
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- optional chaining for playwright tests
		window.pbjs?.getConfig ? window.pbjs.getConfig() : undefined;
	const userSync = pbjsConfig?.userSync;
	const idProviders =
		userSync &&
		'userIds' in userSync &&
		Array.isArray(userSync.userIds) &&
		userSync.userIds.length > 0
			? (userSync.userIds as UserId[])
			: [];
	const inline1SdcTargeting = sdc.isInline1Preview()
		? { nba_preview: 'true' }
		: {};

	const pageTargeting = {
		...buildPageTargeting({
			adFree: isAdFree(),
			abTestParticipations: getParticipations(),
			consentState,
			isSignedIn,
			idProviders,
		}),
		...inline1SdcTargeting,
	};

	// third-parties wish to access our page targeting, before the googletag script is loaded.
	page.appNexusPageTargeting = buildAppNexusTargeting(pageTargeting);

	// This can be removed once we get sign-off from third parties who prefer to use appNexusPageTargeting.
	page.pageAdTargeting = pageTargeting;

	log('commercial', 'pageTargeting object:', pageTargeting);

	return pageTargeting;
};

export {
	getPageTargeting,
	buildAppNexusTargeting,
	buildAppNexusTargetingObject,
};
