'use strict';

/* =========================================================
 *  777Player — 網易雲音樂網頁播放器（純前端）
 * ========================================================= */

const API_BASE = 'https://api.chksz.com/api/';
const DAILY_LIMIT = 400;
const LEVELS = [
  ['standard', '標準'],
  ['exhigh', '極高 320k（推薦）'],
  ['lossless', '無損 FLAC'],
  ['hires', 'Hi-Res'],
  ['jymaster', '超清母帶'],
  ['sky', '沉浸環繞聲'],
  ['jyeffect', '高清環繞聲'],
];
const LEVEL_TAG = { standard: '標準', exhigh: 'HQ', lossless: 'SQ', hires: 'Hi-Res', jymaster: '母帶', sky: '環繞', jyeffect: '環繞' };
const MODES = { loop: '列表循環', one: '單曲循環', shuffle: '隨機播放' };
const MODE_ICON = { loop: 'repeat', one: 'repeat1', shuffle: 'shuffle' };

/* ---------- 小工具 ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = sec => {
  if (!isFinite(sec) || sec < 0) sec = 0;
  return Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
};
const img = (url, size) => url ? url.replace(/^http:/, 'https:') + (url.includes('?') ? '&' : '?') + `param=${size}y${size}` : '';
const bg = (url, size) => url ? `background-image:url('${esc(img(url, size))}')` : '';

const ICONS = {
  play: '<path class="f" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/>',
  pause: '<rect class="f" x="6" y="4.5" width="4" height="15" rx="1.2"/><rect class="f" x="14" y="4.5" width="4" height="15" rx="1.2"/>',
  prev: '<rect class="f" x="5" y="5" width="2.4" height="14" rx="1"/><path class="f" d="M19 6.2v11.6a1 1 0 0 1-1.55.83L9.3 13.2a1.4 1.4 0 0 1 0-2.4l8.15-5.43A1 1 0 0 1 19 6.2z"/>',
  next: '<rect class="f" x="16.6" y="5" width="2.4" height="14" rx="1"/><path class="f" d="M5 6.2v11.6a1 1 0 0 0 1.55.83l8.15-5.43a1.4 1.4 0 0 0 0-2.4L6.55 5.37A1 1 0 0 0 5 6.2z"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  repeat1: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/><path d="M11 10.5l1.5-1v5" stroke-width="1.8"/>',
  shuffle: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  heartFill: '<path class="f" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  listPlus: '<path d="M3 6h13M3 12h13M3 18h8"/><path d="M18 14v8M14 18h8"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  sort: '<path d="M7 4v16M3 16l4 4 4-4"/><path d="M17 20V4M13 8l4-4 4 4"/>',
  grip: '<path d="M4 8h16M4 12h16M4 16h16"/>',
  top: '<path d="M5 4h14"/><path d="M12 20V9M7 13l5-5 5 5"/>',
  checks: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  save: '<path d="M5 3h11l5 5v13H3V3z"/><path d="M7 3v6h8M7 21v-7h10v7"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" stroke-width="3"/>',
  volume: '<path class="f" d="M11 5L6 9H2.5v6H6l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9.5 9.5 0 0 1 0 13"/>',
  mute: '<path class="f" d="M11 5L6 9H2.5v6H6l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  refresh: '<path d="M23 4v6h-6"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/>',
  lyric: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
};
const ic = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
const eqBars = '<span class="eq-bars"><i></i><i></i><i></i></span>';

/* ---------- 本機儲存 ---------- */
const store = {
  get(k, d) {
    try { const v = localStorage.getItem('777p:' + k); return v == null ? d : JSON.parse(v); } catch { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('777p:' + k, JSON.stringify(v)); } catch (e) { console.warn('儲存失敗', e); }
    if (store.onChange) store.onChange(k);
  },
  onChange: null, // sync.js 會掛上來，用來偵測要同步的變動
};

