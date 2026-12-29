/**
 * Site-wide client controller (minified & cached by Vite across all routes).
 * Handles:
 *  - 3-mode switching (Human / TokenMaxxer / Agent) + lazy Markdown fetch
 *  - Light / Dark theme toggle
 *  - Technical vs plain prose swapping (single DOM node, zero scraper duplication)
 *  - Viewport-clamped floating tooltip for [data-def] terms (Human mode only)
 *  - Copy buttons (Markdown, curl, email)
 *  - Mobile nav drawer
 *  - CommandPalette / interactive terminal (lazily fetching /agent.json)
 */

export {};

type UiMode = 'human' | 'tokenmaxxer' | 'agent';

interface AgentJsonPayload {
  profile: {
    name: string;
    title: string;
    employer: string;
    location: string;
    bio: string;
    email: string;
    education: {
      institution: string;
      degree: string;
      period: string;
      cgpa: string;
      minor: string;
      minorCgpa: string;
    };
    focusAreas: Array<{
      title: string;
      category: string;
      tools: string[];
    }>;
    links: Array<{ label: string; kind: string; url: string }>;
  };
  timeline: Array<{
    place: string;
    location?: string;
    kind: string;
    dateLabel: string;
    title: string;
    detail?: string;
    roles?: Array<{ title: string; dateLabel: string; ongoing?: boolean }>;
  }>;
  publications: Array<{
    title: string;
    venues: Array<{ name: string }>;
    links: Array<{ label: string; url: string }>;
  }>;
  resources: Array<{
    step: number;
    stageLabel: string;
    title: string;
    format: string;
    url: string;
  }>;
}

const root = document.documentElement;
const modeAliases = new Map<string, UiMode>([
  ['human', 'human'],
  ['tokenmaxxer', 'tokenmaxxer'],
  ['agent', 'agent'],
]);
const plainNodesCache = new WeakMap<HTMLElement, Node[]>();

let mdFetched = false;
let mdLoading = false;

