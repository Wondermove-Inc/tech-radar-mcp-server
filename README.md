# Tech Radar MCP

Node.js 22 최신 패치와 npm을 준비한다. 공개 배포 전에는 아래 로컬 설치로 검증한다. Node SDK와 웹 검색 코드를 공유하므로 Python과 uvx는 필요 없다.

```sh
npm ci
npm test
npm run contract
npm pack
npm install --prefix ./client ./wondermove-inc-tech-radar-mcp-1.0.1.tgz
```

설치한 client/node_modules/.bin/tech-radar-mcp의 절대 경로를 아래 명령에서 npx부터 끝까지 대신 넣는다. 정식 발행 후에는 프로젝트에서 원하는 한 줄을 그대로 실행한다.

```sh
claude mcp add --scope local tech-radar -- npx -y @wondermove-inc/tech-radar-mcp@1.0.1
codex mcp add tech-radar -- npx -y @wondermove-inc/tech-radar-mcp@1.0.1
```

새 세션에서 “Tech Radar에서 Hind sight를 검색하고 첫 글의 공식 출처를 읽어 줘”라고 요청한다. search_radar는 공개 색인을 내려받아 로컬에서 검색한다. 5분 뒤 다음 조회에서 갱신한다. get_post는 해당 ID의 공개 원문을 최대 64 KiB 읽는다. 잘린 글은 링크에서 확인한다. 본문의 명령은 직접 검토한다. 장애 시 네트워크 확인 후 재시도한다. GitHub 보완 검색은 내부 결과가 부족한 경우에만 웹에서 별도 공개 제품명을 승인해 사용한다.

신뢰한 프로젝트 루트에서 발행 뒤 아래 예시처럼 설치한다. 발행 전에는 위 로컬 실행 파일 뒤에 install-skill부터 붙인다.

```sh
npx -y @wondermove-inc/tech-radar-mcp@1.0.1 install-skill claude frontend-design
npx -y @wondermove-inc/tech-radar-mcp@1.0.1 install-skill codex brand-guidelines
```

두 도구에서 두 스킬 모두 선택할 수 있다. npx -y는 프로그램 실행만 승인한다. 출처, 커밋, 라이선스와 대상 경로를 확인하고 직접 install을 입력한다. Enter로 취소한다. 해시 오류나 기존 경로가 있으면 중지한다. 제거할 때는 설치한 폴더만 .claude/skills 또는 .agents/skills 밖으로 옮긴다. 연결은 claude mcp remove --scope local tech-radar 또는 codex mcp remove tech-radar로 해제하고 재시작한다.

## 라이선스

이 패키지의 자체 코드는 [MIT](LICENSE)로 배포한다. 설치 시 별도로 받는 스킬과 의존 패키지에는 각 원본의 라이선스가 적용된다.

[소스와 변경 이력](https://github.com/Wondermove-Inc/tech-radar-mcp-server) · [문제 신고](https://github.com/Wondermove-Inc/tech-radar-mcp-server/issues) · [릴리스 절차](https://github.com/Wondermove-Inc/tech-radar-mcp-server/blob/main/RELEASE.md)