/* ---------- 播放診斷紀錄：只存在本機（最近 500 筆），按「回報播放問題」才會上傳到自己的同步 gist ---------- */
const DLOG_KEY = '777p:dlog';
const dlogBuf = (() => { try { return JSON.parse(localStorage.getItem(DLOG_KEY)) || []; } catch { return []; } })();
let dlogTimer = null;
function dlogFlush() {
  clearTimeout(dlogTimer);
  dlogTimer = null;
  try { localStorage.setItem(DLOG_KEY, JSON.stringify(dlogBuf)); } catch { /* 空間不足就算了 */ }
}
function dlog(...parts) {
  const ts = new Date().toLocaleString('sv').slice(5); // 12-11 14:03:05
  dlogBuf.push(ts + ' ' + parts.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '));
  if (dlogBuf.length > 500) dlogBuf.splice(0, dlogBuf.length - 500);
  if (!dlogTimer) dlogTimer = setTimeout(dlogFlush, 3000);
}
const warn = msg => { console.warn(msg); dlog(msg); };

/* ---------- 家人設定連結（網址 #setup=...，不會送到任何伺服器） ---------- */
const SITE_URL = 'https://t3chhax0r.github.io/777Player/';
const b64urlEncode = obj => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlDecode = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
// 套用設定連結的內容；成功回傳 true（呼叫端負責重新整理頁面）
function applySetupString(text) {
  const m = String(text || '').match(/#setup=([A-Za-z0-9_-]+)/);
  if (!m) { alert('這不是 777Player 的設定連結'); return false; }
  let cfg;
  try { cfg = b64urlDecode(m[1]); } catch { alert('這個設定連結格式不正確'); return false; }
  const items = [cfg.k && 'chksz API Key', cfg.g && `雲端同步（${cfg.p || '預設'}）`].filter(Boolean);
  if (!items.length) return false;
  if (!confirm(`要套用這個設定連結嗎？\n\n會設定：${items.join('、')}`)) return false;
  if (cfg.k) store.set('apiKey', cfg.k);
  if (cfg.g) {
    store.set('ghToken', cfg.g);
    store.set('syncProfile', cfg.p || '');
    localStorage.removeItem('777p:syncMeta'); // 視為第一次連結，與雲端合併
  }
  sessionStorage.setItem('777p:setupDone', '1');
  return true;
}
(function applySetupLinkFromUrl() {
  if (!/^#setup=/.test(location.hash)) return;
  const hash = location.hash;
  // 先把設定從網址列清掉，避免被截圖或留在瀏覽紀錄
  window.history.replaceState(null, '', location.pathname);
  applySetupString(hash);
})();

const state = {
  apiKey: store.get('apiKey', '') || (window.APP_CONFIG && window.APP_CONFIG.apiKey) || '',
  authToken: store.get('authToken', '') || (window.APP_CONFIG && window.APP_CONFIG.authToken) || '',
  tokenBad: false,
  level: store.get('level', 'exhigh'),
  autoQuality: store.get('autoQuality', true),   // 網路慢時自動降低音質（每台裝置各自設定）
  source: store.get('source', 'auto'),
  volume: store.get('volume', 0.8),
  mode: store.get('mode', 'loop'),
  queue: store.get('queue', []),
  index: store.get('index', -1),
  lastTime: store.get('lastTime', 0),
  favorites: store.get('favorites', []),
  playlists: store.get('playlists', []),
  view: 'home',
  search: { keyword: '', songs: [], total: 0, loading: false, error: '' },
};
if (state.index >= state.queue.length) state.index = state.queue.length ? 0 : -1;

function persistQueue() {
  store.set('queue', state.queue);
  store.set('index', state.index);
  if (typeof syncNativeNext === 'function') syncNativeNext();
}

/* ---------- 提示訊息 ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* =========================================================
 *  API 與額度
 * ========================================================= */
// 額度在北京時間 (UTC+8) 午夜重置，日期格式與官方一致：2026-11-23
const todayKey = () => new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);

// 本機計數：每次呼叫 +1；有登入 Token 時會被官方數字校正
function quotaInfo() {
  const q = store.get('quota', {});
  const fresh = q.date === todayKey();
  return {
    used: fresh ? q.count || 0 : 0,
    limit: (fresh && q.limit) || DAILY_LIMIT,
    official: fresh && !!q.official,
  };
}
const quotaUsed = () => quotaInfo().used;
function bumpQuota() {
  const q = quotaInfo();
  store.set('quota', { date: todayKey(), count: q.used + 1, limit: q.limit, official: false });
  renderQuota();
  scheduleUsageRefresh();
}
function renderQuota() {
  const { used, limit, official } = quotaInfo();
  const left = Math.max(0, limit - used);
  const el = $('#quota');
  el.textContent = `今日剩餘 ${left} / ${limit}${official ? '' : '（估算）'}`;
  const tk = tokenInfo();
  el.title = (official ? '官方即時用量' : '本機估算的用量') +
    (tk.exp ? `\n登入 Token 有效至 ${tk.expText}（剩 ${tk.daysLeft} 天）` : '\n在設定填入登入 Token 可顯示官方用量');
  el.classList.toggle('warn', used >= limit * 0.75 && used < limit * 0.9);
  el.classList.toggle('danger', used >= limit * 0.9);
}

/* ----- 官方用量（需網站登入 Token，查詢不消耗額度） ----- */
function tokenInfo(token = state.authToken) {
  if (!token) return {};
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(decodeURIComponent(escape(atob(b64))));
    if (!payload.exp) return { valid: true };
    const exp = payload.exp * 1000;
    const d = new Date(exp);
    return {
      exp,
      valid: exp > Date.now(),
      daysLeft: Math.max(0, Math.ceil((exp - Date.now()) / 86400_000)),
      expText: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`,
    };
  } catch {
    return { valid: true }; // 不是 JWT 格式就直接試試看
  }
}

let usageTimer;
function scheduleUsageRefresh(delay = 1500) {
  clearTimeout(usageTimer);
  usageTimer = setTimeout(refreshUsage, delay);
}
async function refreshUsage() {
  if (!state.authToken || state.tokenBad || !tokenInfo().valid) return;
  try {
    const res = await fetch(API_BASE + 'auth/usage', { headers: { Authorization: 'Bearer ' + state.authToken } });
    const j = await res.json();
    if (j.code === 401) {
      state.tokenBad = true;
      toast('登入 Token 已失效，請到設定更新（目前改用本機估算）');
      renderQuota();
      return;
    }
    if (j.code !== 200 || !j.data) return;
    const d = j.data;
    store.set('quota', {
      date: d.date || todayKey(),
      count: d.freeUsed ?? (d.freeLimit - d.freeRemaining),
      limit: d.freeLimit || DAILY_LIMIT,
      official: true,
    });
    renderQuota();
    if (state.view === 'home') renderView();
  } catch { /* 網路問題就沿用本機估算 */ }
}
function warnTokenExpiry() {
  const tk = tokenInfo();
  if (!tk.exp) return;
  if (!tk.valid) toast('登入 Token 已過期，請到設定更新（目前改用本機估算）');
  else if (tk.daysLeft <= 3) toast(`登入 Token 將在 ${tk.daysLeft} 天後過期（${tk.expText}），記得更新`);
}

// chksz 限制每分鐘 20 次（RPM，超過回 429「请求过于频繁」）；記下最近一分鐘送出的時間，匯出時用來排隊
const chkTimes = [];
function chkRecent() {
  const t = Date.now() - 60_000;
  while (chkTimes.length && chkTimes[0] <= t) chkTimes.shift();
  return chkTimes.length;
}

async function api(name, params) {
  if (!state.apiKey) {
    openSettings();
    throw new Error('請先在設定中填入 API Key');
  }
  const url = new URL(API_BASE + name);
  for (const [k, v] of Object.entries({ ...params, apikey: state.apiKey })) url.searchParams.set(k, v);
  // 網路不穩時請求可能卡住不回：15 秒沒回應就放棄重試一次
  let res, json;
  for (let attempt = 0; ; attempt++) {
    bumpQuota();
    chkTimes.push(Date.now());
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      res = await fetch(url, { signal: ctl.signal });
      break;
    } catch (e) {
      const why = e.name === 'AbortError' ? '15 秒沒回應' : '連線失敗';
      warn(`[chksz] ${name} ${why}${attempt ? '，放棄' : '，重試'}`);
      if (attempt >= 1) throw new Error(e.name === 'AbortError' ? 'API 沒有回應（網路不穩？）' : '網路錯誤，無法連線到 API');
      await new Promise(r => setTimeout(r, 1000));
    } finally {
      clearTimeout(timer);
    }
  }
  try {
    json = await res.json();
  } catch {
    throw new Error(`API 回傳格式錯誤（HTTP ${res.status}）`);
  }
  if (json.code !== 200) { warn(`[chksz] ${name} 錯誤：${json.msg || json.code}`); throw new Error(json.msg || `API 錯誤（${json.code}）`); }
  return json.data;
}

/* ----- bugpk：免費無限次，但伺服器會快取 2 小時，可能回傳已過期的網址 ----- */
const BUGPK_URL = 'https://api.bugpk.com/api/163_music';
async function bugpk(params, timeout = 20000) {
  const url = new URL(BUGPK_URL);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    const j = await res.json();
    const code = j.code ?? j.status;
    if (code !== 200) throw new Error(j.msg || `bugpk 錯誤（${code}）`);
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error(`bugpk 超過 ${timeout / 1000} 秒沒回應`);
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// 來源策略：auto = 先問 bugpk，超過 headStart 毫秒還沒回應（或失敗）才同時問 chksz，誰先成功用誰
const useBugpk = () => state.source !== 'chksz';
const canFallbackToChksz = () => state.source === 'auto' && !!state.apiKey;
// headStart：bugpk 先跑多久還沒結果，就同時問 chksz（學校網路 bugpk 常常 2～3 秒才回「只有標準音質」，等太久）
async function withFallback(label, bugFn, chkFn, headStart = 1200) {
  if (!useBugpk()) return chkFn();
  if (!canFallbackToChksz()) return bugFn();
  const bug = bugFn();
  let timer;
  const waited = new Promise(r => { timer = setTimeout(r, headStart); });
  const first = await Promise.race([bug.then(v => ({ v }), e => ({ e })), waited.then(() => null)]);
  clearTimeout(timer);
  if (first && !first.e) return first.v;
  if (first) {
    warn(`[bugpk] ${label}失敗，改用 chksz：${first.e.message}`);
    return chkFn();
  }
  warn(`[bugpk] ${label}超過 ${headStart / 1000} 秒，同時改問 chksz`);
  return Promise.any([bug, chkFn()]).catch(agg => { throw agg.errors[1] || agg.errors[0]; });
}

/* ----- 歌曲網址（有效期約 25 分鐘，期間內重複使用不耗額度） ----- */
const urlCache = new Map();
function urlTime(url) {
  // 網址內含北京時間的到期時間，例如 /20261123001838/
  const m = /\/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\//.exec(url || '');
  return m ? Date.UTC(+m[1], m[2] - 1, +m[3], m[4] - 8, +m[5], +m[6]) : null;
}
function urlExpiry(url) {
  const t = urlTime(url);
  return t && t > Date.now() ? t - 60_000 : Date.now() + 10 * 60_000;
}
function checkPlayableUrl(url) {
  if (!url) throw new Error('沒有播放連結');
  if (/\/song\/media\/outer\/url/.test(url)) throw new Error('只拿到外鏈佔位網址（多半無版權）');
  const t = urlTime(url);
  if (t && t < Date.now() + 8 * 60_000) throw new Error('拿到的是快過期的快取網址');
}
const LEVEL_ZH = [['超清母带', 'jymaster'], ['沉浸', 'sky'], ['环绕', 'jyeffect'], ['Hi-Res', 'hires'], ['无损', 'lossless'], ['极高', 'exhigh'], ['标准', 'standard']];
const levelFromZh = s => (LEVEL_ZH.find(([k]) => String(s || '').includes(k)) || [])[1] || state.level;
const LEVEL_RANK = { standard: 0, exhigh: 1, lossless: 2, hires: 3, jyeffect: 4, sky: 4, jymaster: 4 };

// bugpk 連續 3 首拿不到網址就先停用 30 分鐘，直接用 chksz（省下每首 1～3 秒的等待）
const bugpkHealth = { fails: 0, until: 0 };
const bugpkSongDown = () => Date.now() < bugpkHealth.until;
async function bugpkSong(song, level = state.level) {
  if (bugpkSongDown()) throw new Error('bugpk 暫停使用中');
  let j;
  try {
    j = await bugpk({ ids: song.id, level, type: 'json' });
    checkPlayableUrl(j.url);
    // bugpk 有時會偷偷給比要求低的音質（例如要環繞聲卻給 128k），這種就改用 chksz
    const got = levelFromZh(j.level);
    if ((LEVEL_RANK[got] ?? 9) < (LEVEL_RANK[level] ?? 0)) throw new Error(`bugpk 只給「${j.level}」，比設定的音質低`);
    bugpkHealth.fails = 0;
  } catch (e) {
    if (++bugpkHealth.fails >= 3) {
      bugpkHealth.fails = 0;
      bugpkHealth.until = Date.now() + 30 * 60_000;
      warn('[bugpk] 連續 3 首拿不到播放網址，30 分鐘內改用 chksz');
    }
    throw e;
  }
  if (!song.pic && j.pic) song.pic = j.pic;
  // 回應已附歌詞，順便存起來，之後開歌詞不用再呼叫
  if (typeof j.lyric === 'string' && !lyricMem.has(song.id)) saveLyric(song.id, buildLyric(j.lyric, j.tlyric));
  return { url: j.url, level: levelFromZh(j.level), source: 'bugpk' };
}

/* ----- 手機暫存（App 1.0.5 起）：聽過的歌整首存在手機，下次直接播，不用網路也不耗額度 ----- */
// 記住每首歌各音質對應的檔案。網易雲網址 /<到期時間>/<臨時token>/後面才是檔案本身，跟 App 的暫存 key 一樣
const CKEY_MAX = 2000;
const ckeys = new Map(store.get('ckeys', []));   // 歌曲 id → { 音質: 檔案 key }，越後面越新
let ckeyTimer = 0;
function fileKey(url) {
  try {
    const seg = new URL(url).pathname.split('/').filter(Boolean);
    return seg.length > 3 && /^\d{14}$/.test(seg[0]) ? seg.slice(2).join('/') : '';
  } catch { return ''; }
}
function rememberFile(song, info) {
  if (!audio.canCache || !info || info.source === 'cache') return;
  const key = fileKey(info.url);
  if (!key) return;
  const id = String(song.id);
  const m = ckeys.get(id) || {};
  if (m[info.level] === key && [...ckeys.keys()].pop() === id) return;
  m[info.level] = key;
  ckeys.delete(id);
  ckeys.set(id, m);
  cacheMemo.clear();
  while (ckeys.size > CKEY_MAX) ckeys.delete(ckeys.keys().next().value);
  clearTimeout(ckeyTimer);
  ckeyTimer = setTimeout(() => store.set('ckeys', [...ckeys]), 2000);
}
// 手機裡有整首、而且音質不低於 minLevel 的版本（斷網時任何音質都可以）。同音質優先，其次音質高的
const cacheMemo = new Map();   // 預載每 0.5 秒會問一次，同一首 15 秒內直接用上次的結果
function cachedInfo(song, minLevel) {
  if (!audio.canCache) return null;
  const memoKey = `${song.id}|${minLevel}|${navigator.onLine}`;
  const memo = cacheMemo.get(memoKey);
  if (memo && Date.now() - memo.at < 15_000) return memo.info;
  const info = findCached(song, minLevel);
  if (cacheMemo.size > 50) cacheMemo.clear();
  cacheMemo.set(memoKey, { at: Date.now(), info });
  return info;
}
function findCached(song, minLevel) {
  const m = ckeys.get(String(song.id));
  if (!m) return null;
  const min = navigator.onLine ? (LEVEL_RANK[minLevel] ?? 0) : -1;
  const order = Object.keys(m)
    .filter(lv => (LEVEL_RANK[lv] ?? 0) >= min)
    .sort((a, b) => (b === minLevel) - (a === minLevel) || (LEVEL_RANK[b] ?? 0) - (LEVEL_RANK[a] ?? 0));
  for (const lv of order) {
    // 假網址：路徑後段跟原本一樣，App 就會整段從暫存讀，不會真的連到網易雲
    if (audio.isCached(m[lv])) return { url: `https://m801.music.126.net/20000101000000/cached/${m[lv]}`, level: lv, source: 'cache', exp: Infinity };
  }
  return null;
}

/* ----- 網路慢時自動降低音質（像 YouTube） -----
 * 1. App 一直量實際下載速度：新的歌一開始就用網路撐得住的音質，不用等卡住
 * 2. 還是卡住（剛開始播超過 4 秒、播放中超過 7 秒）：用卡住期間下載了多少推算網速，這首從原位置換成撐得住的音質，
 *    之後的歌也先用低音質；15 分鐘沒再卡就回到設定的音質。從手機暫存播的歌不受影響。 */
const LEVEL_KBPS = { standard: 128, exhigh: 320, lossless: 1500, hires: 2300, sky: 1500, jyeffect: 3000, jymaster: 5000 };
const STEP_DOWN = ['lossless', 'exhigh', 'standard'];
const autoQ = { cap: '', until: 0 };
const net = { kbps: 0, at: 0 };   // 最近量到的網速
const rankOf = lv => LEVEL_RANK[lv] ?? 0;
function playLevel() {
  let lv = state.level;
  if (!state.autoQuality) return lv;
  if (autoQ.cap && Date.now() < autoQ.until && rankOf(autoQ.cap) < rankOf(lv)) lv = autoQ.cap;
  // 最近 10 分鐘量到的網速撐不住設定的音質：新的歌一開始就用撐得住的
  if (net.at && Date.now() - net.at < 10 * 60_000) {
    const fit = levelForKbps(net.kbps);
    if (rankOf(fit) < rankOf(lv)) lv = fit;
  }
  return lv;
}
// 量網速（只在 App：網頁的瀏覽器會自己暫停下載，量不準）。
// 歌曲還在下載時，每秒多下載了幾秒的音樂 × 這個音質的位元率 ≈ 網速。
// 播放器往前緩衝到約 40MB 會暫停下載，那之後就不算；從手機暫存讀的也不算。
let netSample = null;   // { t, buf, id }
function sampleNet() {
  if (!audio.nativeQueue) return;
  const info = loadedInfo, s = current();
  const b = bufferedEnd(), d = audio.duration, t = Date.now();
  if (!info || info.source === 'cache' || !s || !isFinite(b) || !(d > 0)) { netSample = null; return; }
  const kbpsLv = LEVEL_KBPS[info.level] || 320;
  const done = b >= d - 1;
  if (netSample && netSample.id === s.id) {
    const dt = (t - netSample.t) / 1000;
    if (dt >= 2 || (done && dt >= 0.25)) {
      const kbps = Math.max(0, b - netSample.buf) / dt * kbpsLv;
      net.kbps = net.at && t - net.at < 120_000 ? net.kbps * 0.5 + kbps * 0.5 : kbps;
      net.at = t;
      netSample = null;
    } else return;
  }
  const aheadBytes = (b - audio.currentTime) * kbpsLv * 125;
  netSample = !done && aheadBytes < 40e6 ? { t, buf: b, id: s.id } : null;
}
// 網速撐得住的最高音質（留 30% 餘裕），不超過設定
function levelForKbps(kbps) {
  const ladder = [state.level, ...STEP_DOWN.filter(lv => rankOf(lv) < rankOf(state.level))];
  return ladder.find(lv => (LEVEL_KBPS[lv] || 320) * 1.3 <= kbps) || 'standard';
}
function bufferedEnd() {
  if (typeof audio.bufferedEnd === 'number') return audio.bufferedEnd;   // App
  try { const b = audio.buffered; return b && b.length ? b.end(b.length - 1) : NaN; } catch { return NaN; }
}
let loadedInfo = null;   // 目前這首用的是哪個音質、哪個來源
let stall = null;        // 正在卡的這一次 { t0, buf0, id }
let stallTimer = 0;
let lastDowngrade = 0;
let songStarted = false;   // 這首載入後是不是已經開始出聲過（還沒＝使用者正在乾等）
function stallStart() {
  if (stall || audio.paused || !current()) return;
  stall = { t0: Date.now(), buf0: bufferedEnd(), id: current().id, initial: !songStarted };
  clearInterval(stallTimer);
  stallTimer = setInterval(stallCheck, 1000);
}
function stallEnd() {
  clearInterval(stallTimer);
  if (!stall) return;
  // 已經降過音質還是會卡：延長低音質的時間
  if (autoQ.cap && Date.now() - stall.t0 > 3000) autoQ.until = Date.now() + 15 * 60_000;
  stall = null;
}
function stallCheck() {
  if (!stall || audio.paused || !current() || current().id !== stall.id) { stallEnd(); return; }
  const secs = (Date.now() - stall.t0) / 1000;
  if (secs >= (stall.initial ? 4 : 7)) maybeDowngrade(secs);
}
function maybeDowngrade(secs) {
  const info = loadedInfo;
  if (!state.autoQuality || !info || info.source === 'cache' || Date.now() - lastDowngrade < 20_000) return;
  if (!navigator.onLine) return;   // 完全斷線時降音質也沒用，等網路回來
  const below = STEP_DOWN.find(lv => rankOf(lv) < rankOf(info.level));
  if (!below) return;   // 已經是標準音質，沒得降
  // 卡住這段時間下載了幾秒的音樂 → 網速約是這個音質的幾倍（舊版 App 沒有下載進度，就當作 0.3 倍）
  const b1 = bufferedEnd();
  const ratio = isFinite(b1) && isFinite(stall.buf0) ? Math.max(0, b1 - stall.buf0) / secs : 0.3;
  const kbps = ratio * (LEVEL_KBPS[info.level] || 320);
  const fit = levelForKbps(kbps);
  const target = rankOf(fit) < rankOf(below) ? fit : below;
  if (isFinite(b1)) { net.kbps = kbps; net.at = Date.now(); }
  autoQ.cap = target;
  autoQ.until = Date.now() + 15 * 60_000;
  lastDowngrade = Date.now();
  warn(`網路太慢（卡了 ${Math.round(secs)} 秒，約 ${Math.round(kbps)} kbps），自動改用${levelName(target)}`);
  // 先拿到低音質的網址再換，拿不到就繼續等原本的（不要因此跳過這首）
  const song = current();
  const token = playToken;
  getSongUrl(song, false, target).then(() => {
    if (token !== playToken || !current() || current().id !== song.id) return;
    const pos = audio.currentTime || state.lastTime;
    toast(`網路太慢，自動改用「${levelName(target)}」`);
    stallEnd();
    playAt(state.index, { startAt: pos, fromHistory: true, auto: true });
  }).catch(e => warn(`[自動降音質] 拿不到${levelName(target)}的網址：${e.message}`));
}

// 播放用：手機暫存有整首就直接用；不然用還沒過期的網址
function readyInfo(song, minValidMs = 0) {
  const lv = playLevel();
  const c = cachedInfo(song, lv);
  if (c) return c;
  const hit = urlCache.get(song.id + '|' + lv);
  return hit && hit.exp > Date.now() + minValidMs ? hit : null;
}

// 預先解析下一首。網頁：最後 2 分鐘用免費的 bugpk。
// App：播了 3 秒就解析，交給原生播放器趁網路還好先把下一首下載好，播完無縫接上（背景也不用等網頁）；
//      單曲循環也先解析好，按「下一首」時不用再等 API。
//      bugpk 拿不到就改用 chksz（反正下一首本來就要解析）。手機暫存有整首的就不用解析。
const prefetchTried = new Map();
function maybePrefetch() {
  if (!audio.duration) return;
  const one = state.mode === 'one';
  const left = audio.duration - audio.currentTime;
  const inApp = !!audio.nativeQueue;
  if (inApp ? audio.currentTime < 3 : (one || left > 120)) return;
  const i = peekNextIndex();
  if (i < 0 || i === state.index) return;
  const song = state.queue[i];
  const level = playLevel();
  if (cachedInfo(song, level)) { syncNativeNext(); return; }
  const key = song.id + '|' + level;
  const hit = urlCache.get(key);
  const now = Date.now();
  // 網址到下一首開始播的時候都還有效，就不用再解析（單曲循環不知道什麼時候換歌：留 5 分鐘以上）
  if (hit && hit.exp > now + (one ? 5 * 60_000 : (left + 60) * 1000)) { syncNativeNext(); return; }
  if (hit && hit.exp > now + 60_000) syncNativeNext();   // 快過期也先交出去，讓原生端開始下載
  if (hit && !one && left > 120) return;                // 最後 2 分鐘再換新網址
  const t = prefetchTried.get(key) || { chkN: 0 };
  prefetchTried.set(key, t);
  if (t.busy) return;
  const done = info => {
    if (info && !info.exp) {
      info.url = String(info.url).replace(/^http:\/\//, 'https://');
      info.exp = urlExpiry(info.url);
      urlCache.set(key, info);
      rememberFile(song, info);
    }
    prefetchTried.delete(key);   // 成功了：之後網址快過期時可以再換新的
    dlog(`預載「${song.name}」完成（${info ? info.level : level}）`);
    syncNativeNext();
  };
  const bugOk = useBugpk() && !bugpkSongDown();
  if (bugOk && !t.bugFailed && (!t.bug || now - t.bug > 60_000)) {
    t.bug = now; t.busy = true;
    bugpkSong(song, level).then(done)
      .catch(e => { t.bugFailed = true; warn(`[預載] ${song.name}：${e.message}`); })
      .finally(() => { t.busy = false; });
    return;
  }
  // App：bugpk 拿不到就馬上用 chksz，讓原生端趁現在先把下一首下載好（網路不好時特別重要）
  // 網頁：一樣只在最後 1 分鐘才用 chksz
  const chkReady = inApp ? (!bugOk || t.bugFailed || left < 60) : false;
  if (chkReady && t.chkN < 3 && (!t.chkAt || now - t.chkAt > 30_000) && state.apiKey && state.source !== 'bugpk') {
    t.chkN++; t.chkAt = now; t.busy = true;
    getSongUrl(song, useBugpk(), level).then(() => done())
      .catch(e => warn(`[預載] ${song.name}（chksz）：${e.message}`))
      .finally(() => { t.busy = false; });
  }
}

// force：網址可能失效了（播放出錯），不用手機暫存和還沒過期的網址，重新跟 API 要
async function getSongUrl(song, force = false, level = playLevel()) {
  if (!force) {
    const c = cachedInfo(song, level);
    if (c) { dlog(`「${song.name}」直接從手機暫存播（${c.level}，不用網路）`); return c; }
  }
  const key = song.id + '|' + level;
  const hit = urlCache.get(key);
  if (!force && hit && hit.exp > Date.now()) return hit;
  const t0 = Date.now();
  const info = await withFallback('解析',
    async () => {
      // 重試時 bugpk 只會回同一個快取網址，直接改用 chksz
      if (force && canFallbackToChksz()) throw new Error('重試');
      return bugpkSong(song, level);
    },
    async () => {
      const d = await api('163_music', { id: song.id, level });
      if (!d || !d.url) throw new Error(`「${song.name}」無法播放（可能無版權）`);
      if (!song.pic && d.picUrl) song.pic = d.picUrl;
      return { url: d.url, level: d.level || level, source: 'chksz' };
    });
  info.url = String(info.url).replace(/^http:\/\//, 'https://');
  info.exp = urlExpiry(info.url);
  urlCache.set(key, info);
  rememberFile(song, info);
  const slow = level !== state.level ? `（網路慢，自動用 ${level}${net.at ? `，網速約 ${Math.round(net.kbps)} kbps` : ''}）` : '';
  dlog(`解析「${song.name}」：${info.source} ${info.level} ${Date.now() - t0}ms${slow}`);
  return info;
}

/* ----- 歌詞（永久快取在本機） ----- */
const lyricMem = new Map();
function parseLrc(text) {
  const out = [];
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('{')) {
      // 網易雲部分作詞作曲資訊是 JSON 格式：{"t":0,"c":[{"tx":"作词: "},{"tx":"xxx"}]}
      try {
        const j = JSON.parse(line);
        const txt = (j.c || []).map(c => c.tx).join('').trim();
        if (txt) out.push({ t: (j.t || 0) / 1000, text: txt });
      } catch { /* 忽略 */ }
      continue;
    }
    const tags = [...line.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
    if (!tags.length) continue;
    const content = line.replace(/\[[^\]]*\]/g, '').trim();
    if (!content) continue;
    for (const t of tags) out.push({ t: +t[1] * 60 + parseFloat(t[2].replace(':', '.')), text: content });
  }
  return out.sort((a, b) => a.t - b.t);
}
function buildLyric(lrc, tlrc) {
  const main = parseLrc(lrc);
  const trMap = new Map(parseLrc(tlrc).map(l => [Math.round(l.t * 10), l.text]));
  for (const l of main) {
    const tr = trMap.get(Math.round(l.t * 10));
    if (tr && tr !== l.text) l.tr = tr;
  }
  return main;
}
async function getLyric(id) {
  if (lyricMem.has(id)) return lyricMem.get(id);
  const cached = store.get('lrc:' + id, null);
  if (cached) { lyricMem.set(id, cached); return cached; }
  const lines = await withFallback('歌詞',
    async () => { const j = await bugpk({ id, type: 'lyric' }); return buildLyric(j.data?.lrc, j.data?.tlyric); },
    async () => { const d = await api('163_lyric', { id }); return buildLyric(d.lrc, d.tlyric); },
    6000);
  saveLyric(id, lines);
  return lines;
}
function saveLyric(id, lines) {
  lyricMem.set(id, lines);
  try {
    localStorage.setItem('777p:lrc:' + id, JSON.stringify(lines));
  } catch {
    // 空間滿了：清掉一半舊歌詞再試
    const keys = Object.keys(localStorage).filter(k => k.startsWith('777p:lrc:'));
    keys.slice(0, Math.ceil(keys.length / 2)).forEach(k => localStorage.removeItem(k));
    try { localStorage.setItem('777p:lrc:' + id, JSON.stringify(lines)); } catch { /* 放棄 */ }
  }
  return lines;
}

/* ---------- 資料格式統一 ---------- */
const joinArtists = a => Array.isArray(a) ? a.map(x => x.name || x).join(' / ') : (a || '');
const normSearch = s => ({
  id: s.id, name: s.name, artist: joinArtists(s.artists), album: s.album?.name ?? s.album ?? '',
  pic: s.picUrl || '', duration: s.duration || 0,
});
const normTrack = t => ({
  id: t.id, name: t.name, artist: joinArtists(t.ar), album: t.al?.name || '',
  pic: t.al?.picUrl || '', duration: t.dt || 0,
});
const cloneSong = s => ({ id: s.id, name: s.name, artist: s.artist, album: s.album, pic: s.pic, duration: s.duration });

/* =========================================================
 *  播放器核心
 * ========================================================= */
// 在 Android App 裡改用原生播放器（native.js），一般瀏覽器用 <audio>
const audio = window.NativeAudio || $('#audio');
const IN_APP = !!window.NativeAudio;
let playToken = 0;
let failStreak = 0;
let errRetry = { id: null, n: 0 };   // 播放出錯時重新解析網址的次數（每首最多 3 次）
let playHistory = [];
let loadedSongId = null;   // 目前播放器裡載入的是哪首歌

const current = () => state.queue[state.index];
const isCurrent = s => !!s && !!current() && current().id === s.id;

async function playAt(i, { startAt = 0, fromHistory = false, auto = false, force = false } = {}) {
  if (i < 0 || i >= state.queue.length) return;
  if (!auto) failStreak = 0;
  if (!fromHistory && state.index >= 0 && state.index !== i && current()) {
    playHistory.push(current().id);
    if (playHistory.length > 200) playHistory.shift();
  }
  const changed = state.index !== i;
  state.index = i;
  state.lastTime = startAt;
  persistQueue();
  store.set('lastTime', startAt);

  const song = current();
  const token = ++playToken;
  if (changed) errRetry = { id: null, n: 0 };
  dlog(`播放 #${i + 1}「${song.name}」${auto ? '（自動）' : ''}${force ? '（重新解析）' : ''}${startAt ? ' 從 ' + fmt(startAt) : ''}`);
  updateNowPlaying();
  markPlaying();
  setLoading(true);
  stallEnd();
  if (npOpen) ensureLyrics();

  try {
    const info = await getSongUrl(song, force);
    if (token !== playToken) return;
    audio.src = info.url;
    loadedSongId = song.id;
    loadedInfo = info;
    songStarted = false;
    netSample = null;
    renderLevelTag(info);
    if (startAt > 0) audio.currentTime = startAt;
    await audio.play();
    syncNativeNext();
  } catch (e) {
    if (token !== playToken) return;
    if (e.name === 'AbortError') return;
    setLoading(false);
    if (e.name === 'NotAllowedError') { setPlayingUI(false); return; }
    // 音源載入失敗（多半是網址過期或格式不支援）交給 audio 的 error 事件處理
    if (e.name === 'NotSupportedError') return;
    warn(`播放失敗「${song.name}」：${e.message}`);
    toast(e.message);
    failStreak++;
    // 自動跳下一首，但連續失敗 3 次就停，避免浪費額度
    if (failStreak < 3 && state.queue.length > 1) {
      setTimeout(() => { if (token === playToken) next(true); }, 1500);
    }
  }
}

function togglePlay() {
  if (!current()) {
    toast('播放佇列是空的，先搜尋或選一個歌單吧');
    return;
  }
  if (!audio.getAttribute('src')) {
    playAt(state.index, { startAt: state.lastTime, fromHistory: true });
    return;
  }
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
}

// 隨機模式先決定好下一首，才能預先解析
let shuffleNext = -1;
function peekNextIndex() {
  const n = state.queue.length;
  if (!n) return -1;
  if (state.mode === 'shuffle' && n > 1) {
    if (shuffleNext < 0 || shuffleNext >= n || shuffleNext === state.index) {
      do { shuffleNext = Math.floor(Math.random() * n); } while (shuffleNext === state.index);
    }
    return shuffleNext;
  }
  return (state.index + 1) % n;
}

function next(auto = false) {
  const i = peekNextIndex();
  if (i < 0) return;
  shuffleNext = -1;
  playAt(i, { auto });
}

function prev() {
  const n = state.queue.length;
  if (!n) return;
  if (audio.currentTime > 5) { audio.currentTime = 0; return; }
  if (state.mode === 'shuffle') {
    while (playHistory.length) {
      const i = state.queue.findIndex(s => s.id === playHistory.pop());
      if (i >= 0) return playAt(i, { fromHistory: true });
    }
  }
  playAt((state.index - 1 + n) % n, { fromHistory: true });
}

function stopAudio() {
  playToken++;
  loadedSongId = null;
  loadedInfo = null;
  stallEnd();
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  setLoading(false);
  setPlayingUI(false);
  $('#levelTag').textContent = '';
}

/* ----- Android App：把下一首預先交給原生播放器 ----- */
let nextInfo = null;   // 交給原生端的下一首用的是哪個音質、哪個來源
function syncNativeNext() {
  if (!audio.nativeQueue) return;
  const cur = current();
  if (!cur || loadedSongId !== cur.id) return;
  const single = state.mode === 'one' || state.queue.length <= 1;
  audio.setRepeatOne(single);
  if (single) { audio.setNext(null); return; }
  const song = state.queue[peekNextIndex()];
  const info = song && readyInfo(song, 60_000);
  if (!info) { audio.setNext(null); return; }
  nextInfo = info;
  audio.setNext({
    id: String(song.id), url: info.url,
    title: song.name, artist: song.artist, album: song.album, art: song.pic ? img(song.pic, 512) : '',
  });
}
// 原生端已經自己切到預載的下一首：網頁這邊只更新狀態與介面，不重新載入音樂
function onNativeAdvance(id) {
  let i = peekNextIndex();
  if (!state.queue[i] || String(state.queue[i].id) !== id) i = state.queue.findIndex(s => String(s.id) === id);
  if (i < 0) return;
  if (current() && state.index !== i) {
    playHistory.push(current().id);
    if (playHistory.length > 200) playHistory.shift();
  }
  playToken++;
  shuffleNext = -1;
  state.index = i;
  state.lastTime = 0;
  loadedSongId = state.queue[i].id;
  errRetry = { id: null, n: 0 };
  dlog(`原生無縫切到 #${i + 1}「${state.queue[i].name}」`);
  failStreak = 0;
  persistQueue();
  store.set('lastTime', 0);
  stallEnd();
  loadedInfo = nextInfo;
  songStarted = false;
  netSample = null;
  if (nextInfo) renderLevelTag(nextInfo);
  resetProgress();
  updateNowPlaying();
  markPlaying();
  if (npOpen) ensureLyrics();
}

/* ----- 佇列操作 ----- */
function playList(songs, i) {
  if (!songs.length) return;
  state.queue = songs.map(cloneSong);
  state.index = -1;
  playHistory = [];
  playAt(i);
  renderSidebar();
}
function insertNextAndPlay(song) {
  let i = state.queue.findIndex(s => s.id === song.id);
  if (i < 0) {
    i = state.index + 1;
    state.queue.splice(i, 0, cloneSong(song));
  }
  playAt(i);
  renderSidebar();
}
function addToQueue(song) {
  if (state.queue.some(s => s.id === song.id)) { toast('已經在播放佇列中'); return; }
  state.queue.push(cloneSong(song));
  if (state.index < 0) { state.index = 0; state.lastTime = 0; store.set('lastTime', 0); }
  persistQueue();
  renderSidebar();
  if (state.queue.length === 1) updateNowPlaying();
  toast(`已加入佇列：${song.name}`);
}
function removeFromQueue(i) {
  const wasCurrent = i === state.index;
  state.queue.splice(i, 1);
  if (i < state.index) state.index--;
  if (wasCurrent) {
    stopAudio();
    state.index = state.queue.length ? Math.min(i, state.queue.length - 1) : -1;
    state.lastTime = 0;
    store.set('lastTime', 0);
    updateNowPlaying();
    resetProgress();
  }
  persistQueue();
  renderSidebar();
  renderView();
}
function clearQueue() {
  stopAudio();
  state.queue = [];
  state.index = -1;
  state.lastTime = 0;
  store.set('lastTime', 0);
  playHistory = [];
  persistQueue();
  updateNowPlaying();
  resetProgress();
  renderSidebar();
  renderView();
}

/* ----- 我的最愛 ----- */
const isFav = s => !!s && state.favorites.some(f => f.id === s.id);
function toggleFav(song) {
  if (!song) return;
  const i = state.favorites.findIndex(f => f.id === song.id);
  if (i >= 0) {
    state.favorites.splice(i, 1);
    toast('已從我的最愛移除');
  } else {
    state.favorites.unshift(cloneSong(song));
    toast('已加入我的最愛');
  }
  store.set('favorites', state.favorites);
  renderSidebar();
  renderView();
  renderFavBtn();
}

/* =========================================================
 *  播放列 UI
 * ========================================================= */
const seekEl = $('#seek');
const volEl = $('#volume');
let seeking = false;
let lastSave = 0;

const setFill = (el, pct) => el.style.setProperty('--p', pct + '%');

function renderLevelTag(info) {
  const el = $('#levelTag');
  el.textContent = LEVEL_TAG[info.level] || '';
  el.dataset.src = info.source;
  el.title = { chksz: '來源：chksz（消耗 1 次額度）', cache: '來源：手機暫存（不用網路、不耗額度）' }[info.source] || '來源：bugpk（免費）';
}
function setLoading(on) { $('#playBtn').classList.toggle('loading', on); }
function setPlayingUI(playing) {
  $('#playBtn').innerHTML = ic(playing ? 'pause' : 'play');
  document.body.classList.toggle('is-playing', playing);
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
}
function resetProgress() {
  seekEl.value = 0;
  setFill(seekEl, 0);
  $('#curTime').textContent = '0:00';
  $('#durTime').textContent = '0:00';
}
function renderFavBtn() {
  const b = $('#pFav');
  const fav = isFav(current());
  b.innerHTML = ic(fav ? 'heartFill' : 'heart');
  b.classList.toggle('on', fav);
  const cur = current();
  $('#pAddPl').classList.toggle('on', !!cur && ownSongIds().has(cur.id));
}
function renderModeBtn() {
  const b = $('#modeBtn');
  b.innerHTML = ic(MODE_ICON[state.mode]);
  b.title = MODES[state.mode];
  b.classList.toggle('on', state.mode !== 'loop');
}
function renderVolume() {
  const v = audio.muted ? 0 : audio.volume * 100;
  volEl.value = v;
  setFill(volEl, v);
  $('#muteBtn').innerHTML = ic(audio.muted || audio.volume === 0 ? 'mute' : 'volume');
}

function updateNowPlaying() {
  const s = current();
  const cover = $('#pCover');
  $('#pTitle').textContent = s ? s.name : '尚未播放';
  $('#pArtist').textContent = s ? s.artist : '搜尋或匯入歌單開始聽歌';
  cover.style.cssText = s && s.pic ? bg(s.pic, 120) : '';
  cover.classList.toggle('has-img', !!(s && s.pic));
  $('#npCover').style.cssText = s && s.pic ? bg(s.pic, 600) : '';
  $('#npBg').style.cssText = s && s.pic ? bg(s.pic, 200) : '';
  $('#npTitle').textContent = s ? s.name : '';
  $('#npArtist').textContent = s ? [s.artist, s.album].filter(Boolean).join(' — ') : '';
  document.title = s ? `${s.name} - ${s.artist} | 777Player` : '777Player';
  if (s && s.duration && !audio.duration) $('#durTime').textContent = fmt(s.duration / 1000);
  renderFavBtn();

  if ('mediaSession' in navigator && s && window.MediaMetadata) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: s.name, artist: s.artist, album: s.album,
      artwork: s.pic ? [{ src: img(s.pic, 512), sizes: '512x512', type: 'image/jpeg' }] : [],
    });
  }
}

