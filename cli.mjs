#!/usr/bin/env node
if (process.argv[2] === 'install-skill') {
	process.argv.splice(2, 1);
	await import('./scripts/install-skill.mjs');
} else if (process.argv.length === 2) {
	await import('./scripts/radar-mcp.mjs');
} else {
	console.error('tech-radar-mcp [install-skill claude|codex name]');
	process.exitCode = 1;
}
