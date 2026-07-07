/* ============================================================
   Biz Prompt Builder — 앱 로직
   데이터는 data.js(SITE_CONFIG, BUILDERS)에서 읽어옵니다.
   관리자 수정본은 localStorage에 저장되며 기본 데이터보다 우선합니다.
   ============================================================ */

const LS_KEY = "promptBuilder.builders.v1";

// ---------- 상태 ----------
let builders = loadBuilders();
let state = {
  builderId: builders[0] ? builders[0].id : null,
  styleId: null,
  values: {}
};

// ---------- 저장/불러오기 ----------
function loadBuilders() {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (e) { /* 손상된 저장본은 무시하고 기본값 사용 */ }
  return JSON.parse(JSON.stringify(BUILDERS));
}

function saveBuilders() {
  localStorage.setItem(LS_KEY, JSON.stringify(builders));
}

// ---------- 유틸 ----------
function $(sel) { return document.querySelector(sel); }

function b64encode(str) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(str)));
}
function b64decode(b64) {
  return new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
}

function getBuilder(id) {
  return builders.find(b => b.id === id) || builders[0];
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

// ---------- URL 공유 ----------
function readStateFromURL() {
  const q = new URLSearchParams(location.search).get("q");
  if (!q) return;
  try {
    const data = JSON.parse(b64decode(q));
    if (data.b && getBuilder(data.b) && getBuilder(data.b).id === data.b) {
      state.builderId = data.b;
      initValues();
      if (data.s) applyStyle(data.s, false);
      if (data.f && typeof data.f === "object") {
        Object.assign(state.values, data.f);
      }
    }
  } catch (e) { /* 잘못된 공유 링크는 무시 */ }
}

function buildShareURL() {
  const payload = { b: state.builderId, s: state.styleId, f: state.values };
  const q = b64encode(JSON.stringify(payload));
  return location.origin + location.pathname + "?q=" + encodeURIComponent(q);
}

// ---------- 값 초기화 / 스타일 적용 ----------
function initValues() {
  const b = getBuilder(state.builderId);
  state.values = {};
  state.styleId = null;
  (b.fields || []).forEach(f => { state.values[f.id] = f.default || ""; });
}

function applyStyle(styleId, rerender = true) {
  const b = getBuilder(state.builderId);
  const style = (b.styles || []).find(s => s.id === styleId);
  if (!style) return;
  state.styleId = styleId;
  Object.assign(state.values, style.overrides || {});
  if (rerender) { renderStyles(); renderForm(); renderOutput(); }
}

// ---------- 프롬프트 조립 ----------
function assemblePrompt() {
  const b = getBuilder(state.builderId);
  if (!b) return "";
  const lines = (b.template || "").split("\n");
  const out = [];
  for (const line of lines) {
    const ids = [...line.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
    // 빌더에 존재하는 필드인데 값이 비어 있으면 그 줄은 생략
    const hasEmptyKnown = ids.some(id => {
      const known = (b.fields || []).some(f => f.id === id);
      return known && !(state.values[id] || "").trim();
    });
    if (hasEmptyKnown) continue;
    out.push(line.replace(/\{(\w+)\}/g, (m, id) => {
      const known = (b.fields || []).some(f => f.id === id);
      return known ? state.values[id] : m; // 미정의 필드는 그대로 노출해 오타를 드러냄
    }));
  }
  // 내용이 전부 생략된 섹션의 [헤더] 줄도 제거
  const isHeader = line => /^\[.+\]\s*$/.test(line);
  const cleaned = [];
  for (let i = 0; i < out.length; i++) {
    if (isHeader(out[i])) {
      let j = i + 1;
      while (j < out.length && !out[j].trim()) j++;
      if (j >= out.length || isHeader(out[j])) continue; // 빈 섹션 → 헤더 생략
    }
    cleaned.push(out[i]);
  }
  // 3줄 이상 연속 빈 줄 정리
  return cleaned.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

// ---------- 렌더링 ----------
function renderAll() {
  renderHeader();
  renderTabs();
  renderBuilderHead();
  renderStyles();
  renderForm();
  renderOutput();
}

function renderHeader() {
  document.title = SITE_CONFIG.title;
  $("#siteTitle").textContent = SITE_CONFIG.title;
  $("#siteSubtitle").textContent = SITE_CONFIG.subtitle || "";
  $("#siteFooter").textContent = SITE_CONFIG.footer || "";
  if (SITE_CONFIG.theme && SITE_CONFIG.theme.accent) {
    document.documentElement.style.setProperty("--accent", SITE_CONFIG.theme.accent);
  }
}

function renderTabs() {
  const nav = $("#builderTabs");
  nav.innerHTML = "";
  builders.forEach(b => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "builder-tab" + (b.id === state.builderId ? " active" : "");
    btn.textContent = (b.emoji ? b.emoji + " " : "") + b.title;
    btn.addEventListener("click", () => {
      state.builderId = b.id;
      initValues();
      renderAll();
    });
    nav.appendChild(btn);
  });
}

function renderBuilderHead() {
  const b = getBuilder(state.builderId);
  if (!b) return;
  $("#builderTitle").textContent = (b.emoji ? b.emoji + " " : "") + b.title;
  $("#builderDesc").textContent = b.description || "";
}

function renderStyles() {
  const wrap = $("#styleChips");
  wrap.innerHTML = "";
  const b = getBuilder(state.builderId);
  if (!b || !(b.styles || []).length) {
    wrap.innerHTML = '<span class="admin-hint">스타일 프리셋이 없습니다.</span>';
    return;
  }
  b.styles.forEach(s => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "style-chip" + (s.id === state.styleId ? " active" : "");
    chip.textContent = (s.emoji ? s.emoji + " " : "") + s.label;
    chip.addEventListener("click", () => applyStyle(s.id));
    wrap.appendChild(chip);
  });
}

function renderForm() {
  const form = $("#fieldForm");
  form.innerHTML = "";
  const b = getBuilder(state.builderId);
  if (!b) return;
  (b.fields || []).forEach(f => {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const label = document.createElement("label");
    label.textContent = f.label;
    label.htmlFor = "fld_" + f.id;
    wrap.appendChild(label);

    let input;
    if (f.type === "select") {
      input = document.createElement("select");
      (f.options || []).forEach(opt => {
        const o = document.createElement("option");
        o.value = opt; o.textContent = opt;
        input.appendChild(o);
      });
      // 현재 값이 옵션에 없으면(스타일 override 등) 임시 옵션 추가
      const cur = state.values[f.id] || "";
      if (cur && !(f.options || []).includes(cur)) {
        const o = document.createElement("option");
        o.value = cur; o.textContent = cur;
        input.appendChild(o);
      }
      input.value = cur || (f.options || [])[0] || "";
    } else if (f.type === "textarea") {
      input = document.createElement("textarea");
      input.value = state.values[f.id] || "";
      if (f.placeholder) input.placeholder = f.placeholder;
    } else {
      input = document.createElement("input");
      input.type = "text";
      input.value = state.values[f.id] || "";
      if (f.placeholder) input.placeholder = f.placeholder;
    }
    input.id = "fld_" + f.id;
    input.addEventListener("input", () => {
      state.values[f.id] = input.value;
      renderOutput();
    });
    wrap.appendChild(input);
    form.appendChild(wrap);
  });
}

function renderOutput() {
  $("#output").textContent = assemblePrompt();
}

// ---------- 복사 / 공유 ----------
async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(okMsg);
  } catch (e) {
    // 클립보드 API 실패 시 폴백
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(okMsg);
  }
}

