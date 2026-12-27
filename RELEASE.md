# 독립 릴리스와 복구

1. Node 22 최신 패치에서 npm ci, npm test, npm run contract를 실행한다. MCP CI의 test와 live를 각각 확인한다. live 실패 시 운영 응답과 네트워크를 구분하고 통과 전까지 중단한다.
2. 호환 수정은 patch, 추가 기능은 minor, 호환이 깨지면 major를 올린다. package.json, lockfile, 서버가 알리는 버전과 문서의 고정 버전을 맞춘다. npm pack 목록을 package-files.txt와 대조하고 깨끗한 임시 경로에 설치해 node contract.mjs 절대경로로 확인한다. 두 클라이언트에서도 검색과 상세를 재현한다.
3. 최초 공개 전에는 전체 브랜치·태그와 과거 객체·메시지·작성자 정보, 이슈 및 PR, 워크플로 로그, 배포 파일을 재검토한다. 비밀과 사내자료가 없어야 한다. 원본 재배포 권한, 프로젝트 자체 라이선스와 의존 라이선스, npm 조직의 소유권 및 배포 권한을 확인한다. 공개 npm에는 소스도 포함된다. 자체 코드는 MIT로 배포한다. 별도로 내려받는 스킬에는 각 원본 라이선스가 적용된다. 공개 검증 전에는 저장소를 비공개로 유지한다.
4. 오너가 승인한 뒤에만 병합하고 공개용 메타데이터 변경도 별도 검토한다. GitHub 공개와 npm 공개는 각각 승인받는다. 최종 커밋에서 검사한 tarball의 해시와 v버전 태그를 기록하고 승인된 동일 파일만 발행한다. CI는 발행하지 않는다.
5. 정식 npx 등록을 양쪽에서 재검증한 뒤 사이트의 버전과 잠금을 갱신한다. 문제가 있으면 사이트 전환을 중단하고 직전 정상 버전 또는 이전 체크아웃을 재등록한다. 결함 버전은 사용 중지 공지 후 새 패치로 대체하고 설치된 사용자 파일은 보존한다.

[저장소](https://github.com/Wondermove-Inc/tech-radar-mcp-server) · [CI 기록](https://github.com/Wondermove-Inc/tech-radar-mcp-server/actions)
