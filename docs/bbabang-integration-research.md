# 빠방 연동 조사 기록

조사일: 2026-10-16

## 확인된 공개 출처

- 빠방 공식 사이트: https://bbabang.net/
- 빠방 공개 웹앱: https://web.bbabang.net/
- 공식 App Store 소개: https://apps.apple.com/kr/app/%EB%B9%A0%EB%B0%A9-%EB%B9%A0%EB%A5%B8-%EB%B0%A9%ED%83%88%EC%B6%9C-%EC%98%88%EC%95%BD-%ED%8F%89%EC%A0%90-%EC%A1%B0%ED%9A%8C/id6444058766
- Google Play 소개: https://play.google.com/store/apps/details?id=com.keigon.roomescape&hl=ko
- UX 분석 자료: https://weeklyuxuichallenge.oopy.io/ba6c2e72-63c9-4d07-b6ef-9bd6c8c2b5b2
- 공개 예시 매장 페이지: https://web.bbabang.net/stores/GmgZQonc
- 공개 예시 테마 페이지: https://web.bbabang.net/stores/gYrptw2L/themes/IPtVbPIa

## 공개 페이지에서 확인한 데이터 필드

공개 테마/매장 페이지에는 지역·세부 지역, 매장명, 매장 주소, 운영 중인 테마 수, 테마명, 가격, 추천 퍼센트, 난이도, 플레이 시간, 공포도, 활동성, 설명, 리뷰 수와 리뷰 본문이 표시된다. UX 분석 자료는 테마별 이미지, 이미 플레이한 테마 필터, 추천 퍼센트, 날짜 가로 스크롤, 빠른 예약을 주요 사용 흐름으로 설명한다.

## 기술적으로 확인한 범위

공개 Flutter 웹 번들을 정적으로 확인한 결과 Firebase 프로젝트 식별자와 Firestore 사용 코드가 포함되어 있고, Firebase App Check 및 로그인 흐름이 존재한다. 노출된 Cloud Functions URL에는 `verifytoken`, `signInWithKakao`, `cobangLocationView`, `fetchReservAndUpdateMeili`, `reserveBooking`, `checkUserExist`, `getUsersDTRIs`가 확인됐다. 테마 데이터 모델에는 `roomTitle`, `storeName`, `recommendPercent`, `difficultyTotalRating`, `fearTotalRating`, `activityTotalRating`, `price`, `playtime`, `reviewCount` 등의 필드가 확인됐다.

## 제한과 구현 원칙

빠방의 외부 개발자용 공식 API 문서, API 키 발급 절차, 사용 허가, 안정적인 검색 엔드포인트는 공개 확인되지 않았다. 공식 웹앱은 Vercel 보안 체크포인트를 사용하며, 내부 Firestore 컬렉션·보호된 Firebase 호출을 추측해 호출하거나 타 서비스의 앱/API를 동일하게 복제하는 것은 구현하지 않는다. 빠방의 UI 아이디어를 참고하는 것과 빠방의 데이터·내부 API를 허가 없이 재사용하는 것은 구분한다.

따라서 안전한 구현은 다음 둘 중 하나다.

1. 빠방 운영자로부터 공식 API/데이터 이용 허가와 문서를 받아 서버 측 어댑터로 연결한다. 키·토큰은 프로젝트 Secrets에 저장하고, 사용자 브라우저에 노출하지 않는다.
2. 문틈이 직접 보유하거나 허가받은 전국 방탈출 데이터베이스를 별도로 구축하고, 같은 검색·선택·일지 작성 UX를 제공한다. 데이터 출처와 업데이트 정책을 UI에 표시한다.

현재 프로젝트에는 빠방 공식 API 키나 허가가 없다. 허가 없이 하는 대안은 빠방 데이터의 전국 DB 연동이 아니라, 문틈 자체 DB와 검색 페이지다.
