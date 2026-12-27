import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { skills, repo, revision } from './skills.mjs';

const [agent, name] = process.argv.slice(2);
const skill = skills.find(s => s.name === name);
const home = agent === 'claude' ? '.claude' : '.agents';
const dir = resolve(home, 'skills', name ?? '');

async function install() {
	if (!skill || !['claude', 'codex'].includes(agent) || process.argv.length !== 4)
		throw Error('사용법: node scripts/install-skill.mjs claude|codex ' + skills.map(s => s.name).join('|'));
	if (!process.stdin.isTTY || !process.stdout.isTTY) throw Error('대화형 터미널에서 직접 승인하세요.');
	console.log(`${repo}/skills/${name} @ ${revision}\n대상 ${dir}\nSKILL.md와 LICENSE.txt를 받습니다. 설치된 지침은 에이전트의 작업에 영향을 줄 수 있습니다.`);
	const rl = createInterface({ input: process.stdin, output: process.stdout });
	try {
		if (await rl.question('설치하려면 install 입력: ') !== 'install') throw Error('설치 취소');
	} finally { rl.close(); }

	function checkPaths() {
		for (const path of [home, home + '/skills', dir]) {
			const stat = lstatSync(path, { throwIfNoEntry: false });
			if (stat && (!stat.isDirectory() || path === dir)) throw Error('기존 경로나 링크를 변경할 수 없습니다: ' + path);
		}
	}
	checkPaths();
	const files = await Promise.all(Object.entries(skill.files).map(async ([file, hash]) => {
		const r = await fetch(`https://raw.githubusercontent.com/${repo}/${revision}/skills/${name}/${file}`,
			{ redirect: 'error', signal: AbortSignal.timeout(10000) });
		if (!r.ok) throw Error('원본을 받지 못했습니다.');
		const bytes = new Uint8Array(await r.arrayBuffer());
		if (createHash('sha256').update(bytes).digest('hex') !== hash) throw Error('파일 해시 불일치');
		return [file, bytes];
	}));
	checkPaths();
	mkdirSync(home + '/skills', { recursive: true });
	mkdirSync(dir);
	try {
		for (const [file, bytes] of files.reverse()) writeFileSync(resolve(dir, file), bytes, { flag: 'wx' });
	} catch (error) {
		rmSync(dir, { recursive: true });
		throw error;
	}
	console.log(agent === 'claude' ? '필요 시 /reload-skills 후 /' + name : '미표시 시 Codex 재시작 후 $' + name);
}

install().catch(error => {
	console.error(error.message);
	process.exitCode = 1;
});
