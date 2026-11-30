import { GuRoot } from '@guardian/cdk/lib/constructs/root.js';
import { CommercialInfra } from '../lib/commercialInfra.ts';

const cdkApp = new GuRoot();

export const commercialDevelopmentInfra = new CommercialInfra(
	cdkApp,
	'CommercialDevelopmentInfra',
	{
		stack: 'frontend',
		stage: 'INFRA',
		riffRaffProjectName: 'dotcom::commercial-infra',
		env: { region: 'eu-west-1' },
	},
);
