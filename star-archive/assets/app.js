(function () {
  const STORAGE_KEYS = {
    lang: "star-archive-lang",
    collection: "star-archive-collection-v1",
    tmdb: "star-archive-tmdb-config"
  };

  const i18n = {
    zh: {
      skipToMain: "跳至主要内容",
      brandSub: "通用馆藏",
      navMenu: "菜单",
      navSearch: "实时搜索",
      navCollection: "馆藏与搜集箱",
      navWorks: "代表作品",
      navGallery: "高清画廊",
      navAnalysis: "生涯分析",
      myBoxShort: "搜集箱",
      tmdbBtn: "TMDB 扩展",
      tmdbBtnActive: "TMDB 已启用",
      switchLabel: "EN",
      langAriaToEn: "切换到英文",
      langAriaToZh: "切换到中文",
      searchKicker: "混合架构 · 开箱即用 · 无需密钥",
      searchSourceHint: "Wikipedia · Wikidata · 可选 TMDB",
      stageTitle: "探索全球影人与明星档案",
      stageLead:
        "输入任意中外明星姓名即可实时生成结构化档案、代表作与高清画廊；一键收藏至本地搜集箱，或接入个人 TMDB API Key 解锁高清竖版海报与完整影视年表。",
      searchInputLabel: "输入中外明星姓名",
      searchSubmit: "实时搜集",
      quickTagsLabel: "热门直达：",
      curatedChipMark: "精选",
      shelfEyebrow: "COLLECTION SHELF",
      shelfHeading: "精选馆藏与我的搜集箱",
      tabCurated: "精选馆藏",
      tabMyBox: "我的搜集箱",
      emptyBoxTitle: "你的搜集箱还是空的",
      emptyBoxHint: "搜索任意中外明星，或点击下方「收藏到我的搜集箱」即可持久化保存在本地浏览器中。",
      removeFromBox: "移出搜集箱",
      loadingDefault: "正在从 Wikipedia 与 Wikidata 实时检索结构化档案...",
      loadingTmdb: "正在通过 TMDB 扩展检索高清影视与人物档案...",
      errorBadge: "检索提示",
      errorNotFoundTitle: "未检索到「{query}」的公开档案",
      errorNotFoundDesc: "请尝试使用更完整的中文或英文姓名，或切换热门明星标签、返回内置精选馆藏。",
      errorNetworkTitle: "实时检索暂时受限或网络异常",
      errorNetworkDesc: "无法连接到外部公开接口（Wikipedia / Wikidata / TMDB）。请检查网络后点击重试，或继续浏览本地精选馆藏。",
      retrySearch: "重试检索",
      backToCurated: "返回精选馆藏",
      statusSearching: "正在检索「{query}」...",
      statusFound: "已加载「{name}」档案（来源：{source}）",
      statusSaved: "已将「{name}」收藏到我的搜集箱",
      statusRemoved: "已将「{name}」从我的搜集箱移除",
      sourceCurated: "精选馆藏",
      sourceWiki: "Wikipedia & Wikidata",
      sourceTmdb: "TMDB 增强",
      saveToBox: "★ 收藏到我的搜集箱",
      savedInBox: "✓ 已在我的搜集箱（点击取消）",
      jumpToWorks: "浏览代表作",
      jumpToGallery: "高清画廊 ↓",
      bornLabel: "{year} 年生",
      statWorks: "收录代表作",
      statGallery: "高清画廊",
      statAwards: "公开荣誉",
      statSpan: "生涯跨度",
      worksEyebrow: "REPRESENTATIVE WORKS",
      worksHeading: "代表作品",
      worksCountTpl: "共收录 {shown} / {total} 项代表作",
      filterAll: "全部",
      filterFilm: "电影",
      filterTv: "剧集",
      sortLabel: "排序",
      sortYearDesc: "年份：从新到旧",
      sortYearAsc: "年份：从旧到新",
      sortRatingDesc: "评分：从高到低",
      typeFilm: "电影",
      typeTv: "剧集",
      rolePrefix: "角色：",
      viewDetails: "查看详情",
      emptyWorks: "当前筛选条件下暂无代表作条目。",
      galleryEyebrow: "VISUAL GALLERY",
      galleryHeading: "高清画廊与海报",
      galleryCountTpl: "共展示 {count} 张公开高清图源，点击任意图片可进入全屏灯箱",
      emptyGallery: "当前条目暂无公开高清图源。配置 TMDB API Key 可解锁更多高清竖版海报与人物写真。",
      analysisEyebrow: "CAREER & AWARDS",
      analysisHeading: "生涯脉络与人物分析",
      analysisLead: "梳理关键发展阶段、角色跨度与公开荣誉节点。",
      awardsHeading: "奖项与重要荣誉",
      emptyAwards: "暂无结构化奖项条目，可点击上方外部百科链接查阅完整获奖记录。",
      linkWikiZh: "中文维基 ↗",
      linkWikiEn: "English Wiki ↗",
      linkWikidata: "Wikidata ↗",
      linkImdb: "IMDb ↗",
      linkTmdb: "TMDB ↗",
      tmdbEyebrow: "OPTIONAL EXTENSION",
      tmdbTitle: "TMDB 高清影视扩展设置",
      tmdbDesc:
        "配置您自己的 TMDB v3 API Key 后，搜索明星将优先增强拉取高清竖版海报、剧照、完整影视作品年表、角色名与评分。所有密钥仅保存在当前浏览器的 localStorage 中，不会上传至任何第三方服务器。",
      tmdbKeyLabel: "TMDB API Key (v3)",
      tmdbBaseUrlLabel: "自定义 API Base URL（可选，用于代理）",
      tmdbBaseUrlHint: "留空则默认使用官方 https://api.themoviedb.org/3",
      showKey: "显示",
      hideKey: "隐藏",
      tmdbSave: "保存配置",
      tmdbClear: "清除配置",
      tmdbSavedMsg: "TMDB 配置已保存至本地浏览器，后续实时搜索将优先启用 TMDB 增强。",
      tmdbClearedMsg: "已清除本地 TMDB 配置，恢复默认 Wikipedia & Wikidata 模式。",
      tmdbInvalidUrl: "自定义 Base URL 格式无效，请使用 http:// 或 https:// 开头。",
      tmdbMissingKey: "请输入有效的 TMDB API Key，或点击「清除配置」恢复默认模式。",
      footerTagline: "通用明星与影视档案搜集站 · 混合馆藏 + Wikipedia/Wikidata 实时检索 + 可选 TMDB 高清扩展",
      footerLiuYifeiSite: "刘亦菲专题站 ↗",
      footerDisclaimer:
        "声明：本站为非商业性质的公开资料索引与学习展示工具。实时检索数据来自 Wikipedia、Wikidata 及用户可选配置的 TMDB 公开接口；图片版权归原权利方所有。用户配置的 TMDB 密钥与收藏列表仅存储于本地浏览器 localStorage。"
    },
    en: {
      skipToMain: "Skip to main content",
      brandSub: "GLOBAL",
      navMenu: "Menu",
      navSearch: "Live Search",
      navCollection: "Collection",
      navWorks: "Works",
      navGallery: "Gallery",
      navAnalysis: "Analysis",
      myBoxShort: "My Box",
      tmdbBtn: "TMDB Setup",
      tmdbBtnActive: "TMDB Active",
      switchLabel: "中",
      langAriaToEn: "Switch to English",
      langAriaToZh: "Switch to Chinese",
      searchKicker: "Hybrid Mode · Ready Out of the Box · No Key Required",
      searchSourceHint: "Wikipedia · Wikidata · Optional TMDB",
      stageTitle: "Discover Global Stars & Cinema Archives",
      stageLead:
        "Search any Chinese or international star for instant structured profiles, notable works, and high-res galleries. Save favorites locally or add your own TMDB API Key for HD posters and full credits.",
      searchInputLabel: "Search any celebrity by name",
      searchSubmit: "Search Live",
      quickTagsLabel: "Popular:",
      curatedChipMark: "Curated",
      shelfEyebrow: "COLLECTION SHELF",
      shelfHeading: "Curated Archive & My Collection Box",
      tabCurated: "Curated Archive",
      tabMyBox: "My Box",
      emptyBoxTitle: "Your Collection Box is empty",
      emptyBoxHint: "Search any star or click 'Save to My Box' below to persist profiles locally in your browser.",
      removeFromBox: "Remove from My Box",
      loadingDefault: "Fetching live structured profile from Wikipedia & Wikidata...",
      loadingTmdb: "Fetching HD cinema credits and portraits via TMDB...",
      errorBadge: "Search Notice",
      errorNotFoundTitle: "No public archive found for \"{query}\"",
      errorNotFoundDesc: "Try a full English or Chinese name, pick a popular tag above, or return to the Curated Archive.",
      errorNetworkTitle: "Live lookup unavailable or network error",
      errorNetworkDesc: "Could not reach external APIs (Wikipedia / Wikidata / TMDB). Check your connection and retry, or browse the local Curated Archive.",
      retrySearch: "Retry Search",
      backToCurated: "Back to Curated",
      statusSearching: "Searching for \"{query}\"...",
      statusFound: "Loaded profile for \"{name}\" (Source: {source})",
      statusSaved: "Saved \"{name}\" to My Collection Box",
      statusRemoved: "Removed \"{name}\" from My Collection Box",
      sourceCurated: "Curated Archive",
      sourceWiki: "Wikipedia & Wikidata",
      sourceTmdb: "TMDB Enhanced",
      saveToBox: "★ Save to My Box",
      savedInBox: "✓ Saved in My Box (Click to Remove)",
      jumpToWorks: "Explore Works",
      jumpToGallery: "HD Gallery ↓",
      bornLabel: "Born {year}",
      statWorks: "Archived Works",
      statGallery: "Gallery Stills",
      statAwards: "Awards",
      statSpan: "Career Span",
      worksEyebrow: "REPRESENTATIVE WORKS",
      worksHeading: "Representative Works",
      worksCountTpl: "Showing {shown} of {total} works",
      filterAll: "All",
      filterFilm: "Film",
      filterTv: "TV Series",
      sortLabel: "Sort",
      sortYearDesc: "Year: Newest First",
      sortYearAsc: "Year: Oldest First",
      sortRatingDesc: "Rating: Highest First",
      typeFilm: "Film",
      typeTv: "TV Series",
      rolePrefix: "Role: ",
      viewDetails: "Details",
      emptyWorks: "No works match the current filter.",
      galleryEyebrow: "VISUAL GALLERY",
      galleryHeading: "High-Res Gallery & Posters",
      galleryCountTpl: "{count} high-resolution public images — click any frame for full-screen lightbox",
      emptyGallery: "No public gallery images available yet. Configure an optional TMDB API Key for HD vertical posters and portraits.",
      analysisEyebrow: "CAREER & AWARDS",
      analysisHeading: "Career Arc & Persona Analysis",
      analysisLead: "Key career phases, creative range, and verified award milestones.",
      awardsHeading: "Awards & Honors",
      emptyAwards: "No structured awards indexed on this entry. Use the external encyclopedia links above for full records.",
      linkWikiZh: "Chinese Wiki ↗",
      linkWikiEn: "English Wiki ↗",
      linkWikidata: "Wikidata ↗",
      linkImdb: "IMDb ↗",
      linkTmdb: "TMDB ↗",
      tmdbEyebrow: "OPTIONAL EXTENSION",
      tmdbTitle: "TMDB High-Res Cinema Extension",
      tmdbDesc:
        "Add your personal TMDB v3 API Key to enhance live searches with HD vertical posters, portraits, full filmography, character names, and ratings. Stored exclusively in your browser's localStorage.",
      tmdbKeyLabel: "TMDB API Key (v3)",
      tmdbBaseUrlLabel: "Custom API Base URL (optional proxy)",
      tmdbBaseUrlHint: "Leave empty to use official https://api.themoviedb.org/3",
      showKey: "Show",
      hideKey: "Hide",
      tmdbSave: "Save Settings",
      tmdbClear: "Clear Settings",
      tmdbSavedMsg: "TMDB configuration saved locally. Live searches will now prioritize TMDB enhancement.",
      tmdbClearedMsg: "TMDB configuration cleared. Restored default Wikipedia & Wikidata mode.",
      tmdbInvalidUrl: "Invalid Base URL. Please start with http:// or https://.",
      tmdbMissingKey: "Please enter a TMDB API Key, or click Clear Settings to use default mode.",
      footerTagline: "Universal Celebrity & Cinema Archive · Curated Collection + Live Wikipedia/Wikidata + Optional TMDB",
      footerLiuYifeiSite: "Liu Yifei Archive ↗",
      footerDisclaimer:
        "Disclaimer: Non-commercial public information index. Live data is fetched from Wikipedia, Wikidata, and optional user-configured TMDB endpoints; image rights belong to original owners. TMDB keys and saved collections remain strictly in local browser storage."
    }
  };

  function safeReadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  const curatedList = Array.isArray(window.STAR_ARCHIVE_CURATED)
    ? window.STAR_ARCHIVE_CURATED
    : [];

  const savedLang = (() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.lang);
    } catch (_) {
      return null;
    }
  })();

  const state = {
    lang: savedLang === "en" ? "en" : "zh",
    shelfTab: "curated",
    savedStars: safeReadStorage(STORAGE_KEYS.collection, []),
    tmdbConfig: safeReadStorage(STORAGE_KEYS.tmdb, { apiKey: "", baseUrl: "" }),
    activeStar: curatedList[0] || null,
    worksType: "all",
    worksSort: "year-desc",
    viewStatus: "ready", // ready | loading | error
    lastQuery: "",
    errorKind: "", // not-found | network
    lightboxIndex: -1,
    activeGallery: [],
    activeWork: null,
    abortController: null
  };

  function t(key, vars) {
    const dict = i18n[state.lang] || i18n.zh;
    let out = dict[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replaceAll(`{${k}}`, String(v));
      }
    }
    return out;
  }

  function pickBi(zhVal, enVal) {
    if (state.lang === "en") return enVal || zhVal || "";
    return zhVal || enVal || "";
  }

  function escapeSvgText(raw) {
    return String(raw || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildFallbackSvgDataUri(label) {
    const initial = String(label || "SA").trim().slice(0, 2).toUpperCase();
    const safeInitial = escapeSvgText(initial);
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#1e2952"/><stop offset="55%" stop-color="#3b49df"/><stop offset="100%" stop-color="#c81e64"/>` +
      `</linearGradient></defs>` +
      `<rect width="400" height="600" fill="url(#g)"/>` +
      `<rect x="24" y="24" width="352" height="552" rx="14" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>` +
      `<text x="200" y="320" text-anchor="middle" fill="#ffffff" font-family="Georgia,serif" font-size="112" font-weight="700" opacity="0.92">${safeInitial}</text>` +
      `</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function wrapPosterTitleLines(title) {
    const clean = String(title || "Untitled").trim();
    if (!clean) return ["Untitled"];
    const hasCjk = /[\u4e00-\u9fff]/.test(clean);
    const maxCharsPerLine = hasCjk ? 8 : 14;
    const lines = [];

    if (hasCjk) {
      for (let i = 0; i < clean.length && lines.length < 3; i += maxCharsPerLine) {
        let chunk = clean.slice(i, i + maxCharsPerLine);
        if (lines.length === 2 && i + maxCharsPerLine < clean.length) {
          chunk = `${chunk.slice(0, maxCharsPerLine - 1)}…`;
        }
        lines.push(chunk);
      }
      return lines;
    }

    const words = clean.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxCharsPerLine) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word.slice(0, maxCharsPerLine);
        if (lines.length >= 2) break;
      }
    }
    if (current && lines.length < 3) lines.push(current);
    return lines.length ? lines : [clean.slice(0, maxCharsPerLine)];
  }

  function buildWorkFallbackSvgDataUri(work) {
    const palettes = [
      ["#141b38", "#2d3b9e", "#8b2252"],
      ["#1b1430", "#4c2c85", "#b8326a"],
      ["#0f2433", "#1d5472", "#3b49df"],
      ["#24162b", "#642654", "#c81e64"],
      ["#13222e", "#1e4b52", "#2b36c4"]
    ];
    const title = pickBi(work?.titleZh, work?.titleEn) || "Untitled";
    const role = pickBi(work?.roleZh, work?.roleEn);
    const genre = pickBi(work?.genreZh, work?.genreEn) || (work?.type === "tv" ? t("typeTv") : t("typeFilm"));
    const yearStr = work?.year ? String(work.year) : "ARCHIVE";
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
    }
    const [c0, c1, c2] = palettes[hash % palettes.length];
    const lines = wrapPosterTitleLines(title);
    const fontSize = lines.some((l) => l.length > 10) ? 34 : 42;
    const startY = lines.length === 1 ? 306 : lines.length === 2 ? 282 : 262;
    const titleTspans = lines
      .map(
        (line, idx) =>
          `<text x="200" y="${startY + idx * (fontSize + 14)}" text-anchor="middle" fill="#ffffff" font-family="Georgia,'Noto Serif SC',serif" font-size="${fontSize}" font-weight="700" letter-spacing="1">${escapeSvgText(line)}</text>`
      )
      .join("");

    const eyebrow = escapeSvgText(`${yearStr}  ·  ${genre.toUpperCase()}`);
    const roleLine = role
      ? `<text x="200" y="492" text-anchor="middle" fill="rgba(255,255,255,0.82)" font-family="'Plus Jakarta Sans','Noto Sans SC',sans-serif" font-size="18" font-weight="500">${escapeSvgText(`${t("rolePrefix")}${role.slice(0, 18)}`)}</text>`
      : "";

    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 533">` +
      `<defs>` +
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="${c0}"/><stop offset="56%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>` +
      `</linearGradient>` +
      `<radialGradient id="glow" cx="80%" cy="18%" r="65%">` +
      `<stop offset="0%" stop-color="rgba(255,255,255,0.18)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/>` +
      `</radialGradient>` +
      `</defs>` +
      `<rect width="400" height="533" fill="url(#bg)"/>` +
      `<rect width="400" height="533" fill="url(#glow)"/>` +
      `<rect x="22" y="22" width="356" height="489" rx="14" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>` +
      `<line x1="120" y1="112" x2="280" y2="112" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>` +
      `<text x="200" y="88" text-anchor="middle" fill="rgba(255,255,255,0.78)" font-family="'Plus Jakarta Sans','Noto Sans SC',sans-serif" font-size="14" font-weight="700" letter-spacing="2.5">${eyebrow}</text>` +
      titleTspans +
      `<line x1="150" y1="452" x2="250" y2="452" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>` +
      roleLine +
      `</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function applySafeImage(imgEl, rawUrl, altText, fallbackLabel) {
    const fallbackUri = buildFallbackSvgDataUri(fallbackLabel || altText);
    const cleanUrl = window.StarArchiveAPI.sanitizeUrl(rawUrl);
    imgEl.alt = altText || "";
    imgEl.referrerPolicy = "no-referrer";
    imgEl.dataset.fallbackApplied = "false";
    imgEl.onerror = () => {
      if (imgEl.dataset.fallbackApplied === "true") return;
      imgEl.dataset.fallbackApplied = "true";
      imgEl.src = fallbackUri;
    };
    imgEl.src = cleanUrl || fallbackUri;
  }

  function applySafeWorkImage(imgEl, work, altText) {
    const fallbackUri = buildWorkFallbackSvgDataUri(work);
    const cleanUrl = window.StarArchiveAPI.sanitizeUrl(work?.poster || "");
    imgEl.alt = altText || "";
    imgEl.referrerPolicy = "no-referrer";
    imgEl.dataset.fallbackApplied = cleanUrl ? "false" : "true";
    imgEl.onerror = () => {
      if (imgEl.dataset.fallbackApplied === "true") return;
      imgEl.dataset.fallbackApplied = "true";
      imgEl.src = fallbackUri;
    };
    imgEl.src = cleanUrl || fallbackUri;
  }

  function el(tag, props, children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === "className") {
          node.className = v;
        } else if (k === "textContent") {
          node.textContent = String(v);
        } else if (k === "dataset") {
          for (const [dk, dv] of Object.entries(v)) {
            node.dataset[dk] = String(dv);
          }
        } else if (k.startsWith("on") && typeof v === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (children) {
      const list = Array.isArray(children) ? children : [children];
      for (const child of list) {
        if (child == null || child === false) continue;
        if (typeof child === "string" || typeof child === "number") {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  function getSourceLabel(sourceType) {
    if (sourceType === "tmdb") return t("sourceTmdb");
    if (sourceType === "wiki") return t("sourceWiki");
    return t("sourceCurated");
  }

  function getSourceClass(sourceType) {
    if (sourceType === "tmdb") return "source-tmdb";
    if (sourceType === "wiki") return "source-wiki";
    return "source-curated";
  }

  function isStarSaved(starId) {
    return state.savedStars.some((s) => s.id === starId);
  }

  function saveCurrentStarToBox() {
    const star = state.activeStar;
    if (!star) return;
    const name = pickBi(star.nameZh, star.nameEn);
    if (isStarSaved(star.id)) {
      state.savedStars = state.savedStars.filter((s) => s.id !== star.id);
      setSearchStatus(t("statusRemoved", { name }));
    } else {
      state.savedStars = [star, ...state.savedStars.filter((s) => s.id !== star.id)];
      setSearchStatus(t("statusSaved", { name }));
    }
    safeWriteStorage(STORAGE_KEYS.collection, state.savedStars);
    updateBoxCounters();
    renderFavoriteButton();
    renderCollectionShelf();
  }

  function removeSavedStar(starId) {
    const target = state.savedStars.find((s) => s.id === starId);
    state.savedStars = state.savedStars.filter((s) => s.id !== starId);
    safeWriteStorage(STORAGE_KEYS.collection, state.savedStars);
    if (target) {
      setSearchStatus(t("statusRemoved", { name: pickBi(target.nameZh, target.nameEn) }));
    }
    updateBoxCounters();
    renderFavoriteButton();
    renderCollectionShelf();
  }

  function setSearchStatus(message) {
    const region = document.querySelector("#search-status-region");
    if (region) region.textContent = message || "";
  }

  function updateBoxCounters() {
    const topBadge = document.querySelector("#my-box-count-badge");
    const tabBadge = document.querySelector("#mybox-tab-count");
    const curatedBadge = document.querySelector("#curated-tab-count");
    if (topBadge) topBadge.textContent = String(state.savedStars.length);
    if (tabBadge) tabBadge.textContent = String(state.savedStars.length);
    if (curatedBadge) curatedBadge.textContent = String(curatedList.length);
  }

  function updateTmdbIndicator() {
    const btn = document.querySelector("#tmdb-open-btn");
    const label = document.querySelector("#tmdb-btn-label");
    const configured = Boolean(state.tmdbConfig?.apiKey && state.tmdbConfig.apiKey.trim());
    if (btn) btn.classList.toggle("is-configured", configured);
    if (label) label.textContent = configured ? t("tmdbBtnActive") : t("tmdbBtn");
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      node.textContent = t(key);
    });

    document.querySelectorAll("[data-aria-label-zh][data-aria-label-en]").forEach((node) => {
      node.setAttribute(
        "aria-label",
        state.lang === "zh"
          ? node.getAttribute("data-aria-label-zh")
          : node.getAttribute("data-aria-label-en")
      );
    });

    document.querySelectorAll("[data-placeholder-zh][data-placeholder-en]").forEach((node) => {
      node.setAttribute(
        "placeholder",
        state.lang === "zh"
          ? node.getAttribute("data-placeholder-zh")
          : node.getAttribute("data-placeholder-en")
      );
    });

    const langBtn = document.querySelector("#lang-switch");
    if (langBtn) {
      langBtn.textContent = t("switchLabel");
      langBtn.setAttribute("aria-pressed", state.lang === "en" ? "true" : "false");
      langBtn.setAttribute(
        "aria-label",
        state.lang === "zh" ? t("langAriaToEn") : t("langAriaToZh")
      );
    }

    updateTmdbIndicator();

    const header = document.querySelector(".topbar");
    if (header && typeof header.syncNavbar === "function") {
      header.syncNavbar();
    }
  }

  function renderQuickTags() {
    const bar = document.querySelector("#quick-tags-bar");
    if (!bar) return;
    const tags = Array.isArray(window.STAR_ARCHIVE_QUICK_TAGS)
      ? window.STAR_ARCHIVE_QUICK_TAGS
      : [];

    const nodes = tags.map((tag) => {
      const label = state.lang === "en" ? tag.queryEn : tag.queryZh;
      const children = [label];
      if (tag.curatedId) {
        children.push(
          el("span", { className: "quick-chip-badge", textContent: t("curatedChipMark") })
        );
      }
      return el(
        "button",
        {
          type: "button",
          className: "quick-chip",
          onClick: () => {
            const input = document.querySelector("#star-search-input");
            const clearBtn = document.querySelector("#star-search-clear");
            if (input) input.value = label;
            if (clearBtn) clearBtn.hidden = false;

            const hasTmdb = Boolean(state.tmdbConfig?.apiKey?.trim());
            if (tag.curatedId && !hasTmdb) {
              const found = curatedList.find((c) => c.id === tag.curatedId);
              if (found) {
                selectStarProfile(found);
                setSearchStatus(
                  t("statusFound", {
                    name: pickBi(found.nameZh, found.nameEn),
                    source: getSourceLabel(found.sourceType)
                  })
                );
                return;
              }
            }
            runLiveSearch(label);
          }
        },
        children
      );
    });

    bar.replaceChildren(...nodes);
  }

  function renderCollectionShelf() {
    const grid = document.querySelector("#collection-grid");
    const tabCurated = document.querySelector("#tab-curated");
    const tabMyBox = document.querySelector("#tab-mybox");
    if (!grid) return;

    const isMyBox = state.shelfTab === "mybox";
    if (tabCurated) {
      tabCurated.classList.toggle("is-active", !isMyBox);
      tabCurated.setAttribute("aria-selected", isMyBox ? "false" : "true");
    }
    if (tabMyBox) {
      tabMyBox.classList.toggle("is-active", isMyBox);
      tabMyBox.setAttribute("aria-selected", isMyBox ? "true" : "false");
    }
    grid.setAttribute("aria-labelledby", isMyBox ? "tab-mybox" : "tab-curated");

    const list = isMyBox ? state.savedStars : curatedList;
    if (!list.length) {
      grid.replaceChildren(
        el("div", { className: "empty-box-card" }, [
          el("p", { className: "empty-box-title", textContent: t("emptyBoxTitle") }),
          el("p", { className: "empty-box-hint", textContent: t("emptyBoxHint") })
        ])
      );
      return;
    }

    const cards = list.map((star) => {
      const name = pickBi(star.nameZh, star.nameEn);
      const occ = (state.lang === "en" ? star.occupationEn : star.occupationZh) || [];
      const subText = [occ[0], star.birthYear].filter(Boolean).join(" · ") || star.spanLabel || "";
      const isActive = state.activeStar && state.activeStar.id === star.id && state.viewStatus === "ready";

      const avatar = el("img", { className: "collection-avatar", width: "52", height: "64", loading: "lazy" });
      applySafeImage(avatar, star.portrait, name, name);

      const mainBtn = el(
        "button",
        {
          type: "button",
          className: "collection-card-btn",
          onClick: () => {
            selectStarProfile(star);
            setSearchStatus(
              t("statusFound", { name, source: getSourceLabel(star.sourceType) })
            );
          }
        },
        [
          avatar,
          el("div", { className: "collection-meta" }, [
            el("p", { className: "collection-name", textContent: name }),
            el("p", { className: "collection-sub", textContent: subText }),
            el("span", {
              className: `source-badge is-mini ${getSourceClass(star.sourceType)}`,
              textContent: getSourceLabel(star.sourceType)
            })
          ])
        ]
      );

      const cardChildren = [mainBtn];
      if (isMyBox) {
        cardChildren.push(
          el("button", {
            type: "button",
            className: "collection-remove-btn",
            "aria-label": `${t("removeFromBox")}: ${name}`,
            title: t("removeFromBox"),
            textContent: "×",
            onClick: (event) => {
              event.stopPropagation();
              removeSavedStar(star.id);
            }
          })
        );
      }

      return el(
        "article",
        {
          className: isActive ? "collection-card is-active" : "collection-card",
          dataset: { starId: star.id }
        },
        cardChildren
      );
    });

    grid.replaceChildren(...cards);
  }

  function renderViewVisibility() {
    const loadingEl = document.querySelector("#profile-loading");
    const errorEl = document.querySelector("#profile-error");
    const profileEl = document.querySelector("#star-profile");

    if (loadingEl) loadingEl.hidden = state.viewStatus !== "loading";
    if (errorEl) errorEl.hidden = state.viewStatus !== "error";
    if (profileEl) profileEl.hidden = state.viewStatus !== "ready" || !state.activeStar;
  }

  function renderFavoriteButton() {
    const btn = document.querySelector("#favorite-toggle-btn");
    if (!btn || !state.activeStar) return;
    const saved = isStarSaved(state.activeStar.id);
    btn.classList.toggle("is-saved", saved);
    btn.setAttribute("aria-pressed", saved ? "true" : "false");
    btn.textContent = saved ? t("savedInBox") : t("saveToBox");
  }

  function renderProfileHero(star) {
    const name = pickBi(star.nameZh, star.nameEn);
    const roman = pickBi(star.romanZh, star.romanEn);
    const bio = pickBi(star.bioZh, star.bioEn);

    const sourceBadge = document.querySelector("#star-source-badge");
    if (sourceBadge) {
      sourceBadge.className = `source-badge ${getSourceClass(star.sourceType)}`;
      sourceBadge.textContent = getSourceLabel(star.sourceType);
    }

    const lifespanBadge = document.querySelector("#star-lifespan-badge");
    if (lifespanBadge) {
      if (star.spanLabel) {
        lifespanBadge.hidden = false;
        lifespanBadge.textContent = star.spanLabel;
      } else {
        lifespanBadge.hidden = true;
      }
    }

    const nameEl = document.querySelector("#star-hero-name");
    if (nameEl) nameEl.textContent = name;

    const romanEl = document.querySelector("#star-hero-roman");
    if (romanEl) romanEl.textContent = roman;

    const bioEl = document.querySelector("#star-hero-bio");
    if (bioEl) bioEl.textContent = bio;

    const metaPillsEl = document.querySelector("#star-meta-pills");
    if (metaPillsEl) {
      const occs = (state.lang === "en" ? star.occupationEn : star.occupationZh) || [];
      const nat = pickBi(star.nationalityZh, star.nationalityEn);
      const pills = [];
      occs.slice(0, 3).forEach((o) => {
        pills.push(el("span", { className: "meta-pill", textContent: o }));
      });
      if (nat) pills.push(el("span", { className: "meta-pill", textContent: nat }));
      if (star.birthYear) {
        pills.push(
          el("span", {
            className: "meta-pill",
            textContent: t("bornLabel", { year: star.birthYear })
          })
        );
      }
      metaPillsEl.replaceChildren(...pills);
    }

    renderFavoriteButton();

    const extLinksEl = document.querySelector("#star-external-links");
    if (extLinksEl) {
      const links = star.externalLinks || {};
      const defs = [
        { key: "wikiZh", label: t("linkWikiZh") },
        { key: "wikiEn", label: t("linkWikiEn") },
        { key: "wikidata", label: t("linkWikidata") },
        { key: "imdb", label: t("linkImdb") },
        { key: "tmdb", label: t("linkTmdb") }
      ];
      const nodes = [];
      for (const def of defs) {
        const href = window.StarArchiveAPI.sanitizeUrl(links[def.key] || "");
        if (href) {
          nodes.push(
            el("a", {
              className: "ext-link-pill",
              href,
              target: "_blank",
              rel: "noopener noreferrer",
              textContent: def.label
            })
          );
        }
      }
      extLinksEl.replaceChildren(...nodes);
    }

    const statsEl = document.querySelector("#star-hero-stats");
    if (statsEl) {
      const stats = [
        { value: String((star.works || []).length), label: t("statWorks") },
        { value: String((star.gallery || []).length), label: t("statGallery") },
        { value: String((star.awards || []).length || star.spanLabel || "—"), label: (star.awards || []).length ? t("statAwards") : t("statSpan") }
      ];
      statsEl.replaceChildren(
        ...stats.map((s) =>
          el("div", { className: "hero-stat" }, [
            el("span", { className: "hero-stat-value", textContent: s.value }),
            el("span", { className: "hero-stat-label", textContent: s.label })
          ])
        )
      );
    }

    const heroImg = document.querySelector("#star-hero-img");
    if (heroImg) {
      applySafeImage(heroImg, star.portrait, name, name);
    }

    const posterTag = document.querySelector("#star-poster-tag");
    if (posterTag) {
      posterTag.textContent = pickBi(star.spotlightTagZh, star.spotlightTagEn) || getSourceLabel(star.sourceType);
    }

    const posterEyebrow = document.querySelector("#star-poster-eyebrow");
    if (posterEyebrow) {
      posterEyebrow.textContent = pickBi(star.spotlightEyebrowZh, star.spotlightEyebrowEn);
    }

    const posterTitle = document.querySelector("#star-poster-title");
    if (posterTitle) {
      posterTitle.textContent = pickBi(star.spotlightTitleZh, star.spotlightTitleEn) || name;
    }

    const posterMeta = document.querySelector("#star-poster-meta");
    if (posterMeta) {
      posterMeta.textContent = pickBi(star.spotlightMetaZh, star.spotlightMetaEn);
    }
  }

  function renderWorksFilterBar() {
    const bar = document.querySelector("#works-type-filter");
    if (!bar) return;
    const defs = [
      { key: "all", label: t("filterAll") },
      { key: "film", label: t("filterFilm") },
      { key: "tv", label: t("filterTv") }
    ];
    bar.replaceChildren(
      ...defs.map((d) => {
        const active = state.worksType === d.key;
        return el("button", {
          type: "button",
          className: active ? "filter-btn is-active" : "filter-btn",
          "aria-pressed": active ? "true" : "false",
          textContent: d.label,
          onClick: () => {
            state.worksType = d.key;
            renderWorksFilterBar();
            if (state.activeStar) renderProfileWorks(state.activeStar);
          }
        });
      })
    );
  }

  function sortWorksList(works) {
    if (state.worksSort === "year-asc") {
      return works.toSorted((a, b) => (a.year || 9999) - (b.year || 9999));
    }
    if (state.worksSort === "rating-desc") {
      return works.toSorted((a, b) => {
        const ra = typeof a.rating === "number" ? a.rating : -1;
        const rb = typeof b.rating === "number" ? b.rating : -1;
        if (rb !== ra) return rb - ra;
        return (b.year || 0) - (a.year || 0);
      });
    }
    return works.toSorted((a, b) => (b.year || 0) - (a.year || 0));
  }

  function renderProfileWorks(star) {
    const grid = document.querySelector("#works-grid");
    const countLabel = document.querySelector("#works-count-label");
    if (!grid) return;

    const allWorks = Array.isArray(star.works) ? star.works : [];
    const filtered = allWorks.filter(
      (w) => state.worksType === "all" || w.type === state.worksType
    );
    const sorted = sortWorksList(filtered);

    if (countLabel) {
      countLabel.textContent = t("worksCountTpl", {
        shown: sorted.length,
        total: allWorks.length
      });
    }

    if (!sorted.length) {
      grid.replaceChildren(
        el("div", { className: "empty-box-card" }, [
          el("p", { className: "empty-box-hint", textContent: t("emptyWorks") })
        ])
      );
      return;
    }

    const cards = sorted.map((work) => {
      const title = pickBi(work.titleZh, work.titleEn);
      const role = pickBi(work.roleZh, work.roleEn);
      const genre = pickBi(work.genreZh, work.genreEn);
      const summary = pickBi(work.summaryZh, work.summaryEn);
      const tags = (state.lang === "en" ? work.tagsEn : work.tagsZh) || [];

      const img = el("img", { width: "600", height: "800", loading: "lazy", decoding: "async" });
      applySafeWorkImage(img, work, title);

      const mediaChildren = [img];
      if (typeof work.rating === "number") {
        mediaChildren.push(
          el("span", { className: "rating-pill", textContent: `★ ${work.rating.toFixed(1)}` })
        );
      }

      const badges = [];
      if (work.year) badges.push(el("span", { className: "badge", textContent: String(work.year) }));
      badges.push(
        el("span", {
          className: "badge",
          textContent: work.type === "tv" ? t("typeTv") : t("typeFilm")
        })
      );
      if (genre) badges.push(el("span", { className: "badge badge-subtle", textContent: genre }));

      const detailBtn = el("button", {
        type: "button",
        className: "work-detail-btn",
        textContent: t("viewDetails"),
        onClick: (event) => {
          event.stopPropagation();
          openWorkModal(work, detailBtn);
        }
      });

      const contentChildren = [
        el("div", { className: "badge-row" }, badges),
        el("h3", { className: "work-title", textContent: title }),
        role ? el("p", { className: "work-role", textContent: `${t("rolePrefix")}${role}` }) : null,
        el("p", { className: "work-summary", textContent: summary }),
        tags.length
          ? el(
              "div",
              { className: "tag-list" },
              tags.slice(0, 3).map((tg) => el("span", { className: "tag-chip", textContent: tg }))
            )
          : null,
        el("div", { className: "card-footer-row" }, [
          el("span", { className: "collection-sub", textContent: work.year ? String(work.year) : "" }),
          detailBtn
        ])
      ];

      return el(
        "article",
        {
          className: "work-card",
          onClick: (event) => {
            if (event.target.closest("a") || event.target.closest("button")) return;
            openWorkModal(work, detailBtn);
          }
        },
        [
          el("div", { className: "work-card-media" }, mediaChildren),
          el("div", { className: "work-content" }, contentChildren)
        ]
      );
    });

    grid.replaceChildren(...cards);
  }

  function renderProfileGallery(star) {
    const grid = document.querySelector("#gallery-grid");
    const countLabel = document.querySelector("#gallery-count-label");
    if (!grid) return;

    const items = Array.isArray(star.gallery) ? star.gallery : [];
    state.activeGallery = items;

    if (countLabel) {
      countLabel.textContent = items.length
        ? t("galleryCountTpl", { count: items.length })
        : t("emptyGallery");
    }

    if (!items.length) {
      grid.replaceChildren(
        el("div", { className: "empty-box-card" }, [
          el("p", { className: "empty-box-hint", textContent: t("emptyGallery") })
        ])
      );
      return;
    }

    const nodes = items.map((item, idx) => {
      const title = pickBi(item.titleZh, item.titleEn);
      const meta = pickBi(item.metaZh, item.metaEn);
      const img = el("img", {
        className: "gallery-thumb",
        width: "600",
        height: "900",
        loading: "lazy",
        decoding: "async"
      });
      applySafeImage(img, item.url, title, title);

      const btn = el(
        "button",
        {
          type: "button",
          className: "gallery-item",
          onClick: () => openLightbox(idx, btn)
        },
        [
          img,
          el("div", { className: "gallery-meta" }, [
            el("p", { className: "gallery-item-title", textContent: title }),
            el("p", { className: "gallery-item-sub", textContent: meta })
          ])
        ]
      );
      return btn;
    });

    grid.replaceChildren(...nodes);
  }

  function renderProfileAnalysis(star) {
    const erasGrid = document.querySelector("#analysis-eras-grid");
    const awardsList = document.querySelector("#analysis-awards-list");

    if (erasGrid) {
      const eras = Array.isArray(star.careerEras) ? star.careerEras : [];
      erasGrid.replaceChildren(
        ...eras.map((era, idx) =>
          el("article", { className: "bento-card" }, [
            el("div", { className: "bento-top" }, [
              el("span", { className: "bento-num", textContent: era.num || `0${idx + 1}` }),
              el("span", { className: "bento-span", textContent: era.span || "" })
            ]),
            el("h3", { textContent: pickBi(era.titleZh, era.titleEn) }),
            el("p", { textContent: pickBi(era.summaryZh, era.summaryEn) })
          ])
        )
      );
    }

    if (awardsList) {
      const awards = Array.isArray(star.awards) ? star.awards : [];
      if (!awards.length) {
        awardsList.replaceChildren(
          el("li", { className: "award-row" }, [
            el("span", { className: "award-title", textContent: t("emptyAwards") })
          ])
        );
      } else {
        awardsList.replaceChildren(
          ...awards.map((aw) =>
            el("li", { className: "award-row" }, [
              el("span", { className: "award-year", textContent: String(aw.year || "—") }),
              el("span", {
                className: "award-status",
                textContent: pickBi(aw.statusZh, aw.statusEn)
              }),
              el("span", {
                className: "award-title",
                textContent: pickBi(aw.titleZh, aw.titleEn)
              })
            ])
          )
        );
      }
    }
  }

  function renderActiveProfile() {
    renderViewVisibility();
    if (state.viewStatus !== "ready" || !state.activeStar) return;
    renderProfileHero(state.activeStar);
    renderWorksFilterBar();
    renderProfileWorks(state.activeStar);
    renderProfileGallery(state.activeStar);
    renderProfileAnalysis(state.activeStar);
  }

  function selectStarProfile(star) {
    if (!star) return;
    state.activeStar = star;
    state.worksType = "all";
    state.viewStatus = "ready";
    renderCollectionShelf();
    renderActiveProfile();
  }

  function showErrorState(kind, query) {
    state.viewStatus = "error";
    state.errorKind = kind;
    state.lastQuery = query;
    renderViewVisibility();

    const titleEl = document.querySelector("#profile-error-title");
    const descEl = document.querySelector("#profile-error-desc");
    if (kind === "not-found") {
      if (titleEl) titleEl.textContent = t("errorNotFoundTitle", { query });
      if (descEl) descEl.textContent = t("errorNotFoundDesc");
      setSearchStatus(t("errorNotFoundTitle", { query }));
    } else {
      if (titleEl) titleEl.textContent = t("errorNetworkTitle");
      if (descEl) descEl.textContent = t("errorNetworkDesc");
      setSearchStatus(t("errorNetworkTitle"));
    }
  }

  async function runLiveSearch(rawQuery) {
    const query = String(rawQuery || "").trim();
    if (!query) return;

    if (state.abortController) {
      state.abortController.abort();
    }
    const controller = new AbortController();
    state.abortController = controller;
    state.lastQuery = query;
    state.viewStatus = "loading";
    renderViewVisibility();

    const hasTmdb = Boolean(state.tmdbConfig?.apiKey?.trim());
    const loadingText = document.querySelector("#loading-status-text");
    if (loadingText) {
      loadingText.textContent = hasTmdb ? t("loadingTmdb") : t("loadingDefault");
    }
    setSearchStatus(t("statusSearching", { query }));

    try {
      const profile = await window.StarArchiveAPI.searchStar(query, {
        lang: state.lang,
        tmdbConfig: state.tmdbConfig,
        signal: controller.signal
      });
      if (controller.signal.aborted) return;

      if (!profile) {
        showErrorState("not-found", query);
        return;
      }

      selectStarProfile(profile);
      setSearchStatus(
        t("statusFound", {
          name: pickBi(profile.nameZh, profile.nameEn),
          source: getSourceLabel(profile.sourceType)
        })
      );
    } catch (err) {
      if (err && err.name === "AbortError") return;
      showErrorState("network", query);
    }
  }

  /* Native <dialog closedby="any"> + Safari light-dismiss fallback */
  function attachLightDismissFallback(dialog) {
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
      }
    });
  }

  /* Lightbox Dialog */
  function renderLightboxSlide() {
    const item = state.activeGallery[state.lightboxIndex];
    if (!item) return;

    const counter = document.querySelector("#lightbox-counter");
    const img = document.querySelector("#lightbox-img");
    const titleEl = document.querySelector("#lightbox-title");
    const metaEl = document.querySelector("#lightbox-meta");
    const descEl = document.querySelector("#lightbox-desc");
    const prevBtn = document.querySelector("#lightbox-prev");
    const nextBtn = document.querySelector("#lightbox-next");

    const title = pickBi(item.titleZh, item.titleEn);
    if (counter) counter.textContent = `${state.lightboxIndex + 1} / ${state.activeGallery.length}`;
    if (img) applySafeImage(img, item.originalUrl || item.url, title, title);
    if (titleEl) titleEl.textContent = title;
    if (metaEl) metaEl.textContent = pickBi(item.metaZh, item.metaEn);
    if (descEl) descEl.textContent = pickBi(item.captionZh, item.captionEn);
    if (prevBtn) prevBtn.disabled = state.lightboxIndex <= 0;
    if (nextBtn) nextBtn.disabled = state.lightboxIndex >= state.activeGallery.length - 1;
  }

  function openLightbox(index, triggerEl) {
    const dialog = document.querySelector("#lightbox-dialog");
    if (!dialog || !state.activeGallery.length) return;
    if (triggerEl && typeof triggerEl.focus === "function") {
      triggerEl.focus({ preventScroll: true });
    }
    state.lightboxIndex = Math.max(0, Math.min(index, state.activeGallery.length - 1));
    renderLightboxSlide();
    if (!dialog.open) dialog.showModal();
  }

  /* Work Detail Dialog */
  function renderWorkModal(work) {
    const body = document.querySelector("#work-modal-body");
    if (!body || !work) return;

    const title = pickBi(work.titleZh, work.titleEn);
    const altTitle = state.lang === "en" ? work.titleZh : work.titleEn;
    const role = pickBi(work.roleZh, work.roleEn);
    const genre = pickBi(work.genreZh, work.genreEn);
    const synopsis = pickBi(work.synopsisZh || work.summaryZh, work.synopsisEn || work.summaryEn);
    const tags = (state.lang === "en" ? work.tagsEn : work.tagsZh) || [];

    const posterImg = el("img", { width: "400", height: "533" });
    applySafeWorkImage(posterImg, work, title);

    const badges = [];
    if (work.year) badges.push(el("span", { className: "badge", textContent: String(work.year) }));
    badges.push(
      el("span", { className: "badge", textContent: work.type === "tv" ? t("typeTv") : t("typeFilm") })
    );
    if (genre) badges.push(el("span", { className: "badge badge-subtle", textContent: genre }));
    if (typeof work.rating === "number") {
      badges.push(el("span", { className: "badge", textContent: `★ ${work.rating.toFixed(1)}` }));
    }

    const linkNodes = [];
    const links = work.links || {};
    for (const [k, rawUrl] of Object.entries(links)) {
      const clean = window.StarArchiveAPI.sanitizeUrl(rawUrl);
      if (clean) {
        linkNodes.push(
          el("a", {
            className: "ext-link-pill",
            href: clean,
            target: "_blank",
            rel: "noopener noreferrer",
            textContent: `${k.toUpperCase()} ↗`
          })
        );
      }
    }

    body.replaceChildren(
      el("div", { className: "work-modal-grid" }, [
        el("div", { className: "work-modal-poster" }, [posterImg]),
        el("div", { className: "work-modal-info" }, [
          el("div", { className: "badge-row" }, badges),
          el("h2", { id: "work-modal-title", className: "work-modal-title", textContent: title }),
          altTitle && altTitle !== title
            ? el("p", { className: "work-modal-alttitle", textContent: altTitle })
            : null,
          role ? el("p", { className: "work-modal-role", textContent: `${t("rolePrefix")}${role}` }) : null,
          el("p", { className: "work-modal-synopsis", textContent: synopsis }),
          tags.length
            ? el(
                "div",
                { className: "tag-list" },
                tags.map((tg) => el("span", { className: "tag-chip", textContent: tg }))
              )
            : null,
          linkNodes.length ? el("div", { className: "external-link-bar" }, linkNodes) : null
        ])
      ])
    );
  }

  function openWorkModal(work, triggerEl) {
    const dialog = document.querySelector("#work-modal");
    if (!dialog || !work) return;
    if (triggerEl && typeof triggerEl.focus === "function") {
      triggerEl.focus({ preventScroll: true });
    }
    state.activeWork = work;
    renderWorkModal(work);
    if (!dialog.open) dialog.showModal();
  }

  /* TMDB Settings Dialog */
  function openTmdbDialog() {
    const dialog = document.querySelector("#tmdb-dialog");
    const keyInput = document.querySelector("#tmdb-api-key-input");
    const baseInput = document.querySelector("#tmdb-base-url-input");
    const feedback = document.querySelector("#tmdb-form-feedback");
    if (!dialog) return;

    if (keyInput) {
      keyInput.value = state.tmdbConfig?.apiKey || "";
      keyInput.type = "password";
    }
    const visBtn = document.querySelector("#tmdb-toggle-key-vis");
    if (visBtn) visBtn.textContent = t("showKey");
    if (baseInput) baseInput.value = state.tmdbConfig?.baseUrl || "";
    if (feedback) {
      feedback.textContent = "";
      feedback.classList.remove("is-error");
    }
    if (!dialog.open) dialog.showModal();
  }

  /* Responsive Popover Navbar (Modern Web Guidance) */
  function ensurePopoverPolyfill() {
    if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
      import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
    }
  }

  function setupResponsiveNavbar() {
    const header = document.querySelector(".topbar");
    const inner = document.querySelector(".topbar-inner");
    const menu = document.querySelector("#site-menu");
    if (!header || !inner || !menu) return;

    let lastWidth = 0;
    let rafId = 0;

    const measure = () => {
      const wasOpen = !header.classList.contains("is-wide") && menu.matches(":popover-open");
      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      menu.removeAttribute("popover");

      const fits = inner.scrollWidth <= inner.clientWidth + 1;
      if (fits) {
        header.classList.add("is-wide");
        menu.removeAttribute("popover");
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen && typeof menu.showPopover === "function") {
          try {
            menu.showPopover();
          } catch (_) {}
        }
      }

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
        rafId = 0;
      });
    };

    const onResize = () => {
      const width = header.clientWidth;
      const isWide = header.classList.contains("is-wide");
      if (isWide || width > lastWidth || lastWidth === 0) {
        measure();
      }
      lastWidth = width;
    };

    measure();
    lastWidth = header.clientWidth;

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(onResize);
      ro.observe(header);
      ro.observe(menu);
    } else {
      window.addEventListener("resize", measure, { passive: true });
    }

    // Close mobile popover when clicking an anchor link inside it
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (!header.classList.contains("is-wide") && typeof menu.hidePopover === "function") {
          try {
            menu.hidePopover();
          } catch (_) {}
        }
      });
    });

    header.syncNavbar = measure;
  }

  function bindEvents() {
    // Search Form
    const searchForm = document.querySelector("#star-search-form");
    const searchInput = document.querySelector("#star-search-input");
    const searchClear = document.querySelector("#star-search-clear");

    if (searchInput && searchClear) {
      searchInput.addEventListener("input", () => {
        searchClear.hidden = !searchInput.value.trim();
      });
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        searchClear.hidden = true;
        searchInput.focus();
      });
    }

    if (searchForm && searchInput) {
      searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const q = searchInput.value.trim();
        if (q) runLiveSearch(q);
      });
    }

    // Shelf Tabs
    const tabCurated = document.querySelector("#tab-curated");
    const tabMyBox = document.querySelector("#tab-mybox");
    if (tabCurated) {
      tabCurated.addEventListener("click", () => {
        state.shelfTab = "curated";
        renderCollectionShelf();
      });
    }
    if (tabMyBox) {
      tabMyBox.addEventListener("click", () => {
        state.shelfTab = "mybox";
        renderCollectionShelf();
      });
    }

    // Topbar My Box shortcut
    const myBoxJump = document.querySelector("#my-box-jump-btn");
    if (myBoxJump) {
      myBoxJump.addEventListener("click", () => {
        state.shelfTab = "mybox";
        renderCollectionShelf();
        const shelf = document.querySelector("#collection-shelf");
        if (shelf) shelf.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // Favorite Toggle
    const favBtn = document.querySelector("#favorite-toggle-btn");
    if (favBtn) {
      favBtn.addEventListener("click", saveCurrentStarToBox);
    }

    // Hero spotlight poster opens lightbox
    const heroPosterBtn = document.querySelector("#hero-poster-btn");
    if (heroPosterBtn) {
      heroPosterBtn.addEventListener("click", () => {
        if (state.activeGallery.length) {
          openLightbox(0, heroPosterBtn);
        }
      });
    }

    // Works sort
    const sortSelect = document.querySelector("#works-sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.worksSort = sortSelect.value;
        if (state.activeStar) renderProfileWorks(state.activeStar);
      });
    }

    // Error state buttons
    const retryBtn = document.querySelector("#error-retry-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        if (state.lastQuery) runLiveSearch(state.lastQuery);
      });
    }
    const backCuratedBtn = document.querySelector("#error-back-curated-btn");
    if (backCuratedBtn) {
      backCuratedBtn.addEventListener("click", () => {
        if (curatedList[0]) {
          selectStarProfile(curatedList[0]);
          setSearchStatus("");
        }
      });
    }

    // Language switch
    const langBtn = document.querySelector("#lang-switch");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        state.lang = state.lang === "zh" ? "en" : "zh";
        try {
          localStorage.setItem(STORAGE_KEYS.lang, state.lang);
        } catch (_) {}
        applyStaticI18n();
        renderQuickTags();
        renderCollectionShelf();
        renderActiveProfile();
        if (state.viewStatus === "error") {
          showErrorState(state.errorKind, state.lastQuery);
        }
        const lightbox = document.querySelector("#lightbox-dialog");
        if (lightbox && lightbox.open) renderLightboxSlide();
        const workModal = document.querySelector("#work-modal");
        if (workModal && workModal.open && state.activeWork) renderWorkModal(state.activeWork);
      });
    }

    // Lightbox events
    const lightbox = document.querySelector("#lightbox-dialog");
    const lightboxClose = document.querySelector("#lightbox-close");
    const lightboxPrev = document.querySelector("#lightbox-prev");
    const lightboxNext = document.querySelector("#lightbox-next");
    attachLightDismissFallback(lightbox);
    if (lightboxClose && lightbox) {
      lightboxClose.addEventListener("click", () => lightbox.close());
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", () => {
        if (state.lightboxIndex > 0) {
          state.lightboxIndex -= 1;
          renderLightboxSlide();
        }
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", () => {
        if (state.lightboxIndex < state.activeGallery.length - 1) {
          state.lightboxIndex += 1;
          renderLightboxSlide();
        }
      });
    }
    if (lightbox) {
      lightbox.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft" && state.lightboxIndex > 0) {
          state.lightboxIndex -= 1;
          renderLightboxSlide();
        } else if (
          event.key === "ArrowRight" &&
          state.lightboxIndex < state.activeGallery.length - 1
        ) {
          state.lightboxIndex += 1;
          renderLightboxSlide();
        }
      });
    }

    // Work modal events
    const workModal = document.querySelector("#work-modal");
    const workModalClose = document.querySelector("#work-modal-close");
    attachLightDismissFallback(workModal);
    if (workModalClose && workModal) {
      workModalClose.addEventListener("click", () => workModal.close());
    }

    // TMDB settings modal events
    const tmdbDialog = document.querySelector("#tmdb-dialog");
    const tmdbOpenBtn = document.querySelector("#tmdb-open-btn");
    const tmdbCloseBtn = document.querySelector("#tmdb-dialog-close");
    const tmdbForm = document.querySelector("#tmdb-settings-form");
    const tmdbClearBtn = document.querySelector("#tmdb-clear-btn");
    const tmdbToggleVis = document.querySelector("#tmdb-toggle-key-vis");
    const tmdbKeyInput = document.querySelector("#tmdb-api-key-input");
    const tmdbBaseInput = document.querySelector("#tmdb-base-url-input");
    const tmdbFeedback = document.querySelector("#tmdb-form-feedback");

    attachLightDismissFallback(tmdbDialog);
    if (tmdbOpenBtn) tmdbOpenBtn.addEventListener("click", openTmdbDialog);
    if (tmdbCloseBtn && tmdbDialog) tmdbCloseBtn.addEventListener("click", () => tmdbDialog.close());

    if (tmdbToggleVis && tmdbKeyInput) {
      tmdbToggleVis.addEventListener("click", () => {
        const isPwd = tmdbKeyInput.type === "password";
        tmdbKeyInput.type = isPwd ? "text" : "password";
        tmdbToggleVis.textContent = isPwd ? t("hideKey") : t("showKey");
      });
    }

    if (tmdbForm) {
      tmdbForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const apiKey = (tmdbKeyInput?.value || "").trim();
        const rawBase = (tmdbBaseInput?.value || "").trim();

        if (!apiKey) {
          if (tmdbFeedback) {
            tmdbFeedback.textContent = t("tmdbMissingKey");
            tmdbFeedback.classList.add("is-error");
          }
          return;
        }
        if (rawBase && !window.StarArchiveAPI.sanitizeUrl(rawBase)) {
          if (tmdbFeedback) {
            tmdbFeedback.textContent = t("tmdbInvalidUrl");
            tmdbFeedback.classList.add("is-error");
          }
          return;
        }

        state.tmdbConfig = { apiKey, baseUrl: rawBase };
        safeWriteStorage(STORAGE_KEYS.tmdb, state.tmdbConfig);
        updateTmdbIndicator();
        if (tmdbFeedback) {
          tmdbFeedback.textContent = t("tmdbSavedMsg");
          tmdbFeedback.classList.remove("is-error");
        }
      });
    }

    if (tmdbClearBtn) {
      tmdbClearBtn.addEventListener("click", () => {
        state.tmdbConfig = { apiKey: "", baseUrl: "" };
        try {
          localStorage.removeItem(STORAGE_KEYS.tmdb);
        } catch (_) {}
        if (tmdbKeyInput) tmdbKeyInput.value = "";
        if (tmdbBaseInput) tmdbBaseInput.value = "";
        updateTmdbIndicator();
        if (tmdbFeedback) {
          tmdbFeedback.textContent = t("tmdbClearedMsg");
          tmdbFeedback.classList.remove("is-error");
        }
      });
    }
  }

  function init() {
    ensurePopoverPolyfill();
    setupResponsiveNavbar();
    bindEvents();
    applyStaticI18n();
    updateBoxCounters();
    renderQuickTags();
    renderCollectionShelf();
    renderActiveProfile();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