async function ensureMarkdownLoaded(): Promise<void> {
  const pre = document.querySelector<HTMLElement>('[data-markdown-payload]');
  if (!pre) return;
  if (pre.getAttribute('data-loaded') === 'true' || mdFetched || mdLoading) return;
  const src = pre.getAttribute('data-md-src');
  if (!src) return;

  mdLoading = true;
  pre.textContent = `Loading ${src} ...`;
  try {
    const res = await fetch(src, { headers: { Accept: 'text/markdown, text/plain, */*' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    pre.textContent = await res.text();
    pre.setAttribute('data-loaded', 'true');
    mdFetched = true;
  } catch {
    pre.textContent = `Could not load ${src}. Open it directly: ${src}`;
  } finally {
    mdLoading = false;
  }
}

function syncSwapCopy(mode: UiMode): void {
  const useTech = mode === 'tokenmaxxer';
  document.querySelectorAll<HTMLElement>('[data-tech-copy]').forEach((el) => {
    let saved = plainNodesCache.get(el);
    if (!saved) {
      saved = Array.from(el.childNodes, (node) => node.cloneNode(true));
      plainNodesCache.set(el, saved);
    }
    if (useTech) {
      el.textContent = el.getAttribute('data-tech-copy') || '';
    } else {
      el.replaceChildren(...saved.map((node) => node.cloneNode(true)));
    }
  });
}

function syncControls(): void {
  const mode = (root.getAttribute('data-ui-mode') as UiMode) || 'human';
  const theme = root.getAttribute('data-theme') || 'light';
  const isTokenMaxxer = mode === 'tokenmaxxer';
  const isAgent = mode === 'agent';

  document.querySelectorAll<HTMLElement>('[data-mode-btn]').forEach((btn) => {
    const active = btn.getAttribute('data-mode-btn') === mode;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  document.querySelectorAll<HTMLElement>('.human-content').forEach((el) => {
    if (isAgent) {
      el.setAttribute('hidden', '');
      el.setAttribute('aria-hidden', 'true');
    } else {
      el.removeAttribute('hidden');
      el.removeAttribute('aria-hidden');
    }
  });

  document.querySelectorAll<HTMLElement>('.machine-content').forEach((el) => {
    if (isAgent) {
      el.removeAttribute('hidden');
      el.removeAttribute('aria-hidden');
    } else {
      el.setAttribute('hidden', '');
      el.setAttribute('aria-hidden', 'true');
    }
  });

  if (isAgent) {
    void ensureMarkdownLoaded();
  }

  syncSwapCopy(mode);

  const themeLabel = isTokenMaxxer
    ? 'TokenMaxxer mode uses obsidian dark theme'
    : theme === 'dark'
      ? 'Switch to light theme'
      : 'Switch to dark theme';

  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.setAttribute('aria-disabled', isTokenMaxxer ? 'true' : 'false');
    themeBtn.setAttribute('data-disabled', isTokenMaxxer ? 'true' : 'false');
    themeBtn.setAttribute('aria-label', themeLabel);
    themeBtn.setAttribute('title', themeLabel);
  }

  const mobileThemeBtn = document.querySelector<HTMLElement>('[data-mobile-theme-trigger]');
  if (mobileThemeBtn) {
    mobileThemeBtn.setAttribute('aria-disabled', isTokenMaxxer ? 'true' : 'false');
    mobileThemeBtn.style.opacity = isTokenMaxxer ? '0.45' : '1';
    mobileThemeBtn.setAttribute('aria-label', themeLabel);
    mobileThemeBtn.setAttribute('title', themeLabel);
    const sr = mobileThemeBtn.querySelector('[data-mobile-theme-sr]');
    if (sr) sr.textContent = themeLabel;
  }
}

function setUiMode(nextMode: string, persist = true): void {
  const normalized = modeAliases.get((nextMode || '').toLowerCase());
  if (!normalized) return;
  root.setAttribute('data-ui-mode', normalized);
  if (persist) {
    try {
      window.localStorage.setItem('ks-ui-mode', normalized);
    } catch {
      // ignore storage failure
    }
  }
  hideTooltip();
  syncControls();
  window.dispatchEvent(new CustomEvent('ks:modechange', { detail: { mode: normalized } }));
}

function toggleTheme(): void {
  if (root.getAttribute('data-ui-mode') === 'tokenmaxxer') return;
  const current = root.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try {
    window.localStorage.setItem('ks-theme', next);
  } catch {
    // ignore storage failure
  }
  syncControls();
}

/* ---------- Shared floating viewport-clamped tooltip (Human mode only) ---------- */
const tooltipEl = document.getElementById('ks-tooltip');
let activeTerm: HTMLElement | null = null;

function hideTooltip(): void {
  activeTerm = null;
  if (tooltipEl) {
    tooltipEl.hidden = true;
    tooltipEl.textContent = '';
  }
}

function showTooltip(term: HTMLElement): void {
  if (!tooltipEl) return;
  if ((root.getAttribute('data-ui-mode') || 'human') !== 'human') return;
  const def = term.getAttribute('data-def');
  if (!def) return;

  activeTerm = term;
  tooltipEl.textContent = def;
  tooltipEl.hidden = false;

  const termRect = term.getBoundingClientRect();
  const tipRect = tooltipEl.getBoundingClientRect();
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const pad = 12;

  let left = termRect.left + termRect.width / 2 - tipRect.width / 2;
  if (left + tipRect.width > vw - pad) left = vw - pad - tipRect.width;
  if (left < pad) left = pad;

  let top = termRect.top - tipRect.height - 8;
  if (top < 72) {
    top = termRect.bottom + 8;
  }

  tooltipEl.style.left = `${Math.round(left)}px`;
  tooltipEl.style.top = `${Math.round(top)}px`;
}

document.addEventListener(
  'pointerenter',
  (e) => {
    const target = e.target as HTMLElement | null;
    const term = target?.closest?.<HTMLElement>('.term[data-def]');
    if (term) showTooltip(term);
  },
  true,
);

document.addEventListener(
  'pointerleave',
  (e) => {
    const target = e.target as HTMLElement | null;
    const term = target?.closest?.<HTMLElement>('.term[data-def]');
    if (term && term === activeTerm && document.activeElement !== term) hideTooltip();
  },
  true,
);

document.addEventListener('focusin', (e) => {
  const target = e.target as HTMLElement | null;
  const term = target?.closest?.<HTMLElement>('.term[data-def]');
  if (term) showTooltip(term);
});

document.addEventListener('focusout', (e) => {
  const target = e.target as HTMLElement | null;
  const term = target?.closest?.<HTMLElement>('.term[data-def]');
  if (term && term === activeTerm) hideTooltip();
});

window.addEventListener(
  'scroll',
  () => {
    if (activeTerm) showTooltip(activeTerm);
  },
  { passive: true },
);

window.addEventListener('resize', () => {
  if (activeTerm) showTooltip(activeTerm);
});

/* ---------- Clipboard helper ---------- */
function fallbackCopy(text: string): void {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    (document as unknown as { execCommand?: (cmd: string) => boolean }).execCommand?.('copy');
  } catch {
    // ignore
  }
  document.body.removeChild(ta);
}

function copyText(text: string, btn: HTMLElement, defaultLabel: string): void {
  const done = () => {
    btn.textContent = 'Copied';
    window.setTimeout(() => {
      btn.textContent = defaultLabel;
    }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(done)
      .catch(() => {
        fallbackCopy(text);
        done();
      });
  } else {
    fallbackCopy(text);
    done();
  }
}

/* ---------- Delegated click & keyboard handlers ---------- */
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement | null;
  if (!target) return;

  const modeBtn = target.closest<HTMLElement>('[data-mode-btn]');
  if (modeBtn) {
    // Progressive-enhancement <a href="/agent/" data-mode-btn="agent">: toggle in-place in JS
    if (modeBtn.tagName === 'A') e.preventDefault();
    setUiMode(modeBtn.getAttribute('data-mode-btn') || 'human', true);
    return;
  }

  const modeInline = target.closest<HTMLElement>('[data-mode-inline]');
  if (modeInline) {
    setUiMode(modeInline.getAttribute('data-mode-inline') || 'human', true);
    return;
  }

  if (target.closest('#theme-toggle-btn') || target.closest('[data-mobile-theme-trigger]')) {
    toggleTheme();
    return;
  }

  if (target.closest('#palette-trigger-btn')) {
    window.dispatchEvent(new CustomEvent('ks:toggle-palette'));
    return;
  }

  if (target.closest('[data-mobile-palette-trigger]')) {
    closeMobileDrawer();
    window.dispatchEvent(new CustomEvent('ks:open-palette'));
    return;
  }

  const hashLink = target.closest<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]');
  if (hashLink && root.getAttribute('data-ui-mode') === 'agent') {
    const href = hashLink.getAttribute('href') || '';
    const hash = href.slice(href.indexOf('#'));
    if (window.location.pathname === '/' || href.startsWith('#')) {
      e.preventDefault();
      setUiMode('human', true);
      const dest = document.querySelector(hash);
      if (dest) dest.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', hash);
      closeMobileDrawer();
      return;
    }
  }

  const copyMdBtn = target.closest<HTMLElement>('[data-copy-markdown]');
  if (copyMdBtn) {
    const pre = document.querySelector<HTMLElement>('[data-markdown-payload]');
    if (pre) {
      void ensureMarkdownLoaded().then(() => {
        copyText(pre.textContent || '', copyMdBtn, 'Copy Markdown');
      });
    }
    return;
  }

  const copyCurlBtn = target.closest<HTMLElement>('[data-copy-curl]');
  if (copyCurlBtn) {
    const cmd = copyCurlBtn.getAttribute('data-copy-curl') || '';
    copyText(cmd, copyCurlBtn, 'Copy curl');
    return;
  }

  const copyEmailBtn = target.closest<HTMLElement>('[data-copy-email]');
  if (copyEmailBtn) {
    const email = copyEmailBtn.getAttribute('data-copy-email') || '';
    const defaultLabel = copyEmailBtn.getAttribute('data-default-label') || 'Copy email';
    copyText(email, copyEmailBtn, defaultLabel);
    return;
  }
});

/* ---------- Mobile menu drawer ---------- */
const menuBtn = document.getElementById('mobile-menu-btn');
const menuLabel = document.getElementById('mobile-menu-label');
const drawer = document.getElementById('mobile-nav-drawer');

function closeMobileDrawer(): void {
  if (!menuBtn || !drawer) return;
  menuBtn.setAttribute('aria-expanded', 'false');
  drawer.hidden = true;
  if (menuLabel) menuLabel.textContent = 'menu';
}

if (menuBtn && drawer) {
  menuBtn.addEventListener('click', () => {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    drawer.hidden = expanded;
    if (menuLabel) menuLabel.textContent = expanded ? 'menu' : 'close';
  });
}

/* ---------- Global keyboard shortcuts ---------- */
document.addEventListener('keydown', (e) => {
  const active = document.activeElement as HTMLElement | null;
  const tag = active ? active.tagName : '';
  const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || Boolean(active?.isContentEditable);

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('ks:toggle-palette'));
    return;
  }

  if (e.key === 'Escape' && activeTerm) {
    hideTooltip();
    return;
  }

  if (isEditable || e.metaKey || e.ctrlKey || e.altKey) return;

  if (e.key === '/') {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('ks:open-palette'));
  } else if (e.key === '1') {
    setUiMode('human', true);
  } else if (e.key === '2') {
    setUiMode('tokenmaxxer', true);
  } else if (e.key === '3') {
    setUiMode('agent', true);
  }
});

