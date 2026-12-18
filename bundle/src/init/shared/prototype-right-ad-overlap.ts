import { log } from '@guardian/libs';
import fastdom from '../../lib/fastdom-promise';
import { getUrlVars } from '../../lib/url';

const removeRightAdForOverlapPrototype = async (
	alreadyDefined = false,
): Promise<void> => {
	if (getUrlVars().rightAdOverlapPrototype !== '1') {
		return;
	}

	if (alreadyDefined) {
		log('commercial', 'Right ad overlap prototype: slot already defined');
		return;
	}

	const rightAd = document.getElementById('dfp-ad--right');
	if (!rightAd) {
		log('commercial', 'Right ad overlap prototype: right slot not found');
		return;
	}

	const rightColumn = rightAd.closest<HTMLElement>(
		'[data-container="most-viewed-right-container"]',
	);
	const articleBody = document.querySelector<HTMLElement>(
		'.article-body-commercial-selector',
	);
	if (!rightColumn || !articleBody) {
		log('commercial', 'Right ad overlap prototype: layout not found');
		return;
	}

	const overlaps = await fastdom.measure(() => {
		const column = rightColumn.getBoundingClientRect();
		if (!column.width || !column.height) {
			log('commercial', 'Right ad overlap prototype: column has no size');
			return false;
		}

		return Array.from(
			articleBody.querySelectorAll<HTMLElement>(
				'figure[data-spacefinder-role="immersive"]',
			),
		).some((figure) => {
			const image = figure.getBoundingClientRect();
			return (
				image.width > 0 &&
				image.height > 0 &&
				image.left < column.right &&
				image.right > column.left &&
				image.top < column.bottom &&
				image.bottom > column.top
			);
		});
	});

	if (overlaps) {
		await fastdom.mutate(() => {
			const container = rightAd.closest('aside.ad-slot-container');
			if (
				container &&
				container !== rightColumn &&
				rightColumn.contains(container)
			) {
				container.remove();
			} else {
				rightAd.remove();
			}
		});
		log('commercial', 'Right ad overlap prototype: removed right slot');
	}
};

export { removeRightAdForOverlapPrototype };