/* ----- audio 事件 ----- */
audio.addEventListener('play', () => setPlayingUI(true));
audio.addEventListener('pause', () => { setPlayingUI(false); stallEnd(); store.set('lastTime', audio.currentTime); });
audio.addEventListener('playing', () => { setLoading(false); stallEnd(); songStarted = true; failStreak = 0; });
audio.addEventListener('seeked', () => { netSample = null; });
audio.addEventListener('waiting', () => { setLoading(true); stallStart(); });
audio.addEventListener('canplay', () => setLoading(false));
audio.addEventListener('loadedmetadata', () => { $('#durTime').textContent = fmt(audio.duration); });
let lastTick = 0;
// App 1.0.4 起網頁在背景也維持「可見」（不然計時器和網路會被凍結），所以前景／背景改由 App 通知
const appBg = () => document.documentElement.classList.contains('app-bg');
window.addEventListener('app-visibility', e => {
  if (e.detail) { syncLyrics(true); scheduleUsageRefresh(500); }
  else dlogFlush();
});
audio.addEventListener('timeupdate', () => {
  // 診斷：播放中卻很久沒收到進度，多半是網頁在背景被系統暫停，或卡在緩衝
  const nowTick = Date.now();
  if (lastTick && !audio.paused && nowTick - lastTick > 8000) dlog(`⚠ ${Math.round((nowTick - lastTick) / 1000)} 秒沒有進度更新${document.hidden ? '（背景）' : ''}`);
  lastTick = audio.paused ? 0 : nowTick;
  const d = audio.duration || 0;
  const t = audio.currentTime;
  if (!seeking && d) {
    const pct = (t / d) * 100;
    seekEl.value = Math.round(pct * 10);
    setFill(seekEl, pct);
    $('#curTime').textContent = fmt(t);
  }
  state.lastTime = t;
  if (Date.now() - lastSave > 3000) { lastSave = Date.now(); store.set('lastTime', t); }
  if (!appBg()) syncLyrics();
  sampleNet();
  maybePrefetch();
});
audio.addEventListener('ended', () => {
  dlog(`播完「${current() ? current().name : ''}」，由網頁換下一首${document.hidden ? '（背景）' : ''}`);
  if (state.mode === 'one') { audio.currentTime = 0; audio.play().catch(() => {}); }
  else next(true);
});
audio.addEventListener('error', () => {
  const s = current();
  if (!s || !audio.getAttribute('src')) return;
  const code = audio.error && audio.error.code;
  warn(`音訊錯誤「${s.name}」code=${code} ${(audio.error && audio.error.message) || ''}`);
  // 多半是網址過期或網路斷掉：重新解析網址並從原位置接著播（每首最多 3 次，間隔越來越長）
  if (errRetry.id !== s.id) errRetry = { id: s.id, n: 0 };
  if (errRetry.n < 3) {
    const delay = [0, 3000, 10000][errRetry.n++];
    const pos = audio.currentTime || state.lastTime;
    const token = playToken;
    const go = () => {
      if (token !== playToken || !current() || current().id !== s.id) return;
      playAt(state.index, { startAt: pos, fromHistory: true, force: true, auto: true });
    };
    setLoading(true);
    if (!navigator.onLine) {
      toast('網路斷線了，恢復後會自動接著播');
      window.addEventListener('online', go, { once: true });
    } else setTimeout(go, delay);
  } else {
    warn(`「${s.name}」重試 3 次仍失敗，停止`);
    setLoading(false);
    setPlayingUI(false);
    const unsupported = audio.error && audio.error.code === 4;
    toast(unsupported ? '瀏覽器無法播放此音訊，請在設定改用「極高 320k」' : '播放失敗，請稍後再試');
  }
});

