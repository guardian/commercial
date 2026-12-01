import {
	GuStack,
	type GuStackProps,
} from '@guardian/cdk/lib/constructs/core/index.js';
import { GuDeveloperPolicy } from '@guardian/cdk/lib/constructs/iam/index.js';
import type { App } from 'aws-cdk-lib';
import { Effect, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';

export class CommercialInfra extends GuStack {
	constructor(scope: App, id: string, props: GuStackProps) {
		super(scope, id, props);

		const artifactsAccountId = StringParameter.valueForStringParameter(
			this,
			'/organisation/accounts/artifacts',
		);

		new GuDeveloperPolicy(this, 'RunDCRLocallyPolicy', {
			grantId: 'commercial-dcr-dev',
			friendlyName:
				'Run DCR locally for development on the commercial bundle',
			withoutPolicyChecks: true, // needs broad access for auth token
			statements: [
				this.getAuthorisationToken(),
				this.batchGetImage(artifactsAccountId),
				this.getArtifactsSsmParameter(),
			],
		});
	}

	/**
	 * Allows fetching an authorisation token for interacting with ECR
	 */
	private getAuthorisationToken() {
		return new PolicyStatement({
			effect: Effect.ALLOW,
			actions: ['ecr:GetAuthorizationToken'],
			resources: ['*'],
		});
	}

	/**
	 * Allows batch fetching ECR images for the dotcom-rendering app
	 */
	private batchGetImage(artifactsAccountId: string) {
		return new PolicyStatement({
			effect: Effect.ALLOW,
			actions: ['ecr:BatchGetImage'],
			resources: [
				`arn:aws:ecr:${this.region}:${artifactsAccountId}:repository/guardian/dotcom-rendering`,
			],
		});
	}

	/**
	 * Allows fetching the SSM parameteer for org artifacts
	 */
	private getArtifactsSsmParameter() {
		return new PolicyStatement({
			effect: Effect.ALLOW,
			actions: ['ssm:GetParameter'],
			resources: [
				`arn:aws:ssm:${this.region}:${this.account}:parameter/organisation/accounts/artifacts`,
			],
		});
	}
}
