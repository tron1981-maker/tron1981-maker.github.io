import {
  DIRECT_LINEAGE_57,
  ERA_GROUPS,
  KANMU_CONVERGENCE_LINE,
  KOJUN_MATERNAL_BRANCH,
  UIJA_NINE_SONS,
} from './lineage-data.js';

const state = {
  view: 'ledger',
  era: 'all',
  query: '',
  selectedGen: null,
};

const els = {
  header: document.getElementById('siteHeader'),
  viewTabs: Array.from(document.querySelectorAll('[data-view]')),
  viewPanels: {
    ledger: document.getElementById('view-ledger'),
    diagram: document.getElementById('view-diagram'),
    princes: document.getElementById('view-princes'),
  },
  eraFilterGroup: document.getElementById('eraFilterGroup'),
  searchInput: document.getElementById('lineageSearch'),
  ledgerCountText: document.getElementById('ledgerCountText'),
  ledgerBody: document.getElementById('ledgerBody'),
  ledgerEmpty: document.getElementById('ledgerEmpty'),
  resetFilterBtn: document.getElementById('resetFilterBtn'),
  convergenceDiagramWrap: document.getElementById('convergenceDiagramWrap'),
  kanmuBranchList: document.getElementById('kanmuBranchList'),
  kojunBranchList: document.getElementById('kojunBranchList'),
  princesGrid: document.getElementById('princesGrid'),
  backdrop: document.getElementById('detailBackdrop'),
  drawer: document.getElementById('detailDrawer'),
  drawerTitle: document.getElementById('drawerTitle'),
  drawerMeta: document.getElementById('drawerMeta'),
  drawerEra: document.getElementById('drawerEra'),
  drawerYears: document.getElementById('drawerYears'),
  drawerRole: document.getElementById('drawerRole'),
  drawerSpouse: document.getElementById('drawerSpouse'),
  drawerNote: document.getElementById('drawerNote'),
  drawerSourceLink: document.getElementById('drawerSourceLink'),
  drawerCloseBtn: document.getElementById('drawerCloseBtn'),
  drawerPrevBtn: document.getElementById('drawerPrevBtn'),
  drawerNextBtn: document.getElementById('drawerNextBtn'),
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFilteredLineage() {
  const q = state.query.trim().toLowerCase();
  return DIRECT_LINEAGE_57.filter((entry) => {
    if (state.era !== 'all' && entry.era !== state.era) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      `${entry.gen}세`,
      entry.eraLabel,
      entry.nameKo,
      entry.nameHanja,
      entry.titleOrRole,
      entry.years,
      entry.spouseKo,
      entry.spouseHanja,
      entry.note,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

function renderEraFilters() {
  els.eraFilterGroup.innerHTML = ERA_GROUPS.map(
    (g) => `
      <button
        type="button"
        class="segment-btn ${state.era === g.id ? 'is-active' : ''}"
        aria-pressed="${state.era === g.id ? 'true' : 'false'}"
        data-era="${escapeHtml(g.id)}"
      >${escapeHtml(g.label)}</button>
    `,
  ).join('');

  els.eraFilterGroup.querySelectorAll('[data-era]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.era = btn.dataset.era || 'all';
      renderEraFilters();
      renderLedger();
    });
  });
}

function renderLedger() {
  const items = getFilteredLineage();
  const total = DIRECT_LINEAGE_57.length;
  els.ledgerCountText.textContent =
    items.length === total
      ? `전체 ${total}세대`
      : `표시 ${items.length}세대 / 전체 ${total}세대`;

  if (items.length === 0) {
    els.ledgerBody.innerHTML = '';
    els.ledgerEmpty.hidden = false;
    return;
  }

  els.ledgerEmpty.hidden = true;
  els.ledgerBody.innerHTML = items
    .map((entry) => {
      const spouseKo = entry.spouseKo ? escapeHtml(entry.spouseKo) : '기록 미상';
      const spouseHanja = entry.spouseHanja
        ? `<span class="spouse-hanja">${escapeHtml(entry.spouseHanja)}</span>`
        : '';
      return `
        <tr class="${entry.isPivot ? 'is-pivot' : ''}" data-gen="${entry.gen}">
          <td class="col-gen">
            <span class="gen-num">${entry.gen}세</span>
            <span class="gen-era">${escapeHtml(entry.eraLabel || '')}</span>
          </td>
          <td class="col-name">
            <button type="button" class="ledger-row-btn" data-open-gen="${entry.gen}">
              <span class="name-primary">${escapeHtml(entry.nameKo)}</span>
              <span class="name-hanja">${escapeHtml(entry.nameHanja)}</span>
            </button>
          </td>
          <td class="col-years">${escapeHtml(entry.years || '연대 미상')}</td>
          <td class="col-spouse">${spouseKo}${spouseHanja}</td>
          <td class="col-note">
            <span class="role-line">${escapeHtml(entry.titleOrRole || '')}</span>
            <span class="note-line">${escapeHtml(entry.note || '')}</span>
          </td>
        </tr>
      `;
    })
    .join('');

  els.ledgerBody.querySelectorAll('tr[data-gen]').forEach((row) => {
    row.addEventListener('click', () => {
      const gen = Number(row.dataset.gen);
      if (Number.isFinite(gen)) openDrawer(gen);
    });
  });
}

function renderConvergenceDiagram() {
  const svg = `
    <svg
      class="convergence-svg"
      viewBox="0 0 980 560"
      role="img"
      aria-label="무령왕의 두 갈래 백제 혈통이 사가 천황에서 합류하고 고준 황후를 거쳐 나루히토 천황으로 이어지는 직계 계보도"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <marker id="arrowCrimson" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#9E2820" />
        </marker>
        <marker id="arrowSlate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#4B5560" />
        </marker>
      </defs>

      <!-- Connecting Paths -->
      <!-- Muryeong split -->
      <path d="M 490 66 L 490 88 L 220 88 L 220 112" fill="none" stroke="#4B5560" stroke-width="1.8" marker-end="url(#arrowSlate)" />
      <path d="M 490 66 L 490 88 L 760 88 L 760 112" fill="none" stroke="#9E2820" stroke-width="2.2" marker-end="url(#arrowCrimson)" />

      <!-- Left branch (Kanmu line) -->
      <path d="M 220 164 L 220 192" fill="none" stroke="#4B5560" stroke-width="1.8" marker-end="url(#arrowSlate)" />
      <path d="M 220 244 L 220 278 L 368 278" fill="none" stroke="#4B5560" stroke-width="1.8" marker-end="url(#arrowSlate)" />

      <!-- Right branch (Uija -> Seongwang -> Gyeongmyeong) -->
      <path d="M 760 164 L 760 192" fill="none" stroke="#9E2820" stroke-width="2.2" marker-end="url(#arrowCrimson)" />
      <path d="M 760 244 L 760 278 L 612 278" fill="none" stroke="#9E2820" stroke-width="2.2" marker-end="url(#arrowCrimson)" />

      <!-- Unified Imperial Trunk -->
      <path d="M 490 308 L 490 342" fill="none" stroke="#9E2820" stroke-width="2.4" marker-end="url(#arrowCrimson)" />
      <path d="M 490 394 L 490 426" fill="none" stroke="#9E2820" stroke-width="2.4" marker-end="url(#arrowCrimson)" />
      <path d="M 490 478 L 490 502" fill="none" stroke="#9E2820" stroke-width="2.4" marker-end="url(#arrowCrimson)" />

      <!-- Kojun Empress Maternal Re-Convergence Loop from Reigen (46세) to Showa (55세) -->
      <path d="M 632 452 L 778 452 L 778 412 L 856 412 L 856 524 L 642 524" fill="none" stroke="#4B5560" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arrowSlate)" />

      <!-- Top Founder Node: 1세 무령왕 -->
      <g class="svg-node-box" data-diagram-gen="1">
        <rect x="350" y="14" width="280" height="52" rx="6" fill="#FFFFFF" stroke="#9E2820" stroke-width="2" />
        <text x="490" y="36" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="15" font-weight="700" fill="#9E2820">1세 무령왕 (武寧王 · 462~523)</text>
        <text x="490" y="55" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">제25대 백제 국왕 · 양대 혈통의 공동 선조</text>
      </g>

      <!-- Left Branch Column Labels -->
      <text x="220" y="104" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" font-weight="600" fill="#4B5560">제1혈통 (순타태자 · 간무 천황 모계)</text>

      <g>
        <rect x="75" y="114" width="290" height="50" rx="6" fill="#F3F5F1" stroke="#B8BFB2" stroke-width="1.2" />
        <text x="220" y="135" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="14" font-weight="700" fill="#13171C">순타태자(純陀太子) → 화을계(和乙継)</text>
        <text x="220" y="154" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">무령왕의 왕자 계통 (야마토노후비토씨)</text>
      </g>

      <g>
        <rect x="75" y="194" width="290" height="50" rx="6" fill="#F3F5F1" stroke="#B8BFB2" stroke-width="1.2" />
        <text x="220" y="215" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="14" font-weight="700" fill="#13171C">타카노노 니이가사(高野新笠) → 간무 천황</text>
        <text x="220" y="234" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">제49대 코닌 천황 비 · 제50대 간무 천황 생모</text>
      </g>

      <!-- Right Branch Column Labels -->
      <text x="760" y="104" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" font-weight="600" fill="#9E2820">제2혈통 (의자왕 · 백제왕씨 직계)</text>

      <g class="svg-node-box" data-diagram-gen="7">
        <rect x="615" y="114" width="290" height="50" rx="6" fill="#FFFFFF" stroke="#9E2820" stroke-width="1.5" />
        <text x="760" y="135" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="14" font-weight="700" fill="#13171C">6세 의자왕(義慈王) → 7세 백제왕 선광(善光)</text>
        <text x="760" y="154" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">성왕·무왕·의자왕 직계 · 일본 백제왕씨 시조</text>
      </g>

      <g class="svg-node-box" data-diagram-gen="14">
        <rect x="615" y="194" width="290" height="50" rx="6" fill="#FFFFFF" stroke="#9E2820" stroke-width="1.5" />
        <text x="760" y="215" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="14" font-weight="700" fill="#9E2820">10세 경복(敬福) → 14세 백제왕 경명(慶命)</text>
        <text x="760" y="234" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">창성·낭우·경복·이백·준철·교준의 직계 손녀</text>
      </g>

      <!-- Convergence Node: 14세 백제왕 경명 × 사가 천황 -->
      <g class="svg-node-box" data-diagram-gen="14">
        <rect x="370" y="250" width="240" height="58" rx="6" fill="#9E2820" />
        <text x="490" y="274" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="15" font-weight="700" fill="#FFFFFF">사가 천황 × 백제왕 경명</text>
        <text x="490" y="295" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#F3F5F1">양대 백제 혈통 합류 (14세)</text>
      </g>

      <!-- Heian Genji & Shirakawa -->
      <g class="svg-node-box" data-diagram-gen="23">
        <rect x="310" y="344" width="360" height="50" rx="6" fill="#FFFFFF" stroke="#B8BFB2" stroke-width="1.4" />
        <text x="490" y="365" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="14" font-weight="700" fill="#13171C">15세 源定 → 17세 源周子(×醍醐) → 23세 藤原賢子(×白河)</text>
        <text x="490" y="384" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">사가 겐지 · 무라카미 겐지를 거쳐 제72대 시라카와 천황 황후로 계승</text>
      </g>

      <!-- Medieval & Edo Imperial Line -->
      <g class="svg-node-box" data-diagram-gen="46">
        <rect x="348" y="428" width="284" height="50" rx="6" fill="#FFFFFF" stroke="#B8BFB2" stroke-width="1.4" />
        <text x="490" y="449" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="14" font-weight="700" fill="#13171C">24세 堀河天皇 ~ 46세 霊元天皇 ~ 54세 大正天皇</text>
        <text x="490" y="468" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">후시미노미야 · 간인노미야 황통 직계 (24~54세)</text>
      </g>

      <!-- Maternal Loop Callout -->
      <rect x="698" y="362" width="256" height="46" rx="6" fill="#F3F5F1" stroke="#B8BFB2" stroke-width="1.2" />
      <text x="826" y="382" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="13" font-weight="700" fill="#13171C">고준 황후(香淳皇后) 모계 재합류</text>
      <text x="826" y="400" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#4B5560">霊元天皇 → 伏見宮 · 久邇宮 → 昭和天皇 비</text>

      <!-- Modern Terminal Node: 55~57세 -->
      <g class="svg-node-box" data-diagram-gen="57">
        <rect x="338" y="504" width="304" height="46" rx="6" fill="#13171C" />
        <text x="490" y="525" text-anchor="middle" font-family="'MBC 1961 OTF','Noto Serif KR','Noto Serif JP',serif" font-size="14" font-weight="700" fill="#FFFFFF">55세 昭和 → 56세 上皇 明仁 → 57세 今上天皇 徳仁</text>
        <text x="490" y="542" text-anchor="middle" font-family="'BM JUA','Noto Serif KR','Noto Serif JP',sans-serif" font-size="13" fill="#D4D8CF">제126대 일본 천황 직계 계승 완료</text>
      </g>
    </svg>
  `;

  els.convergenceDiagramWrap.innerHTML = svg;
  els.convergenceDiagramWrap.querySelectorAll('[data-diagram-gen]').forEach((node) => {
    node.addEventListener('click', () => {
      const gen = Number(node.getAttribute('data-diagram-gen'));
      if (Number.isFinite(gen)) openDrawer(gen);
    });
  });

  const renderBranchItems = (listEl, items) => {
    listEl.innerHTML = items
      .map((item) => {
        const nameKo = item.nameKo || item.name || '';
        const nameHanja = item.nameHanja || item.hanja || '';
        const years = item.years || item.period || '';
        const role = item.titleOrRole || item.role || '';
        const note = item.note || item.description || '';
        const spouse = item.spouseKo
          ? `배우자 ${item.spouseKo}${item.spouseHanja ? `(${item.spouseHanja})` : ''}`
          : '';
        return `
          <li class="branch-item">
            <div class="branch-item-head">
              <span class="branch-item-name">${escapeHtml(nameKo)}${nameHanja ? ` (${escapeHtml(nameHanja)})` : ''}</span>
              ${years ? `<span class="branch-item-years">${escapeHtml(years)}</span>` : ''}
            </div>
            ${role || spouse ? `<p class="branch-item-note">${escapeHtml([role, spouse].filter(Boolean).join(' · '))}</p>` : ''}
            ${note ? `<p class="branch-item-note">${escapeHtml(note)}</p>` : ''}
          </li>
        `;
      })
      .join('');
  };

  renderBranchItems(els.kanmuBranchList, KANMU_CONVERGENCE_LINE);
  renderBranchItems(els.kojunBranchList, KOJUN_MATERNAL_BRANCH);
}

function classifyPrinceRegion(prince) {
  if (prince.region === 'japan') return 'japan';
  if (prince.region === 'tang_ungjin') return 'tang';
  if (prince.region === 'baekje_revival') return 'baekje';
  const combined = [prince.region, prince.titleOrRole, prince.note].filter(Boolean).join(' ');
  if (combined.includes('일본') || combined.includes('선광')) return 'japan';
  if (combined.includes('당') || combined.includes('웅진')) return 'tang';
  return 'baekje';
}

function renderPrinces() {
  const groups = {
    baekje: { title: '백제 부흥군 항전 계통', items: [] },
    tang: { title: '당나라 압송 · 웅진도독부 계통', items: [] },
    japan: { title: '일본 도일 · 백제왕씨 시조 계통', items: [] },
  };

  for (const prince of UIJA_NINE_SONS) {
    const bucket = classifyPrinceRegion(prince);
    groups[bucket].items.push(prince);
  }

  els.princesGrid.innerHTML = Object.values(groups)
    .map(
      (group) => `
      <section class="prince-region">
        <h3 class="prince-region-title">${escapeHtml(group.title)}</h3>
        <ul class="prince-list">
          ${group.items
            .map((p) => {
              const nameKo = p.nameKo || p.name || '';
              const nameHanja = p.nameHanja || p.hanja || '';
              const role = p.titleOrRole || p.role || '';
              const note = p.note || p.description || '';
              return `
                <li class="prince-entry">
                  <h4 class="prince-name">${escapeHtml(nameKo)}${nameHanja ? ` (${escapeHtml(nameHanja)})` : ''}</h4>
                  ${role ? `<p class="prince-role">${escapeHtml(role)}</p>` : ''}
                  ${note ? `<p class="prince-note">${escapeHtml(note)}</p>` : ''}
                </li>
              `;
            })
            .join('')}
        </ul>
      </section>
    `,
    )
    .join('');
}

function openDrawer(gen) {
  const idx = DIRECT_LINEAGE_57.findIndex((item) => item.gen === gen);
  if (idx === -1) return;
  const entry = DIRECT_LINEAGE_57[idx];
  state.selectedGen = entry.gen;

  els.drawerTitle.textContent = `${entry.gen}세 ${entry.nameKo}`;
  els.drawerMeta.textContent = entry.nameHanja || '';
  els.drawerEra.textContent = `${entry.gen}세 · ${entry.eraLabel || ''}`;
  els.drawerYears.textContent = entry.years || '연대 미상';
  els.drawerRole.textContent = entry.titleOrRole || '직계 계승';
  els.drawerSpouse.textContent = entry.spouseKo
    ? `${entry.spouseKo}${entry.spouseHanja ? ` (${entry.spouseHanja})` : ''}`
    : '기록 미상';
  els.drawerNote.textContent = entry.note || '';
  els.drawerSourceLink.href = entry.sourceUrl || 'https://rekishi.directory/';

  els.drawerPrevBtn.disabled = idx <= 0;
  els.drawerNextBtn.disabled = idx >= DIRECT_LINEAGE_57.length - 1;
  els.drawerPrevBtn.dataset.targetGen = idx > 0 ? String(DIRECT_LINEAGE_57[idx - 1].gen) : '';
  els.drawerNextBtn.dataset.targetGen =
    idx < DIRECT_LINEAGE_57.length - 1 ? String(DIRECT_LINEAGE_57[idx + 1].gen) : '';

  els.backdrop.hidden = false;
  els.drawer.hidden = false;
  els.drawerCloseBtn.focus();
}

function closeDrawer() {
  state.selectedGen = null;
  els.backdrop.hidden = true;
  els.drawer.hidden = true;
}

function switchView(nextView) {
  state.view = nextView;
  els.viewTabs.forEach((btn) => {
    const active = btn.dataset.view === nextView;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  Object.entries(els.viewPanels).forEach(([key, panel]) => {
    if (panel) panel.hidden = key !== nextView;
  });
}

function init() {
  renderEraFilters();
  renderLedger();
  renderConvergenceDiagram();
  renderPrinces();

  els.viewTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView(btn.dataset.view || 'ledger');
    });
  });

  els.searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    renderLedger();
  });

  els.resetFilterBtn.addEventListener('click', () => {
    state.era = 'all';
    state.query = '';
    els.searchInput.value = '';
    renderEraFilters();
    renderLedger();
  });

  els.drawerCloseBtn.addEventListener('click', closeDrawer);
  els.backdrop.addEventListener('click', closeDrawer);

  els.drawerPrevBtn.addEventListener('click', () => {
    const g = Number(els.drawerPrevBtn.dataset.targetGen);
    if (Number.isFinite(g) && g > 0) openDrawer(g);
  });

  els.drawerNextBtn.addEventListener('click', () => {
    const g = Number(els.drawerNextBtn.dataset.targetGen);
    if (Number.isFinite(g) && g > 0) openDrawer(g);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.drawer.hidden) {
      closeDrawer();
    }
  });

  const syncHeaderScroll = () => {
    els.header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  syncHeaderScroll();
}

init();
