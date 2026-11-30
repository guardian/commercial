import { sdc } from '../../lib/header-bidding/sdc/sdc';

/**
 * Sets page-level targeting when requesting the inline1 SDC preview
 * SDC = support dotcom components (for marketing messages)
 */
export const prepareSdc = (): Promise<void> => {
	if (sdc.isInline1Preview()) {
		window.googletag.setConfig({
			targeting: { nba_preview: 'true' },
		});
	}

	return Promise.resolve();
};