$("#copyBtn").addEventListener("click", () =>
  copyText(assemblePrompt(), "프롬프트가 복사되었습니다 ✅"));

$("#shareBtn").addEventListener("click", () =>
  copyText(buildShareURL(), "공유 링크가 복사되었습니다 🔗"));

/* ============================================================
   관리자 모드
   ============================================================ */
let editingIndex = -1; // -1: 편집 중 아님, N: builders[N] 편집 중

$("#adminBtn").addEventListener("click", () => {
  $("#adminOverlay").hidden = false;
  closeEditor();
  renderAdminList();
});
$("#adminCloseBtn").addEventListener("click", () => {
  $("#adminOverlay").hidden = true;
});

function renderAdminList() {
  const list = $("#adminList");
  list.innerHTML = "";
  builders.forEach((b, i) => {
    const item = document.createElement("div");
    item.className = "admin-item";

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = (b.emoji ? b.emoji + " " : "") + b.title;

    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = `필드 ${(b.fields || []).length} · 스타일 ${(b.styles || []).length}`;

    const upBtn = mkBtn("↑", "small", () => moveBuilder(i, -1));
    const downBtn = mkBtn("↓", "small", () => moveBuilder(i, 1));
    const editBtn = mkBtn("수정", "small", () => openEditor(i));
    const dupBtn = mkBtn("복제", "small", () => duplicateBuilder(i));
    const delBtn = mkBtn("삭제", "small danger", () => deleteBuilder(i));

    item.append(name, meta, upBtn, downBtn, editBtn, dupBtn, delBtn);
    list.appendChild(item);
  });
}

