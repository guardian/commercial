import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { watch } from 'rolldown';
import config from '../rolldown.config.dev.mjs';

/**
 * Local dev server: rebuilds the bundle on change and serves it on
 * http://localhost:3031 (override with `PORT`), the equivalent of `webpack-dev-server`.
 * Unlike webpack-dev-server there is no live reload: reload the page to pick
 * up a rebuilt bundle.
 */
const port = Number(process.env.PORT ?? 3031);
const root = config.output.dir;
const mimeTypes = {
	'.js': 'text/javascript; charset=utf-8',
	'.html': 'text/html; charset=utf-8',
	'.map': 'application/json',
};

const watcher = watch(config);
watcher.on('event', (event) => {
	if (event.code === 'BUNDLE_END') {
		console.log(`Built in ${event.duration}ms`);
		void event.result.close();
	} else if (event.code === 'ERROR') {
		console.error(event.error);
		void event.result?.close();
	}
});

createServer((request, response) => {
	const { pathname } = new URL(
		request.url ?? '/',
		`http://localhost:${port}`,
	);
	const file = normalize(join(root, pathname));
	// The bundle is loaded by pages on other origins (e.g. DCR on :3030)
	response.setHeader('Access-Control-Allow-Origin', '*');
	if (
		!file.startsWith(root) ||
		!existsSync(file) ||
		!statSync(file).isFile()
	) {
		response.writeHead(404).end('Not found');
		return;
	}
	response.writeHead(200, {
		'Content-Type': mimeTypes[extname(file)] ?? 'application/octet-stream',
	});
	createReadStream(file).pipe(response);
}).listen(port, () => {
	console.log(`Serving ${root} at http://localhost:${port}`);
});
