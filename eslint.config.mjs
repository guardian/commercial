import guardian from '@guardian/eslint-config';
import compat from 'eslint-plugin-compat';
import globalConfigs from 'globals';

const rules = {
	'id-denylist': ['error'],
	'@typescript-eslint/no-unsafe-argument': 'off',
	'@typescript-eslint/no-unsafe-return': 'off',
	'@typescript-eslint/unbound-method': 'off',
	curly: ['error', 'multi-line'],
	'no-use-before-define': [
		'error',
		{
			functions: true,
			classes: true,
		},
	],
	'import/exports-last': 'error',
	'no-else-return': 'error',
	'@typescript-eslint/consistent-type-imports': [
		'error',
		{
			disallowTypeAnnotations: false,
		},
	],
};

const globals = {
	...globalConfigs.jest,
	...globalConfigs.browser,
	...globalConfigs.node,
	googletag: 'readonly',
};

/** @type { import("eslint").Linter.Config[] } */
export default [
	{
		ignores: [
			'**/*.js',
			'**/*.mjs',
			'**/dist',
			'**/playwright',
			'bundle/playwright.config.ts',
		],
	},
	...guardian.configs.recommended,
	...guardian.configs.jest,
	{
		// flag browser APIs unsupported by the browserslist targets in package.json
		files: ['bundle/src/**/*.ts', 'core/src/**/*.ts'],
		ignores: ['**/*.spec.ts', '**/*.test.ts'],
		...compat.configs['flat/recommended'],
		settings: {
			// Polyfilled by DCR; this code only loads when window.guardian.polyfilled is set
			polyfills: ['IntersectionObserver'],
		},

		// Warn rather than error: existing hits are feature-detected or low-risk
		rules: { 'compat/compat': 'warn' },
	},
	{
		files: ['bundle/src/**/*.ts'],
		ignores: ['core/src/**/*.ts', 'cdk'],
		languageOptions: {
			globals,
		},
		rules,
		settings: {
			'import-x/resolver': {
				typescript: {
					project: ['bundle/tsconfig.json'],
					conditionNames: ['workspace'],
				},
			},
		},
	},
	{
		files: ['core/src/**/*.ts'],
		ignores: ['bundle/src/**/*.ts', 'cdk'],
		languageOptions: {
			globals,
		},
		rules: {
			...rules,
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: [
								'define/*',
								'display/*',
								'events/*',
								'experiments/*',
								'init/*',
								'lib/*',
								'insert/*',
								'types/*',
							],
							message:
								'Non-relative imports from src are forbidden. Please use a relative path instead',
						},
					],
				},
			],
		},
		settings: {
			'import-x/resolver': {
				typescript: {
					project: ['core/tsconfig.json'],
					conditionNames: ['workspace'],
				},
			},
		},
	},
	{
		files: ['cdk/**/*.ts'],
		ignores: ['bundle/src/**/*.ts', 'core/src/**/*.ts'],
		languageOptions: {
			globals: globalConfigs.node,
		},
		rules,
	},
	{
		files: ['**/*.spec.ts'],
		rules: {
			'@typescript-eslint/unbound-method': 'off',
		},
	},
];
