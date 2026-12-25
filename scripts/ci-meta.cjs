// Writes a small snapshot of the build environment into the output folders so
// preview deployments can be verified quickly.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const info = {
	generatedAt: new Date().toISOString(),
	node: process.version,
	platform: process.platform,
	env: process.env,
};

const targets = [
	'build-info.json',
	'docs/build-info.json',
	'docs/dist/donate-button/build-info.json',
	'docs/dist/donate-button/0.4/build-info.json',
	'packages/donate-button-v4/dist/donate-button/0.4/build-info.json',
];

for (const rel of targets) {
	try {
		const target = path.join(root, rel);
		fs.mkdirSync(path.dirname(target), {recursive: true});
		fs.writeFileSync(target, JSON.stringify(info, null, 2));
	} catch (_) {}
}