/* ----- 控制項 ----- */
$('#playBtn').addEventListener('click', togglePlay);
$('#nextBtn').addEventListener('click', () => next());
$('#prevBtn').addEventListener('click', prev);
$('#modeBtn').addEventListener('click', () => {
  const order = ['loop', 'one', 'shuffle'];
  state.mode = order[(order.indexOf(state.mode) + 1) % order.length];
  store.set('mode', state.mode);
  renderModeBtn();
  syncNativeNext();
  toast(MODES[state.mode]);
});
$('#pFav').addEventListener('click', () => toggleFav(current()));
$('#pAddPl').addEventListener('click', () => {
  if (!current()) { toast('還沒有正在播放的歌'); return; }
  openPlPicker([current()]);
});
$('#queueBtn').addEventListener('click', () => { closeNp(); showView('queue'); });
$('#lyricBtn').addEventListener('click', toggleNp);
$('#pCover').addEventListener('click', toggleNp);
$('#pMeta').addEventListener('click', toggleNp);

seekEl.addEventListener('input', () => {
  seeking = true;
  const d = audio.duration || 0;
  setFill(seekEl, seekEl.value / 10);
  $('#curTime').textContent = fmt((seekEl.value / 1000) * d);
});
seekEl.addEventListener('change', () => {
  if (audio.duration) audio.currentTime = (seekEl.value / 1000) * audio.duration;
  seeking = false;
});

volEl.addEventListener('input', () => {
  audio.volume = volEl.value / 100;
  audio.muted = false;
  store.set('volume', audio.volume);
  renderVolume();
});
$('#muteBtn').addEventListener('click', () => { audio.muted = !audio.muted; renderVolume(); });

function seekBy(sec) {
  if (!audio.duration) return;
  audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + sec));
}

document.addEventListener('keydown', e => {
  if (e.target.matches('input:not([type=range]), textarea, select') || $('dialog[open]')) return;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); e.ctrlKey ? next() : seekBy(5); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); e.ctrlKey ? prev() : seekBy(-5); }
  else if (e.key === 'ArrowUp' && e.ctrlKey) { e.preventDefault(); audio.volume = Math.min(1, audio.volume + 0.05); store.set('volume', audio.volume); renderVolume(); }
  else if (e.key === 'ArrowDown' && e.ctrlKey) { e.preventDefault(); audio.volume = Math.max(0, audio.volume - 0.05); store.set('volume', audio.volume); renderVolume(); }
  else if (e.key === 'Escape' && npOpen) closeNp();
  else if (e.key === 'Escape' && sel) exitSelect();
  else if (e.key === 'Escape' && reorder) exitReorder();
  else if (e.key === '/') { e.preventDefault(); closeNp(); $('#searchInput').focus(); }
  else if (e.key.toLowerCase() === 'l' && !e.ctrlKey && !e.metaKey && !e.altKey) toggleNp();
});

if ('mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  const set = (a, fn) => { try { ms.setActionHandler(a, fn); } catch { /* 不支援 */ } };
  // 耳機／通知列的「播放」「暫停」要明確對應，不能用切換（狀態沒對上時會反過來）
  set('play', () => {
    if (!audio.getAttribute('src')) togglePlay(); // 還沒載入音訊（例如剛打開網頁）就先解析
    else audio.play().catch(() => {});
  });
  set('pause', () => audio.pause());
  set('stop', () => audio.pause());
  set('previoustrack', prev);
  set('nexttrack', () => next());
  set('seekbackward', d => seekBy(-(d.seekOffset || 10)));
  set('seekforward', d => seekBy(d.seekOffset || 10));
  set('seekto', d => {
    if (!audio.duration) return;
    if (d.fastSeek && 'fastSeek' in audio) audio.fastSeek(d.seekTime);
    else audio.currentTime = d.seekTime;
    updatePositionState();
  });

  // 把進度回報給系統，通知列／鎖屏才會有可拖動的進度條
  ['loadedmetadata', 'playing', 'pause', 'seeked', 'ratechange'].forEach(ev => audio.addEventListener(ev, updatePositionState));
}
function updatePositionState() {
  if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
  const d = audio.duration;
  if (!isFinite(d) || d <= 0) return;
  try {
    navigator.mediaSession.setPositionState({ duration: d, playbackRate: audio.playbackRate || 1, position: Math.min(audio.currentTime, d) });
  } catch { /* 不支援 */ }
}

window.addEventListener('pagehide', () => store.set('lastTime', state.lastTime));

/* =========================================================
 *  正在播放 / 歌詞
 * ========================================================= */
let npOpen = false;
let lyric = { id: null, lines: null, msg: '' };
let activeLine = -1;
let userScrollUntil = 0;
const lrcBox = $('#npLyrics');

function openNp() {
  if (!current()) { toast('還沒有正在播放的歌曲'); return; }
  npOpen = true;
  $('#np').classList.add('open');
  $('#np').setAttribute('aria-hidden', 'false');
  $('#lyricBtn').classList.add('on');
  ensureLyrics();
  requestAnimationFrame(() => syncLyrics(true));
}
function closeNp() {
  npOpen = false;
  $('#np').classList.remove('open');
  $('#np').setAttribute('aria-hidden', 'true');
  $('#lyricBtn').classList.remove('on');
}
function toggleNp() { if (npOpen) closeNp(); else openNp(); }
$('#npClose').addEventListener('click', closeNp);

// 只在打開歌詞畫面時才載入歌詞，節省 API 額度
function ensureLyrics() {
  const s = current();
  if (!s || lyric.id === s.id) return;
  lyric = { id: s.id, lines: null, msg: '載入歌詞中…' };
  renderLyrics();
  getLyric(s.id)
    .then(lines => { if (lyric.id === s.id) { lyric.lines = lines; renderLyrics(); } })
    .catch(e => {
      if (lyric.id !== s.id) return;
      lyric = { id: null, lines: null, msg: e.message };
      renderLyrics(true);
    });
}
function renderLyrics(withRetry = false) {
  activeLine = -1;
  if (!lyric.lines) {
    lrcBox.innerHTML = `<div class="lrc-msg">${esc(lyric.msg)}${withRetry ? '<button class="btn ghost" data-lrc-retry>重試</button>' : ''}</div>`;
    return;
  }
  if (!lyric.lines.length) {
    lrcBox.innerHTML = '<div class="lrc-msg">純音樂，請欣賞</div>';
    return;
  }
  lrcBox.innerHTML = '<div class="lrc-pad"></div>' + lyric.lines.map((l, i) =>
    `<p class="lrc-line" data-i="${i}">${esc(l.text)}${l.tr ? `<span class="tr">${esc(l.tr)}</span>` : ''}</p>`
  ).join('') + '<div class="lrc-pad"></div>';
  syncLyrics(true);
}
function syncLyrics(force = false) {
  const lines = lyric.lines;
  if (!npOpen || !lines || !lines.length || !current() || lyric.id !== current().id) return;
  const t = audio.currentTime + 0.25;
  let i = -1;
  for (let k = 0; k < lines.length; k++) { if (lines[k].t <= t) i = k; else break; }
  if (i === activeLine && !force) return;
  const els = lrcBox.querySelectorAll('.lrc-line');
  if (els[activeLine]) els[activeLine].classList.remove('active');
  activeLine = i;
  const el = els[Math.max(i, 0)];
  if (i >= 0 && el) el.classList.add('active');
  if (el && Date.now() > userScrollUntil) {
    lrcBox.scrollTo({
      top: el.offsetTop - lrcBox.clientHeight / 2 + el.offsetHeight / 2,
      behavior: force ? 'auto' : 'smooth',
    });
  }
}
lrcBox.addEventListener('click', e => {
  if (e.target.closest('[data-lrc-retry]')) { ensureLyrics(); return; }
  const p = e.target.closest('.lrc-line');
  if (!p || !lyric.lines) return;
  const t = lyric.lines[+p.dataset.i].t;
  if (audio.getAttribute('src')) {
    audio.currentTime = t;
    if (audio.paused) audio.play().catch(() => {});
  }
  userScrollUntil = 0;
});
['wheel', 'touchmove'].forEach(ev =>
  lrcBox.addEventListener(ev, () => { userScrollUntil = Date.now() + 3000; }, { passive: true }));

/* =========================================================
 *  搜尋 / 歌單
 * ========================================================= */
