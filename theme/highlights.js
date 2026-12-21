(function () {
  "use strict";

  const STORAGE_KEY = "mdbook-highlights-v1";
  const SYNC_CONFIG_KEY = "mdbook-highlights-sync-v1";
  const PEN_COLOR_KEY = "mdbook-highlights-pen-v1";
  const GIST_FILENAME = "rust-book-highlights.json";
  const GIST_DESCRIPTION = "Rust Book (VI) Highlights Sync";
  const GIST_API_BASE = "https://api.github.com/gists";
  const TOKEN_CREATE_URL =
    "https://github.com/settings/tokens/new?scopes=gist&description=Rust%20Book%20Highlights";
  const CONTEXT_LEN = 32;
  const AUTO_SYNC_DEBOUNCE_MS = 1500;
  const VISIBILITY_SYNC_MIN_MS = 15000;
  const SELECTION_DEBOUNCE_MS = 180;
  const TOUCH_PEN_SETTLE_MS = 650;
  const COLORS = ["yellow", "green", "blue", "pink"];
  const COLOR_LABELS = {
    yellow: "Vàng",
    green: "Xanh lá",
    blue: "Xanh dương",
    pink: "Hồng",
  };
  const HIGHLIGHT_FIELDS = [
    "page",
    "pageTitle",
    "quote",
    "prefix",
    "suffix",
    "startOffset",
    "endOffset",
    "color",
    "note",
    "createdAt",
    "updatedAt",
  ];

  /* ------------------------------------------------------------------ *
   * Pure helpers (exported for Node.js unit testing)
   * ------------------------------------------------------------------ */

  function createEmptyStore() {
    return { version: 1, highlights: {}, tombstones: {} };
  }

  function sanitizeHighlight(id, raw) {
    if (!raw || typeof raw !== "object") return null;
    const quote = typeof raw.quote === "string" ? raw.quote : "";
    const page = typeof raw.page === "string" ? raw.page : "";
    if (!quote || !page) return null;
    const now = Date.now();
    const createdAt =
      typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : now;
    const updatedAt =
      typeof raw.updatedAt === "number" && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : createdAt;
    const startOffset =
      typeof raw.startOffset === "number" && Number.isFinite(raw.startOffset) && raw.startOffset >= 0
        ? Math.floor(raw.startOffset)
        : 0;
    const endOffset =
      typeof raw.endOffset === "number" && Number.isFinite(raw.endOffset) && raw.endOffset >= startOffset
        ? Math.floor(raw.endOffset)
        : startOffset + quote.length;
    const color = COLORS.includes(raw.color) ? raw.color : "yellow";
    const hId = typeof raw.id === "string" && raw.id ? raw.id : id;
    if (!hId) return null;

    return {
      id: hId,
      page,
      pageTitle: typeof raw.pageTitle === "string" ? raw.pageTitle : page,
      quote,
      prefix: typeof raw.prefix === "string" ? raw.prefix.slice(-CONTEXT_LEN) : "",
      suffix: typeof raw.suffix === "string" ? raw.suffix.slice(0, CONTEXT_LEN) : "",
      startOffset,
      endOffset,
      color,
      note: typeof raw.note === "string" ? raw.note : "",
      createdAt,
      updatedAt,
    };
  }

  function normalizeStore(raw) {
    const out = createEmptyStore();
    if (!raw || typeof raw !== "object") return out;

    if (raw.highlights && typeof raw.highlights === "object") {
      for (const [id, item] of Object.entries(raw.highlights)) {
        const clean = sanitizeHighlight(id, item);
        if (clean) {
          out.highlights[clean.id] = clean;
        }
      }
    }

    if (raw.tombstones && typeof raw.tombstones === "object") {
      for (const [id, ts] of Object.entries(raw.tombstones)) {
        if (id && typeof ts === "number" && Number.isFinite(ts) && ts > 0) {
          out.tombstones[id] = ts;
        }
      }
    }

    // Ensure consistency: if a tombstone is >= highlight.updatedAt, delete wins.
    for (const [id, ts] of Object.entries(out.tombstones)) {
      const h = out.highlights[id];
      if (h) {
        if (ts >= h.updatedAt) {
          delete out.highlights[id];
        } else {
          delete out.tombstones[id];
        }
      }
    }

    return out;
  }

  function highlightsEqual(a, b) {
    if (!a || !b) return a === b;
    for (let i = 0; i < HIGHLIGHT_FIELDS.length; i++) {
      const k = HIGHLIGHT_FIELDS[i];
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function pickNewerHighlight(a, b) {
    if (!a) return b;
    if (!b) return a;
    if (a.updatedAt > b.updatedAt) return a;
    if (b.updatedAt > a.updatedAt) return b;
    // Deterministic tie-breaker when timestamps are identical
    return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
  }

  function mergeStores(localRaw, remoteRaw) {
    const local = normalizeStore(localRaw);
    const remote = normalizeStore(remoteRaw);
    const merged = createEmptyStore();
    const ids = new Set([
      ...Object.keys(local.highlights),
      ...Object.keys(remote.highlights),
      ...Object.keys(local.tombstones),
      ...Object.keys(remote.tombstones),
    ]);

    let changedLocal = false;
    let changedRemote = false;

    for (const id of ids) {
      const lH = local.highlights[id] || null;
      const rH = remote.highlights[id] || null;
      const lT = local.tombstones[id] || 0;
      const rT = remote.tombstones[id] || 0;
      const maxT = Math.max(lT, rT);
      const winner = pickNewerHighlight(lH, rH);

      if (winner && winner.updatedAt > maxT) {
        merged.highlights[id] = Object.assign({}, winner);
        if (!lH || !highlightsEqual(lH, winner) || lT > 0) changedLocal = true;
        if (!rH || !highlightsEqual(rH, winner) || rT > 0) changedRemote = true;
      } else if (maxT > 0) {
        merged.tombstones[id] = maxT;
        if (lH || lT !== maxT) changedLocal = true;
        if (rH || rT !== maxT) changedRemote = true;
      }
    }

    return { store: merged, changedLocal, changedRemote };
  }

  function longestSuffixMatch(a, b) {
    const limit = Math.min(a.length, b.length);
    let score = 0;
    for (let i = 1; i <= limit; i++) {
      if (a[a.length - i] === b[b.length - i]) {
        score++;
      } else {
        break;
      }
    }
    return score;
  }

  function longestPrefixMatch(a, b) {
    const limit = Math.min(a.length, b.length);
    let score = 0;
    for (let i = 0; i < limit; i++) {
      if (a[i] === b[i]) {
        score++;
      } else {
        break;
      }
    }
    return score;
  }

  function findHighlightRange(fullText, item) {
    if (typeof fullText !== "string" || !item || typeof item.quote !== "string") {
      return null;
    }
    const quote = item.quote;
    if (!quote.length) return null;

    const startOffset =
      typeof item.startOffset === "number" && Number.isFinite(item.startOffset)
        ? Math.floor(item.startOffset)
        : -1;
    const endOffset =
      typeof item.endOffset === "number" && Number.isFinite(item.endOffset)
        ? Math.floor(item.endOffset)
        : -1;

    // Fast path: exact offset still holds the quote
    if (
      startOffset >= 0 &&
      endOffset === startOffset + quote.length &&
      endOffset <= fullText.length &&
      fullText.slice(startOffset, endOffset) === quote
    ) {
      return { start: startOffset, end: endOffset };
    }

    // Fallback: search all occurrences and score by prefix/suffix context
    const prefix = typeof item.prefix === "string" ? item.prefix : "";
    const suffix = typeof item.suffix === "string" ? item.suffix : "";
    let searchFrom = 0;
    let bestIdx = -1;
    let bestScore = -1;
    let bestDist = Infinity;

    while (searchFrom <= fullText.length - quote.length) {
      const idx = fullText.indexOf(quote, searchFrom);
      if (idx === -1) break;

      const before = fullText.slice(Math.max(0, idx - prefix.length), idx);
      const after = fullText.slice(
        idx + quote.length,
        idx + quote.length + suffix.length
      );
      const score =
        longestSuffixMatch(before, prefix) + longestPrefixMatch(after, suffix);
      const dist = startOffset >= 0 ? Math.abs(idx - startOffset) : idx;

      if (score > bestScore || (score === bestScore && dist < bestDist)) {
        bestScore = score;
        bestDist = dist;
        bestIdx = idx;
      }

      searchFrom = idx + 1;
    }

    if (bestIdx === -1) return null;
    return { start: bestIdx, end: bestIdx + quote.length };
  }

  function resolveNonOverlappingSegments(locatedItems) {
    if (!Array.isArray(locatedItems) || locatedItems.length === 0) return [];

    const valid = locatedItems.filter(
      (entry) =>
        entry &&
        entry.item &&
        typeof entry.start === "number" &&
        typeof entry.end === "number" &&
        entry.end > entry.start
    );
    if (valid.length === 0) return [];

    const pointSet = new Set();
    for (let i = 0; i < valid.length; i++) {
      pointSet.add(valid[i].start);
      pointSet.add(valid[i].end);
    }
    const points = Array.from(pointSet).sort((a, b) => a - b);

    const atomic = [];
    for (let i = 0; i < points.length - 1; i++) {
      const segStart = points[i];
      const segEnd = points[i + 1];
      if (segEnd <= segStart) continue;

      let winner = null;
      for (let j = 0; j < valid.length; j++) {
        const candidate = valid[j];
        if (candidate.start <= segStart && candidate.end >= segEnd) {
          if (!winner) {
            winner = candidate.item;
          } else {
            const wTime = winner.updatedAt || 0;
            const cTime = candidate.item.updatedAt || 0;
            if (
              cTime > wTime ||
              (cTime === wTime && String(candidate.item.id) > String(winner.id))
            ) {
              winner = candidate.item;
            }
          }
        }
      }

      if (winner) {
        const prev = atomic[atomic.length - 1];
        if (prev && prev.end === segStart && prev.item.id === winner.id) {
          prev.end = segEnd;
        } else {
          atomic.push({ item: winner, start: segStart, end: segEnd });
        }
      }
    }

    // Sort descending by start so right-to-left DOM wrapping preserves offsets
    atomic.sort((a, b) => b.start - a.start);
    return atomic;
  }

  function computePageKey(pathname, href, pathToRoot) {
    const safePath = typeof pathname === "string" ? pathname : "";
    let rel = "";

    try {
      const rootUrl = new URL(pathToRoot || "./", href);
      let rootPath = rootUrl.pathname || "/";
      if (!rootPath.endsWith("/")) {
        rootPath += "/";
      }
      if (safePath.startsWith(rootPath)) {
        rel = safePath.slice(rootPath.length);
      } else if (safePath + "/" === rootPath) {
        rel = "";
      } else {
        rel = safePath.replace(/^\/+/, "");
      }
    } catch (_) {
      rel = safePath.replace(/^\/+/, "");
    }

    rel = rel.replace(/^\/+/, "");
    if (!rel || rel.endsWith("/")) {
      return rel + "index.html";
    }
    return rel;
  }

  function utf8ToBase64Url(str) {
    let b64;
    if (typeof Buffer !== "undefined" && typeof btoa !== "function") {
      b64 = Buffer.from(str, "utf8").toString("base64");
    } else {
      const bytes = new TextEncoder().encode(str);
      let binary = "";
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      b64 = btoa(binary);
    }
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function base64UrlToUtf8(encoded) {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLen);
    if (typeof Buffer !== "undefined" && typeof atob !== "function") {
      return Buffer.from(padded, "base64").toString("utf8");
    }
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function encodeSyncPayload(payload) {
    if (!payload || typeof payload !== "object") return "";
    const token = typeof payload.token === "string" ? payload.token.trim() : "";
    const gistId = typeof payload.gistId === "string" ? payload.gistId.trim() : "";
    if (!token || !gistId) return "";
    return utf8ToBase64Url(JSON.stringify({ token, gistId }));
  }

  function decodeSyncPayload(encoded) {
    if (typeof encoded !== "string" || !encoded.trim()) return null;
    try {
      const json = base64UrlToUtf8(encoded.trim());
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== "object") return null;
      const token = typeof parsed.token === "string" ? parsed.token.trim() : "";
      const gistId = typeof parsed.gistId === "string" ? parsed.gistId.trim() : "";
      if (!token || !gistId) return null;
      return { token, gistId };
    } catch (_) {
      return null;
    }
  }

  function exportToMarkdown(rawStore) {
    const store = normalizeStore(rawStore);
    const items = Object.values(store.highlights);
    if (items.length === 0) {
      return "# Highlights — Ngôn ngữ Lập trình Rust\n\n_Chưa có đoạn đánh dấu nào._\n";
    }

    items.sort((a, b) => {
      if (a.page !== b.page) return a.page.localeCompare(b.page);
      if (a.startOffset !== b.startOffset) return a.startOffset - b.startOffset;
      return a.createdAt - b.createdAt;
    });

    const groups = new Map();
    for (let i = 0; i < items.length; i++) {
      const h = items[i];
      if (!groups.has(h.page)) {
        groups.set(h.page, { title: h.pageTitle || h.page, items: [] });
      }
      groups.get(h.page).items.push(h);
    }

    const lines = ["# Highlights — Ngôn ngữ Lập trình Rust", ""];
    for (const [page, group] of groups.entries()) {
      lines.push("## " + group.title + " (`" + page + "`)");
      lines.push("");
      for (let i = 0; i < group.items.length; i++) {
        const h = group.items[i];
        const quoted = h.quote
          .split(/\r?\n/)
          .map((line) => "> " + line)
          .join("\n");
        lines.push(quoted);
        if (h.note && h.note.trim()) {
          lines.push("");
          lines.push("**Ghi chú:** " + h.note.trim());
        }
        lines.push("");
      }
    }
    return lines.join("\n").trimEnd() + "\n";
  }

  function sanitizePenColor(value) {
    if (typeof value !== "string") return null;
    const normalized = value.trim().toLowerCase();
    return COLORS.includes(normalized) ? normalized : null;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      normalizeStore,
      mergeStores,
      findHighlightRange,
      resolveNonOverlappingSegments,
      computePageKey,
      encodeSyncPayload,
      decodeSyncPayload,
      exportToMarkdown,
      sanitizePenColor,
    };
  }

  /* ------------------------------------------------------------------ *
   * Browser runtime
   * ------------------------------------------------------------------ */

  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  function safeRootPath() {
    try {
      // eslint-disable-next-line no-undef
      return typeof path_to_root === "string" ? path_to_root : "";
    } catch (_) {
      return "";
    }
  }

  function getBookRootUrl() {
    return new URL(safeRootPath() || "./", window.location.href).href;
  }

  function isSkippedElement(el) {
    if (!el || !el.closest) return false;
    return Boolean(
      el.closest("script, style, noscript, .buttons, .ferris-container, .mdbook-hl-ui")
    );
  }

  function collectTextNodes(mainEl) {
    const nodes = [];
    const parts = [];
    let cursor = 0;

    const walker = document.createTreeWalker(
      mainEl,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node || !node.nodeValue) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent || isSkippedElement(parent)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    let current;
    while ((current = walker.nextNode())) {
      const text = current.nodeValue;
      const start = cursor;
      const end = cursor + text.length;
      nodes.push({ node: current, start, end });
      parts.push(text);
      cursor = end;
    }

    return { nodes, fullText: parts.join("") };
  }

  function unwrapHighlights(mainEl) {
    const marks = mainEl.querySelectorAll("mark.mdbook-hl");
    if (marks.length === 0) return;
    const parents = new Set();

    for (let i = 0; i < marks.length; i++) {
      const mark = marks[i];
      const parent = mark.parentNode;
      if (!parent) continue;
      parents.add(parent);
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      parent.removeChild(mark);
    }

    for (const parent of parents) {
      if (parent.normalize) parent.normalize();
    }
  }

  function resolvePointOffset(nodes, container, offset) {
    // Direct hit: text node inside collected list
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].node === container) {
        return nodes[i].start + Math.min(offset, nodes[i].end - nodes[i].start);
      }
    }

    // Element container: convert DOM boundary position into text offset
    const probe = document.createRange();
    try {
      probe.setStart(container, offset);
      probe.collapse(true);
    } catch (_) {
      return -1;
    }

    for (let i = 0; i < nodes.length; i++) {
      const entry = nodes[i];
      const nodeRange = document.createRange();
      nodeRange.selectNodeContents(entry.node);
      const cmpStart = probe.compareBoundaryPoints(Range.START_TO_START, nodeRange);
      if (cmpStart <= 0) {
        return entry.start;
      }
      const cmpEnd = probe.compareBoundaryPoints(Range.START_TO_END, nodeRange);
      if (cmpEnd <= 0) {
        return entry.end;
      }
    }

    return nodes.length > 0 ? nodes[nodes.length - 1].end : 0;
  }

  function captureSelectionAnchor(mainEl, selection) {
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      return null;
    }
    const range = selection.getRangeAt(0);
    if (!range || range.collapsed) return null;

    if (!mainEl.contains(range.commonAncestorContainer)) return null;

    const startEl =
      range.startContainer.nodeType === 1
        ? range.startContainer
        : range.startContainer.parentElement;
    const endEl =
      range.endContainer.nodeType === 1
        ? range.endContainer
        : range.endContainer.parentElement;
    if (isSkippedElement(startEl) || isSkippedElement(endEl)) return null;

    const { nodes, fullText } = collectTextNodes(mainEl);
    if (nodes.length === 0) return null;

    let startOffset = resolvePointOffset(nodes, range.startContainer, range.startOffset);
    let endOffset = resolvePointOffset(nodes, range.endContainer, range.endOffset);
    if (startOffset < 0 || endOffset < 0 || endOffset <= startOffset) {
      return null;
    }

    // Trim leading/trailing whitespace so anchors stay crisp across platforms
    let rawQuote = fullText.slice(startOffset, endOffset);
    const leadingWs = rawQuote.length - rawQuote.trimStart().length;
    const trailingWs = rawQuote.length - rawQuote.trimEnd().length;
    startOffset += leadingWs;
    endOffset -= trailingWs;
    if (endOffset <= startOffset) return null;

    const quote = fullText.slice(startOffset, endOffset);
    if (!quote.trim()) return null;

    const prefix = fullText.slice(Math.max(0, startOffset - CONTEXT_LEN), startOffset);
    const suffix = fullText.slice(endOffset, Math.min(fullText.length, endOffset + CONTEXT_LEN));

    return {
      quote,
      prefix,
      suffix,
      startOffset,
      endOffset,
      rect: range.getBoundingClientRect(),
    };
  }

  function renderHighlights(mainEl, store, pageKey) {
    unwrapHighlights(mainEl);
    const pageHighlights = Object.values(store.highlights).filter(
      (h) => h.page === pageKey
    );
    if (pageHighlights.length === 0) return;

    const { nodes, fullText } = collectTextNodes(mainEl);
    if (nodes.length === 0) return;

    const located = [];
    for (let i = 0; i < pageHighlights.length; i++) {
      const item = pageHighlights[i];
      const range = findHighlightRange(fullText, item);
      if (range) {
        located.push({ item, start: range.start, end: range.end });
      }
    }

    const segments = resolveNonOverlappingSegments(located);
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const matchingIndices = [];
      for (let j = 0; j < nodes.length; j++) {
        const entry = nodes[j];
        if (entry.end > seg.start && entry.start < seg.end) {
          matchingIndices.push(j);
        }
      }

      for (let k = matchingIndices.length - 1; k >= 0; k--) {
        const entry = nodes[matchingIndices[k]];
        const textNode = entry.node;
        const parent = textNode.parentNode;
        if (!parent || !textNode.nodeValue) continue;

        const sliceStart = Math.max(0, seg.start - entry.start);
        const sliceEnd = Math.min(textNode.nodeValue.length, seg.end - entry.start);
        if (sliceEnd <= sliceStart) continue;

        if (sliceEnd < textNode.nodeValue.length) {
          textNode.splitText(sliceEnd);
        }
        const targetNode =
          sliceStart > 0 ? textNode.splitText(sliceStart) : textNode;

        const mark = document.createElement("mark");
        mark.className = "mdbook-hl";
        mark.setAttribute("data-hl-id", seg.item.id);
        mark.setAttribute("data-hl-color", seg.item.color);
        mark.setAttribute(
          "data-hl-has-note",
          seg.item.note && seg.item.note.trim() ? "true" : "false"
        );
        if (seg.item.note && seg.item.note.trim()) {
          mark.setAttribute("title", seg.item.note.trim());
        }

        parent.insertBefore(mark, targetNode);
        mark.appendChild(targetNode);
      }
    }
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return (
      "hl-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 10)
    );
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyStore();
      return normalizeStore(JSON.parse(raw));
    } catch (_) {
      return createEmptyStore();
    }
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (err) {
      console.warn("Could not save highlights to localStorage:", err);
    }
  }

  function loadSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CONFIG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      const token = typeof parsed.token === "string" ? parsed.token.trim() : "";
      const gistId = typeof parsed.gistId === "string" ? parsed.gistId.trim() : "";
      if (!token || !gistId) return null;
      return {
        token,
        gistId,
        lastSyncAt:
          typeof parsed.lastSyncAt === "number" ? parsed.lastSyncAt : 0,
      };
    } catch (_) {
      return null;
    }
  }

  function saveSyncConfig(config) {
    try {
      if (!config) {
        localStorage.removeItem(SYNC_CONFIG_KEY);
      } else {
        localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(config));
      }
    } catch (err) {
      console.warn("Could not save sync config:", err);
    }
  }

  function loadPenColor() {
    try {
      return sanitizePenColor(localStorage.getItem(PEN_COLOR_KEY));
    } catch (_) {
      return null;
    }
  }

  function savePenColor(color) {
    try {
      const clean = sanitizePenColor(color);
      if (!clean) {
        localStorage.removeItem(PEN_COLOR_KEY);
      } else {
        localStorage.setItem(PEN_COLOR_KEY, clean);
      }
    } catch (err) {
      console.warn("Could not save pen color:", err);
    }
  }

  function getPageTitle() {
    const h1 = document.querySelector("#mdbook-content main h1, #mdbook-content main h2");
    if (h1 && h1.textContent && h1.textContent.trim()) {
      return h1.textContent.trim();
    }
    const title = document.title || "";
    const sep = title.indexOf(" - ");
    return sep > 0 ? title.slice(0, sep).trim() : title.trim() || "Trang";
  }

  function formatRelativeTime(ts) {
    if (!ts) return "Chưa đồng bộ";
    const diffSec = Math.floor((Date.now() - ts) / 1000);
    if (diffSec < 10) return "Vừa xong";
    if (diffSec < 60) return diffSec + " giây trước";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + " phút trước";
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + " giờ trước";
    try {
      return new Date(ts).toLocaleString("vi-VN");
    } catch (_) {
      return new Date(ts).toISOString();
    }
  }

  function stopTypingPropagation(el) {
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") return;
      e.stopPropagation();
    });
  }

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null) continue;
        if (k === "className") {
          node.className = v;
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function createHighlighterIconSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute(
      "d",
      "M15.2 3.3a2.5 2.5 0 0 1 3.5 0l2 2a2.5 2.5 0 0 1 0 3.5l-8.4 8.4a2 2 0 0 1-1 .5l-4.1.9-1.8 1.8a1 1 0 0 1-1.4 0l-.4-.4a1 1 0 0 1 0-1.4l1.8-1.8.9-4.1a2 2 0 0 1 .5-1l8.4-8.4Zm2.1 1.4a.5.5 0 0 0-.7 0l-8.4 8.4-.7 3.3 3.3-.7 8.4-8.4a.5.5 0 0 0 0-.7l-1.9-1.9ZM4 20h16a1 1 0 1 1 0 2H4a1 1 0 1 1 0-2Z"
    );
    svg.appendChild(path);
    return svg;
  }

  function createPenIconSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute(
      "d",
      "M18.4 2.6a2.5 2.5 0 0 1 3.5 3.5l-9.2 9.2a2 2 0 0 1-.9.5l-4.8 1.4a.8.8 0 0 1-1-1l1.4-4.8a2 2 0 0 1 .5-.9l9.2-9.2ZM4 20.5a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1Z"
    );
    svg.appendChild(path);
    return svg;
  }

  function githubHeaders(token) {
    return {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
  }

  function parseGitHubError(status, bodyText) {
    let msg = "";
    try {
      const parsed = JSON.parse(bodyText);
      if (parsed && parsed.message) msg = parsed.message;
    } catch (_) {
      // ignore
    }
    if (status === 401) {
      return "Token không hợp lệ hoặc đã hết hạn (401).";
    }
    if (status === 403) {
      return "Token thiếu quyền gist hoặc vượt giới hạn GitHub API (403).";
    }
    if (status === 404) {
      return "Không tìm thấy Gist (404). Hãy kiểm tra lại Gist ID hoặc quyền gist.";
    }
    return "Lỗi GitHub API (" + status + ")" + (msg ? ": " + msg : ".");
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function init() {
    const pageKey = computePageKey(
      window.location.pathname,
      window.location.href,
      safeRootPath()
    );
    if (pageKey === "print.html" || /\/print\.html$/i.test(window.location.pathname)) {
      return;
    }
    const mainEl = document.querySelector("#mdbook-content main");
    if (!mainEl) return;

    const initialPenColor = loadPenColor();
    const state = {
      store: loadStore(),
      syncConfig: loadSyncConfig(),
      syncStatus: "local",
      syncError: "",
      syncInFlight: false,
      syncQueued: false,
      autoSyncTimer: null,
      lastHiddenAt: 0,
      selectionTimer: null,
      touchPenTimer: null,
      pendingAnchor: null,
      activeHighlightId: null,
      penColor: initialPenColor,
      lastChosenColor: initialPenColor || "yellow",
      lastInputType: "mouse",
      penMenuOpen: false,
      drawerOpen: false,
      activeTab: "list",
      listFilter: "page",
      searchQuery: "",
      toastTimer: null,
    };
    state.syncStatus = state.syncConfig ? "synced" : "local";

    // Build UI elements
    const uiRoot = el("div", { className: "mdbook-hl-ui" });

    // Toast
    const toastEl = el("div", {
      className: "mdbook-hl-toast",
      role: "status",
      "aria-live": "polite",
    });
    uiRoot.appendChild(toastEl);

    function showToast(message, opts) {
      const undoFn = opts && typeof opts.undo === "function" ? opts.undo : null;
      toastEl.textContent = "";
      toastEl.appendChild(el("span", null, message));
      if (undoFn) {
        const undoBtn = el(
          "button",
          { type: "button", className: "mdbook-hl-toast-undo" },
          "Hoàn tác"
        );
        undoBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (state.toastTimer) clearTimeout(state.toastTimer);
          toastEl.classList.remove("is-visible");
          undoFn();
        });
        toastEl.appendChild(undoBtn);
      }
      toastEl.classList.add("is-visible");
      if (state.toastTimer) clearTimeout(state.toastTimer);
      state.toastTimer = setTimeout(() => {
        toastEl.classList.remove("is-visible");
      }, undoFn ? 4200 : 2600);
    }

    // Menu bar toggle buttons (Pen Mode + Highlights Drawer)
    const rightButtons = document.querySelector("#mdbook-menu-bar .right-buttons");
    let penToggleBtn = null;
    let toggleBtn = null;
    let badgeEl = null;
    let syncDotEl = null;
    if (rightButtons) {
      penToggleBtn = el("button", {
        id: "mdbook-hl-pen-toggle",
        type: "button",
        className: "icon-button mdbook-hl-ui",
        title: "Chế độ bút dạ quang (ghim màu)",
        "aria-label": "Chọn màu bút dạ quang cố định",
        "aria-haspopup": "menu",
        "aria-expanded": "false",
      });
      penToggleBtn.appendChild(createPenIconSvg());
      penToggleBtn.appendChild(
        el("span", { className: "mdbook-hl-pen-indicator" })
      );

      toggleBtn = el("button", {
        id: "mdbook-hl-toggle",
        type: "button",
        className: "icon-button mdbook-hl-ui",
        title: "Đánh dấu & Ghi chú",
        "aria-label": "Mở danh sách đánh dấu và ghi chú",
      });
      toggleBtn.appendChild(createHighlighterIconSvg());
      badgeEl = el("span", { className: "mdbook-hl-badge is-empty" }, "0");
      syncDotEl = el("span", {
        className: "mdbook-hl-sync-dot",
        "data-status": state.syncStatus,
      });
      toggleBtn.appendChild(badgeEl);
      toggleBtn.appendChild(syncDotEl);

      const printLink = rightButtons.querySelector('a[href$="print.html"]');
      if (printLink) {
        rightButtons.insertBefore(penToggleBtn, printLink);
        rightButtons.insertBefore(toggleBtn, printLink);
      } else {
        rightButtons.insertBefore(toggleBtn, rightButtons.firstChild);
        rightButtons.insertBefore(penToggleBtn, toggleBtn);
      }
    }

    // Pen Mode dropdown menu
    const penMenuEl = el("div", {
      className: "mdbook-hl-pen-menu is-hidden",
      role: "menu",
      "aria-label": "Chế độ bút dạ quang",
    });
    penMenuEl.appendChild(
      el("div", { className: "mdbook-hl-pen-menu-title" }, "Bút dạ quang (bôi là tô)")
    );
    const penMenuOptions = {};
    for (let i = 0; i < COLORS.length; i++) {
      const color = COLORS[i];
      const opt = el("button", {
        type: "button",
        className: "mdbook-hl-pen-option",
        role: "menuitemradio",
        "aria-checked": "false",
        "data-color": color,
      });
      opt.appendChild(el("span", { className: "mdbook-hl-pen-dot", "data-color": color }));
      opt.appendChild(el("span", null, COLOR_LABELS[color]));
      const check = el("span", { className: "mdbook-hl-pen-check" }, "");
      opt.appendChild(check);
      opt.addEventListener("click", (e) => {
        e.stopPropagation();
        closePenMenu();
        setPenColor(state.penColor === color ? null : color);
      });
      penMenuOptions[color] = { btn: opt, check };
      penMenuEl.appendChild(opt);
    }
    penMenuEl.appendChild(el("div", { className: "mdbook-hl-pen-menu-sep" }));
    const penMenuOffBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-pen-off-btn", role: "menuitem" },
      "Tắt bút (chọn màu thủ công)"
    );
    penMenuOffBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closePenMenu();
      setPenColor(null);
    });
    penMenuEl.appendChild(penMenuOffBtn);
    uiRoot.appendChild(penMenuEl);

    // Floating Pen Bar (shown when Pen Mode is ON)
    const penBarEl = el("div", {
      className: "mdbook-hl-pen-bar is-hidden",
      role: "toolbar",
      "aria-label": "Thanh bút dạ quang đang bật",
    });
    const penBarLabel = el("span", { className: "mdbook-hl-pen-bar-label" });
    penBarLabel.appendChild(createPenIconSvg());
    penBarLabel.appendChild(el("span", null, "Bút:"));
    penBarEl.appendChild(penBarLabel);
    const penBarSwatches = {};
    function keepSelection(e) {
      e.preventDefault();
    }
    for (let i = 0; i < COLORS.length; i++) {
      const color = COLORS[i];
      const sw = el("button", {
        type: "button",
        className: "mdbook-hl-swatch",
        "data-color": color,
        title: "Chuyển bút sang màu " + COLOR_LABELS[color],
        "aria-label": "Chuyển bút sang màu " + COLOR_LABELS[color],
      });
      sw.addEventListener("mousedown", keepSelection);
      sw.addEventListener("pointerdown", keepSelection);
      sw.addEventListener("click", (e) => {
        e.stopPropagation();
        setPenColor(color, { silent: true });
        const sel = window.getSelection();
        const anchor = captureSelectionAnchor(mainEl, sel);
        if (anchor) {
          createHighlightFromAnchor(anchor, color, { focusNote: false, showUndo: true });
        } else {
          showToast("Đã chuyển bút: " + COLOR_LABELS[color]);
        }
      });
      penBarSwatches[color] = sw;
      penBarEl.appendChild(sw);
    }
    const penBarCloseBtn = el(
      "button",
      {
        type: "button",
        className: "mdbook-hl-pen-bar-close",
        title: "Tắt chế độ bút dạ quang",
        "aria-label": "Tắt chế độ bút dạ quang",
      },
      "×"
    );
    penBarCloseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setPenColor(null);
    });
    penBarEl.appendChild(penBarCloseBtn);
    uiRoot.appendChild(penBarEl);

    // Selection floating toolbar (normal manual mode)
    const toolbarEl = el("div", {
      className: "mdbook-hl-toolbar is-hidden",
      role: "toolbar",
      "aria-label": "Chọn màu đánh dấu",
    });
    for (let i = 0; i < COLORS.length; i++) {
      const color = COLORS[i];
      const sw = el("button", {
        type: "button",
        className: "mdbook-hl-swatch",
        "data-color": color,
        title: "Đánh dấu màu " + COLOR_LABELS[color],
        "aria-label": "Đánh dấu màu " + COLOR_LABELS[color],
      });
      sw.addEventListener("mousedown", keepSelection);
      sw.addEventListener("pointerdown", keepSelection);
      sw.addEventListener("click", (e) => {
        e.stopPropagation();
        createHighlightFromPending(color, false);
      });
      toolbarEl.appendChild(sw);
    }
    toolbarEl.appendChild(el("span", { className: "mdbook-hl-toolbar-sep" }));
    const toolbarNoteBtn = el(
      "button",
      {
        type: "button",
        className: "mdbook-hl-toolbar-note",
        title: "Đánh dấu kèm ghi chú",
      },
      "+ Ghi chú"
    );
    toolbarNoteBtn.addEventListener("mousedown", keepSelection);
    toolbarNoteBtn.addEventListener("pointerdown", keepSelection);
    toolbarNoteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      createHighlightFromPending(state.lastChosenColor, true);
    });
    toolbarEl.appendChild(toolbarNoteBtn);

    const toolbarPinBtn = el(
      "button",
      {
        type: "button",
        className: "mdbook-hl-toolbar-note",
        title: "Ghim màu bút dạ quang để bôi là tô ngay",
      },
      "Ghim"
    );
    toolbarPinBtn.addEventListener("mousedown", keepSelection);
    toolbarPinBtn.addEventListener("pointerdown", keepSelection);
    toolbarPinBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const color = state.lastChosenColor || "yellow";
      const anchor = state.pendingAnchor;
      setPenColor(color, { silent: true });
      if (anchor) {
        createHighlightFromAnchor(anchor, color, { focusNote: false, showUndo: true });
      }
      showToast("Đã ghim bút " + COLOR_LABELS[color] + " — bôi đen là tô ngay!");
    });
    toolbarEl.appendChild(toolbarPinBtn);
    uiRoot.appendChild(toolbarEl);

    // Popover for existing highlight
    const popoverEl = el("div", {
      className: "mdbook-hl-popover is-hidden",
      role: "dialog",
      "aria-label": "Chỉnh sửa đánh dấu",
    });
    const popTop = el("div", { className: "mdbook-hl-popover-top" });
    const popColors = el("div", { className: "mdbook-hl-popover-colors" });
    const popSwatchMap = {};
    for (let i = 0; i < COLORS.length; i++) {
      const color = COLORS[i];
      const sw = el("button", {
        type: "button",
        className: "mdbook-hl-swatch",
        "data-color": color,
        title: "Đổi sang màu " + COLOR_LABELS[color],
        "aria-label": "Đổi sang màu " + COLOR_LABELS[color],
      });
      sw.addEventListener("click", () => {
        if (!state.activeHighlightId) return;
        updateHighlight(state.activeHighlightId, { color });
        updatePopoverSwatches(color);
      });
      popSwatchMap[color] = sw;
      popColors.appendChild(sw);
    }
    const popClose = el(
      "button",
      {
        type: "button",
        className: "mdbook-hl-popover-close",
        "aria-label": "Đóng",
      },
      "×"
    );
    popClose.addEventListener("click", closePopover);
    popTop.appendChild(popColors);
    popTop.appendChild(popClose);

    const popNoteInput = el("textarea", {
      className: "mdbook-hl-note-input",
      placeholder: "Viết ghi chú cho đoạn này...",
      "aria-label": "Ghi chú",
    });
    stopTypingPropagation(popNoteInput);

    const popActions = el("div", { className: "mdbook-hl-popover-actions" });
    const popActionsLeft = el("div", { className: "mdbook-hl-popover-actions-left" });
    const popDeleteBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-btn mdbook-hl-btn-danger" },
      "Xóa"
    );
    popDeleteBtn.addEventListener("click", () => {
      if (!state.activeHighlightId) return;
      const id = state.activeHighlightId;
      closePopover();
      deleteHighlight(id);
      showToast("Đã xóa đánh dấu");
    });
    const popCopyBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-btn" },
      "Copy"
    );
    popCopyBtn.addEventListener("click", () => {
      const h = state.activeHighlightId
        ? state.store.highlights[state.activeHighlightId]
        : null;
      if (!h) return;
      copyText(h.quote)
        .then(() => showToast("Đã copy đoạn trích"))
        .catch(() => showToast("Không thể copy"));
    });
    popActionsLeft.appendChild(popDeleteBtn);
    popActionsLeft.appendChild(popCopyBtn);

    const popActionsRight = el("div", { className: "mdbook-hl-popover-actions-right" });
    const popSaveBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-btn mdbook-hl-btn-primary" },
      "Lưu"
    );
    popSaveBtn.addEventListener("click", () => {
      if (!state.activeHighlightId) return;
      updateHighlight(state.activeHighlightId, { note: popNoteInput.value });
      closePopover();
      showToast("Đã lưu ghi chú");
    });
    popActionsRight.appendChild(popSaveBtn);

    popActions.appendChild(popActionsLeft);
    popActions.appendChild(popActionsRight);

    popoverEl.appendChild(popTop);
    popoverEl.appendChild(popNoteInput);
    popoverEl.appendChild(popActions);
    uiRoot.appendChild(popoverEl);

    // Drawer + backdrop
    const backdropEl = el("div", { className: "mdbook-hl-backdrop" });
    backdropEl.addEventListener("click", closeDrawer);

    const drawerEl = el("aside", {
      className: "mdbook-hl-drawer",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Đánh dấu và đồng bộ",
    });

    const drawerHeader = el("div", { className: "mdbook-hl-drawer-header" });
    drawerHeader.appendChild(
      el("h2", { className: "mdbook-hl-drawer-title" }, "Đánh dấu & Ghi chú")
    );
    const drawerCloseBtn = el(
      "button",
      {
        type: "button",
        className: "mdbook-hl-popover-close",
        "aria-label": "Đóng ngăn",
      },
      "×"
    );
    drawerCloseBtn.addEventListener("click", closeDrawer);
    drawerHeader.appendChild(drawerCloseBtn);

    const tabsEl = el("div", { className: "mdbook-hl-tabs", role: "tablist" });
    const tabListBtn = el(
      "button",
      {
        type: "button",
        className: "mdbook-hl-tab is-active",
        role: "tab",
        "aria-selected": "true",
      },
      "Đánh dấu"
    );
    const tabSyncBtn = el(
      "button",
      {
        type: "button",
        className: "mdbook-hl-tab",
        role: "tab",
        "aria-selected": "false",
      },
      "Đồng bộ"
    );
    tabListBtn.addEventListener("click", () => switchTab("list"));
    tabSyncBtn.addEventListener("click", () => switchTab("sync"));
    tabsEl.appendChild(tabListBtn);
    tabsEl.appendChild(tabSyncBtn);

    const drawerBody = el("div", { className: "mdbook-hl-drawer-body" });

    // Tab 1: Highlights list
    const listPanel = el("div", { className: "mdbook-hl-panel" });
    const listControls = el("div", { className: "mdbook-hl-controls" });
    const pillsRow = el("div", { className: "mdbook-hl-pills" });
    const pillPage = el(
      "button",
      { type: "button", className: "mdbook-hl-pill is-active" },
      "Trang này"
    );
    const pillAll = el(
      "button",
      { type: "button", className: "mdbook-hl-pill" },
      "Tất cả"
    );
    pillPage.addEventListener("click", () => {
      state.listFilter = "page";
      pillPage.classList.add("is-active");
      pillAll.classList.remove("is-active");
      renderDrawerList();
    });
    pillAll.addEventListener("click", () => {
      state.listFilter = "all";
      pillAll.classList.add("is-active");
      pillPage.classList.remove("is-active");
      renderDrawerList();
    });
    pillsRow.appendChild(pillPage);
    pillsRow.appendChild(pillAll);

    const searchInput = el("input", {
      type: "search",
      className: "mdbook-hl-input",
      placeholder: "Tìm theo nội dung hoặc ghi chú...",
      "aria-label": "Tìm trong danh sách đánh dấu",
    });
    stopTypingPropagation(searchInput);
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value.trim().toLowerCase();
      renderDrawerList();
    });

    // Drawer quick Pen Mode row (above filter pills)
    const drawerPenRow = el("div", { className: "mdbook-hl-pen-row" });
    drawerPenRow.appendChild(
      el("span", { className: "mdbook-hl-pen-row-label" }, "Bút dạ quang:")
    );
    const drawerPenSwatchesWrap = el("div", {
      className: "mdbook-hl-pen-row-swatches",
    });
    const drawerPenSwatches = {};
    for (let i = 0; i < COLORS.length; i++) {
      const color = COLORS[i];
      const sw = el("button", {
        type: "button",
        className: "mdbook-hl-swatch",
        "data-color": color,
        title: "Ghim bút màu " + COLOR_LABELS[color],
        "aria-label": "Ghim bút màu " + COLOR_LABELS[color],
      });
      sw.addEventListener("click", () => {
        setPenColor(state.penColor === color ? null : color);
      });
      drawerPenSwatches[color] = sw;
      drawerPenSwatchesWrap.appendChild(sw);
    }
    const drawerPenOffBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-pen-row-off" },
      "Tắt"
    );
    drawerPenOffBtn.addEventListener("click", () => {
      setPenColor(null);
    });
    drawerPenRow.appendChild(drawerPenSwatchesWrap);
    drawerPenRow.appendChild(drawerPenOffBtn);

    listControls.appendChild(drawerPenRow);
    listControls.appendChild(pillsRow);
    listControls.appendChild(searchInput);
    const listContainer = el("div", { className: "mdbook-hl-list" });
    listPanel.appendChild(listControls);
    listPanel.appendChild(listContainer);

    // Tab 2: Sync & Backup
    const syncPanel = el("div", { className: "mdbook-hl-panel is-hidden" });
    const syncStatusSection = el("div", { className: "mdbook-hl-section" });
    const syncSetupSection = el("div", { className: "mdbook-hl-section" });
    const backupSection = el("div", { className: "mdbook-hl-section" });

    // Backup section (static structure)
    backupSection.appendChild(el("h3", null, "Sao lưu & Khôi phục"));
    backupSection.appendChild(
      el(
        "p",
        null,
        "Mọi đánh dấu đều lưu cục bộ trên thiết bị. Bạn có thể xuất JSON/Markdown hoặc nhập lại bất kỳ lúc nào."
      )
    );
    const backupBtns = el("div", { className: "mdbook-hl-btn-row" });
    const exportJsonBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-btn" },
      "Xuất JSON"
    );
    exportJsonBtn.addEventListener("click", () => {
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(
        "rust-book-highlights-" + dateStr + ".json",
        JSON.stringify(state.store, null, 2),
        "application/json;charset=utf-8"
      );
      showToast("Đã xuất file JSON");
    });
    const exportMdBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-btn" },
      "Xuất Markdown"
    );
    exportMdBtn.addEventListener("click", () => {
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(
        "rust-book-highlights-" + dateStr + ".md",
        exportToMarkdown(state.store),
        "text/markdown;charset=utf-8"
      );
      showToast("Đã xuất file Markdown");
    });
    const importBtn = el(
      "button",
      { type: "button", className: "mdbook-hl-btn" },
      "Nhập JSON"
    );
    const importFileInput = el("input", {
      type: "file",
      accept: "application/json,.json",
      className: "mdbook-hl-file-input",
    });
    importBtn.addEventListener("click", () => importFileInput.click());
    importFileInput.addEventListener("change", () => {
      const file = importFileInput.files && importFileInput.files[0];
      importFileInput.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result || "{}"));
          const { store: merged, changedLocal } = mergeStores(state.store, imported);
          if (changedLocal) {
            state.store = merged;
            saveStore(state.store);
            refreshAllViews();
            scheduleAutoSync();
          }
          showToast("Đã gộp dữ liệu từ file JSON");
        } catch (_) {
          showToast("File JSON không hợp lệ");
        }
      };
      reader.readAsText(file);
    });
    backupBtns.appendChild(exportJsonBtn);
    backupBtns.appendChild(exportMdBtn);
    backupBtns.appendChild(importBtn);
    backupSection.appendChild(backupBtns);
    backupSection.appendChild(importFileInput);

    syncPanel.appendChild(syncStatusSection);
    syncPanel.appendChild(syncSetupSection);
    syncPanel.appendChild(backupSection);

    drawerBody.appendChild(listPanel);
    drawerBody.appendChild(syncPanel);

    drawerEl.appendChild(drawerHeader);
    drawerEl.appendChild(tabsEl);
    drawerEl.appendChild(drawerBody);

    uiRoot.appendChild(backdropEl);
    uiRoot.appendChild(drawerEl);
    document.body.appendChild(uiRoot);

    /* ---------------------------------------------------------------- *
     * View & interaction helpers
     * ---------------------------------------------------------------- */

    function updateBadgeAndDot() {
      if (badgeEl) {
        const pageCount = Object.values(state.store.highlights).filter(
          (h) => h.page === pageKey
        ).length;
        badgeEl.textContent = pageCount > 99 ? "99+" : String(pageCount);
        badgeEl.classList.toggle("is-empty", pageCount === 0);
      }
      if (syncDotEl) {
        syncDotEl.setAttribute("data-status", state.syncStatus);
      }
    }

    function refreshAllViews() {
      renderHighlights(mainEl, state.store, pageKey);
      updateBadgeAndDot();
      if (state.drawerOpen) {
        renderDrawerList();
        renderSyncPanel();
      }
    }

    function switchTab(tab) {
      state.activeTab = tab;
      const isList = tab === "list";
      tabListBtn.classList.toggle("is-active", isList);
      tabListBtn.setAttribute("aria-selected", String(isList));
      tabSyncBtn.classList.toggle("is-active", !isList);
      tabSyncBtn.setAttribute("aria-selected", String(!isList));
      listPanel.classList.toggle("is-hidden", !isList);
      syncPanel.classList.toggle("is-hidden", isList);
      if (isList) {
        renderDrawerList();
      } else {
        renderSyncPanel();
      }
    }

    function syncPenUi() {
      const color = state.penColor;
      if (color) {
        document.documentElement.setAttribute("data-hl-pen", color);
      } else {
        document.documentElement.removeAttribute("data-hl-pen");
      }

      if (penToggleBtn) {
        if (color) {
          penToggleBtn.setAttribute("data-pen-color", color);
          penToggleBtn.setAttribute(
            "title",
            "Bút dạ quang đang bật: " + COLOR_LABELS[color] + " (bôi là tô)"
          );
        } else {
          penToggleBtn.removeAttribute("data-pen-color");
          penToggleBtn.setAttribute(
            "title",
            "Chế độ bút dạ quang (ghim màu)"
          );
        }
      }

      for (let i = 0; i < COLORS.length; i++) {
        const c = COLORS[i];
        const active = c === color;
        if (penMenuOptions[c]) {
          penMenuOptions[c].btn.classList.toggle("is-active", active);
          penMenuOptions[c].btn.setAttribute("aria-checked", String(active));
          penMenuOptions[c].check.textContent = active ? "✓" : "";
        }
        if (penBarSwatches[c]) {
          penBarSwatches[c].classList.toggle("is-active", active);
        }
        if (drawerPenSwatches[c]) {
          drawerPenSwatches[c].classList.toggle("is-active", active);
        }
      }

      drawerPenOffBtn.classList.toggle("is-active", !color);
      penBarEl.classList.toggle("is-hidden", !color);
    }

    function setPenColor(color, opts) {
      const clean = sanitizePenColor(color);
      state.penColor = clean;
      if (clean) {
        state.lastChosenColor = clean;
      }
      savePenColor(clean);
      syncPenUi();

      if (clean) {
        closeToolbar();
      }
      if (!(opts && opts.silent)) {
        if (clean) {
          showToast(
            "Bút " + COLOR_LABELS[clean] + " đã bật — bôi đen để tô ngay!"
          );
        } else {
          showToast("Đã tắt chế độ bút dạ quang");
        }
      }
    }

    function openPenMenu() {
      if (!penToggleBtn) return;
      closeToolbar();
      closePopover();
      state.penMenuOpen = true;
      penMenuEl.classList.remove("is-hidden");
      penToggleBtn.setAttribute("aria-expanded", "true");

      const rect = penToggleBtn.getBoundingClientRect();
      const vw = window.innerWidth;
      const box = penMenuEl.getBoundingClientRect();
      const left = Math.max(8, Math.min(vw - box.width - 8, rect.right - box.width));
      const top = Math.max(8, rect.bottom + 6);
      penMenuEl.style.left = Math.round(left) + "px";
      penMenuEl.style.top = Math.round(top) + "px";
    }

    function closePenMenu() {
      state.penMenuOpen = false;
      penMenuEl.classList.add("is-hidden");
      if (penToggleBtn) {
        penToggleBtn.setAttribute("aria-expanded", "false");
      }
    }

    function openDrawer(tab) {
      closePenMenu();
      closeToolbar();
      closePopover();
      state.drawerOpen = true;
      backdropEl.classList.add("is-open");
      drawerEl.classList.add("is-open");
      switchTab(tab || state.activeTab || "list");
    }

    function closeDrawer() {
      state.drawerOpen = false;
      backdropEl.classList.remove("is-open");
      drawerEl.classList.remove("is-open");
    }

    function positionFloatingEl(targetEl, rect, preferAbove) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw <= 640) return; // CSS docks bottom on mobile

      targetEl.style.left = "0px";
      targetEl.style.top = "0px";
      const box = targetEl.getBoundingClientRect();
      const margin = 10;

      let left = rect.left + rect.width / 2 - box.width / 2;
      left = Math.max(margin, Math.min(vw - box.width - margin, left));

      let top;
      if (preferAbove) {
        top = rect.top - box.height - 10;
        if (top < 60) {
          top = rect.bottom + 10;
        }
      } else {
        top = rect.bottom + 10;
        if (top + box.height > vh - margin) {
          top = Math.max(60, rect.top - box.height - 10);
        }
      }

      targetEl.style.left = Math.round(left) + "px";
      targetEl.style.top = Math.round(top) + "px";
    }

    function showToolbarForPending(anchor) {
      state.pendingAnchor = anchor;
      toolbarEl.classList.remove("is-hidden");
      positionFloatingEl(toolbarEl, anchor.rect, true);
    }

    function closeToolbar() {
      state.pendingAnchor = null;
      toolbarEl.classList.add("is-hidden");
    }

    function updatePopoverSwatches(activeColor) {
      for (let i = 0; i < COLORS.length; i++) {
        const c = COLORS[i];
        popSwatchMap[c].classList.toggle("is-active", c === activeColor);
      }
    }

    function openPopoverForHighlight(id, anchorEl) {
      const h = state.store.highlights[id];
      if (!h) return;
      closeToolbar();
      state.activeHighlightId = id;
      updatePopoverSwatches(h.color);
      popNoteInput.value = h.note || "";
      popoverEl.classList.remove("is-hidden");
      const rect = anchorEl
        ? anchorEl.getBoundingClientRect()
        : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0, bottom: window.innerHeight / 2 };
      positionFloatingEl(popoverEl, rect, false);
    }

    function closePopover() {
      state.activeHighlightId = null;
      popoverEl.classList.add("is-hidden");
    }

    function createHighlightFromAnchor(anchor, color, opts) {
      if (!anchor) return null;
      const focusNote = Boolean(opts && opts.focusNote);
      const showUndo = Boolean(opts && opts.showUndo);
      const safeColor = COLORS.includes(color) ? color : "yellow";
      state.lastChosenColor = safeColor;

      const now = Date.now();
      const id = generateId();
      const item = {
        id,
        page: pageKey,
        pageTitle: getPageTitle(),
        quote: anchor.quote,
        prefix: anchor.prefix,
        suffix: anchor.suffix,
        startOffset: anchor.startOffset,
        endOffset: anchor.endOffset,
        color: safeColor,
        note: "",
        createdAt: now,
        updatedAt: now,
      };

      state.store.highlights[id] = item;
      delete state.store.tombstones[id];
      saveStore(state.store);
      closeToolbar();

      const sel = window.getSelection();
      if (sel && sel.removeAllRanges) sel.removeAllRanges();

      refreshAllViews();
      scheduleAutoSync();

      if (focusNote) {
        const markEl = mainEl.querySelector('mark.mdbook-hl[data-hl-id="' + id + '"]');
        openPopoverForHighlight(id, markEl);
        setTimeout(() => popNoteInput.focus(), 20);
      } else if (showUndo) {
        showToast("Đã đánh dấu (" + COLOR_LABELS[safeColor] + ")", {
          undo: () => {
            deleteHighlight(id);
            showToast("Đã hoàn tác");
          },
        });
      } else {
        showToast("Đã đánh dấu");
      }
      return id;
    }

    function createHighlightFromPending(color, focusNote) {
      if (!state.pendingAnchor) return;
      createHighlightFromAnchor(state.pendingAnchor, color, {
        focusNote,
        showUndo: false,
      });
    }

    function updateHighlight(id, patch) {
      const existing = state.store.highlights[id];
      if (!existing) return;
      const updated = Object.assign({}, existing, patch, { updatedAt: Date.now() });
      state.store.highlights[id] = sanitizeHighlight(id, updated) || existing;
      saveStore(state.store);
      refreshAllViews();
      scheduleAutoSync();
    }

    function deleteHighlight(id) {
      if (!state.store.highlights[id]) return;
      delete state.store.highlights[id];
      state.store.tombstones[id] = Date.now();
      saveStore(state.store);
      refreshAllViews();
      scheduleAutoSync();
    }

    function flashHighlight(id) {
      const marks = mainEl.querySelectorAll('mark.mdbook-hl[data-hl-id="' + id + '"]');
      if (marks.length === 0) return false;
      marks[0].scrollIntoView({ behavior: "smooth", block: "center" });
      for (let i = 0; i < marks.length; i++) {
        marks[i].classList.remove("mdbook-hl-flash");
        void marks[i].offsetWidth;
        marks[i].classList.add("mdbook-hl-flash");
      }
      setTimeout(() => {
        for (let i = 0; i < marks.length; i++) {
          marks[i].classList.remove("mdbook-hl-flash");
        }
      }, 3000);
      return true;
    }

    function renderDrawerList() {
      listContainer.textContent = "";
      let items = Object.values(state.store.highlights);
      if (state.listFilter === "page") {
        items = items.filter((h) => h.page === pageKey);
      }
      if (state.searchQuery) {
        const q = state.searchQuery;
        items = items.filter(
          (h) =>
            h.quote.toLowerCase().includes(q) ||
            (h.note && h.note.toLowerCase().includes(q)) ||
            (h.pageTitle && h.pageTitle.toLowerCase().includes(q))
        );
      }

      if (items.length === 0) {
        const msg = state.searchQuery
          ? "Không tìm thấy đoạn đánh dấu phù hợp."
          : state.listFilter === "page"
          ? "Trang này chưa có đánh dấu. Hãy bôi đen một đoạn văn bản để bắt đầu."
          : "Chưa có đoạn đánh dấu nào trong toàn bộ sách.";
        listContainer.appendChild(el("div", { className: "mdbook-hl-empty" }, msg));
        return;
      }

      items.sort((a, b) => {
        if (state.listFilter === "all" && a.page !== b.page) {
          return a.page.localeCompare(b.page);
        }
        return a.startOffset - b.startOffset || b.updatedAt - a.updatedAt;
      });

      let lastPage = null;
      for (let i = 0; i < items.length; i++) {
        const h = items[i];
        if (state.listFilter === "all" && h.page !== lastPage) {
          lastPage = h.page;
          listContainer.appendChild(
            el("div", { className: "mdbook-hl-group-title" }, h.pageTitle || h.page)
          );
        }

        const card = el("div", {
          className: "mdbook-hl-card",
          "data-color": h.color,
        });
        card.appendChild(el("p", { className: "mdbook-hl-card-quote" }, h.quote));
        if (h.note && h.note.trim()) {
          card.appendChild(
            el("p", { className: "mdbook-hl-card-note" }, h.note.trim())
          );
        }

        const meta = el("div", { className: "mdbook-hl-card-meta" });
        meta.appendChild(el("span", null, formatRelativeTime(h.updatedAt)));
        const delBtn = el(
          "button",
          {
            type: "button",
            className: "mdbook-hl-card-delete",
            "aria-label": "Xóa đánh dấu",
          },
          "Xóa"
        );
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteHighlight(h.id);
          showToast("Đã xóa đánh dấu");
        });
        meta.appendChild(delBtn);
        card.appendChild(meta);

        card.addEventListener("click", () => {
          if (h.page === pageKey) {
            closeDrawer();
            flashHighlight(h.id);
          } else {
            const targetUrl = new URL(
              h.page + "#hl=" + encodeURIComponent(h.id),
              getBookRootUrl()
            );
            window.location.href = targetUrl.href;
          }
        });

        listContainer.appendChild(card);
      }
    }

    function renderSyncPanel() {
      syncStatusSection.textContent = "";
      syncSetupSection.textContent = "";

      const statusTextMap = {
        local: "Chỉ lưu trên thiết bị này",
        synced: "Đã kết nối đồng bộ GitHub Gist",
        syncing: "Đang đồng bộ...",
        error: "Lỗi đồng bộ",
      };

      const statusLine = el("div", { className: "mdbook-hl-status-line" });
      statusLine.appendChild(
        el("span", {
          className: "mdbook-hl-status-indicator",
          "data-status": state.syncStatus,
        })
      );
      statusLine.appendChild(
        el("span", null, statusTextMap[state.syncStatus] || statusTextMap.local)
      );
      syncStatusSection.appendChild(statusLine);

      const totalCount = Object.keys(state.store.highlights).length;
      syncStatusSection.appendChild(
        el("p", null, "Tổng cộng: " + totalCount + " đánh dấu.")
      );

      if (state.syncConfig) {
        syncStatusSection.appendChild(
          el(
            "p",
            null,
            "Lần đồng bộ cuối: " + formatRelativeTime(state.syncConfig.lastSyncAt)
          )
        );
        const gistUrl = "https://gist.github.com/" + state.syncConfig.gistId;
        const gistLine = el("p");
        gistLine.appendChild(document.createTextNode("Secret Gist: "));
        gistLine.appendChild(
          el(
            "a",
            { href: gistUrl, target: "_blank", rel: "noopener noreferrer" },
            state.syncConfig.gistId.slice(0, 12) + "…"
          )
        );
        syncStatusSection.appendChild(gistLine);

        if (state.syncError) {
          syncStatusSection.appendChild(
            el("div", { className: "mdbook-hl-error-text" }, state.syncError)
          );
        }

        syncSetupSection.appendChild(el("h3", null, "Đa thiết bị (không cần đăng nhập)"));
        const actions = el("div", { className: "mdbook-hl-btn-stack" });

        const syncNowBtn = el(
          "button",
          {
            type: "button",
            className: "mdbook-hl-btn mdbook-hl-btn-primary",
            disabled: state.syncInFlight ? "disabled" : null,
          },
          state.syncInFlight ? "Đang đồng bộ..." : "Đồng bộ ngay"
        );
        syncNowBtn.addEventListener("click", () => {
          syncNow({ silent: false });
        });

        const magicBtn = el(
          "button",
          { type: "button", className: "mdbook-hl-btn" },
          "Copy link đồng bộ sang thiết bị khác"
        );
        magicBtn.addEventListener("click", () => {
          const encoded = encodeSyncPayload({
            token: state.syncConfig.token,
            gistId: state.syncConfig.gistId,
          });
          const magicUrl = getBookRootUrl() + "#hl-sync=" + encoded;
          copyText(magicUrl)
            .then(() => showToast("Đã copy link! Mở link này trên điện thoại để đồng bộ."))
            .catch(() => showToast("Không thể copy link"));
        });

        const disconnectBtn = el(
          "button",
          { type: "button", className: "mdbook-hl-btn mdbook-hl-btn-danger" },
          "Ngắt kết nối Gist (giữ dữ liệu máy này)"
        );
        disconnectBtn.addEventListener("click", () => {
          saveSyncConfig(null);
          state.syncConfig = null;
          state.syncStatus = "local";
          state.syncError = "";
          updateBadgeAndDot();
          renderSyncPanel();
          showToast("Đã ngắt kết nối đồng bộ");
        });

        actions.appendChild(syncNowBtn);
        actions.appendChild(magicBtn);
        actions.appendChild(disconnectBtn);
        syncSetupSection.appendChild(actions);
        syncSetupSection.appendChild(
          el(
            "p",
            { style: "margin-top:8px" },
            "Lưu ý: Chỉ gửi link đồng bộ cho chính thiết bị của bạn (không chia sẻ công khai vì link chứa token quyền gist)."
          )
        );
      } else {
        if (state.syncError) {
          syncStatusSection.appendChild(
            el("div", { className: "mdbook-hl-error-text" }, state.syncError)
          );
        }

        syncSetupSection.appendChild(el("h3", null, "Bật đồng bộ GitHub Gist miễn phí"));
        const steps = el("ol");
        const step1 = el("li");
        step1.appendChild(document.createTextNode("Tạo GitHub Token (chỉ cần quyền "));
        step1.appendChild(el("code", null, "gist"));
        step1.appendChild(document.createTextNode("): "));
        step1.appendChild(
          el(
            "a",
            {
              href: TOKEN_CREATE_URL,
              target: "_blank",
              rel: "noopener noreferrer",
            },
            "Mở trang tạo Token"
          )
        );
        steps.appendChild(step1);
        steps.appendChild(el("li", null, "Dán token vào ô dưới rồi bấm Kết nối."));
        steps.appendChild(
          el(
            "li",
            null,
            "Trên điện thoại, chỉ cần mở link đồng bộ (Magic Link) 1 lần duy nhất."
          )
        );
        syncSetupSection.appendChild(steps);

        const tokenField = el("div", { className: "mdbook-hl-field" });
        tokenField.appendChild(
          el("label", { for: "mdbook-hl-token-input" }, "GitHub Token (scope: gist)")
        );
        const tokenInput = el("input", {
          id: "mdbook-hl-token-input",
          type: "password",
          className: "mdbook-hl-input",
          placeholder: "ghp_... hoặc github_pat_...",
          autocomplete: "off",
        });
        stopTypingPropagation(tokenInput);
        tokenField.appendChild(tokenInput);

        const gistField = el("div", { className: "mdbook-hl-field" });
        gistField.appendChild(
          el(
            "label",
            { for: "mdbook-hl-gist-input" },
            "Gist ID (tùy chọn — bỏ trống sẽ tự tìm/tạo)"
          )
        );
        const gistInput = el("input", {
          id: "mdbook-hl-gist-input",
          type: "text",
          className: "mdbook-hl-input",
          placeholder: "Để trống để tự động tạo Secret Gist",
          autocomplete: "off",
        });
        stopTypingPropagation(gistInput);
        gistField.appendChild(gistInput);

        const connectBtn = el(
          "button",
          { type: "button", className: "mdbook-hl-btn mdbook-hl-btn-primary" },
          "Kết nối & Đồng bộ"
        );
        connectBtn.addEventListener("click", async () => {
          const token = tokenInput.value.trim();
          const optGistId = gistInput.value.trim();
          if (!token) {
            state.syncError = "Vui lòng nhập GitHub Token.";
            renderSyncPanel();
            return;
          }
          connectBtn.disabled = true;
          connectBtn.textContent = "Đang kết nối...";
          try {
            await connectGist(token, optGistId);
            showToast("Đã kết nối GitHub Gist và đồng bộ!");
          } catch (err) {
            state.syncError = err && err.message ? err.message : "Kết nối thất bại.";
            state.syncStatus = "error";
            updateBadgeAndDot();
            renderSyncPanel();
          }
        });

        syncSetupSection.appendChild(tokenField);
        syncSetupSection.appendChild(gistField);
        syncSetupSection.appendChild(connectBtn);
      }
    }

    /* ---------------------------------------------------------------- *
     * GitHub Gist Sync engine
     * ---------------------------------------------------------------- */

    async function patchGist(config, store) {
      const resp = await fetch(GIST_API_BASE + "/" + encodeURIComponent(config.gistId), {
        method: "PATCH",
        headers: Object.assign(
          { "Content-Type": "application/json" },
          githubHeaders(config.token)
        ),
        body: JSON.stringify({
          description: GIST_DESCRIPTION,
          files: {
            [GIST_FILENAME]: {
              content: JSON.stringify(store, null, 2),
            },
          },
        }),
      });
      if (!resp.ok) {
        throw new Error(parseGitHubError(resp.status, await resp.text()));
      }
    }

    async function connectGist(token, optionalGistId) {
      state.syncStatus = "syncing";
      state.syncError = "";
      updateBadgeAndDot();

      let gistId = optionalGistId ? optionalGistId.trim() : "";

      if (gistId) {
        // Verify access to the provided gist ID
        const verifyResp = await fetch(GIST_API_BASE + "/" + encodeURIComponent(gistId), {
          headers: githubHeaders(token),
          cache: "no-store",
        });
        if (!verifyResp.ok) {
          throw new Error(parseGitHubError(verifyResp.status, await verifyResp.text()));
        }
      } else {
        // Search existing gists for rust-book-highlights.json
        const listResp = await fetch(GIST_API_BASE + "?per_page=100", {
          headers: githubHeaders(token),
          cache: "no-store",
        });
        if (!listResp.ok) {
          throw new Error(parseGitHubError(listResp.status, await listResp.text()));
        }
        const gists = await listResp.json();
        if (Array.isArray(gists)) {
          for (let i = 0; i < gists.length; i++) {
            const g = gists[i];
            if (g && g.files && g.files[GIST_FILENAME]) {
              gistId = g.id;
              break;
            }
          }
        }

        // Create a new Secret Gist if none found
        if (!gistId) {
          const createResp = await fetch(GIST_API_BASE, {
            method: "POST",
            headers: Object.assign(
              { "Content-Type": "application/json" },
              githubHeaders(token)
            ),
            body: JSON.stringify({
              description: GIST_DESCRIPTION,
              public: false,
              files: {
                [GIST_FILENAME]: {
                  content: JSON.stringify(state.store, null, 2),
                },
              },
            }),
          });
          if (!createResp.ok) {
            throw new Error(parseGitHubError(createResp.status, await createResp.text()));
          }
          const created = await createResp.json();
          gistId = created.id;
        }
      }

      state.syncConfig = { token, gistId, lastSyncAt: 0 };
      saveSyncConfig(state.syncConfig);
      await syncNow({ silent: true });
    }

    async function syncNow(opts) {
      const silent = Boolean(opts && opts.silent);
      if (!state.syncConfig) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        if (!silent) showToast("Đang ngoại tuyến — sẽ tự đồng bộ khi có mạng");
        return;
      }
      if (state.syncInFlight) {
        state.syncQueued = true;
        return;
      }

      state.syncInFlight = true;
      state.syncStatus = "syncing";
      state.syncError = "";
      updateBadgeAndDot();
      if (state.drawerOpen && state.activeTab === "sync") renderSyncPanel();

      const config = state.syncConfig;
      try {
        const resp = await fetch(GIST_API_BASE + "/" + encodeURIComponent(config.gistId), {
          headers: githubHeaders(config.token),
          cache: "no-store",
        });
        if (!resp.ok) {
          throw new Error(parseGitHubError(resp.status, await resp.text()));
        }

        const gist = await resp.json();
        const fileObj = gist && gist.files ? gist.files[GIST_FILENAME] : null;
        let remoteStore = createEmptyStore();
        let fileMissing = false;

        if (!fileObj) {
          fileMissing = true;
        } else {
          let content = fileObj.content || "";
          if (fileObj.truncated && fileObj.raw_url) {
            const rawResp = await fetch(fileObj.raw_url, { cache: "no-store" });
            if (!rawResp.ok) {
              throw new Error("Không tải được nội dung Gist bị rút gọn.");
            }
            content = await rawResp.text();
          }
          if (content && content.trim()) {
            try {
              remoteStore = normalizeStore(JSON.parse(content));
            } catch (_) {
              remoteStore = createEmptyStore();
              fileMissing = true;
            }
          }
        }

        const { store: merged, changedLocal, changedRemote } = mergeStores(
          state.store,
          remoteStore
        );

        if (changedLocal) {
          state.store = merged;
          saveStore(state.store);
          renderHighlights(mainEl, state.store, pageKey);
          updateBadgeAndDot();
          if (state.drawerOpen && state.activeTab === "list") {
            renderDrawerList();
          }
        }

        if (changedRemote || fileMissing) {
          await patchGist(config, merged);
        }

        state.syncConfig = Object.assign({}, config, { lastSyncAt: Date.now() });
        saveSyncConfig(state.syncConfig);
        state.syncStatus = "synced";
        state.syncError = "";
        if (!silent) showToast("Đồng bộ thành công!");
      } catch (err) {
        state.syncStatus = "error";
        state.syncError = err && err.message ? err.message : "Đồng bộ thất bại.";
        if (!silent) showToast("Lỗi đồng bộ: " + state.syncError);
      } finally {
        state.syncInFlight = false;
        updateBadgeAndDot();
        if (state.drawerOpen && state.activeTab === "sync") {
          renderSyncPanel();
        }
        if (state.syncQueued) {
          state.syncQueued = false;
          syncNow({ silent: true });
        }
      }
    }

    function scheduleAutoSync() {
      if (!state.syncConfig) return;
      if (state.autoSyncTimer) clearTimeout(state.autoSyncTimer);
      state.autoSyncTimer = setTimeout(() => {
        syncNow({ silent: true });
      }, AUTO_SYNC_DEBOUNCE_MS);
    }

    /* ---------------------------------------------------------------- *
     * Event wiring
     * ---------------------------------------------------------------- */

    if (penToggleBtn) {
      penToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.penMenuOpen) closePenMenu();
        else openPenMenu();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (state.drawerOpen) closeDrawer();
        else openDrawer("list");
      });
    }

    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        state.lastInputType = "touch";
      } else if (e.pointerType === "mouse") {
        state.lastInputType = "mouse";
      }
    }, true);

    document.addEventListener("touchstart", () => {
      state.lastInputType = "touch";
    }, { capture: true, passive: true });

    document.addEventListener("mousedown", () => {
      if (state.lastInputType !== "touch") {
        state.lastInputType = "mouse";
      }
    }, true);

    function applyPenHighlightNow() {
      if (
        !state.penColor ||
        state.drawerOpen ||
        !popoverEl.classList.contains("is-hidden")
      ) {
        return false;
      }
      const sel = window.getSelection();
      const anchor = captureSelectionAnchor(mainEl, sel);
      if (!anchor) return false;
      createHighlightFromAnchor(anchor, state.penColor, {
        focusNote: false,
        showUndo: true,
      });
      return true;
    }

    function scheduleTouchPenApply() {
      if (state.touchPenTimer) clearTimeout(state.touchPenTimer);
      state.touchPenTimer = setTimeout(() => {
        applyPenHighlightNow();
      }, TOUCH_PEN_SETTLE_MS);
    }

    function evaluateSelection() {
      if (state.drawerOpen || state.penColor) {
        closeToolbar();
        return;
      }
      const sel = window.getSelection();
      const anchor = captureSelectionAnchor(mainEl, sel);
      if (!anchor) {
        closeToolbar();
        return;
      }
      showToolbarForPending(anchor);
    }

    function scheduleEvaluateSelection() {
      if (state.selectionTimer) clearTimeout(state.selectionTimer);
      state.selectionTimer = setTimeout(evaluateSelection, SELECTION_DEBOUNCE_MS);
    }

    document.addEventListener("mouseup", (e) => {
      if (uiRoot.contains(e.target)) return;
      if (state.penColor && state.lastInputType !== "touch") {
        setTimeout(() => {
          applyPenHighlightNow();
        }, 20);
        return;
      }
      scheduleEvaluateSelection();
    });

    document.addEventListener("touchend", (e) => {
      if (uiRoot.contains(e.target)) return;
      if (state.penColor) {
        scheduleTouchPenApply();
        return;
      }
      setTimeout(evaluateSelection, 250);
    });

    document.addEventListener("keyup", (e) => {
      if (uiRoot.contains(e.target)) return;
      if (e.shiftKey || e.key === "Shift") {
        if (state.penColor && state.lastInputType !== "touch") {
          setTimeout(() => {
            applyPenHighlightNow();
          }, 20);
          return;
        }
        scheduleEvaluateSelection();
      }
    });

    document.addEventListener("selectionchange", () => {
      if (state.drawerOpen) return;
      if (state.penColor) {
        if (state.lastInputType === "touch") {
          scheduleTouchPenApply();
        }
        return;
      }
      scheduleEvaluateSelection();
    });

    mainEl.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const mark = target.closest("mark.mdbook-hl");
      if (!mark) return;
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && String(sel).trim().length > 0) return;
      const id = mark.getAttribute("data-hl-id");
      if (!id) return;
      e.preventDefault();
      e.stopPropagation();
      openPopoverForHighlight(id, mark);
    });

    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (state.penMenuOpen) {
        if (
          !penMenuEl.contains(target) &&
          !(penToggleBtn && penToggleBtn.contains(target))
        ) {
          closePenMenu();
        }
      }
      if (!popoverEl.classList.contains("is-hidden")) {
        if (
          !popoverEl.contains(target) &&
          !(target instanceof Element && target.closest("mark.mdbook-hl"))
        ) {
          closePopover();
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (state.penMenuOpen) {
          closePenMenu();
        } else if (!popoverEl.classList.contains("is-hidden")) {
          closePopover();
        } else if (state.drawerOpen) {
          closeDrawer();
        } else if (!toolbarEl.classList.contains("is-hidden")) {
          closeToolbar();
        }
      }
    });

    window.addEventListener("resize", () => {
      closeToolbar();
      closePenMenu();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        state.lastHiddenAt = Date.now();
      } else if (
        state.syncConfig &&
        Date.now() - state.lastHiddenAt > VISIBILITY_SYNC_MIN_MS
      ) {
        syncNow({ silent: true });
      }
    });

    window.addEventListener("online", () => {
      if (state.syncConfig) syncNow({ silent: true });
    });

    /* ---------------------------------------------------------------- *
     * Initial render, Magic Link pairing & deep-link jump
     * ---------------------------------------------------------------- */

    syncPenUi();
    refreshAllViews();

    const hash = window.location.hash || "";
    if (hash.startsWith("#hl-sync=")) {
      const encoded = hash.slice("#hl-sync=".length);
      // Immediately clear sensitive payload from the address bar
      try {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      } catch (_) {
        // ignore
      }
      const decoded = decodeSyncPayload(encoded);
      if (decoded) {
        state.syncConfig = {
          token: decoded.token,
          gistId: decoded.gistId,
          lastSyncAt: 0,
        };
        saveSyncConfig(state.syncConfig);
        state.syncStatus = "syncing";
        updateBadgeAndDot();
        showToast("Đã nhận cấu hình đồng bộ — đang tải dữ liệu...");
        syncNow({ silent: false });
      } else {
        showToast("Link đồng bộ không hợp lệ");
      }
    } else {
      if (hash.startsWith("#hl=")) {
        const targetId = decodeURIComponent(hash.slice("#hl=".length));
        setTimeout(() => flashHighlight(targetId), 120);
      }
      if (state.syncConfig) {
        syncNow({ silent: true });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
