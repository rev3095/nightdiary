# 문틈 전국 방탈출 테마 카탈로그 구현 계획

## 구현 방향

빠방의 비공개 API를 복제하지 않고, 문틈이 보유·확장할 수 있는 `escapeThemes` 카탈로그를 관리형 MySQL에 추가한다. 공개적으로 확인 가능한 초기 큐레이션 데이터를 넣고, 이후 공식 출처를 확인한 데이터만 같은 스키마로 확장할 수 있게 한다. 브라우저는 tRPC를 통해 검색 결과를 받고, 일기 작성 폼에서 테마를 선택하면 매장·테마 정보가 자동으로 기록된다.

## 화면과 흐름

- `/themes`: 검색어, 17개 지역 필터, 정렬을 지원하는 방탈출 테마 탐색 페이지. 실제 초기 카탈로그의 수록 범위를 표시한다. 테마 카드에서 매장·지역·확인된 가격·플레이 시간·출처·확인일을 확인하고 일기 작성으로 이동한다. 난이도·공포도·활동성·추천도는 검증된 제공처가 없어 표시하지 않으며 실시간 또는 전체 전국 데이터라고 주장하지 않는다.
- `/`: 기존 호텔 로비와 기억의 복도를 유지한다. 새 일기 작성 폼에 `방탈출 테마 찾기`를 추가하고, 선택한 테마의 매장명과 테마명을 자동 입력한다. 직접 입력도 허용해 카탈로그에 아직 없는 테마를 기록할 수 있다.
- DB: 테마 카탈로그와 개인 일기를 분리한다. 일기에는 선택한 `themeId`를 nullable로 저장해 기존 기록과 수동 입력을 보존한다.

## 디자인

- **Design Movement**: 어두운 부티크 호텔 아카이브와 야간 도서관의 검색 데스크.
- **Core Principles**: 검색은 빠르고 조용하게, 정보는 카드 한 장에 읽히게, 선택 순간에는 황동 표식으로 확신을 주고, 데이터 출처는 숨기지 않는다.
- **Color Philosophy**: 먹색 바탕 위 청록 검색면과 황동 선택선으로 차분한 탐색과 발견의 순간을 분리한다.
- **Layout Paradigm**: 중앙 정렬된 일반 검색창 대신 복도형 헤더, 왼쪽 필터 선반, 오른쪽 결과 카드가 이어지는 여백 많은 기록실 구조.
- **Signature Elements**: 객실 번호형 결과 인덱스, 황동 테마 표식, 검색 결과를 감싸는 얇은 문틀.
- **Interaction Philosophy**: 검색어를 입력할 때 결과가 즉시 좁혀지고, 카드의 `이 테마로 기록` 선택이 일기 작성으로 자연스럽게 이어진다.
- **Animation**: 결과 카드는 120ms 간격으로 페이드업하고, 선택 버튼은 문틈의 빛처럼 짧게 밝아진다. `prefers-reduced-motion`에서는 전환을 제거한다.
- **Typography System**: Noto Sans KR은 필터·수치, Noto Serif KR은 테마명·일기 연결 문구, Cormorant Garamond는 영문 인덱스를 맡는다.
- **Brand Essence**: 전국의 방탈출을 찾아 기억으로 체크인하는 개인 호텔. 성격은 몽환적이고, 정확하며, 다정하다.
- **Brand Voice**: "어떤 문을 열어볼까요?" / "테마를 고르면, 오늘의 일지가 바로 준비됩니다."
- **Signature Brand Color**: 오래된 황동빛 `#c1a475`.

## 구조

- `drizzle/schema.ts`, `drizzle/*.sql`: 테마 카탈로그와 일기 선택 테마 관계.
- `shared/theme.ts`: 검색·테마 응답 타입과 입력 검증.
- `server/themes.ts`, `server/themeRouter.ts`: 검색·상세 조회 서버 로직.
- `client/src/components/ThemeSearchPanel.tsx`: 작성 폼과 독립 페이지가 공유하는 검색 UI.
- `client/src/pages/ThemeCatalog.tsx`: `/themes` 독립 검색 페이지.
- `client/src/components/DiaryForm.tsx`: 선택 테마를 일기 입력과 연결.
- `client/src/pages/Home.tsx`, `client/src/App.tsx`: 진입 경로와 선택 후 작성 전환.