/* ---------- Interactive CommandPalette (lazily loads /agent.json) ---------- */
function initCommandPalette(): void {
  const backdrop = document.getElementById('ks-palette-backdrop');
  const input = document.getElementById('ks-palette-input') as HTMLInputElement | null;
  const output = document.getElementById('ks-terminal-output');
  const closeBtn = document.getElementById('ks-palette-close');

  if (!backdrop || !input || !output) return;

  let agentDataPromise: Promise<AgentJsonPayload> | null = null;
  const cmdHistory: string[] = [];
  let historyIdx = -1;

  const routeMap = new Map<string, string>([
    ['/', '/'],
    ['~', '/'],
    ['home', '/'],
    ['overview', '/'],
    ['papers', '/publications/'],
    ['publications', '/publications/'],
    ['./papers', '/publications/'],
    ['resources', '/resources/'],
    ['./resources', '/resources/'],
    ['roadmap', '/resources/'],
    ['agent', '/agent/'],
  ]);

  function loadAgentData(): Promise<AgentJsonPayload> {
    if (!agentDataPromise) {
      agentDataPromise = fetch('/agent.json').then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<AgentJsonPayload>;
      });
    }
    return agentDataPromise;
  }

  function openPalette(): void {
    backdrop!.hidden = false;
    void loadAgentData();
    input!.focus();
    input!.select();
  }

  function closePalette(): void {
    backdrop!.hidden = true;
  }

  function appendLine(text: string, isCommand = false): void {
    const div = document.createElement('div');
    div.style.marginBottom = '0.35rem';
    if (isCommand) div.style.color = 'var(--accent-secondary)';
    div.textContent = text;
    output!.appendChild(div);
    output!.scrollTop = output!.scrollHeight;
  }

  async function runCommand(raw: string): Promise<void> {
    const cmd = raw.trim();
    if (!cmd) return;
    cmdHistory.push(cmd);
    historyIdx = cmdHistory.length;
    appendLine(`$ ${cmd}`, true);

    const parts = cmd.toLowerCase().split(/\s+/);
    const head = parts[0];
    const arg = parts[1] || '';

    if (head === 'help') {
      appendLine(
        'Commands: help | whoami | papers | tools | timeline | edu | resources | contact | ls | cd <route> | open <github|linkedin|vaidya|llms|json> | mode <human|tokenmaxxer|agent> | clear',
      );
      return;
    }

    if (head === 'ls') {
      appendLine('/   /publications/   /resources/   /agent/   /llms.txt   /agent.json');
      return;
    }

    if (head === 'clear') {
      output!.replaceChildren();
      return;
    }

    if (head === 'cd') {
      const dest = routeMap.get(arg);
      if (dest) {
        appendLine(`Navigating to ${dest} ...`);
        window.location.href = dest;
      } else {
        appendLine('Usage: cd home | papers | resources | agent');
      }
      return;
    }

    if (head === 'mode') {
      const resolved = modeAliases.get(arg);
      if (resolved) {
        setUiMode(resolved, true);
        appendLine(`Switched UI mode to: ${resolved}`);
      } else {
        appendLine('Usage: mode human | mode tokenmaxxer | mode agent');
      }
      return;
    }

    if (head === 'llms') {
      appendLine('Opening /llms.txt ...');
      window.location.href = '/llms.txt';
      return;
    }

    let data: AgentJsonPayload;
    try {
      data = await loadAgentData();
    } catch {
      appendLine('Failed to fetch /agent.json. Open /agent.json directly.');
      return;
    }

    if (head === 'whoami') {
      appendLine(`${data.profile.name} — ${data.profile.bio}`);
    } else if (head === 'contact') {
      const partsOut = data.profile.links.map((l) => `${l.label}: ${l.url.replace('mailto:', '')}`);
      appendLine(`${partsOut.join(' | ')} | Agent: /agent/`);
    } else if (head === 'edu' || head === 'education') {
      const e = data.profile.education;
      appendLine(`${e.institution} (${e.period}) — ${e.degree} (${e.cgpa}); ${e.minor} (${e.minorCgpa})`);
    } else if (head === 'tools' || head === 'skills') {
      appendLine(
        data.profile.focusAreas.map((t) => `${t.title} [${t.category}]: ${t.tools.join(', ')}`).join('\n'),
      );
    } else if (head === 'timeline' || head === 'log') {
      const lines = data.timeline.map((e) => {
        if (e.roles && e.roles.length > 0) {
          const sub = e.roles
            .map((r) => `    - ${r.title} (${r.dateLabel})${r.ongoing ? ' [now]' : ''}`)
            .join('\n');
          return `[${e.dateLabel}] ${e.place}${e.location ? ` (${e.location})` : ''}\n${sub}`;
        }
        return `[${e.dateLabel}] ${e.place} · ${e.title}${e.detail ? ` (${e.detail})` : ''}`;
      });
      appendLine(lines.join('\n'));
    } else if (head === 'resources' || head === 'roadmap') {
      appendLine(
        data.resources
          .map((r) => `0${r.step}. [${r.stageLabel}] ${r.title} (${r.format}) — ${r.url}`)
          .join('\n'),
      );
    } else if (head === 'papers') {
      const lines = data.publications.map((p, idx) => {
        const venues = p.venues.map((v) => v.name).join('; ');
        const links = p.links.map((l) => `${l.label}: ${l.url}`).join(' | ');
        return `${idx + 1}. ${p.title} [${venues}]\n   ${links}`;
      });
      appendLine(lines.join('\n'));
    } else if (head === 'open') {
      const linkByKind = new Map(data.profile.links.map((l) => [l.kind, l.url]));
      const externalMap = new Map<string, string>([
        ['github', linkByKind.get('github') || 'https://github.com/Kalash1106'],
        [
          'linkedin',
          linkByKind.get('linkedin') || 'https://www.linkedin.com/in/kalash-shah-b4567a20b/',
        ],
        ['vaidya', 'https://vaidya.ai/'],
        ['llms', '/llms.txt'],
        ['json', '/agent.json'],
      ]);
      const target = externalMap.get(arg);
      if (target) {
        appendLine(`Opening ${target} ...`);
        if (target.startsWith('http')) window.open(target, '_blank', 'noopener,noreferrer');
        else window.location.href = target;
      } else {
        appendLine('Usage: open github | linkedin | vaidya | llms | json');
      }
    } else {
      appendLine(
        `Unknown command: "${cmd}". Try: help, whoami, papers, tools, timeline, resources, cd papers, mode human`,
      );
    }
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input.value;
      input.value = '';
      void runCommand(val);
    } else if (e.key === 'ArrowUp') {
      if (cmdHistory.length > 0 && historyIdx > 0) {
        e.preventDefault();
        historyIdx -= 1;
        input.value = cmdHistory[historyIdx];
      }
    } else if (e.key === 'ArrowDown') {
      if (cmdHistory.length > 0) {
        e.preventDefault();
        if (historyIdx < cmdHistory.length - 1) {
          historyIdx += 1;
          input.value = cmdHistory[historyIdx];
        } else {
          historyIdx = cmdHistory.length;
          input.value = '';
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  });

  closeBtn?.addEventListener('click', closePalette);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closePalette();
  });

  window.addEventListener('ks:open-palette', openPalette);
  window.addEventListener('ks:toggle-palette', () => {
    if (backdrop.hidden) openPalette();
    else closePalette();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) closePalette();
  });
}

syncControls();
initCommandPalette();
