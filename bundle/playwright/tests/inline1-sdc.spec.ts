import { Inline1Props } from '@guardian/support-dotcom-components/dist/shared/types';
import { expect, test } from '@playwright/test';
import { testAtBreakpoints } from '../lib/breakpoints';
import { loadPage } from '../lib/load-page';
import { cmpAcceptAll } from '../lib/cmp';
import {
	inline1NewsletterResponse,
	inline1PuzzlesResponse,
	inline1SupportResponse,
} from '../fixtures/inline1-response';
import { ModuleDataResponse } from '../../src/lib/header-bidding/sdc/sdc';

const path = `/Article/https://www.theguardian.com/environment/2020/oct/13/maverick-rewilders-endangered-species-extinction-conservation-uk-wildlife`;

const inline1Tests = {
	puzzles: inline1PuzzlesResponse,
	newsletter: inline1NewsletterResponse,
	support: inline1SupportResponse,
} satisfies Record<string, ModuleDataResponse<Inline1Props>>;

test.describe('inline1-sdc', () => {
	testAtBreakpoints(['mobile', 'desktop']).forEach(
		({ width, height, breakpoint }) => {
			for (const [type, inline1Response] of Object.entries(
				inline1Tests,
			)) {
				test(`Should render expected message type of ${type} on ${breakpoint}`, async ({
					page,
				}) => {
					await page.setViewportSize({ width, height });

					await page.route(
						// CODE / PROD / localhost contributions URLs
						/((contributions(\.|\.code\.dev-)guardianapis\.com)|(localhost\:8082))\/inline1/,
						async (route) => {
							await route.fulfill({
								status: 200,
								json: inline1Response,
							});
						},
					);

					const { props: inline1Props } = inline1Response.data.module;
					const queryParams = {
						adtest: 'clear',
						// Not a real test, response is mocked
						'preview-inline1': 'TEST:CONTROL',
					};
					await loadPage({ page, path, queryParams });
					await cmpAcceptAll(page);

					const inline1Locator = '#dfp-ad--inline1';
					await page.locator(inline1Locator).scrollIntoViewIfNeeded();
					await page
						.locator(inline1Locator)
						.waitFor({ state: 'attached' });

					const inline1MessageLocator = `#dfp-ad--inline1 > [data-message-type="${inline1Props.variant.message.type}"]`;
					await expect(
						page.locator(inline1MessageLocator),
					).toHaveCount(1);
				});
			}
		},
	);
});
