import { test } from '@playwright/test';
import { fronts, tagPages } from '../fixtures/pages';
import { cmpAcceptAll } from '../lib/cmp';
import { loadPage } from '../lib/load-page';
import { doesPageHavePageskin, waitForSlot } from '../lib/util';

test.describe('Slots and iframes load on fronts pages', () => {
	fronts.forEach(({ path }) => {
		test(`fronts-banner ads are loaded on ${path}`, async ({ page }) => {
			await loadPage({ page, path });
			await cmpAcceptAll(page);

			if (await doesPageHavePageskin(page)) {
				console.log(
					`Skipping test for ${path} because it has a direct sold pageskin. We do not render fronts-banner ads when the page is thinned to make room for the pageskin.`,
				);
				return;
			}

			await waitForSlot(page, 'fronts-banner-1');
		});
	});
});

test.describe('Slots and iframes load on tag pages', () => {
	tagPages.forEach(({ path }) => {
		test(`fronts-banner ads are loaded on ${path}`, async ({ page }) => {
			await loadPage({ page, path });
			await cmpAcceptAll(page);

			if (await doesPageHavePageskin(page)) {
				console.log(
					`Skipping test for ${path} because it has a direct sold pageskin. We do not render fronts-banner ads when the page is thinned to make room for the pageskin.`,
				);
				return;
			}

			// If there are three or fewer content sections on the page, there is not enough content to display the fronts-banner ad.
			const minNumberSectionsForFrontsBannerAd = 4;
			const numSections = await page
				.locator('section[data-link-name*="container-"]')
				.count();

			if (numSections >= minNumberSectionsForFrontsBannerAd) {
				await waitForSlot(page, 'fronts-banner-1');
			}
		});
	});
});
