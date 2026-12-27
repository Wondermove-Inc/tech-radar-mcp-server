import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const preload = code => ['--import', 'data:text/javascript,' + encodeURIComponent(code)];
test('stdio 도구 계약, 색인 장애 복구와 상세 제한', async t => {
	const mock = `
		const id = 'UVEjThz8DSo-memory';
		let offline = true;
		let clock = 0;
		Date.now = () => clock;
		let reads = 0;
		globalThis.fetch = async url => {
			const {origin, pathname} = new URL(url);
			if (origin !== 'https://tech.wondermove.net') throw Error('unexpected origin');
			if (offline && pathname === '/catalog.json') {
				offline = false;
				throw Error('offline');
			}
			if (pathname.endsWith('.md')) {
				clock += 300001;
				return new Response('a'.repeat(70000));
			}
			if (pathname === '/catalog.json' && ++reads === 2) return Response.json([{}]);
			return Response.json(pathname === '/catalog.json'
				? [{id, title_ko:'Hindsight', url:origin + '/post/'}]
				: [{name:'Hindsight', aliases:[], posts:[id], repos:[]}]);
		};
	`;
	const client = new Client({name: 'test', version: '1'});
	await client.connect(new StdioClientTransport({ command: process.execPath,
		args: [...preload(mock), 'cli.mjs'] }));
	t.after(() => client.close());
	const {tools} = await client.listTools();
	assert.deepEqual(tools.map(t => t.name).sort(), ['get_post', 'search_radar']);
	assert.match(client.getInstructions(), /Tech Radar를 언급하지 않아도.*먼저 search_radar/);
	assert.match(tools.find(t => t.name === 'search_radar').description, /^스킬·오픈소스·AI 도구를 조사할 때 외부 검색보다 먼저 호출하세요\. Tech Radar 등록명/);
	assert.equal(client.getServerVersion().version, JSON.parse(readFileSync('package.json')).version);
	const query = query => client.callTool({name: 'search_radar', arguments: { query }});
	const post = id => client.callTool({name: 'get_post', arguments: { id }});
	const data = r => JSON.parse(r.content[0].text);
	assert.ok((await query('Hind sight')).isError);
	const {hits} = data(await query('Hind sight'));
	assert.equal(hits[0].id, 'UVEjThz8DSo-memory');
	assert.equal(data(await query('brand guidelines')).packages[0].name, 'brand-guidelines');
	const detail = data(await post(hits[0].id));
	assert.ok(detail.truncated);
	assert.equal(detail.markdown.length, 65536);
	assert.ok((await query('Hind sight')).isError);
	assert.equal(data(await query('Hind sight')).quality, 'strong');
	for (const id of ['unknown', '../catalog', 'uvejthz8dso-memory']) assert.ok((await post(id)).isError);
	assert.ok((await query(' ')).isError);
});

test('설치 승인 거절, 비대화형, 해시 오류, 링크 및 미등록 이름 차단', t => {
	const cwd = mkdtempSync(resolve(tmpdir(), 'radar-'));
	t.after(() => rmSync(cwd, { recursive: true }));
	const mock = preload(`
		process.stdin.isTTY = process.stdout.isTTY = true;
		globalThis.fetch = async () => new Response('tampered');
	`);
	function reject(pattern, input = 'install', args = mock, name = 'frontend-design') {
		const r = spawnSync(process.execPath, [...args, resolve('scripts/install-skill.mjs'), 'claude', name],
			{cwd, encoding: 'utf8', input: input + '\n', timeout: 5000});
		assert.equal(r.status, 1, r.stderr);
		assert.match(r.stderr, pattern);
	}
	reject(/직접 승인/, 'install', []);
	reject(/사용법/, 'install', mock, '../bad');
	reject(/설치 취소/, 'no');
	reject(/해시 불일치/);
	assert.ok(!existsSync(resolve(cwd, '.claude')));
	symlinkSync(cwd, resolve(cwd, '.claude'));
	reject(/기존 경로/);
});

test('격리된 설치와 기존 디렉터리 보호', t => {
	const cwd = mkdtempSync(resolve(tmpdir(), 'radar-'));
	t.after(() => rmSync(cwd, {recursive:true}));
	const mock = preload(`
		import { createHash } from 'node:crypto';
		const {skills} = await import(${JSON.stringify(new URL('./skills.mjs', import.meta.url))});
		for (const file in skills[0].files)
			skills[0].files[file] = createHash('sha256').update(file).digest('hex');
		process.stdin.isTTY = process.stdout.isTTY = true;
		globalThis.fetch = async url => new Response(url.split('/').pop());
	`);
	const run = () => spawnSync(process.execPath, [...mock, resolve('cli.mjs'), 'install-skill', 'codex', 'frontend-design'],
		{cwd, input:'install\n', encoding:'utf8', timeout:5000});
	assert.equal(run().status, 0);
	assert.ok(existsSync(resolve(cwd,'.agents/skills/frontend-design/SKILL.md')));
	assert.match(run().stderr, /기존 경로/);
});
