# 직장인 문서 프롬프트 빌더

직장인의 문서 작성(보고서·기획서·인사평가·채용·커리어) 프롬프트를 골라서, 채우고, 복사하는 정적 웹앱입니다.
빌드 도구 없이 HTML/CSS/JS 4개 파일로 동작하며, **폴더째 복사하면 새 주제의 빌더가 됩니다.**

## 파일 구조

| 파일 | 역할 |
|---|---|
| `index.html` | 페이지 뼈대 |
| `style.css` | 디자인 (색상은 CSS 변수) |
| `app.js` | 앱 로직 (수정할 일 거의 없음) |
| `data.js` | **모든 콘텐츠** — 사이트 제목, 테마 색, 빌더/필드/스타일 데이터 |

## 로컬 실행

폴더에서 아무 정적 서버나 실행하면 됩니다:

```
npx serve .
```

또는 `index.html`을 브라우저로 직접 열어도 동작합니다.

## 데이터 관리 (관리자 모드)

1. 우측 상단 **⚙️ 관리자** 클릭
2. 빌더 추가 / 수정 / 복제 / 삭제 / 순서 변경
3. 변경사항은 **현재 브라우저(localStorage)에만** 저장됨
4. 배포 사이트에 반영하려면 → **💾 data.js 내보내기**로 받은 파일을 프로젝트의 `data.js`와 교체 후 재배포
5. **📤 JSON 백업 / 📥 JSON 가져오기**로 다른 브라우저·PC와 데이터 이동 가능
6. **↩️ 초기화** — localStorage를 비우고 `data.js` 기본값으로 복귀

### 데이터 구조 (data.js 직접 편집 시)

```js
{
  id: "myBuilder",          // 고유 ID (영문)
  emoji: "🆕",
  title: "빌더 이름",
  description: "설명",
  fields: [                  // 입력 필드
    { id: "topic", label: "주제", type: "text|textarea|select",
      options: ["선택형일 때만"], default: "기본값", placeholder: "힌트" }
  ],
  template: "프롬프트 본문... {topic} 자리에 필드 값이 들어감",
  styles: [                  // 스타일 프리셋 (클릭 시 필드 값 덮어쓰기)
    { id: "quick", label: "빠르게", emoji: "⚡", overrides: { topic: "..." } }
  ]
}
```

- 템플릿에서 `{필드ID}`가 값으로 치환됩니다.
- **값이 빈 필드가 포함된 줄은 결과에서 자동 생략**됩니다 (선택 입력 처리).

## 다른 주제로 복제하기

1. 이 폴더를 통째로 복사 (예: `prompt-builder-study/`)
2. `data.js`에서 `SITE_CONFIG`(제목/부제/테마 색)와 `BUILDERS`만 교체
3. 끝. 로직/디자인은 그대로 재사용됩니다.

## Vercel 배포

1. 이 폴더를 GitHub 저장소로 푸시
2. [vercel.com](https://vercel.com) → Add New Project → 저장소 선택
3. Framework Preset: **Other**, 빌드 설정 없음 → Deploy

## URL 공유

**🔗 공유 링크** 버튼은 현재 선택(빌더 + 스타일 + 입력값)을 Base64로 인코딩해
`?q=...` 형태의 URL로 복사합니다. 링크를 열면 같은 상태가 복원됩니다.