let searchToken = 0;
async function doSearch(keyword, more = false) {
  const s = state.search;
  keyword = keyword.trim();
  if (!keyword) return;
  if (!more) {
    if (keyword === s.keyword && s.songs.length) { showView('search'); return; }
    Object.assign(s, { keyword, songs: [], total: 0, error: '' });
  }
  const token = ++searchToken;
  s.loading = true;
  if (more) renderView(); else showView('search');
  try {
    const params = { limit: 50, offset: s.songs.length };
    const d = await withFallback('搜尋',
      async () => {
        const d = (await bugpk({ type: 'search', s: keyword, ...params })).data;
        // bugpk 偶爾會回「成功」但 0 筆，當作失敗交給 chksz 確認
        if (!d || !d.songs || (!d.songs.length && !params.offset)) throw new Error('bugpk 搜尋回傳 0 筆');
        return d;
      },
      () => api('163_search', { keyword, ...params }));
    if (token !== searchToken) return;
    const seen = new Set(s.songs.map(x => x.id));
    s.songs.push(...(d.songs || []).map(normSearch).filter(x => !seen.has(x.id)));
    s.total = d.total || s.songs.length;
  } catch (e) {
    if (token !== searchToken) return;
    s.error = e.message;
    toast(e.message);
  } finally {
    if (token === searchToken) {
      s.loading = false;
      if (state.view === 'search') renderView();
    }
  }
}
$('#searchForm').addEventListener('submit', e => {
  e.preventDefault();
  $('#searchInput').blur();
  closeNp();
  doSearch($('#searchInput').value);
});

function parsePlaylistId(input) {
  input = String(input || '').trim();
  if (/^\d+$/.test(input)) return input;
  const m = input.match(/playlist\/(\d+)/) || input.match(/[?&]id=(\d+)/);
  return m ? m[1] : null;
}
async function importPlaylist(id, silent = false) {
  if (!silent) toast(useBugpk() ? '正在匯入歌單…（bugpk 較慢，請稍候）' : '正在匯入歌單…');
  const d = await withFallback('歌單',
    async () => {
      const d = (await bugpk({ type: 'playlist', id }, 30000)).data;
      if (!d || !d.tracks || !d.tracks.length) throw new Error('bugpk 歌單回傳 0 首');
      return d;
    },
    () => api('163_playlist', { id }),
    15000);
  const pl = {
    id: String(d.id || id),
    name: d.name || '未命名歌單',
    cover: d.coverImgUrl || '',
    creator: typeof d.creator === 'string' ? d.creator : d.creator?.nickname || '',
    trackCount: d.trackCount || (d.tracks || []).length,
    tracks: (d.tracks || []).map(t => (t.ar ? normTrack(t) : normSearch(t))),
    updated: Date.now(),
  };
  const i = state.playlists.findIndex(p => p.id === pl.id);
  if (i >= 0) state.playlists[i] = pl; else state.playlists.push(pl);
  store.set('playlists', state.playlists);
  renderSidebar();
  return pl;
}
function deletePlaylist(id) {
  const pl = state.playlists.find(p => p.id === id);
  if (!pl) return;
  const msg = isOwn(pl)
    ? `確定要刪除歌單「${pl.name}」嗎？（裡面的 ${pl.tracks.length} 首歌不會從我的最愛刪除）`
    : `確定要移除歌單「${pl.name}」嗎？`;
  if (!confirm(msg)) return;
  state.playlists = state.playlists.filter(p => p.id !== id);
  store.set('playlists', state.playlists);
  renderSidebar();
  showView('home');
}