function mkBtn(text, extraClass, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn " + extraClass;
  btn.textContent = text;
  btn.addEventListener("click", onClick);
  return btn;
}

function moveBuilder(i, dir) {
  const j = i + dir;
  if (j < 0 || j >= builders.length) return;
  [builders[i], builders[j]] = [builders[j], builders[i]];
  saveBuilders();
  renderAdminList();
  renderTabs();
}

function duplicateBuilder(i) {
  const copy = JSON.parse(JSON.stringify(builders[i]));
  copy.id = copy.id + "_copy" + Date.now().toString(36);
  copy.title = copy.title + " (복사본)";
  builders.splice(i + 1, 0, copy);
  saveBuilders();
  renderAdminList();
  renderTabs();
  toast("빌더가 복제되었습니다");
}

function deleteBuilder(i) {
  if (builders.length <= 1) { toast("최소 1개의 빌더는 필요합니다"); return; }
  if (!confirm(`「${builders[i].title}」 빌더를 삭제할까요?`)) return;
  const wasCurrent = builders[i].id === state.builderId;
  builders.splice(i, 1);
  saveBuilders();
  if (wasCurrent) { state.builderId = builders[0].id; initValues(); }
  renderAdminList();
  renderAll();
  toast("삭제되었습니다");
}

$("#addBuilderBtn").addEventListener("click", () => {
  const fresh = {
    id: "newBuilder" + Date.now().toString(36),
    emoji: "🆕",
    title: "새 프롬프트 빌더",
    description: "설명을 입력하세요",
    fields: [
      { id: "topic", label: "주제", type: "text", placeholder: "", default: "" },
      { id: "detail", label: "상세 내용", type: "textarea", placeholder: "", default: "" }
    ],
    template: "당신은 전문가입니다.\n\n[주제]\n{topic}\n\n[상세 내용]\n{detail}",
    styles: []
  };
  builders.push(fresh);
  saveBuilders();
  renderAdminList();
  renderTabs();
  openEditor(builders.length - 1);
});

/* ---------- 빌더 편집 폼 ---------- */
function openEditor(i) {
  editingIndex = i;
  const b = builders[i];
  const ed = $("#builderEditor");
  ed.hidden = false;
  ed.innerHTML = "";

  const h3 = document.createElement("h3");
  h3.textContent = `빌더 편집: ${b.title}`;
  ed.appendChild(h3);

  // --- 기본 정보 ---
  const grid = document.createElement("div");
  grid.className = "editor-grid";
  grid.appendChild(edLabel("ID"));
  grid.appendChild(edInput("ed_id", b.id));
  grid.appendChild(edLabel("이모지"));
  grid.appendChild(edInput("ed_emoji", b.emoji || ""));
  grid.appendChild(edLabel("제목"));
  grid.appendChild(edInput("ed_title", b.title));
  grid.appendChild(edLabel("설명"));
  grid.appendChild(edInput("ed_desc", b.description || ""));
  grid.appendChild(edLabel("프롬프트 템플릿"));
  const tpl = document.createElement("textarea");
  tpl.id = "ed_template";
  tpl.value = b.template || "";
  grid.appendChild(tpl);
  ed.appendChild(grid);

  const hint = document.createElement("p");
  hint.className = "admin-hint";
  hint.textContent = "템플릿 안에서 {필드ID} 형태로 필드 값을 삽입합니다. 값이 비어 있는 필드가 포함된 줄은 결과에서 자동으로 생략됩니다.";
  ed.appendChild(hint);

  // --- 필드 테이블 ---
  ed.appendChild(subHead("입력 필드", () => {
    b.fields.push({ id: "field" + (b.fields.length + 1), label: "새 필드", type: "text", options: [], placeholder: "", default: "" });
    openEditor(i);
  }));
  ed.appendChild(fieldTable(b, i));

  // --- 스타일 테이블 ---
  ed.appendChild(subHead("스타일 프리셋", () => {
    b.styles.push({ id: "style" + (b.styles.length + 1), label: "새 스타일", emoji: "✨", overrides: {} });
    openEditor(i);
  }));
  ed.appendChild(styleTable(b, i));

  // --- 저장/취소 ---
  const actions = document.createElement("div");
  actions.className = "editor-actions";
  actions.appendChild(mkBtn("💾 저장", "primary", () => saveEditor(i)));
  actions.appendChild(mkBtn("취소", "", closeEditor));
  ed.appendChild(actions);

  ed.scrollIntoView({ behavior: "smooth", block: "start" });
}

