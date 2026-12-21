/* A regionalised container for all the commercial tags. */

import { isInUsa } from '@guardian/commercial-core/geo/geo-utils';
import { getConsentFor, onConsent } from '@guardian/consent-manager';
import { isUserInTestGroup } from '../../ab-testing';
import { isAdFree } from '../../lib/ad-free';
import fastdom from '../../lib/fastdom-promise';
import { isSecureContactPage } from '../../lib/is-secure-contact';
import { doubleVerify } from '../../lib/third-party-tags/doubleverify';
import { ias } from '../../lib/third-party-tags/ias';
import { imrWorldwide } from '../../lib/third-party-tags/imr-worldwide';
import { imrWorldwideLegacy } from '../../lib/third-party-tags/imr-worldwide-legacy';
import { inizio } from '../../lib/third-party-tags/inizio';
import { permutive } from '../../lib/third-party-tags/permutive';
import { remarketing } from '../../lib/third-party-tags/remarketing';
import type { ThirdPartyTag } from '../../types/global';

const isIdentityPage = () =>
	window.guardian.config.page.contentType === 'Identity' ||
	window.guardian.config.page.section === 'identity'; // needed for pages under profile.* subdomain

// Used for speedcurve tests
const noadsUrl = () => /[#&]noads(&.*)?$/.test(window.location.hash);

const canRunThirdPartyTags = () =>
	!isAdFree() && !noadsUrl() && !isIdentityPage() && !isSecureContactPage();

const createTagScript = (tag: ThirdPartyTag) => {
	const script = document.createElement('script');
	if (typeof tag.url !== 'undefined') {
		script.src = tag.url;
	}
	// script.onload cannot be undefined
	script.onload = tag.onLoad ?? null;
	if (tag.async === true) {
		script.setAttribute('async', '');
	}
	if (tag.attrs) {
		tag.attrs.forEach((attr) => {
			script.setAttribute(attr.name, attr.value);
		});
	}
	return script;
};

const addScripts = (tags: ThirdPartyTag[]) => {
	const ref = document.scripts[0];
	const frag = document.createDocumentFragment();
	let hasScriptsToInsert = false;

	tags.forEach((tag) => {
		if (tag.loaded === true) return;

		tag.beforeLoad?.();

		// Tag is either an image, a snippet or a script.
		if (tag.useImage === true && typeof tag.url !== 'undefined') {
			new Image().src = tag.url;
		} else if (tag.insertSnippet) {
			tag.insertSnippet();
		} else {
			hasScriptsToInsert = true;
			const script = createTagScript(tag);
			frag.appendChild(script);
		}
		tag.loaded = true;
	});

	// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- false positive
	if (hasScriptsToInsert) {
		return fastdom.mutate(() => {
			if (ref?.parentNode) {
				ref.parentNode.insertBefore(frag, ref);
			}
		});
	}
	return Promise.resolve();
};

const insertScripts = async (
	advertisingServices: ThirdPartyTag[],
	performanceServices: ThirdPartyTag[], // performanceServices always run
): Promise<void> => {
	void addScripts(performanceServices);
	const consentState = await onConsent();
	const consentedAdvertisingServices = advertisingServices.filter(
		(script) => {
			if (script.name === undefined) return false;
			// we do not need a consent check for doubleVerify as it's running in the US only
			if (script.name === 'doubleVerify') return true;
			return getConsentFor(script.name, consentState);
		},
	);

	if (consentedAdvertisingServices.length > 0) {
		void addScripts(consentedAdvertisingServices);
	}
};

const loadOther = (): Promise<void> => {
	const isInDoubleVerifyOnlyTest = isUserInTestGroup(
		'commercial-holdback-doubleVerify-ias',
		'doubleverify-only',
	);
	const isInIasOnlyTest = isUserInTestGroup(
		'commercial-holdback-doubleVerify-ias',
		'ias-only',
	);

	const advertisingServices: ThirdPartyTag[] = [
		remarketing({
			shouldRun: window.guardian.config.switches.remarketing ?? false,
		}),
		permutive({
			shouldRun: window.guardian.config.switches.permutive ?? false,
		}),
		ias({
			shouldRun:
				(window.guardian.config.switches.ias ?? false) &&
				!(isInUsa() && isInDoubleVerifyOnlyTest),
		}),
		doubleVerify({
			shouldRun:
				(window.guardian.config.switches.doubleVerify ?? false) &&
				isInUsa() &&
				!isInIasOnlyTest,
		}),
		inizio({ shouldRun: window.guardian.config.switches.inizio ?? false }),
	].filter((_) => _.shouldRun);

	const performanceServices: ThirdPartyTag[] = [
		// a.k.a Nielsen Online - provides measurement and analysis of online audiences,
		// advertising, video, consumer-generated media, word of mouth, commerce and consumer behavior.
		imrWorldwide, // only in AU & NZ
		imrWorldwideLegacy, // only in AU & NZ
	].filter((_) => _.shouldRun);

	return insertScripts(advertisingServices, performanceServices);
};

export const initThirdPartyTags = async (): Promise<boolean> => {
	if (canRunThirdPartyTags()) {
		void loadOther();
		return Promise.resolve(true);
	}
	return Promise.resolve(false);
};
export const _ = {
	insertScripts,
	loadOther,
	canRunThirdPartyTags,
};
