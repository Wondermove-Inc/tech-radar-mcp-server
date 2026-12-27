const key = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export const valid = q => q.length <= 100 && key(q).length >= 2;

export async function loadIndex(base = '') {
	const [posts, tools] = await Promise.all(['catalog', 'tools'].map(async file => {
		const r = await fetch(base + '/' + file + '.json', { redirect: 'error', signal: AbortSignal.timeout(5000) });
		if (!r.ok) throw Error('색인 로드 실패');
		return r.json();
	}));
	const strings = a => Array.isArray(a) && a.every(x => typeof x === 'string');
	if (!Array.isArray(posts) || !posts.length || !posts.every(p =>
		typeof p.id === 'string' && /^[\w-]{1,150}$/.test(p.id) &&
		typeof p.title_ko === 'string' && typeof p.url === 'string' &&
		p.url.startsWith('https://tech.wondermove.net/') &&
		typeof (p.summary ?? '') === 'string' && strings(p.tools ?? []) &&
		strings(p.key_points ?? []) && Array.isArray(p.github ?? []) &&
		(p.github ?? []).every(g => typeof g.url === 'string')) ||
		!Array.isArray(tools) || !tools.every(t => typeof t.name === 'string' &&
			strings(t.aliases) && strings(t.posts) && strings(t.repos)))
		throw Error('색인 형식 오류');
	return { search: makeIndex(posts, tools), posts };
}

export function makeIndex(posts, tools) {
	const names = new Map(posts.map(p => [p.id, [...(p.tools ?? []), ...(p.github ?? []).map(g => g.url)]]));
	for (const tool of tools) {
		for (const id of tool.posts) names.get(id)?.push(tool.name, ...tool.aliases, ...tool.repos);
	}
	const rows = posts.map(p => {
		const exact = new Set([p.id, ...names.get(p.id)].flatMap(n => [key(n), key(n.replace(/^https:\/\/github.com\//i, ''))]));
		const title = key(p.title_ko);
		return { p, exact, title, head: [title, ...exact], body: key([p.summary, ...(p.key_points ?? [])].join(' ')) };
	});
	return query => {
		if (!valid(query)) return { quality: 'invalid', hits: [] };
		const q = key(query);
		const words = query.trim().split(/\s+/).map(key).filter(Boolean);
		const hits = [];
		for (const { p, exact, title, head, body } of rows) {
			const matches = words.filter(w => head.some(s => s.includes(w))).length;
			const score = exact.has(q) ? 3 : title.includes(q) || matches === words.length ? 2
				: matches || words.some(w => body.includes(w)) ? 1 : 0;
			if (score) hits.push({ id: p.id, title: p.title_ko, url: p.url, score,
				reason: ['', '부분·요약', '제목·도구', '이름·별칭·ID'][score] });
		}
		hits.sort((a, b) => b.score - a.score);
		return { quality: !hits.length ? 'none' : hits[0].score === 1 ? 'weak' : 'strong', hits: hits.slice(0, 5) };
	};
}