function edLabel(text) {
  const l = document.createElement("label");
  l.textContent = text;
  return l;
}
function edInput(id, value) {
  const inp = document.createElement("input");
  inp.type = "text"; inp.id = id; inp.value = value;
  return inp;
}
function subHead(title, onAdd) {
  const head = document.createElement("div");
  head.className = "subtable-head";
  const h4 = document.createElement("h4");
  h4.textContent = title;
  head.appendChild(h4);
  head.appendChild(mkBtn("＋ 추가", "small", onAdd));
  return head;
}

function fieldTable(b, builderIdx) {
  const table = document.createElement("table");
  table.className = "subtable";
  table.innerHTML = `<thead><tr>
    <th style="width:14%">ID</th><th style="width:16%">라벨</th><th style="width:12%">타입</th>
    <th>선택 옵션 (쉼표 구분)</th><th style="width:16%">기본값</th><th style="width:16%">placeholder</th><th></th>
  </tr></thead>`;
  const tbody = document.createElement("tbody");

  (b.fields || []).forEach((f, fi) => {
    const tr = document.createElement("tr");

    const tdId = document.createElement("td");
    const inpId = edInput("", f.id); inpId.dataset.k = "id";
    tdId.appendChild(inpId);

    const tdLabel = document.createElement("td");
    const inpLabel = edInput("", f.label); inpLabel.dataset.k = "label";
    tdLabel.appendChild(inpLabel);

    const tdType = document.createElement("td");
    const sel = document.createElement("select");
    ["text", "textarea", "select"].forEach(t => {
      const o = document.createElement("option");
      o.value = t; o.textContent = t;
      sel.appendChild(o);
    });
    sel.value = f.type || "text";
    sel.dataset.k = "type";
    tdType.appendChild(sel);

    const tdOpts = document.createElement("td");
    const inpOpts = edInput("", (f.options || []).join(", ")); inpOpts.dataset.k = "options";
    tdOpts.appendChild(inpOpts);

    const tdDef = document.createElement("td");
    const inpDef = edInput("", f.default || ""); inpDef.dataset.k = "default";
    tdDef.appendChild(inpDef);

    const tdPh = document.createElement("td");
    const inpPh = edInput("", f.placeholder || ""); inpPh.dataset.k = "placeholder";
    tdPh.appendChild(inpPh);

    const tdDel = document.createElement("td");
    tdDel.appendChild(mkBtn("✕", "small danger", () => {
      b.fields.splice(fi, 1);
      openEditor(builderIdx);
    }));

    tr.append(tdId, tdLabel, tdType, tdOpts, tdDef, tdPh, tdDel);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  table.id = "ed_fields";
  return table;
}

function styleTable(b, builderIdx) {
  const table = document.createElement("table");
  table.className = "subtable";
  table.innerHTML = `<thead><tr>
    <th style="width:14%">ID</th><th style="width:18%">라벨</th><th style="width:10%">이모지</th>
    <th>덮어쓸 값 (한 줄에 하나: 필드ID: 값)</th><th></th>
  </tr></thead>`;
  const tbody = document.createElement("tbody");

  (b.styles || []).forEach((s, si) => {
    const tr = document.createElement("tr");

    const tdId = document.createElement("td");
    const inpId = edInput("", s.id); inpId.dataset.k = "id";
    tdId.appendChild(inpId);

    const tdLabel = document.createElement("td");
    const inpLabel = edInput("", s.label); inpLabel.dataset.k = "label";
    tdLabel.appendChild(inpLabel);

    const tdEmoji = document.createElement("td");
    const inpEmoji = edInput("", s.emoji || ""); inpEmoji.dataset.k = "emoji";
    tdEmoji.appendChild(inpEmoji);

    const tdOv = document.createElement("td");
    const ta = document.createElement("textarea");
    ta.dataset.k = "overrides";
    ta.value = Object.entries(s.overrides || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
    tdOv.appendChild(ta);

    const tdDel = document.createElement("td");
    tdDel.appendChild(mkBtn("✕", "small danger", () => {
      b.styles.splice(si, 1);
      openEditor(builderIdx);
    }));

    tr.append(tdId, tdLabel, tdEmoji, tdOv, tdDel);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  table.id = "ed_styles";
  return table;
}

function saveEditor(i) {
  const b = builders[i];
  const newId = $("#ed_id").value.trim();
  if (!newId) { toast("ID는 비울 수 없습니다"); return; }
  if (builders.some((x, xi) => xi !== i && x.id === newId)) {
    toast("이미 사용 중인 ID입니다"); return;
  }

  b.id = newId;
  b.emoji = $("#ed_emoji").value.trim();
  b.title = $("#ed_title").value.trim() || "제목 없음";
  b.description = $("#ed_desc").value.trim();
  b.template = $("#ed_template").value;

  // 필드 수집
  const fieldRows = document.querySelectorAll("#ed_fields tbody tr");
  const fields = [];
  for (const tr of fieldRows) {
    const get = k => tr.querySelector(`[data-k="${k}"]`).value;
    const fid = get("id").trim();
    if (!fid) { toast("필드 ID는 비울 수 없습니다"); return; }
    fields.push({
      id: fid,
      label: get("label").trim() || fid,
      type: get("type"),
      options: get("options").split(",").map(s => s.trim()).filter(Boolean),
      default: get("default"),
      placeholder: get("placeholder")
    });
  }
  b.fields = fields;

  // 스타일 수집
  const styleRows = document.querySelectorAll("#ed_styles tbody tr");
  const styles = [];
  for (const tr of styleRows) {
    const get = k => tr.querySelector(`[data-k="${k}"]`).value;
    const sid = get("id").trim();
    if (!sid) { toast("스타일 ID는 비울 수 없습니다"); return; }
    const overrides = {};
    get("overrides").split("\n").forEach(line => {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k) overrides[k] = v;
      }
    });
    styles.push({ id: sid, label: get("label").trim() || sid, emoji: get("emoji").trim(), overrides });
  }
  b.styles = styles;

  saveBuilders();
  if (state.builderId === b.id || !getBuilder(state.builderId)) {
    state.builderId = b.id;
    initValues();
  }
  closeEditor();
  renderAdminList();
  renderAll();
  toast("저장되었습니다 💾");
}

function closeEditor() {
  editingIndex = -1;
  const ed = $("#builderEditor");
  ed.hidden = true;
  ed.innerHTML = "";
}

/* ---------- 내보내기 / 가져오기 / 초기화 ---------- */
function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

$("#exportDataBtn").addEventListener("click", () => {
  const content =
    "// ============================================================\n" +
    "// 프롬프트 빌더 데이터 파일 (관리자 모드에서 내보냄)\n" +
    "// 생성일: " + new Date().toLocaleString("ko-KR") + "\n" +
    "// ============================================================\n\n" +
    "const SITE_CONFIG = " + JSON.stringify(SITE_CONFIG, null, 2) + ";\n\n" +
    "const BUILDERS = " + JSON.stringify(builders, null, 2) + ";\n";
  download("data.js", content, "text/javascript;charset=utf-8");
  toast("data.js 파일이 다운로드되었습니다");
});

$("#exportJsonBtn").addEventListener("click", () => {
  download("prompt-builders-backup.json", JSON.stringify(builders, null, 2), "application/json;charset=utf-8");
  toast("JSON 백업이 다운로드되었습니다");
});

$("#importJsonBtn").addEventListener("click", () => $("#importFileInput").click());
$("#importFileInput").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed) || !parsed.length) throw new Error("형식 오류");
      builders = parsed;
      saveBuilders();
      state.builderId = builders[0].id;
      initValues();
      renderAdminList();
      renderAll();
      toast("JSON을 가져왔습니다 📥");
    } catch (err) {
      toast("가져오기 실패: 올바른 JSON 백업 파일이 아닙니다");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

$("#resetBtn").addEventListener("click", () => {
  if (!confirm("모든 변경사항을 버리고 data.js 기본 데이터로 되돌릴까요?")) return;
  localStorage.removeItem(LS_KEY);
  builders = JSON.parse(JSON.stringify(BUILDERS));
  state.builderId = builders[0].id;
  initValues();
  renderAdminList();
  renderAll();
  toast("기본 데이터로 초기화되었습니다 ↩️");
});

/* ---------- 시작 ---------- */
initValues();
readStateFromURL();
renderAll();
