import { loadRules } from './test-utils';

afterEach(() => {
	jest.resetModules();
});

it('exposes the expected rule sets', () => {
	expect(Object.keys(loadRules()).sort()).toEqual([
		'desktopInline1',
		'desktopRightRail',
		'interactiveRightRail',
		'leftColInline1',
		'mobileAndTabletInlines',
	]);
});
