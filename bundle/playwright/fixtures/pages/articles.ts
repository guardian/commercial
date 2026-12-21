import type { GuPage } from './Page';

/**
 * To get expectedSlotPositionsOnMobile and expectedSlotPositionsOnDesktop, run the following in the browser console:
 * Array.from(document.querySelectorAll('.article-body-commercial-selector > *')).map((el, index) => el.classList.contains('ad-slot-container') ? index : undefined).filter((index) => index !== undefined)
 *
 * Make sure that you are on the same viewport size as the test you are trying to update.
 */
const articles = [
	{
		path: '/Article/https://www.theguardian.com/politics/2022/feb/10/keir-starmer-says-stop-the-war-coalition-gives-help-to-authoritarians-like-putin',
	},
	{
		path: '/Article/https://www.theguardian.com/sport/2022/feb/10/team-gb-winter-olympic-struggles-go-on-with-problems-for-skeleton-crew',
	},
	{
		path: '/Article/https://www.theguardian.com/environment/2020/oct/13/maverick-rewilders-endangered-species-extinction-conservation-uk-wildlife',
		name: 'inlineSlots',
		expectedMinInlineSlots: {
			desktop: 11,
			tablet: 18,
			mobile: 16,
		},
	},
	{
		path: '/Article/https://www.theguardian.com/society/2020/aug/13/disabled-wont-receive-critical-care-covid-terrifying',
		name: 'sensitive-content',
	},
	{
		path: '/Article/https://www.theguardian.com/football/2024/feb/09/premier-league-10-things-to-look-out-for-this-weekend',
		name: 'inlineSlots',
		expectedSlotPositions: {
			mobile: [7, 14, 20, 26, 32, 39, 46, 52, 59],
			tablet: [7, 14, 25, 31, 38, 45, 57],
			desktop: [14, 30, 43, 55],
		},
	},
	{
		path: '/Article/https://www.theguardian.com/culture/2024/feb/08/say-it-with-a-kiss-the-20-greatest-smooches-on-film-ranked',
		name: 'inlineSlots',
		expectedSlotPositions: {
			mobile: [
				4, 8, 12, 16, 20, 27, 31, 35, 39, 43, 47, 51, 55, 59, 63, 67,
				71, 75,
			],
			tablet: [
				4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64,
				68, 72, 76,
			],
			desktop: [6, 13, 20, 30, 37, 44, 51, 58, 65],
		},
	},
] as const satisfies GuPage[];

export { articles };
