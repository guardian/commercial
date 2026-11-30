import { prepareSdc } from './prepare-sdc';

describe('prepare-sdc', () => {
	const originalUrl = window.location.href;
	const originalGoogletag = window.googletag;

	beforeEach(() => {
		window.history.replaceState(null, '', '/');
		window.googletag = {
			setConfig: jest.fn(),
		} as unknown as typeof googletag;
	});

	afterAll(() => {
		window.history.replaceState(null, '', originalUrl);
		window.googletag = originalGoogletag;
	});

	describe('prepareSdc', () => {
		it('sets NBA preview targeting for an Inline1 preview', async () => {
			window.history.replaceState(
				null,
				'',
				'/?preview-inline1=test:variant',
			);

			await expect(prepareSdc()).resolves.toBeUndefined();
			expect(window.googletag.setConfig).toHaveBeenCalledWith({
				targeting: { nba_preview: 'true' },
			});
		});

		it('does not set NBA preview targeting outside an Inline1 preview', async () => {
			await expect(prepareSdc()).resolves.toBeUndefined();
			expect(window.googletag.setConfig).not.toHaveBeenCalled();
		});
	});
});