/* ----- 自己建立的歌單（和匯入的網易雲歌單存在一起，一樣會雲端同步） ----- */
const isOwn = p => !!p && p.own === true;
const plCover = p => p.cover || (p.tracks.find(t => t.pic) || {}).pic || '';
const findPl = id => state.playlists.find(p => p.id === id);
// 自建的排前面，匯入的排後面
const sortedPlaylists = () => [...state.playlists.filter(isOwn), ...state.playlists.filter(p => !isOwn(p))];
function ownSongIds() {
  return new Set(state.playlists.filter(isOwn).flatMap(p => p.tracks.map(t => t.id)));
}
function savePlaylists() {
  store.set('playlists', state.playlists);
  renderSidebar();
  renderView();
  renderSelBar();
  renderFavBtn();
}
function createPlaylist(name, songs = []) {
  const now = Date.now();
  const pl = {
    id: 'u' + now.toString(36) + Math.random().toString(36).slice(2, 6),
    own: true, name, cover: '',
    tracks: [], created: now, updated: now,
  };
  const seen = new Set();
  for (const s of songs) if (s && !seen.has(s.id)) { seen.add(s.id); pl.tracks.push(cloneSong(s)); }
  state.playlists.push(pl);
  savePlaylists();
  return pl;
}
function removeFromPlaylist(pl, indexes) {
  const rm = new Set(indexes);
  pl.tracks = pl.tracks.filter((_, i) => !rm.has(i));
  pl.updated = Date.now();
  savePlaylists();
  toast(rm.size > 1 ? `已從「${pl.name}」移除 ${rm.size} 首` : `已從「${pl.name}」移除`);
}
const fmtTotal = ms => {
  const m = Math.round(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)} 小時 ${m % 60} 分` : `${m} 分鐘`;
};

/* ----- 排序模式（拖曳右邊的 ≡ 調整順序）：自建歌單、我的最愛、播放佇列 ----- */
let reorder = null; // { view }
const reorderOn = () => !!reorder && reorder.view === state.view;
function reorderTarget() {
  const v = state.view;
  if (v === 'favorites') return { list: state.favorites, save: () => store.set('favorites', state.favorites) };
  if (v === 'queue') {
    return {
      list: state.queue,
      save: cur => {
        // 佇列換了順序，目前播放的那首位置也要跟著改
        if (cur) state.index = state.queue.indexOf(cur);
        shuffleNext = -1;
        persistQueue();
      },
    };
  }
  if (v.startsWith('pl:')) {
    const pl = findPl(v.slice(3));
    if (isOwn(pl)) return { list: pl.tracks, save: () => { pl.updated = Date.now(); store.set('playlists', state.playlists); } };
  }
  return null;
}
function startReorder() {
  sel = null;
  reorder = { view: state.view };
  renderView();
  renderSelBar();
}
function exitReorder() {
  if (!reorder) return false;
  reorder = null;
  renderView();
  return true;
}
function moveItem(from, to) {
  const t = reorderTarget();
  if (!t || from === to || from < 0 || from >= t.list.length) { renderView(); return; }
  to = Math.max(0, Math.min(t.list.length - 1, to));
  const cur = current();
  const [it] = t.list.splice(from, 1);
  t.list.splice(to, 0, it);
  t.save(cur);
  renderView();
  renderSidebar();
}
const reorderActions = () =>
  `<button class="btn primary" data-act="reorder-done">${ic('check')}完成排序</button>` +
  `<span class="reorder-hint">按住右邊的 <span class="inline-ic">${ic('grip')}</span> 上下拖曳</span>`;
const reorderBtn = n => n > 1 ? `<button class="btn ghost" data-act="reorder">${ic('sort')}排序</button>` : '';

/* ----- 選取模式（一次把很多首加進歌單） ----- */
let sel = null; // { view, set: Set<index> }
function startSelect() {
  reorder = null;
  sel = { view: state.view, set: new Set() };
  renderView();
  renderSelBar();
}
function exitSelect() {
  if (!sel) return false;
  sel = null;
  renderView();
  renderSelBar();
  return true;
}
function renderSelBar() {
  const on = !!sel && sel.view === state.view;
  $('#selBar').hidden = !on;
  document.body.classList.toggle('selecting', on);
  if (!on) return;
  const n = sel.set.size;
  $('#selCount').textContent = n ? `已選 ${n} 首` : '點歌曲來選取';
  $('#selAll').textContent = n && n === viewSongs.length ? '全不選' : '全選';
  $('#selAdd').disabled = !n;
  $('#selRemove').hidden = viewCtx !== 'own';
  $('#selRemove').disabled = !n;
  $('#selExport').hidden = IN_APP;
  $('#selExport').disabled = !n;
}

/* =========================================================
 *  畫面渲染
 * ========================================================= */
const main = $('#main');
let viewSongs = [];
let viewCtx = '';

function showView(v) {
  const changed = state.view !== v;
  if (sel && sel.view !== v) sel = null;
  if (reorder && reorder.view !== v) reorder = null;
  state.view = v;
  renderView();
  renderSelBar();
  renderSidebar();
  if (changed) main.scrollTop = 0;
}

function songRows(songs, ctx) {
  viewSongs = songs;
  viewCtx = ctx;
  const selecting = !!sel && sel.view === state.view;
  const reordering = reorderOn();
  const inPl = ownSongIds();
  return `<div class="songs${selecting ? ' selecting' : ''}${reordering ? ' reordering' : ''}">` + songs.map((s, i) => {
    const fav = isFav(s);
    const playing = ctx === 'queue' ? i === state.index : isCurrent(s);
    const picked = selecting && sel.set.has(i);
    const third = ctx === 'queue'
      ? `<button class="icon-btn" data-act="remove" title="從佇列移除">${ic('x')}</button>`
      : ctx === 'own'
        ? `<button class="icon-btn" data-act="rm-pl" title="從這個歌單移除">${ic('x')}</button>`
        : `<button class="icon-btn" data-act="add" title="加入播放佇列">${ic('plus')}</button>`;
    return `<div class="row${playing ? ' playing' : ''}${picked ? ' sel' : ''}" data-i="${i}">
      <div class="c-idx"><span class="num">${i + 1}</span><span class="eq">${eqBars}</span><span class="chk">${ic('check')}</span></div>
      <div class="c-cover" style="${bg(s.pic, 88)}"></div>
      <div class="c-title"><div class="t" title="${esc(s.name)}">${esc(s.name)}</div><div class="a">${esc(s.artist)}</div></div>
      <div class="c-album" title="${esc(s.album)}">${esc(s.album)}</div>
      <div class="c-dur">${s.duration ? fmt(s.duration / 1000) : ''}</div>
      <div class="c-act">${reordering ? `
        <button class="icon-btn" data-act="totop" title="移到最上面"${i === 0 ? ' disabled' : ''}>${ic('top')}</button>
        <span class="c-drag" title="按住拖曳">${ic('grip')}</span>` : `
        <button class="icon-btn${fav ? ' on' : ''}" data-act="fav" title="${fav ? '取消最愛' : '加入最愛'}">${ic(fav ? 'heartFill' : 'heart')}</button>
        <button class="icon-btn${inPl.has(s.id) ? ' on' : ''}" data-act="addpl" title="加入歌單">${ic('listPlus')}</button>
        ${third}`}
      </div>
    </div>`;
  }).join('') + '</div>';
}

function head({ kicker, title, sub, cover, actions = '' }) {
  return `<div class="view-head">
    ${cover !== undefined ? `<div class="view-cover" style="${bg(cover, 300)}"></div>` : ''}
    <div class="view-info">
      <div class="view-kicker">${esc(kicker)}</div>
      <div class="view-title">${esc(title)}</div>
      ${sub ? `<div class="view-sub">${sub}</div>` : ''}
      ${actions ? `<div class="view-actions">${actions}</div>` : ''}
    </div>
  </div>`;
}
const playAllBtn = `<button class="btn primary" data-act="playall">${ic('play')}播放全部</button>`;
const selectBtn = `<button class="btn ghost" data-act="select">${ic('checks')}選取</button>`;
// 匯出播放連結只放在網頁版（App 裡沒辦法下載檔案，手機也不適合拿來下載）
const exportBtn = IN_APP ? '' : `<button class="btn ghost" data-act="export" title="用目前的音質解析整份清單的播放連結，可以貼到下載工具">${ic('link')}匯出連結</button>`;

function renderView() {
  const v = state.view;
  viewSongs = [];
  viewCtx = '';

  if (v === 'search') {
    const s = state.search;
    let html = head({
      kicker: '搜尋結果',
      title: s.keyword ? `「${s.keyword}」` : '搜尋',
      sub: s.songs.length ? `共 ${s.total} 首，已顯示 ${s.songs.length} 首　·　點一下歌曲即播放` : '',
      actions: s.songs.length ? playAllBtn + selectBtn : '',
    });
    if (s.songs.length) html += songRows(s.songs, 'search');
    if (s.loading) html += '<div class="spinner"></div>';
    else if (!s.keyword) html += '<div class="empty">在左上角輸入關鍵字搜尋</div>';
    else if (!s.songs.length) html += `<div class="empty">${esc(s.error || '找不到相關歌曲')}</div>`;
    else if (s.songs.length < s.total) html += `<div class="load-more"><button class="btn ghost" data-act="more">載入更多（消耗 1 次額度）</button></div>`;
    main.innerHTML = html;
    return;
  }

  if (v === 'favorites') {
    const f = state.favorites;
    main.innerHTML = head({
      kicker: '收藏', title: '我的最愛', sub: `${f.length} 首歌曲`,
      actions: reorderOn() ? reorderActions() : f.length ? playAllBtn + selectBtn + reorderBtn(f.length) + exportBtn : '',
    }) + (f.length ? songRows(f, 'favorites') : '<div class="empty">還沒有收藏的歌曲<br>點歌曲旁的愛心即可加入</div>');
    return;
  }

  if (v === 'queue') {
    const q = state.queue;
    main.innerHTML = head({
      kicker: '播放佇列', title: '接下來播放',
      sub: `${q.length} 首歌曲　·　${MODES[state.mode]}`,
      actions: reorderOn() ? reorderActions() : q.length
        ? `<button class="btn ghost" data-act="save-queue">${ic('save')}存成歌單</button>` + selectBtn + reorderBtn(q.length) + exportBtn +
          `<button class="btn ghost" data-act="clear-queue">${ic('trash')}清空佇列</button>`
        : '',
    }) + (q.length ? songRows(q, 'queue') : '<div class="empty">佇列是空的</div>');
    return;
  }

  if (v.startsWith('pl:')) {
    const pl = state.playlists.find(p => 'pl:' + p.id === v);
    if (!pl) { state.view = 'home'; renderView(); return; }
    if (isOwn(pl)) {
      const total = pl.tracks.reduce((a, t) => a + (t.duration || 0), 0);
      main.innerHTML = head({
        kicker: '我的歌單', title: pl.name, cover: plCover(pl),
        sub: `${pl.tracks.length} 首${total ? '　·　' + fmtTotal(total) : ''}`,
        actions: reorderOn() ? reorderActions() : (pl.tracks.length ? playAllBtn + selectBtn + reorderBtn(pl.tracks.length) + exportBtn : '') +
          `<button class="btn ghost" data-act="rename-pl">${ic('edit')}重新命名</button>` +
          `<button class="btn ghost" data-act="delete-pl">${ic('trash')}刪除</button>`,
      }) + (pl.tracks.length ? songRows(pl.tracks, 'own')
        : `<div class="empty">這個歌單還沒有歌<br>在搜尋結果或我的最愛，點歌曲旁的 <span class="inline-ic">${ic('listPlus')}</span> 加入<br>或按「選取」一次加很多首</div>`);
      return;
    }
    const partial = pl.trackCount > pl.tracks.length ? `（歌單共 ${pl.trackCount} 首，API 回傳 ${pl.tracks.length} 首）` : '';
    main.innerHTML = head({
      kicker: '歌單', title: pl.name, cover: pl.cover,
      sub: `${esc(pl.creator)}${pl.creator ? '　·　' : ''}${pl.tracks.length} 首${partial}`,
      actions: (pl.tracks.length ? playAllBtn + selectBtn + exportBtn : '') +
        `<button class="btn ghost" data-act="refresh-pl" title="重新抓取歌單（消耗 1 次額度）">${ic('refresh')}重新整理</button>` +
        `<button class="btn ghost" data-act="delete-pl">${ic('trash')}移除</button>`,
    }) + (pl.tracks.length ? songRows(pl.tracks, 'playlist') : '<div class="empty">這個歌單沒有歌曲</div>');
    return;
  }

  // 首頁
  const qi = quotaInfo();
  const left = Math.max(0, qi.limit - qi.used);
  let html = `<div class="hero">
    <h1>今天想聽什麼？</h1>
    <p>今日 API 額度剩${qi.official ? '' : '約'} <b>${left}</b> 次，約可再播放 <b>${Math.floor(left / 2)}～${left}</b> 首新歌（開歌詞每首多 1 次，聽過的歌詞不再消耗）。</p>
  </div>`;
  if (state.playlists.length) {
    html += '<div class="h2">我的歌單</div><div class="cards" style="margin-bottom:36px">' +
      sortedPlaylists().map(p => `<div class="card" data-pl="${esc(p.id)}">
        <div class="cv" style="${bg(plCover(p), 300)}"></div>
        <div class="nm">${esc(p.name)}</div><div class="ds">${p.tracks.length} 首${isOwn(p) ? '' : '　·　網易雲'}</div></div>`).join('') +
      `<div class="card" data-act="new-pl"><div class="cv" style="display:flex;align-items:center;justify-content:center;color:var(--dim)">${ic('plus')}</div><div class="nm">新增歌單</div><div class="ds">自己建立，或匯入網易雲歌單</div></div>` +
      '</div>';
  }
  html += `<div class="h2">使用說明</div><div class="tips">
    <div class="tip"><b>搜尋</b>按 <kbd>/</kbd> 聚焦搜尋框，點歌曲立即播放；按 ＋ 加到佇列尾端。</div>
    <div class="tip"><b>歌單分類</b>左側「我的歌單」旁的 ＋ 建立歌單（也能匯入網易雲歌單）。歌曲旁的 <span class="inline-ic">${ic('listPlus')}</span> 加入歌單，按「選取」可一次加很多首。</div>
    <div class="tip"><b>快捷鍵</b><kbd>空白</kbd> 播放/暫停　<kbd>←</kbd><kbd>→</kbd> 快退/快進 5 秒<br><kbd>Ctrl</kbd>+<kbd>←</kbd><kbd>→</kbd> 上/下一首　<kbd>L</kbd> 歌詞</div>
    <div class="tip"><b>省額度</b>預設優先用免費的 bugpk，失敗才用 chksz 額度（播放列音質標籤變藍色）。解析過的歌 25 分鐘內重播不消耗。</div>
  </div>`;
  if (!state.playlists.length) {
    html += `<div class="h2">開始</div><div class="view-actions"><button class="btn primary" data-act="new-pl">${ic('plus')}建立第一個歌單</button><button class="btn ghost" data-act="import">匯入網易雲歌單</button></div>`;
  }
  main.innerHTML = html;
}

function markPlaying() {
  $$('.row', main).forEach(r => {
    const i = +r.dataset.i;
    const on = viewCtx === 'queue' ? i === state.index : isCurrent(viewSongs[i]);
    r.classList.toggle('playing', on);
  });
}

main.addEventListener('click', async e => {
  const card = e.target.closest('[data-pl]');
  if (card) { showView('pl:' + card.dataset.pl); return; }

  const btn = e.target.closest('[data-act]');
  const row = e.target.closest('.row');
  if (btn) {
    const i = row ? +row.dataset.i : -1;
    const song = viewSongs[i];
    switch (btn.dataset.act) {
      case 'fav': toggleFav(song); break;
      case 'addpl': openPlPicker([song]); break;
      case 'add': addToQueue(song); break;
      case 'remove': removeFromQueue(i); break;
      case 'rm-pl': { const pl = findPl(state.view.slice(3)); if (pl) removeFromPlaylist(pl, [i]); break; }
      case 'select': startSelect(); break;
      case 'reorder': startReorder(); break;
      case 'reorder-done': exitReorder(); break;
      case 'totop': moveItem(i, 0); break;
      case 'new-pl': openNewPl(); break;
      case 'save-queue': openNewPl({ songs: state.queue }); break;
      case 'export': openExport(viewSongs, viewTitle()); break;
      case 'rename-pl': openNewPl({ rename: state.view.slice(3) }); break;
      case 'playall': playList(viewSongs, 0); break;
      case 'more': doSearch(state.search.keyword, true); break;
      case 'clear-queue': if (confirm('確定清空播放佇列？')) clearQueue(); break;
      case 'import': openImport(); break;
      case 'delete-pl': deletePlaylist(state.view.slice(3)); break;
      case 'refresh-pl': {
        btn.disabled = true;
        try { await importPlaylist(state.view.slice(3)); renderView(); toast('歌單已更新'); }
        catch (err) { toast(err.message); btn.disabled = false; }
        break;
      }
    }
    return;
  }
  if (row) {
    const i = +row.dataset.i;
    if (reorderOn()) return; // 排序中點歌曲不播放
    if (sel && sel.view === state.view) {
      if (sel.set.has(i)) sel.set.delete(i); else sel.set.add(i);
      row.classList.toggle('sel', sel.set.has(i));
      renderSelBar();
      return;
    }
    if (viewCtx === 'search') insertNextAndPlay(viewSongs[i]);
    else if (viewCtx === 'queue') playAt(i);
    else playList(viewSongs, i);
  }
});

// 拖曳（滑鼠和手指都用 Pointer Events；拖到畫面上下邊緣會自動捲動）
let drag = null;
main.addEventListener('pointerdown', e => {
  const h = e.target.closest('.c-drag');
  if (!h || !reorderOn() || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const row = h.closest('.row');
  e.preventDefault();
  h.setPointerCapture(e.pointerId);
  drag = {
    id: e.pointerId, row, rows: [...main.querySelectorAll('.songs .row')],
    from: +row.dataset.i, to: +row.dataset.i,
    startY: e.clientY, y: e.clientY, startScroll: main.scrollTop, h: row.offsetHeight,
  };
  row.classList.add('dragging');
  drag.raf = requestAnimationFrame(dragTick);
});
main.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) drag.y = e.clientY; });
function dragTick() {
  if (!drag) return;
  const r = main.getBoundingClientRect();
  const edge = 70;
  if (drag.y < r.top + edge) main.scrollTop -= Math.ceil((r.top + edge - drag.y) / 5);
  else if (drag.y > r.bottom - edge) main.scrollTop += Math.ceil((drag.y - (r.bottom - edge)) / 5);
  const dy = drag.y - drag.startY + (main.scrollTop - drag.startScroll);
  drag.row.style.transform = `translateY(${dy}px)`;
  const to = Math.max(0, Math.min(drag.rows.length - 1, drag.from + Math.round(dy / drag.h)));
  if (to !== drag.to) {
    drag.to = to;
    drag.rows.forEach((el, i) => {
      if (el === drag.row) return;
      let shift = 0;
      if (drag.from < to && i > drag.from && i <= to) shift = -drag.h;
      if (drag.from > to && i >= to && i < drag.from) shift = drag.h;
      el.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  }
  drag.raf = requestAnimationFrame(dragTick);
}
function endDrag(e, commit) {
  if (!drag || e.pointerId !== drag.id) return;
  cancelAnimationFrame(drag.raf);
  const { from, to, row } = drag;
  drag = null;
  // 拖曳中畫面被重新整理過（例如雲端同步），就不要套用
  if (commit && row.isConnected && from !== to) moveItem(from, to);
  else renderView();
}
main.addEventListener('pointerup', e => endDrag(e, true));
main.addEventListener('pointercancel', e => endDrag(e, false));

function renderSidebar() {
  $$('#nav .nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
  $('#favCount').textContent = state.favorites.length || '';
  $('#queueCount').textContent = state.queue.length || '';
  const nav = $('#playlistNav');
  nav.innerHTML = state.playlists.length
    ? sortedPlaylists().map(p => `<button class="pl-item${state.view === 'pl:' + p.id ? ' active' : ''}" data-pl="${esc(p.id)}" title="${esc(p.name)}">
        <span class="thumb" style="${bg(plCover(p), 80)}"></span><span class="name">${esc(p.name)}</span></button>`).join('')
    : '<div class="pl-empty">按上方 ＋ 建立歌單或匯入網易雲歌單</div>';
}
$('#nav').addEventListener('click', e => {
  const b = e.target.closest('[data-view]');
  if (b) { closeNp(); showView(b.dataset.view); }
});
$('#playlistNav').addEventListener('click', e => {
  const b = e.target.closest('[data-pl]');
  if (b) { closeNp(); showView('pl:' + b.dataset.pl); }
});

/* =========================================================
 *  對話框
 * ========================================================= */
const settingsDlg = $('#settingsDlg');
const importDlg = $('#importDlg');

function openSettings() {
  if (settingsDlg.open) return;
  $('#setKey').value = state.apiKey;
  $('#setToken').value = state.authToken;
  renderTokenHint();
  $('#setSource').value = state.source;
  $('#setLevel').innerHTML = LEVELS.map(([v, n]) => `<option value="${v}"${v === state.level ? ' selected' : ''}>${n}</option>`).join('');
  $('#setAutoQ').checked = state.autoQuality;
  const ci = audio.cacheInfo ? audio.cacheInfo() : null;
  $('#setCache').hidden = !(ci && ci.max);
  if (ci && ci.max) {
    const gb = b => (b / 1024 ** 3).toFixed(1);
    $('#setCache').textContent = `手機暫存：已用 ${gb(ci.used)} / ${gb(ci.max)} GB。聽過的歌整首存在這裡，下次直接從手機播，不用網路也不耗額度（滿了會先刪最久沒聽的）。`;
  }
  const lrcCount = Object.keys(localStorage).filter(k => k.startsWith('777p:lrc:')).length;
  const qi = quotaInfo();
  $('#setQuota').textContent = `今日已用 ${qi.used} / ${qi.limit} 次（${qi.official ? '官方數據' : '本機估算'}）。已快取 ${lrcCount} 首歌詞。`;
  settingsDlg.returnValue = '';
  settingsDlg.showModal();
}
settingsDlg.addEventListener('close', () => {
  if (settingsDlg.returnValue !== 'ok') return;
  state.apiKey = $('#setKey').value.trim();
  store.set('apiKey', state.apiKey);
  const token = $('#setToken').value.trim().replace(/^Bearer\s+/i, '');
  if (token !== state.authToken) {
    state.authToken = token;
    state.tokenBad = false;
    store.set('authToken', token);
    if (token) { scheduleUsageRefresh(0); warnTokenExpiry(); }
    else { const q = quotaInfo(); store.set('quota', { date: todayKey(), count: q.used, limit: q.limit, official: false }); }
    renderQuota();
  }
  const src = $('#setSource').value;
  if (src !== state.source) {
    state.source = src;
    store.set('source', src);
    urlCache.clear();
  }
  const lv = $('#setLevel').value;
  if (lv !== state.level) {
    state.level = lv;
    store.set('level', lv);
    autoQ.cap = '';   // 手動改了音質，就不沿用自動降的結果
    toast('音質已變更，下一首開始生效');
  }
  const aq = $('#setAutoQ').checked;
  if (aq !== state.autoQuality) {
    state.autoQuality = aq;
    store.set('autoQuality', aq);
  }
});
$('#settingsBtn').addEventListener('click', openSettings);
function renderTokenHint() {
  const raw = $('#setToken').value.trim().replace(/^Bearer\s+/i, '');
  const tk = tokenInfo(raw);
  const el = $('#tokenHint');
  if (!raw) el.textContent = '選填。登入 chksz.com 後，從 F12 → Network → usage 請求的 Authorization 複製（不含 Bearer 也可以）。查用量不消耗額度。';
  else if (!tk.exp) el.textContent = '無法讀取到期日，儲存後會直接嘗試使用。';
  else if (!tk.valid) el.textContent = `⚠ 這個 Token 已在 ${tk.expText} 過期，請重新登入取得。`;
  else el.textContent = (state.tokenBad && raw === state.authToken ? '⚠ 伺服器回報此 Token 已失效。' : '✓ ') + `有效至 ${tk.expText}（剩 ${tk.daysLeft} 天）`;
}
$('#setToken').addEventListener('input', renderTokenHint);
$$('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close('cancel')));
$('#clearLrcBtn').addEventListener('click', () => {
  Object.keys(localStorage).filter(k => k.startsWith('777p:lrc:')).forEach(k => localStorage.removeItem(k));
  lyricMem.clear();
  lyric = { id: null, lines: null, msg: '' };
  toast('已清除歌詞快取');
  settingsDlg.close();
});

function openImport() {
  $('#importInput').value = '';
  importDlg.returnValue = '';
  importDlg.showModal();
}
$('#newPlBtn').addEventListener('click', () => openNewPl());
$('#mNewPlBtn').addEventListener('click', () => openNewPl());

/* ----- 新增／重新命名歌單 ----- */
const newPlDlg = $('#newPlDlg');
let newPlOpts = {};
function openNewPl(opts = {}) {
  newPlOpts = opts;
  const pl = opts.rename ? findPl(opts.rename) : null;
  const n = (opts.songs || []).length;
  $('#newPlTitle').textContent = pl ? '重新命名歌單' : n ? `存成新歌單（${n} 首）` : '新增歌單';
  $('#newPlName').value = pl ? pl.name : '';
  $('#newPlOk').textContent = pl ? '儲存' : '建立';
  $('#newPlImportHint').hidden = !!pl || n > 0;
  newPlDlg.returnValue = '';
  newPlDlg.showModal();
}
newPlDlg.addEventListener('close', () => {
  if (newPlDlg.returnValue !== 'ok') return;
  const name = $('#newPlName').value.trim();
  if (!name) { toast('請輸入歌單名稱'); return; }
  if (newPlOpts.rename) {
    const pl = findPl(newPlOpts.rename);
    if (!pl) return;
    pl.name = name;
    pl.updated = Date.now();
    savePlaylists();
    toast('已重新命名');
    return;
  }
  const pl = createPlaylist(name, newPlOpts.songs || []);
  closeNp();
  showView('pl:' + pl.id);
  toast(pl.tracks.length ? `已建立「${pl.name}」（${pl.tracks.length} 首）` : `已建立「${pl.name}」`);
});
$('#newPlImport').addEventListener('click', () => { newPlDlg.close('cancel'); openImport(); });

/* ----- 加入歌單（可以同時放進好幾個） ----- */
const plPickDlg = $('#plPickDlg');
let pickSongs = [];
let pickChanged = false;
function openPlPicker(songs) {
  pickSongs = songs.filter(Boolean);
  if (!pickSongs.length) return;
  pickChanged = false;
  $('#plPickTitle').textContent = pickSongs.length === 1 ? `加入歌單：${pickSongs[0].name}` : `把 ${pickSongs.length} 首加入歌單`;
  $('#plPickNew').value = '';
  renderPick();
  plPickDlg.returnValue = '';
  plPickDlg.showModal();
}
function renderPick() {
  const own = state.playlists.filter(isOwn);
  $('#plPickList').innerHTML = own.length
    ? own.map(p => {
      const ids = new Set(p.tracks.map(t => t.id));
      const n = pickSongs.filter(s => ids.has(s.id)).length;
      const cls = n === pickSongs.length ? ' on' : n ? ' part' : '';
      return `<button type="button" class="pl-pick-item${cls}" data-id="${esc(p.id)}">
        <span class="thumb" style="${bg(plCover(p), 80)}"></span>
        <span class="name">${esc(p.name)}</span><span class="cnt">${p.tracks.length} 首</span>
        <span class="ck">${ic('check')}</span></button>`;
    }).join('')
    : '<div class="pl-pick-empty">還沒有自己的歌單，在上面輸入名稱建立一個</div>';
}
$('#plPickList').addEventListener('click', e => {
  const b = e.target.closest('[data-id]');
  const pl = b && findPl(b.dataset.id);
  if (!pl) return;
  const ids = new Set(pl.tracks.map(t => t.id));
  if (pickSongs.every(s => ids.has(s.id))) {
    const rm = new Set(pickSongs.map(s => s.id));
    pl.tracks = pl.tracks.filter(t => !rm.has(t.id));
    toast(`已從「${pl.name}」移除`);
  } else {
    const add = pickSongs.filter(s => !ids.has(s.id));
    pl.tracks.push(...add.map(cloneSong));
    toast(pickSongs.length > 1 ? `已加入「${pl.name}」：${add.length} 首` : `已加入「${pl.name}」`);
  }
  pl.updated = Date.now();
  pickChanged = true;
  savePlaylists();
  renderPick();
});
function pickCreate() {
  const name = $('#plPickNew').value.trim();
  if (!name) { $('#plPickNew').focus(); return; }
  const pl = createPlaylist(name, pickSongs);
  pickChanged = true;
  $('#plPickNew').value = '';
  $('#plPickNew').blur();
  renderPick();
  toast(`已建立「${pl.name}」${pickSongs.length > 1 ? `並加入 ${pickSongs.length} 首` : ''}`);
}
$('#plPickCreate').addEventListener('click', pickCreate);
// 在名稱欄按 Enter 是「建立」，不是關掉對話框
$('#plPickForm').addEventListener('submit', e => {
  if (document.activeElement === $('#plPickNew') && $('#plPickNew').value.trim()) {
    e.preventDefault();
    pickCreate();
  }
});
plPickDlg.addEventListener('close', () => {
  if (pickChanged && sel) exitSelect();
});

/* ----- 選取模式的工具列 ----- */
$('#selBar').addEventListener('click', e => {
  const b = e.target.closest('[data-sel]');
  if (!b || !sel) return;
  switch (b.dataset.sel) {
    case 'all':
      if (sel.set.size === viewSongs.length) sel.set.clear();
      else viewSongs.forEach((_, i) => sel.set.add(i));
      renderView();
      break;
    case 'add':
      openPlPicker([...sel.set].sort((a, b) => a - b).map(i => viewSongs[i]));
      break;
    case 'export':
      if (sel.set.size) openExport([...sel.set].sort((a, b) => a - b).map(i => viewSongs[i]), `${viewTitle()}（選取 ${sel.set.size} 首）`);
      break;
    case 'remove': {
      const pl = findPl(state.view.slice(3));
      if (!pl || !isOwn(pl) || !sel.set.size) break;
      const idx = [...sel.set];
      sel.set = new Set();
      removeFromPlaylist(pl, idx);
      break;
    }
    case 'done':
      exitSelect();
      return;
  }
  renderSelBar();
});

/* ----- 匯出播放連結（網頁版）：用目前設定的音質解析整份清單，貼到下載工具用；可附帶 .lrc 歌詞 ----- */
const exportDlg = $('#exportDlg');
let exportJob = null; // { title, songs, results, failed, lyrics, running, stop, pending, coolUntil }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const levelName = lv => ((LEVELS.find(([k]) => k === lv) || [])[1] || lv).replace(/（.*）/, '');
const EXP_FMT_HINT = {
  txt: '每行一個連結，可以貼到 IDM、Free Download Manager、JDownloader 等下載工具。檔名會是網易雲原本的一串亂碼。',
  aria2: '每首附上「歌手 - 歌名」當檔名。下載方式：aria2c -i 匯出的檔案',
  m3u: '播放清單格式（含歌名），可以直接用 VLC 等播放器開。連結失效後就不能播了。',
};
const wantLyric = () => $('#expLyric').checked;
const lyricCached = id => lyricMem.has(id) || localStorage.getItem('777p:lrc:' + id) != null;

function viewTitle() {
  const v = state.view;
  if (v === 'favorites') return '我的最愛';
  if (v === 'queue') return '播放佇列';
  if (v === 'search') return `搜尋「${state.search.keyword}」`;
  if (v.startsWith('pl:')) return findPl(v.slice(3))?.name || '歌單';
  return '777Player';
}
// 剛解析過、還有 10 分鐘以上效期的連結直接用，不耗額度
function freshUrl(song) {
  const h = urlCache.get(song.id + '|' + state.level);
  return h && h.exp > Date.now() + 10 * 60_000 ? h : null;
}
// 跟播放用同一套來源規則，但不寫進診斷紀錄（不然一次匯出幾百首會把播放紀錄洗掉）
async function exportResolve(song) {
  const chkOk = !!state.apiKey && state.source !== 'bugpk';
  let info;
  if (useBugpk() && !bugpkSongDown()) {
    try { info = await bugpkSong(song); } catch (e) { if (!chkOk) throw e; }
  }
  if (!info) {
    if (!chkOk) throw new Error(state.source === 'bugpk' ? 'bugpk 暫停使用中' : '沒有 chksz API Key');
    let d;
    try {
      d = await api('163_music', { id: song.id, level: state.level });
    } catch (e) {
      // chksz 對沒版權或沒有這個音質的歌回 404「Music URL not found…」
      if (/not found|unavailable/i.test(e.message)) throw new Error('拿不到（可能無版權）');
      throw e;
    }
    if (!d || !d.url) throw new Error('拿不到（可能無版權）');
    checkPlayableUrl(d.url);
    info = { url: d.url, level: d.level || state.level, source: 'chksz' };
  }
  info.url = String(info.url).replace(/^http:\/\//, 'https://');
  info.exp = urlExpiry(info.url);
  urlCache.set(song.id + '|' + state.level, info); // 匯出後馬上播這些歌也不用再解析
  rememberFile(song, info);
  return info;
}
// chksz 每分鐘最多 20 次：這一分鐘還有額度就一次送出去（同時 5 個），用完才等最舊的那次滿一分鐘。
// 匯出最多佔 17 次，留一點給正在播的歌。job.pending＝正在跑、可能會用到 chksz 的請求數（保守地先算進去）
const EXPORT_RPM = 17;
const EXPORT_WORKERS = 5;
async function withChkSlot(job, fn, stopped) {
  for (;;) {
    if (stopped()) throw new Error('已停止');
    const now = Date.now();
    const cool = job.coolUntil - now;
    if (cool <= 0 && chkRecent() + job.pending < EXPORT_RPM) break;
    const wait = cool > 0 ? cool : chkTimes.length ? chkTimes[0] + 60_000 - now : 0;
    if (wait > 1500) job.onWait?.(Math.ceil(wait / 1000));
    await sleep(500);
  }
  job.pending++;
  try { return await fn(); } finally { job.pending--; }
}
// 同時跑 k 個；fn(i) 自己判斷要不要停
async function pool(n, k, fn) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(k, n) }, async () => { while (next < n) await fn(next++); }));
}
// 歌詞：本機有就直接用；沒有的先問免費的 bugpk，拿不到才用 chksz（跟播放時開歌詞同一套）
async function exportLyric(job, song, stopped) {
  if (job.lyrics.has(song.id)) return;
  try {
    const lines = lyricCached(song.id) ? await getLyric(song.id) : await withChkSlot(job, () => getLyric(song.id), stopped);
    job.lyrics.set(song.id, lines);
  } catch (e) {
    if (!stopped()) job.lyrics.set(song.id, { err: e.message });
  }
}

function renderExportInfo() {
  const job = exportJob;
  const songs = job.songs;
  const need = songs.filter(s => !freshUrl(s)).length;
  const qi = quotaInfo();
  const left = Math.max(0, qi.limit - qi.used);
  let cost;
  if (!need) cost = '全部都有剛解析過的連結，不耗額度。';
  else if (state.source === 'bugpk') cost = '只用免費的 bugpk（設定裡選的），但 bugpk 只拿得到標準音質，比這高的會失敗。';
  else if (useBugpk() && state.level === 'standard') cost = `音質是標準：先用免費的 bugpk，拿不到的才用 chksz 額度（最多 ${need} 次）。`;
  else {
    const now = Math.max(0, EXPORT_RPM - chkRecent());
    const mins = need <= now ? 0 : Math.ceil((need - now) / EXPORT_RPM);
    cost = `要解析 ${need} 首，約用 ${need} 次 chksz 額度（今天剩${qi.official ? '' : '約'} ${left} 次）。` +
      (mins ? `chksz 每分鐘最多 20 次，大約要 ${mins} 分鐘。` : '幾秒鐘就好。');
  }
  const short = state.source !== 'bugpk' && !(useBugpk() && state.level === 'standard') && need > left;
  let lrc = '';
  if (wantLyric()) {
    const lrcNeed = songs.filter(s => !lyricCached(s.id)).length;
    lrc = lrcNeed ? `歌詞：${songs.length - lrcNeed} 首已存在本機，另外 ${lrcNeed} 首先用免費的 bugpk 抓，拿不到才用額度。`
      : '歌詞：全部都已存在本機，不耗額度。';
  }
  $('#expInfo').innerHTML = `「${esc(job.title)}」${songs.length} 首　·　音質：<b>${esc(levelName(state.level))}</b><br>${esc(cost)}` +
    (lrc ? `<br>${esc(lrc)}` : '') +
    (short ? '<br><b class="warn-text">⚠ 今天的額度不夠，建議用「選取」只匯出一部分。</b>' : '');
}
function renderLyricOpts() {
  const on = wantLyric();
  $('#expLyricTrRow').hidden = !on;
  $('#expLyricHint').hidden = !on;
  $('#expSave').textContent = on ? '下載 ZIP（含歌詞）' : '下載成檔案';
}

function openExport(songs, title) {
  if (exportJob?.running) exportJob.stop = true;
  const seen = new Set();
  songs = songs.filter(s => s && !seen.has(s.id) && seen.add(s.id));
  exportJob = { title, songs, results: [], failed: [], lyrics: new Map(), pending: 0, coolUntil: 0 };
  $('#expFormat').value = store.get('expFmt', 'txt');
  $('#expFmtHint').textContent = EXP_FMT_HINT[$('#expFormat').value];
  $('#expLyric').checked = store.get('expLrc', true);
  $('#expLyricTr').checked = store.get('expLrcTr', true);
  renderLyricOpts();
  renderExportInfo();
  $('#expProgress').hidden = true;
  $('#expResult').hidden = true;
  $('#expStart').hidden = false;
  $('#expStart').disabled = !songs.length;
  $('#expStart').textContent = '開始解析';
  $('#expStart').className = 'btn primary';
  $('#expSave').className = 'btn ghost';
  $('#expSave').disabled = false;
  for (const id of ['#expStop', '#expCopy', '#expSave']) $(id).hidden = true;
  exportDlg.showModal();
}

function exportStatus(job, i, n, text) {
  $('#expBar').style.width = (n ? i / n * 100 : 100).toFixed(1) + '%';
  $('#expStatus').textContent = `${i} / ${n}　${text}`;
}

async function runExport() {
  const job = exportJob;
  if (!job || job.running) return;
  Object.assign(job, { running: true, stop: false, abort: '', results: [], failed: [], pending: 0, coolUntil: 0 });
  $('#expStart').hidden = true;
  $('#expStop').hidden = false;
  $('#expProgress').hidden = false;
  $('#expResult').hidden = true;
  const n = job.songs.length;
  const slots = new Array(n);   // 同時跑好幾首，結果照原本順序放
  const stopped = () => job.stop;
  let done = 0, streak = 0, lastErr = '';
  job.onWait = secs => exportStatus(job, done, n, `這一分鐘的 20 次用完了，等 ${secs} 秒…`);
  await pool(n, EXPORT_WORKERS, async i => {
    if (job.stop) return;
    const song = job.songs[i];
    let info = freshUrl(song);
    if (!info) {
      exportStatus(job, done, n, song.name);
      for (let tries = 0; !job.stop; tries++) {
        try {
          info = await withChkSlot(job, () => exportResolve(song), stopped);
          streak = 0;
        } catch (e) {
          if (job.stop) break;
          if (tries < 3 && /429|频繁|頻繁|too many|rate/i.test(e.message)) {
            // 多半是別台裝置也在用同一把 key：整批暫停 30 秒再繼續
            job.coolUntil = Date.now() + 30_000;
            continue;
          }
          job.failed.push({ song, msg: e.message, i });
          // 連續失敗多半是額度用完或網路斷了，不要整份清單一首一首空轉（個別歌曲沒版權不算）
          if (/拿不到|佔位|快過期|音質低/.test(e.message)) break;
          lastErr = e.message;
          if (++streak >= 5 && !job.abort) { job.abort = `連續 ${streak} 首失敗，先停下來：${lastErr}`; job.stop = true; }
        }
        break;
      }
    }
    if (info) {
      slots[i] = { song, url: info.url, exp: info.exp };
      if (wantLyric() && !job.stop) await exportLyric(job, song, stopped);
    }
    done++;
    exportStatus(job, done, n, song.name);
  });
  job.results = slots.filter(Boolean);
  job.failed.sort((a, b) => a.i - b.i);
  job.onWait = null;
  job.running = false;
  if (exportJob !== job || !exportDlg.open) return;
  exportStatus(job, job.results.length + job.failed.length, n, job.stop || job.abort ? '已停止' : '完成');
  showExportResult();
}

// 檔名「歌手 - 歌名」，同名的加 (2)、(3)；aria2 的歌曲檔和 .lrc 用同一套，播放器才對得上
function exportNames(results) {
  const used = new Map();
  return results.map(({ song }) => {
    const base = `${song.artist ? song.artist + ' - ' : ''}${song.name}`
      .replace(/\s*\/\s*/g, '、').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim().slice(0, 150) || String(song.id);
    const k = (used.get(base) || 0) + 1;
    used.set(base, k);
    return k > 1 ? `${base} (${k})` : base;
  });
}
const urlExt = url => (/\.(\w{2,5})$/.exec(new URL(url).pathname) || [])[1] || 'mp3';
function exportText(fmt) {
  const r = exportJob.results;
  if (fmt === 'aria2') {
    const names = exportNames(r);
    return r.map((x, i) => `${x.url}\n  out=${names[i]}.${urlExt(x.url)}`).join('\n') + '\n';
  }
  if (fmt === 'm3u') {
    return '#EXTM3U\n' + r.map(x => `#EXTINF:${x.song.duration ? Math.round(x.song.duration / 1000) : -1},` +
      `${x.song.artist ? x.song.artist + ' - ' : ''}${x.song.name}\n${x.url}`).join('\n') + '\n';
  }
  return r.map(x => x.url).join('\n') + '\n';
}

