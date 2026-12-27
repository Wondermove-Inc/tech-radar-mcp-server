import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({name:'contract', version:'1'});
await client.connect(new StdioClientTransport({command:process.execPath, args:[process.argv[2] ?? 'cli.mjs']}));
try {
	async function call(name, args) {
		const r = await client.callTool({name, arguments:args});
		assert.ok(!r.isError, r.content[0].text);
		return JSON.parse(r.content[0].text);
	}
	const {quality, hits} = await call('search_radar', {query:'Hind sight'});
	assert.equal(quality, 'strong');
	const {id, url} = hits[0];
	const detail = await call('get_post', {id});
	assert.equal(detail.url, url);
	assert.equal(detail.id, id);
	assert.ok(detail.markdown.trim());
	console.log(id, url, detail.markdown.length);
} finally {
	await client.close();
}
