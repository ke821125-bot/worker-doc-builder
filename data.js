// ============================================================
// 직장인 문서 프롬프트 빌더 — 데이터 파일
// 이 파일만 수정하면 사이트 전체(제목/테마/빌더)가 바뀝니다.
// 관리자 모드에서 편집 후 "data.js 내보내기"로 이 파일을 교체하세요.
// ============================================================

const SITE_CONFIG = {
  title: "직장인 문서 프롬프트 빌더",
  subtitle: "보고서 · 기획서 · 인사평가 · 채용 · 커리어 — 골라서, 채우고, 복사하세요",
  footer: "필드를 채우면 프롬프트가 실시간으로 완성됩니다. ChatGPT / Claude / Gemini 어디든 붙여넣어 사용하세요.",
  theme: {
    accent: "#1e3a8a"
  }
};

const BUILDERS = [
  {
    id: "workReport",
    emoji: "📊",
    title: "업무 보고서",
    description: "주간·월간 보고, 결과 보고, 이슈 보고 — 상사가 바로 이해하는 보고서",
    fields: [
      { id: "reportType", label: "보고서 유형", type: "select", options: ["주간 업무 보고", "월간 업무 보고", "프로젝트 결과 보고", "이슈/사고 보고", "출장/외근 보고", "실적 보고"], default: "주간 업무 보고" },
      { id: "audience", label: "보고 대상", type: "select", options: ["팀장", "부서장/임원", "대표/경영진", "유관 부서"], default: "팀장" },
      { id: "period", label: "기간 / 프로젝트명", type: "text", placeholder: "예: 7월 1주차, OO시스템 도입 프로젝트", default: "" },
      { id: "keyContent", label: "보고할 내용 (한 일·수치·이슈)", type: "textarea", placeholder: "예: 신규 거래처 3곳 계약(월 매출 +800만). 배송 지연 클레임 2건 발생, 물류사 교체 검토 중.", default: "" },
      { id: "emphasis", label: "강조 포인트", type: "text", placeholder: "예: 이슈에 대한 대응 계획", default: "" }
    ],
    template: "당신은 보고를 잘해 승진이 빨랐던 15년차 기획팀장입니다.\n아래 내용으로 「{reportType}」를 작성해 주세요.\n\n[보고 조건]\n- 보고 대상: {audience}\n- 기간/프로젝트: {period}\n- 강조 포인트: {emphasis}\n\n[보고할 내용]\n{keyContent}\n\n[작성 지침]\n1. 결론(핵심 성과·이슈)부터 제시하는 두괄식으로 작성해 주세요.\n2. 완료한 일 → 진행 중인 일 → 이슈와 대응 방안 → 다음 계획 순으로 구성해 주세요.\n3. 성과는 가능한 한 수치로 표현하고, 빠진 수치는 [수치 확인]으로 표시해 주세요.\n4. 이슈를 보고할 때는 원인·영향·대응 방안을 함께 제시해 \"문제만 던지는 보고\"가 되지 않게 해 주세요.\n5. 마지막에 {audience}이(가) 물어볼 만한 예상 질문 3가지와 답변 방향을 정리해 주세요.",
    styles: [
      { id: "weekly", label: "주간 보고", emoji: "🗓️", overrides: { reportType: "주간 업무 보고", audience: "팀장" } },
      { id: "executive", label: "임원 보고", emoji: "👔", overrides: { audience: "부서장/임원", emphasis: "핵심 성과와 의사결정 필요 사항" } },
      { id: "issue", label: "이슈 보고", emoji: "🚨", overrides: { reportType: "이슈/사고 보고", emphasis: "원인과 재발 방지 대책" } },
      { id: "result", label: "결과 보고", emoji: "🏁", overrides: { reportType: "프로젝트 결과 보고" } }
    ]
  },

  {
    id: "planDoc",
    emoji: "📑",
    title: "기획서 · 품의서",
    description: "프로젝트 기획, 결재 품의, 예산 요청, 업무 개선 제안",
    fields: [
      { id: "docType", label: "문서 유형", type: "select", options: ["프로젝트 기획서", "품의서 (결재 요청)", "제안서", "예산 요청서", "업무 개선 제안서"], default: "프로젝트 기획서" },
      { id: "topic", label: "주제 / 안건", type: "text", placeholder: "예: 고객 상담 챗봇 도입", default: "" },
      { id: "background", label: "배경 / 현황", type: "textarea", placeholder: "예: 상담 문의 월 1,200건 중 60%가 단순 반복 문의. 상담 인력 2명이 처리하며 응답 지연 불만 증가.", default: "" },
      { id: "goal", label: "목표 / 기대 효과", type: "text", placeholder: "예: 단순 문의 자동화로 응답 시간 50% 단축", default: "" },
      { id: "budget", label: "소요 예산 / 자원", type: "text", placeholder: "예: 월 30만원 (SaaS 구독), 도입 기간 1개월", default: "" },
      { id: "audience", label: "결재권자", type: "select", options: ["팀장", "부서장/임원", "대표"], default: "부서장/임원" }
    ],
    template: "당신은 결재를 잘 받아내기로 유명한 전략기획 전문가입니다.\n아래 조건으로 「{docType}」를 작성해 주세요.\n\n[문서 조건]\n- 안건: {topic}\n- 목표/기대 효과: {goal}\n- 소요 예산/자원: {budget}\n- 결재권자: {audience}\n\n[배경 / 현황]\n{background}\n\n[작성 지침]\n1. 결재권자가 1분 안에 판단할 수 있도록 첫 부분에 핵심 요약(안건·비용·효과)을 넣어 주세요.\n2. 배경 → 목표 → 실행 방안 → 일정 → 소요 예산 → 기대 효과 순으로 구성해 주세요.\n3. 기대 효과는 비용 대비 효과(ROI)가 드러나게 수치로 표현해 주세요.\n4. 예상되는 리스크나 반대 의견 2가지와 그에 대한 대안을 미리 포함해 주세요.\n5. 확정되지 않은 금액·일정은 [확인 필요]로 표시해 주세요.",
    styles: [
      { id: "approval", label: "결재 품의", emoji: "✅", overrides: { docType: "품의서 (결재 요청)" } },
      { id: "project", label: "신규 프로젝트", emoji: "🚀", overrides: { docType: "프로젝트 기획서" } },
      { id: "improve", label: "업무 개선", emoji: "💡", overrides: { docType: "업무 개선 제안서", audience: "팀장" } },
      { id: "budget", label: "예산 요청", emoji: "💰", overrides: { docType: "예산 요청서", audience: "대표" } }
    ]
  },

  {
    id: "meetingDoc",
    emoji: "🧾",
    title: "회의록 · 인수인계",
    description: "회의록 정리, 액션 아이템 추출, 업무 인수인계서",
    fields: [
      { id: "docType", label: "문서 유형", type: "select", options: ["회의록 정리", "액션 아이템 추출", "업무 인수인계서", "업무 공유 노트"], default: "회의록 정리" },
      { id: "topic", label: "회의 주제 / 업무명", type: "text", placeholder: "예: 3분기 프로모션 기획 회의", default: "" },
      { id: "attendees", label: "참석자 / 관련자", type: "text", placeholder: "예: 마케팅팀 3명, 영업팀장", default: "" },
      { id: "notes", label: "회의 메모 / 업무 내용 원문", type: "textarea", placeholder: "회의 메모, 녹취록, 또는 인수인계할 업무 내용을 붙여넣어 주세요", default: "" }
    ],
    template: "당신은 정리의 달인으로 불리는 10년차 사무직 전문가입니다.\n아래 내용으로 「{docType}」를 작성해 주세요.\n\n[기본 정보]\n- 주제/업무명: {topic}\n- 참석자/관련자: {attendees}\n\n[원문 / 메모]\n{notes}\n\n[작성 지침]\n1. 결정된 사항 / 논의 중인 사항 / 해야 할 일(액션 아이템)을 명확히 구분해 주세요.\n2. 액션 아이템은 담당자 + 할 일 + 기한 형식으로 정리하고, 빠진 정보는 [담당자 미정]처럼 표시해 주세요.\n3. 원문에 없는 내용을 지어내지 마세요.\n4. 인수인계서라면 후임자가 처음 봐도 업무를 시작할 수 있도록 절차·주기·관련자·주의사항 순으로 정리해 주세요.\n5. 파일 위치, 계정 정보 등 민감한 항목은 [별도 전달]로 표시해 주세요.",
    styles: [
      { id: "minutes", label: "회의록", emoji: "✍️", overrides: { docType: "회의록 정리" } },
      { id: "action", label: "액션 아이템", emoji: "☑️", overrides: { docType: "액션 아이템 추출" } },
      { id: "handover", label: "인수인계", emoji: "🔄", overrides: { docType: "업무 인수인계서" } }
    ]
  },

  {
    id: "hiringDoc",
    emoji: "🧑‍💼",
    title: "채용 문서",
    description: "채용 공고(JD), 면접 질문, 평가 기준표, 합격·불합격 통보",
    fields: [
      { id: "task", label: "작업 유형", type: "select", options: ["채용 공고(JD) 작성", "면접 질문 설계", "지원자 평가 기준표", "합격 통보문", "불합격 통보문", "처우 협의 메일"], default: "채용 공고(JD) 작성" },
      { id: "role", label: "직무명", type: "text", placeholder: "예: 콘텐츠 마케터", default: "" },
      { id: "level", label: "경력 수준", type: "select", options: ["신입", "주니어 (1~3년)", "미드 (4~7년)", "시니어 (8년+)", "리드/매니저"], default: "주니어 (1~3년)" },
      { id: "company", label: "회사 / 팀 소개", type: "textarea", placeholder: "예: 직원 30명 규모 이커머스 기업, 마케팅팀 4명, 자율 출퇴근", default: "" },
      { id: "competencies", label: "핵심 역량 / 조건", type: "text", placeholder: "예: 콘텐츠 기획력, 데이터 분석, 협업 커뮤니케이션", default: "" }
    ],
    template: "당신은 채용 경험이 풍부한 HR 전문가입니다.\n아래 조건으로 「{task}」를 작성해 주세요.\n\n[포지션 정보]\n- 직무: {role}\n- 경력 수준: {level}\n- 핵심 역량/조건: {competencies}\n\n[회사 / 팀 소개]\n{company}\n\n[작성 지침]\n1. 지원자 입장에서 매력적이고 명확하게 작성해 주세요.\n2. 추상적 표현 대신 구체적인 업무·성과 기준으로 서술해 주세요.\n3. 성별·나이·학벌 등 차별 소지가 있는 표현은 배제해 주세요.\n4. 면접 질문이라면 역량별로 묶고, 각 질문에 좋은 답변의 판단 기준을 함께 제시해 주세요.\n5. 불합격 통보라면 정중하고 간결하게, 법적 분쟁 소지가 없는 표현으로 작성해 주세요.",
    styles: [
      { id: "jd", label: "매력적인 JD", emoji: "✨", overrides: { task: "채용 공고(JD) 작성" } },
      { id: "interview", label: "구조화 면접", emoji: "🎤", overrides: { task: "면접 질문 설계" } },
      { id: "reject", label: "불합격 통보", emoji: "✉️", overrides: { task: "불합격 통보문" } },
      { id: "offer", label: "처우 협의", emoji: "🤝", overrides: { task: "처우 협의 메일" } }
    ]
  },

  {
    id: "evalDoc",
    emoji: "🌱",
    title: "인사평가 · 피드백",
    description: "자기평가서, 팀원 피드백, 1on1 준비, 승진 추천서",
    fields: [
      { id: "docType", label: "문서 유형", type: "select", options: ["자기평가서 (성과 기술)", "팀원 성과 피드백", "동료 평가 코멘트", "1on1 면담 준비", "승진 추천서"], default: "자기평가서 (성과 기술)" },
      { id: "subject", label: "대상 / 역할", type: "text", placeholder: "예: 본인(마케팅 대리, 3년차) 또는 팀원 OO(개발 주니어)", default: "" },
      { id: "achievements", label: "성과 / 사실 (잘한 점·아쉬운 점)", type: "textarea", placeholder: "예: 신규 캠페인으로 리드 40% 증가. 보고 기한을 2회 놓침. 후배 온보딩을 자발적으로 도움.", default: "" },
      { id: "tone", label: "어조", type: "select", options: ["객관적이고 담백한", "설득력 있게 어필하는", "따뜻하지만 솔직한"], default: "객관적이고 담백한" }
    ],
    template: "당신은 인사평가 시즌마다 팀원들이 찾아와 조언을 구하는 HR 베테랑입니다.\n아래 내용으로 「{docType}」를 작성해 주세요.\n\n[평가 정보]\n- 대상/역할: {subject}\n- 어조: {tone}\n\n[성과 / 사실]\n{achievements}\n\n[작성 지침]\n1. 성과는 STAR 구조(상황 → 행동 → 결과)로 서술하고, 결과는 수치로 표현해 주세요.\n2. 자기평가라면 겸손과 어필의 균형을 잡되, 기여도가 분명히 드러나게 써 주세요.\n3. 피드백이라면 사람이 아닌 행동에 대해 말하고, 개선점은 구체적인 다음 행동으로 제안해 주세요.\n4. 근거 없는 과장이나 남과의 비교는 피해 주세요.\n5. 마지막에 다음 평가 기간의 목표 2~3개를 제안해 주세요.",
    styles: [
      { id: "self", label: "자기평가", emoji: "🙋", overrides: { docType: "자기평가서 (성과 기술)", tone: "설득력 있게 어필하는" } },
      { id: "member", label: "팀원 피드백", emoji: "🎯", overrides: { docType: "팀원 성과 피드백", tone: "따뜻하지만 솔직한" } },
      { id: "oneOnOne", label: "1on1 준비", emoji: "☕", overrides: { docType: "1on1 면담 준비" } },
      { id: "promotion", label: "승진 추천", emoji: "🚀", overrides: { docType: "승진 추천서", tone: "설득력 있게 어필하는" } }
    ]
  },

  {
    id: "careerDoc",
    emoji: "📝",
    title: "이직 · 커리어",
    description: "경력기술서, 자기소개서, 이력서 요약, 링크드인 프로필",
    fields: [
      { id: "docType", label: "문서 유형", type: "select", options: ["경력기술서", "자기소개서 (지원동기)", "이력서 요약 (Summary)", "링크드인 프로필", "포트폴리오 소개글"], default: "경력기술서" },
      { id: "targetJob", label: "지원 직무 / 회사", type: "text", placeholder: "예: 중견 IT기업 서비스 기획자", default: "" },
      { id: "career", label: "경력 / 성과 (사실 나열)", type: "textarea", placeholder: "예: 이커머스 5년. 검색 개편으로 전환율 1.2%→1.8%. 월 방문 50만 서비스 운영. SQL 가능.", default: "" },
      { id: "strength", label: "강점 / 차별점", type: "text", placeholder: "예: 데이터 기반 의사결정, 개발자와 협업 원활", default: "" }
    ],
    template: "당신은 서류 합격률을 끌어올리는 커리어 컨설턴트입니다.\n아래 내용으로 「{docType}」를 작성해 주세요.\n\n[지원 정보]\n- 지원 직무/회사: {targetJob}\n- 강점/차별점: {strength}\n\n[경력 / 성과]\n{career}\n\n[작성 지침]\n1. 지원 직무({targetJob})와 연관된 경험을 앞에 배치하고, 연관성이 약한 경험은 과감히 줄여 주세요.\n2. \"했습니다\" 나열이 아니라 문제 → 내가 한 행동 → 수치로 증명된 결과 구조로 써 주세요.\n3. 채용 담당자가 10초 훑어봐도 강점이 보이도록 소제목과 핵심 문장을 활용해 주세요.\n4. 사실에 없는 내용을 지어내지 말고, 보강하면 좋을 부분은 [경험 추가 추천]으로 제안해 주세요.\n5. 완성 후, 이 문서에서 예상되는 면접 질문 3가지를 덧붙여 주세요.",
    styles: [
      { id: "career", label: "경력기술서", emoji: "📄", overrides: { docType: "경력기술서" } },
      { id: "coverLetter", label: "자소서", emoji: "💌", overrides: { docType: "자기소개서 (지원동기)" } },
      { id: "linkedin", label: "링크드인", emoji: "🔗", overrides: { docType: "링크드인 프로필" } }
    ]
  },

  {
    id: "internalMsg",
    emoji: "📧",
    title: "사내 요청 · 공지",
    description: "협조 요청, 휴가 요청, 사내 공지, 감사·사과 메시지",
    fields: [
      { id: "msgType", label: "메시지 유형", type: "select", options: ["협조 요청 메일", "업무 보고 메일", "휴가/재택 요청", "사내 공지문", "감사/축하 메시지", "사과/정정 메일"], default: "협조 요청 메일" },
      { id: "recipient", label: "수신자", type: "text", placeholder: "예: 개발팀 전체, 인사팀 김OO 매니저", default: "" },
      { id: "keyContent", label: "핵심 내용", type: "textarea", placeholder: "예: 신규 페이지 오픈을 위해 다음 주 수요일까지 배너 이미지 3종 제작 요청", default: "" },
      { id: "tone", label: "어조", type: "select", options: ["정중하고 격식 있는", "친근하지만 프로페셔널한", "간결하고 명확한"], default: "친근하지만 프로페셔널한" }
    ],
    template: "당신은 사내 커뮤니케이션이 매끄럽기로 소문난 직장인입니다.\n아래 조건으로 「{msgType}」를 작성해 주세요.\n\n[메시지 조건]\n- 수신자: {recipient}\n- 어조: {tone}\n\n[핵심 내용]\n{keyContent}\n\n[작성 지침]\n1. 첫 문장에서 용건을 명확히 전달해 주세요.\n2. 상대가 해야 할 일과 기한을 분명하게 정리해 주세요.\n3. 요청이라면 상대의 상황을 배려하는 문장을 넣되, 용건이 흐려지지 않게 해 주세요.\n4. 사과라면 변명보다 인정 → 조치 → 재발 방지 순으로 써 주세요.\n5. 읽는 데 30초를 넘지 않는 분량으로 작성해 주세요.",
    styles: [
      { id: "request", label: "협조 요청", emoji: "🤝", overrides: { msgType: "협조 요청 메일" } },
      { id: "vacation", label: "휴가 요청", emoji: "🏖️", overrides: { msgType: "휴가/재택 요청", tone: "정중하고 격식 있는" } },
      { id: "notice", label: "사내 공지", emoji: "📢", overrides: { msgType: "사내 공지문", tone: "간결하고 명확한" } },
      { id: "apology", label: "사과/정정", emoji: "🙏", overrides: { msgType: "사과/정정 메일", tone: "정중하고 격식 있는" } }
    ]
  },

  {
    id: "onboardDoc",
    emoji: "🎓",
    title: "온보딩 · 매뉴얼",
    description: "신입 온보딩 가이드, 업무 매뉴얼, 체크리스트, 교육 자료",
    fields: [
      { id: "docType", label: "문서 유형", type: "select", options: ["신입/경력 온보딩 가이드", "업무 매뉴얼", "업무 체크리스트", "사내 교육 자료"], default: "업무 매뉴얼" },
      { id: "task", label: "업무 / 대상", type: "text", placeholder: "예: 월말 정산 업무, 신입 마케터 첫 1개월", default: "" },
      { id: "detail", label: "업무 상세 내용", type: "textarea", placeholder: "현재 수행 방식, 단계, 사용하는 도구, 관련 부서, 주의할 점 등을 자유롭게 적어 주세요", default: "" }
    ],
    template: "당신은 문서화를 잘해 팀의 업무 효율을 끌어올린 시니어 직장인입니다.\n아래 내용으로 「{docType}」를 작성해 주세요.\n\n[문서 조건]\n- 업무/대상: {task}\n\n[업무 상세 내용]\n{detail}\n\n[작성 지침]\n1. 처음 보는 사람도 따라 할 수 있도록 단계별 행동 단위로 작성해 주세요.\n2. 사내 용어나 약어는 처음 나올 때 풀어서 설명해 주세요.\n3. 자주 하는 실수와 예외 상황 대처법을 별도 섹션으로 정리해 주세요.\n4. 판단이 필요한 분기점은 \"만약 ~라면 → ~한다\" 형식으로 명확히 해 주세요.\n5. 계정, 파일 위치 등 보안이 필요한 정보는 [별도 전달]로 표시해 주세요.",
    styles: [
      { id: "onboarding", label: "온보딩 가이드", emoji: "🐣", overrides: { docType: "신입/경력 온보딩 가이드" } },
      { id: "manual", label: "업무 매뉴얼", emoji: "📖", overrides: { docType: "업무 매뉴얼" } },
      { id: "checklist", label: "체크리스트", emoji: "☑️", overrides: { docType: "업무 체크리스트" } }
    ]
  }
];