// 標準 LRC：[分:秒.百分秒]歌詞；翻譯用同一個時間再寫一行（多數播放器會上下兩行一起顯示）
function lrcText(song, lines, withTr) {
  const tag = t => {
    const cs = Math.max(0, Math.round(t * 100));
    return `[${String(Math.floor(cs / 6000)).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}]`;
  };
  const out = [`[ti:${song.name}]`, `[ar:${song.artist || ''}]`];
  if (song.album) out.push(`[al:${song.album}]`);
  for (const l of lines) {
    out.push(tag(l.t) + l.text);
    if (withTr && l.tr) out.push(tag(l.t) + l.tr);
  }
  return '\ufeff' + out.join('\r\n') + '\r\n'; // 加 BOM：Windows 上的播放器才不會把中文讀成亂碼
}

// 最簡單的 ZIP（不壓縮，檔名 UTF-8），不用另外載入函式庫
let crcTable = null;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = ~0;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return ~c >>> 0;
}
function makeZip(files) {
  const enc = new TextEncoder();
  const d = new Date();
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true);
    lh.setUint16(4, 20, true);
    lh.setUint16(6, 0x0800, true); // 檔名是 UTF-8
    lh.setUint16(10, time, true);
    lh.setUint16(12, date, true);
    lh.setUint32(14, crc, true);
    lh.setUint32(18, data.length, true);
    lh.setUint32(22, data.length, true);
    lh.setUint16(26, name.length, true);
    parts.push(lh, name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true);
    ch.setUint16(4, 20, true);
    ch.setUint16(6, 20, true);
    ch.setUint16(8, 0x0800, true);
    ch.setUint16(12, time, true);
    ch.setUint16(14, date, true);
    ch.setUint32(16, crc, true);
    ch.setUint32(20, data.length, true);
    ch.setUint32(24, data.length, true);
    ch.setUint16(28, name.length, true);
    ch.setUint32(42, offset, true);
    central.push(ch, name);
    offset += 30 + name.length + data.length;
  }
  const cdSize = central.reduce((a, p) => a + p.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function lyricSummary(job) {
  if (!job.lyrics.size) return '';
  let ok = 0, pure = 0;
  const bad = [];
  for (const r of job.results) {
    const l = job.lyrics.get(r.song.id);
    if (!l) continue;
    if (l.err) bad.push(r.song.name);
    else if (l.length) ok++;
    else pure++;
  }
  return `歌詞：${ok} 首有歌詞` + (pure ? `、${pure} 首是純音樂` : '') +
    (bad.length ? `、${bad.length} 首抓不到（${bad.slice(0, 5).join('、')}${bad.length > 5 ? ' 等' : ''}）` : '') + '。';
}

function showExportResult() {
  const job = exportJob;
  $('#expStop').hidden = true;
  $('#expStart').hidden = false;
  $('#expStart').textContent = '重新解析';
  const ok = job.results.length;
  $('#expStart').className = ok ? 'btn ghost' : 'btn primary';
  $('#expSave').className = 'btn primary';
  $('#expCopy').hidden = $('#expSave').hidden = !ok;
  $('#expResult').hidden = false;
  $('#expOut').hidden = !ok;
  $('#expOut').value = ok ? exportText($('#expFormat').value) : '';
  const first = ok ? Math.min(...job.results.map(x => x.exp)) : 0;
  const mins = Math.max(0, Math.round((first - Date.now()) / 60000));
  const at = new Date(first).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
  $('#expWarn').textContent = ok
    ? `⚠ 連結是臨時的：最早在 ${at} 失效（約 ${mins} 分鐘後），請馬上丟進下載工具。失效後要重新解析（會再用一次額度）。`
    : '';
  const stopped = job.abort || (job.stop ? `已停止，只解析了前 ${ok + job.failed.length} 首。` : '');
  const failed = job.failed.length
    ? `${job.failed.length} 首拿不到：\n` + job.failed.slice(0, 8).map(f => `・${f.song.name}：${f.msg}`).join('\n') +
      (job.failed.length > 8 ? `\n…還有 ${job.failed.length - 8} 首` : '')
    : '';
  const lines = [stopped, failed, lyricSummary(job)].filter(Boolean);
  $('#expFailed').hidden = !lines.length;
  $('#expFailed').textContent = lines.join('\n');
}

$('#expStart').addEventListener('click', () => {
  if (!exportJob || exportJob.running) return;
  runExport();
});
$('#expStop').addEventListener('click', () => {
  if (!exportJob?.running) return;
  exportJob.stop = true;
  $('#expStop').hidden = true;
  $('#expStatus').textContent = '停止中…';
  // 等手上那一首解析完，runExport 會自己顯示結果
});
exportDlg.addEventListener('close', () => {
  if (exportJob?.running) exportJob.stop = true;
  if (exportJob?.lrcBusy) exportJob.lrcStop = true;
});
$('#expFormat').addEventListener('change', () => {
  const fmt = $('#expFormat').value;
  store.set('expFmt', fmt);
  $('#expFmtHint').textContent = EXP_FMT_HINT[fmt];
  if (exportJob && !exportJob.running && exportJob.results.length) $('#expOut').value = exportText(fmt);
});
$('#expLyric').addEventListener('change', () => {
  store.set('expLrc', wantLyric());
  renderLyricOpts();
  if (exportJob && !exportJob.results.length) renderExportInfo();
});
$('#expLyricTr').addEventListener('change', () => store.set('expLrcTr', $('#expLyricTr').checked));
$('#expCopy').addEventListener('click', async () => {
  if (await copyText($('#expOut').value, $('#expOut'))) toast(`已複製 ${exportJob.results.length} 個連結`);
});
$('#expSave').addEventListener('click', async () => {
  const job = exportJob;
  if (!job || job.running || job.lrcBusy) return;
  const fmt = $('#expFormat').value;
  const base = `${job.title}_${levelName(state.level)}`.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_');
  const listName = base + ({ txt: '.txt', aria2: '.aria2.txt', m3u: '.m3u8' })[fmt];
  if (!wantLyric()) {
    saveBlob(new Blob([$('#expOut').value], { type: 'text/plain;charset=utf-8' }), listName);
    return;
  }
  // 解析時沒勾歌詞（或中途才勾）的，下載前補抓
  const missing = job.results.filter(r => !job.lyrics.has(r.song.id));
  if (missing.length) {
    job.lrcBusy = true;
    job.lrcStop = false;
    $('#expSave').disabled = true;
    $('#expProgress').hidden = false;
    const stopped = () => job.lrcStop;
    let done = 0;
    job.onWait = secs => exportStatus(job, done, missing.length, `這一分鐘的 20 次用完了，等 ${secs} 秒…`);
    await pool(missing.length, EXPORT_WORKERS, async i => {
      if (job.lrcStop) return;
      exportStatus(job, done, missing.length, `抓歌詞：${missing[i].song.name}`);
      await exportLyric(job, missing[i].song, stopped);
      done++;
    });
    job.onWait = null;
    job.lrcBusy = false;
    $('#expSave').disabled = false;
    if (job.lrcStop || exportJob !== job || !exportDlg.open) return;
    showExportResult();
    // 等了一段時間才下載，瀏覽器會當成「網頁自己要下載」而擋下或跳出詢問，所以請使用者再按一次
    exportStatus(job, missing.length, missing.length, '歌詞抓好了，再按一次「下載 ZIP」');
    toast('歌詞抓好了，再按一次「下載 ZIP」');
    return;
  }
  const withTr = $('#expLyricTr').checked;
  const names = exportNames(job.results);
  const files = [{ name: listName, data: $('#expOut').value }];
  job.results.forEach((r, i) => {
    const l = job.lyrics.get(r.song.id);
    if (Array.isArray(l) && l.length) files.push({ name: names[i] + '.lrc', data: lrcText(r.song, l, withTr) });
  });
  saveBlob(makeZip(files), base + '.zip');
  toast(`已下載：連結清單＋${files.length - 1} 首歌詞`);
});

/* ----- 產生家人設定連結 ----- */
const familyDlg = $('#familyDlg');
$('#familyBtn').addEventListener('click', () => {
  settingsDlg.close();
  $('#famKey').value = '';
  $('#famGh').value = store.get('ghToken', '');
  $('#famOut').value = '';
  $('#famResult').hidden = true;
  familyDlg.showModal();
});
$('#famGen').addEventListener('click', () => {
  const p = $('#famProfile').value.trim().toLowerCase();
  const k = $('#famKey').value.trim();
  const g = $('#famGh').value.trim();
  if (!/^[a-z0-9_-]{1,20}$/.test(p)) { toast('同步名稱請用英文小寫或數字，例如 mom'); return; }
  if (g && p === (store.get('syncProfile', '') || '')) { toast('這是你自己正在用的同步名稱，請換一個，不然資料會混在一起'); return; }
  if (!k && !g) { toast('至少要填 API Key 或 GitHub Token'); return; }
  const base = location.protocol.startsWith('http') ? location.origin + location.pathname : SITE_URL;
  const cfg = { p };
  if (k) cfg.k = k;
  if (g) cfg.g = g;
  // openExternalBrowser=1：從 LINE 點開時改用手機的預設瀏覽器（不然設定會存進 LINE 內建瀏覽器）
  $('#famOut').value = `${base}?openExternalBrowser=1#setup=${b64urlEncode(cfg)}`;
  $('#famResult').hidden = false;
});
async function copyText(text, fallbackEl) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 改用舊方法 */ }
  const el = fallbackEl || Object.assign(document.createElement('textarea'), { value: text });
  if (!fallbackEl) document.body.appendChild(el);
  el.select();
  const ok = document.execCommand('copy');
  if (!fallbackEl) el.remove();
  return ok;
}
$('#famCopy').addEventListener('click', async () => {
  await copyText($('#famOut').value, $('#famOut'));
  toast('已複製，用私訊傳給對方');
});

