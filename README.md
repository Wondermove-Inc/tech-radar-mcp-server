# Tech Radar MCP

Claude Code나 Codex에서 [Tech Radar](https://tech.wondermove.net/)에 소개된 도구를 찾고, 글을 읽고, 공식 출처를 확인할 수 있습니다. 예를 들어 “Hindsight를 어떻게 시작하지?”라는 질문에 답할 때 에이전트가 공개 글을 찾아 설치 방법과 근거 링크를 함께 제시할 수 있습니다.

MCP는 에이전트가 외부 도구를 호출하는 규약입니다. 이 서버는 내 컴퓨터에서 실행되며 검색과 글 읽기만 지원합니다. [Skill Store](https://tech.wondermove.net/skills/)에서 검토한 스킬을 프로젝트에 추가하려면 별도 터미널 명령으로 직접 승인하세요. 검색만 할 때는 스킬이 필요 없습니다.

## Quick Start

### 1. 터미널 준비하기

[Node.js 다운로드](https://nodejs.org/en/download)에서 22 이상인 LTS 최신 패치를 설치하세요. npm과 npx도 필요합니다. 신뢰하는 프로젝트의 루트에서 확인하세요.

```sh
node -v
npm -v
npx -v
npm view @wondermove-inc/tech-radar-mcp@1.0.1 version
```

첫 세 줄에는 각 버전이 나옵니다. 마지막 줄에서 `1.0.1`을 확인한 뒤 진행하세요. npm에서 `E404`가 나오면 `npm view @wondermove-inc/tech-radar-mcp version`으로 공개 버전을 확인하세요. 아직 `1.0.0`이면 아래 등록과 설치 명령의 `@1.0.1`을 모두 `@1.0.0`으로 바꿔도 됩니다.

저장소를 복제하거나 서버를 따로 띄울 필요가 없습니다. 아래에서 사용하는 CLI 하나를 선택하세요. 이미 `tech-radar`가 등록돼 있다면 기존 설정을 확인하고 추가 명령을 건너뛰세요.

### 2A. Claude Code에 연결하기

[Claude Code 설치 안내](https://code.claude.com/docs/en/quickstart)에 따라 설치하세요. 처음이면 `claude`를 열어 로그인한 뒤 종료하세요. 아래 등록은 현재 프로젝트에서 본인에게만 적용됩니다.

```sh
claude --version
claude auth status
claude mcp list
claude mcp add --scope local tech-radar -- npx -y @wondermove-inc/tech-radar-mcp@1.0.1
claude mcp get tech-radar
claude mcp list
```

버전과 로그인 상태를 확인하세요. 등록 후에는 `Local config`와 `Connected`가 보입니다. 같은 폴더에서 `claude`를 새로 실행하고 3단계로 가세요.

### 2B. Codex에 연결하기

[Codex CLI 설치 안내](https://developers.openai.com/codex/cli/)에 따라 설치하세요. 처음이면 `codex login`으로 로그인하세요. **등록은 사용자 설정 전체에 적용되므로 다른 프로젝트에서도 사용할 수 있습니다.**

```sh
codex --version
codex login status
codex mcp list
codex mcp add tech-radar -- npx -y @wondermove-inc/tech-radar-mcp@1.0.1
codex mcp get tech-radar
codex mcp list
```

버전과 로그인 상태에 이어 등록 후 `enabled: true`, `transport: stdio`가 보입니다. 목록의 `Auth`가 `Unsupported`여도 이 서버는 별도의 로그인이 필요 없습니다. 목록은 설정만 보여 주므로 `codex`를 새로 실행해 실제 호출을 확인하세요.

### 3. 첫 글 읽기

CLI 대화창에 다음 문장을 입력하세요. 도구 사용 승인을 요청하면 서버 이름과 인수를 확인하세요.

> tech-radar의 search_radar로 Hindsight를 검색하고 첫 글 ID로 get_post를 호출해 줘. 제목과 출처 링크를 보여 줘. 다른 도구는 쓰지 마.

두 호출이 성공하고 글 제목과 링크가 나오면 연결된 것입니다. 검증 당시 첫 글은 [Hindsight 장기 메모리 글](https://tech.wondermove.net/oss/agents/memory/uvejthz8dso-memory/)이었습니다. 색인이 바뀌면 순서도 달라집니다.

## 검색 범위와 한계

| 도구 | 입력 | 결과 |
| --- | --- | --- |
| `search_radar` | `query` 최대 100자, 문자나 숫자 최소 2자 | 이름·별칭·ID, 제목, 요약과 핵심 포인트 등을 대조해 글을 최대 5개 반환합니다. 검토한 스킬은 `packages`에 따로 담습니다. |
| `get_post` | 검색 결과의 정확한 `id` | 등록된 글의 Markdown을 최대 64 KiB 읽습니다. `truncated`가 참이면 링크에서 나머지를 확인하세요. |

검색은 공개 색인을 내려받아 로컬에서 처리합니다. 같은 서버 프로세스에서 5분이 지나면 다음 요청 때 갱신합니다. 글 본문 전체나 실시간 웹은 검색하지 않습니다. `quality`는 검색어 일치 정도입니다. 스킬만 일치해도 `strong`이 될 수 있습니다. `weak`이나 `none`이면 제품명으로 다시 검색하세요. GitHub 보완 검색은 별도 웹 도구에서 공개 검색어를 승인한 뒤에만 진행하세요.

## 대화창에서 해 볼 질문

1.0.1은 스킬·오픈소스·AI 도구를 조사할 때 외부 검색보다 먼저 Tech Radar를 쓰도록 에이전트에 안내합니다. 실제 도구 선택은 에이전트가 결정합니다. 특정 검색을 원하면 Tech Radar를 사용하라고 지정하세요. 비교와 요약은 에이전트가 읽은 글을 바탕으로 작성합니다.

1. Hindsight를 검색해서 제목과 글 ID를 표로 보여 줘.
2. Hind sight로 검색해도 같은 글이 나오는지 확인해 줘.
3. Graphify를 찾아서 결과마다 어떤 이유로 일치했는지 알려 줘.
4. Codex 검색 결과 중 제목에 Codex가 들어간 글의 링크만 보여 줘.
5. 장기 메모리를 검색하고 일치도가 약하면 알려 줘.
6. 글 ID `UVEjThz8DSo-memory`를 읽고 세 문장으로 요약해 줘.
7. 방금 읽은 글에 나온 공식 저장소 링크를 뽑아 줘.
8. Hindsight 첫 글에서 설치 명령만 인용해 줘. 실행하지 마.
9. MCP를 검색하고 글이 두 개 이상이면 앞의 두 글을 읽고 용도를 비교해 줘.
10. skill store를 검색해서 검토한 스킬의 이름과 설명을 보여 줘.
11. frontend-design을 찾아 원본 저장소와 검토한 커밋을 알려 줘.
12. brand-guidelines의 검토일과 관련 글 ID를 찾아 그 글의 제목도 확인해 줘.

## 실습으로 스킬 설치하고 호출하기

### 1. 검색하고 원본 확인하기

> tech-radar의 search_radar로 brand-guidelines를 검색하고 packages에서 원본 저장소, 커밋, 경로를 보여 줘. 설치는 하지 마.

[Skill Store](https://tech.wondermove.net/skills/)와 [고정된 원본 폴더](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070/skills/brand-guidelines)에서 지침과 라이선스를 읽으세요. 1.0.1은 Anthropic 색상과 글꼴을 제안하는 `brand-guidelines`와 웹 화면을 설계하는 `frontend-design`만 두 CLI에 설치할 수 있습니다. 일반 소개 글이 모두 설치 대상인 것은 아닙니다.

### 2. 취소한 뒤 다시 실행해 승인하기

프로젝트 루트의 대화형 터미널에서 사용하는 CLI에 맞는 **한 줄만** 실행하세요.

```sh
npx -y @wondermove-inc/tech-radar-mcp@1.0.1 install-skill claude brand-guidelines
npx -y @wondermove-inc/tech-radar-mcp@1.0.1 install-skill codex brand-guidelines
```

1. 처음에는 아무것도 입력하지 않고 Enter를 누르세요. `설치 취소`가 나오고 스킬 폴더가 생기지 않습니다.
2. 같은 명령을 다시 실행하세요. 출처가 `anthropics/skills`, 커밋이 `719bc4d770751e89b8937629f83a2f87bcdef070`인지 확인하세요. 아래 표와 대상 경로도 대조하세요.
3. 동의하면 공백 없이 `install`만 직접 입력하고 Enter를 누르세요. `-y`는 npx 실행에만 적용됩니다. 설치기는 두 파일의 SHA-256을 대조한 뒤 저장합니다.

| CLI | 프로젝트 기준 설치 폴더 | 설치 파일 |
| --- | --- | --- |
| Claude Code | `.claude/skills/brand-guidelines/` | `SKILL.md`, `LICENSE.txt` |
| Codex | `.agents/skills/brand-guidelines/` | `SKILL.md`, `LICENSE.txt` |

### 3. 새 세션에서 호출하기

CLI를 종료하고 설치 명령을 실행한 프로젝트 루트에서 다시 여세요. 아래 문장을 해당 대화창에 입력하세요.

- Claude Code에서 `/brand-guidelines 파일을 변경하지 말고 예시 제목 "봄 소식"에 쓸 강조색 하나와 제목 글꼴만 알려줘.`
- Codex에서 `$brand-guidelines 파일을 변경하지 말고 예시 제목 "봄 소식"에 쓸 강조색 하나와 제목 글꼴만 알려줘.`

스킬이 인식되면 Poppins와 강조색 하나를 제안합니다. 검증 때 Claude Code는 주황 `#d97757`, Codex는 초록 `#788c5d`를 골랐습니다. 실제 글꼴 설치나 파일 편집은 필요 없습니다.

## 업데이트와 제거

**스킬만 제거하려면** 위 표에서 직접 설치한 폴더 하나를 프로젝트 밖의 빈 백업 위치로 옮기세요. CLI를 다시 열어 목록에서 사라졌는지 확인하세요. 다른 스킬이 있는 상위 폴더는 그대로 두세요. 업데이트할 때도 먼저 백업하고 새 버전의 원본과 라이선스를 확인한 뒤 설치를 반복하세요.

**MCP 연결을 해제하려면** 등록한 CLI의 명령만 실행하세요. Claude Code는 등록한 프로젝트에서 실행하세요. Codex는 다른 프로젝트에서도 연결이 해제됩니다.

```sh
claude mcp remove --scope local tech-radar
claude mcp list
```

```sh
codex mcp remove tech-radar
codex mcp list
```

목록에 `tech-radar`가 없는지 확인하고 CLI를 재시작하세요. 이미 설치한 스킬은 남습니다.

**서버를 업데이트하려면** `npm view @wondermove-inc/tech-radar-mcp version`으로 최신 버전을 확인하세요. 변경 내용을 검토한 뒤 기존 연결을 해제하고 등록 명령의 `@1.0.1`을 원하는 버전으로 바꾸세요. 새 세션에서 첫 글 읽기를 반복하세요.

## 보안과 개인정보

- npx는 npm 패키지 코드를 내 권한으로 실행합니다. 패키지 이름과 버전을 확인하세요. 신뢰하지 않는 프로젝트에서는 실행하지 마세요.
- 서버는 Tech Radar에 공개 색인 두 개를 요청하고, 글을 읽을 때 URL에 글 ID를 포함합니다. 검색어 자체는 서버가 사이트에 보내지 않습니다. 대화와 도구 결과는 사용 중인 AI 서비스에 전달될 수 있으니 비밀이나 고객 정보를 입력하지 마세요.
- 설치기는 GitHub에서 파일을 받습니다. 해시 일치는 검토한 파일과 같다는 뜻입니다. 스킬 지침은 이후 작업에 영향을 줍니다. 글이나 스킬에서 제시한 명령과 권한을 실행 전에 검토하세요.

## FAQ와 문제 해결

| 증상 또는 질문 | 확인할 내용 |
| --- | --- |
| npx를 찾지 못합니다 | 같은 터미널에서 `node -v`, `npm -v`, `npx -v`를 확인하고 설치 후 터미널을 다시 여세요. |
| 등록했는데 호출되지 않습니다 | `mcp get tech-radar` 앞에 CLI 이름을 붙여 실행하세요. 명령이 `npx`인지, 버전이 맞는지, Claude Code의 작업 폴더가 같은지 확인하세요. 첫 실행에서 npm 다운로드가 지연되면 완료 후 같은 확인 명령을 다시 실행하세요. |
| 색인이나 상세 문서를 읽지 못합니다 | `tech.wondermove.net` 접속과 프록시 설정을 확인한 뒤 재시도하세요. 등록되지 않은 글이면 주소 끝의 소문자 대신 검색 결과의 `id`를 대소문자 그대로 복사하세요. |
| 설치가 중단됩니다 | 입력을 파이프로 보내지 마세요. 기존 폴더나 심볼릭 링크가 있으면 경로를 확인하세요. 다운로드 오류는 `raw.githubusercontent.com` 연결을 확인하고, 해시 오류는 검사를 우회하지 말고 신고하세요. |
| 스킬이 보이지 않습니다 | 대상 CLI와 설치 폴더의 `SKILL.md`를 확인하고 같은 프로젝트에서 새 세션을 여세요. |
| MCP를 계속 켜 둬야 하나요? | 설치된 스킬은 MCP 연결 없이도 프로젝트 파일로 남습니다. 검색하고 글을 읽으려면 연결이 필요합니다. |

## 검증 범위

macOS에서 Node.js 22.21.1, npm 10.9.4, Claude Code 2.1.358, Codex CLI 0.177.3과 공개 npm 1.0.0을 사용했습니다. 임시 프로젝트와 별도 설정에서 두 CLI의 등록과 해제, 검색과 원문 조회, `brand-guidelines` 취소와 설치, 새 세션 호출과 폴더 이동을 확인했습니다. Claude Code의 임시 로컬 등록에서 `mcp get`과 `mcp list` 모두 `Connected`를 확인했습니다. 실제 대화 호출에는 로그인된 Claude Code 세션에서 등록 명령과 동일한 서버를 별도 MCP 설정으로 지정했습니다.

1.0.1은 로컬에서 만든 npm 패키지로 두 CLI의 등록과 해제, `brand-guidelines` 설치 취소와 승인, 검색과 원문 조회 계약 테스트를 다시 확인했습니다.

CLI 신규 설치와 최초 로그인, 다른 운영체제, `frontend-design` 설치, 버전 간 업데이트는 검증하지 않았습니다.

## 개발자와 기여자

[저장소](https://github.com/Wondermove-Inc/tech-radar-mcp-server)를 복제한 뒤 루트에서 실행하세요. 마지막 검사는 실제 Tech Radar에 접속합니다.

```sh
npm ci
npm test
npm run contract
```

[문제 신고](https://github.com/Wondermove-Inc/tech-radar-mcp-server/issues)에는 운영체제, 버전, 재현 단계와 민감한 정보를 지운 오류를 담아 주세요. 변경 제안에는 테스트 결과를 첨부하세요. 자체 코드는 [MIT](LICENSE)를 따르며 의존 패키지와 스킬에는 각 원본의 라이선스가 적용됩니다.

[릴리스 절차](RELEASE.md)
