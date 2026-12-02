import type { Inline1Props } from '@guardian/support-dotcom-components/dist/shared/types';
import type { ModuleDataResponse } from '../../src/lib/header-bidding/sdc/sdc';

export const inline1SupportResponse = {
	data: {
		module: {
			name: 'SUPPORTER_REVENUE_TEST',
			props: {
				variant: {
					name: 'CONTROL',
					message: {
						type: 'Inline1SupportMessage',
						heading: 'This is what we’re up against',
						body: 'Please subscribe for unlimited access to our award-winning app and support the Guardian’s independent journalism.',
						primaryCta: {
							baseUrl: 'https://support.theguardian.com',
							text: 'Support us',
						},
						design: {
							style: 'marketing',
							colourTheme: 'marketing-deep-purple',
							colours: {
								basic: {
									background: {
										r: '7D',
										g: '00',
										b: '68',
										kind: 'hex',
									},
									logo: {
										r: 'FF',
										g: 'FF',
										b: 'FF',
										kind: 'hex',
									},
									bodyText: {
										r: 'F6',
										g: 'F6',
										b: 'F6',
										kind: 'hex',
									},
									headerText: {
										r: 'FF',
										g: '99',
										b: '41',
										kind: 'hex',
									},
									articleCountText: {
										r: 'F6',
										g: 'F6',
										b: 'F6',
										kind: 'hex',
									},
								},
								primaryCta: {
									default: {
										background: {
											r: 'FF',
											g: '99',
											b: '41',
											kind: 'hex',
										},
										text: {
											r: '00',
											g: '00',
											b: '00',
											kind: 'hex',
										},
									},
								},
							},
						},
					},
					uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
					bidScore: 0,
				},
				tracking: {
					abTestName: 'SUPPORTER_REVENUE_TEST',
					abTestVariant: 'CONTROL',
					campaignCode: 'SUPPORTER_REVENUE_TEST_CONTROL',
					componentType: 'ACQUISITIONS_INLINE',
					ophanPageId: '',
					platformId: '',
					referrerUrl: '',
					uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
				},
				countryCode: 'GB',
			},
		},
		meta: {
			abTestName: 'SUPPORTER_REVENUE_TEST',
			abTestVariant: 'CONTROL',
			campaignCode: 'SUPPORTER_REVENUE_TEST_CONTROL',
			componentType: 'ACQUISITIONS_INLINE',
			uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
		},
		bid: '0.12',
	},
} satisfies ModuleDataResponse<Inline1Props>;

export const inline1PuzzlesResponse = {
	data: {
		module: {
			name: 'TESTPUZZLES',
			props: {
				variant: {
					name: 'CONTROL',
					message: { type: 'Inline1PuzzlesMessage' },
					uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
					bidScore: 0,
				},
				tracking: {
					abTestName: 'TESTPUZZLES',
					abTestVariant: 'CONTROL',
					campaignCode: 'TESTPUZZLES_CONTROL',
					componentType: 'ACQUISITIONS_INLINE',
					ophanPageId: '',
					platformId: '',
					referrerUrl: '',
					uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
				},
				countryCode: 'GB',
			},
		},
		meta: {
			abTestName: 'TESTPUZZLES',
			abTestVariant: 'CONTROL',
			campaignCode: 'TESTPUZZLES_CONTROL',
			componentType: 'ACQUISITIONS_INLINE',
			uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
		},
		bid: '0.12',
	},
} satisfies ModuleDataResponse<Inline1Props>;

export const inline1NewsletterResponse = {
	data: {
		module: {
			name: 'TESTNEWSLETTER',
			props: {
				variant: {
					name: 'CONTROL',
					message: {
						type: 'Inline1NewsletterMessage',
						newsletterId: 'saturday-edition',
						frequency: 'Weekly',
						heading:
							'Sign up to the Saturday Edition, our free weekend news roundup',
						body: 'An exclusive look at the week’s best Guardian journalism from the editor-in-chief, Katharine Viner.',
						newsletterName: 'Saturday Edition',
						newsletterListId: 6031,
						imageUrl:
							'https://media.guim.co.uk/efd4be7a85fd7fb5118c712b7087c758bbf45e6b/0_0_1000_1000/500.jpg',
					},
					uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
					bidScore: 0,
				},
				tracking: {
					abTestName: 'TESTNEWSLETTER',
					abTestVariant: 'CONTROL',
					campaignCode: 'TESTNEWSLETTER_CONTROL',
					componentType: 'ACQUISITIONS_INLINE',
					ophanPageId: '',
					platformId: '',
					referrerUrl: '',
					uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
				},
				countryCode: 'GB',
			},
		},
		meta: {
			abTestName: 'TESTNEWSLETTER',
			abTestVariant: 'CONTROL',
			campaignCode: 'TESTNEWSLETTER_CONTROL',
			componentType: 'ACQUISITIONS_INLINE',
			uuid: 'abcd12-efgh34-ijkl56-mnop78-qrstu90',
		},
		bid: '0.12',
	},
} satisfies ModuleDataResponse<Inline1Props>;