/* ----- 貼上設定連結（App 裡用：LINE 的連結會開到瀏覽器，不會開進 App） ----- */
$('#setupApplyBtn').addEventListener('click', () => {
  const v = $('#setupPaste').value.trim();
  if (!v) { toast('先貼上設定連結'); return; }
  if (applySetupString(v)) location.reload();
});
// 給自己的新裝置（例如手機 App）用的設定連結：內容是這台裝置目前的設定
$('#selfLinkBtn').addEventListener('click', async () => {
  const cfg = { p: store.get('syncProfile', '') || '' };
  if (state.apiKey) cfg.k = state.apiKey;
  const g = store.get('ghToken', '');
  if (g) cfg.g = g;
  if (!cfg.k && !cfg.g) { toast('這台裝置還沒有設定 API Key 或同步'); return; }
  const base = location.protocol.startsWith('http') ? location.origin + location.pathname : SITE_URL;
  await copyText(`${base}?openExternalBrowser=1#setup=${b64urlEncode(cfg)}`);
  toast('已複製這台裝置的設定連結（等同密碼，別外流）');
});
$('#mSettingsBtn').addEventListener('click', () => $('#settingsBtn').click());
importDlg.addEventListener('close', async () => {
  if (importDlg.returnValue !== 'ok') return;
  const id = parsePlaylistId($('#importInput').value);
  if (!id) { toast('看不懂這個歌單 ID / 連結'); return; }
  try {
    const pl = await importPlaylist(id);
    closeNp();
    showView('pl:' + pl.id);
    toast(`已匯入「${pl.name}」（${pl.tracks.length} 首）`);
  } catch (e) {
    toast(e.message);
  }
});

/* =========================================================
 *  初始化
 * ========================================================= */
function init() {
  $$('[data-icon]').forEach(el => { el.innerHTML = ic(el.dataset.icon); });
  // 手機沒有音量滑桿，跟原生 App 一樣固定 100%，只用系統音量控制
  const isTouch = matchMedia('(pointer: coarse)').matches;
  audio.volume = isTouch ? 1 : state.volume;
  renderVolume();
  renderModeBtn();
  setPlayingUI(false);
  renderQuota();
  updateNowPlaying();
  if (current() && state.lastTime > 0) {
    $('#curTime').textContent = fmt(state.lastTime);
    const d = current().duration / 1000;
    if (d) { const pct = Math.min(100, (state.lastTime / d) * 100); seekEl.value = pct * 10; setFill(seekEl, pct); }
  }
  showView('home');
  if (sessionStorage.getItem('777p:setupDone')) {
    sessionStorage.removeItem('777p:setupDone');
    setTimeout(() => toast('設定完成！可以開始聽歌了'), 300);
  } else if (!state.apiKey) openSettings();
  refreshUsage();
  warnTokenExpiry();
  // 跨日時更新額度顯示；每 5 分鐘向官方同步一次（不消耗額度）
  setInterval(renderQuota, 60_000);
  setInterval(() => { if (!document.hidden) refreshUsage(); }, 5 * 60_000);
  document.addEventListener('visibilitychange', () => {
    dlog(document.hidden ? '→ 背景' : '→ 前景');
    if (document.hidden) dlogFlush();
    else scheduleUsageRefresh(500);
  });
  window.addEventListener('pagehide', dlogFlush);
  window.addEventListener('online', () => dlog('網路恢復'));
  window.addEventListener('offline', () => dlog('⚠ 網路斷線'));
  dlog(`啟動 ${window.AndroidPlayer ? 'App ' + (window.AndroidPlayer.version ? window.AndroidPlayer.version() : '') : '網頁'}`);
}
init();
