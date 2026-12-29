(function () {
  const i18n = {
    zh: {
      skipToMain: "跳至主要内容",
      navHome: "首页",
      navWorks: "作品",
      navAnalysis: "人物分析",
      navGallery: "作品截图",
      navMenu: "菜单",
      switchLabel: "EN",
      filterAll: "全部",
      filterTv: "电视剧",
      filterFilm: "电影",
      searchLabel: "搜索作品",
      sortLabel: "排序",
      sortYearDesc: "年份：从新到旧",
      sortYearAsc: "年份：从旧到新",
      sortRatingDesc: "评分：从高到低",
      decadeFilterLabel: "年代",
      decadeAll: "全部年代",
      newsAllYears: "全部",
      galleryWorkFilterLabel: "按作品",
      galleryAllWorks: "全部作品",
      linkWiki: "维基",
      linkImdb: "IMDb",
      linkDouban: "豆瓣",
      viewDetails: "查看详情",
      resetFilters: "重置筛选条件",
      typeTv: "电视剧",
      typeFilm: "电影",
      roleLabel: "角色",
      genreLabel: "题材",
      eraLabel: "阶段",
      sourceLabel: "来源",
      votesLabel: "评价人数",
      ratingLabel: "豆瓣快照评分",
      unratedLabel: "暂无公开评分快照",
      synopsisHeading: "作品简介",
      highlightsHeading: "角色与看点",
      tagsHeading: "角色标签",
      externalLinksHeading: "外部资料入口",
      updateLink: "查看页面",
      emptyWorksTitle: "未找到匹配的作品",
      emptyWorksHint: "尝试更换关键词，或切换作品类别筛选。",
      emptyGalleryHint: "当前筛选条件下暂无图片。",
      statTotalWorks: "收录代表作",
      statTvFilm: "剧集 / 电影",
      statCareerSpan: "时间跨度",
      statAvgRating: "快照均分",
      worksCountTpl: "共显示 {shown} / {total} 部作品",
      galleryCountTpl: "共展示 {shown} / {total} 张宣传图",
      eraWorksHeading: "本阶段收录作品",
      eraKeywordsHeading: "阶段关键词",
      openImageTpl: "查看大图预览：《{title}》({year})",
      openDetailsTpl: "查看《{title}》详情",
      meterRatingTpl: "《{title}》豆瓣快照评分 {rating} 分（满分 10 分）",
      decadeSubTpl: "电视剧 {tv} 部 · 电影 {film} 部",
      genreSubTpl: "占收录作品 {pct}%",
      worksUnit: "部",
      yearsUnit: "年",
      langAriaToEn: "切换到英文",
      langAriaToZh: "切换到中文"
    },
    en: {
      skipToMain: "Skip to main content",
      navHome: "Home",
      navWorks: "Works",
      navAnalysis: "Analysis",
      navGallery: "Screenshots",
      navMenu: "Menu",
      switchLabel: "中",
      filterAll: "All",
      filterTv: "TV",
      filterFilm: "Film",
      searchLabel: "Search works",
      sortLabel: "Sort",
      sortYearDesc: "Year: Newest First",
      sortYearAsc: "Year: Oldest First",
      sortRatingDesc: "Rating: Highest First",
      decadeFilterLabel: "Decade",
      decadeAll: "All Decades",
      newsAllYears: "All",
      galleryWorkFilterLabel: "Work",
      galleryAllWorks: "All Works",
      linkWiki: "Wiki",
      linkImdb: "IMDb",
      linkDouban: "Douban",
      viewDetails: "Details",
      resetFilters: "Reset filters",
      typeTv: "TV Series",
      typeFilm: "Film",
      roleLabel: "Role",
      genreLabel: "Genre",
      eraLabel: "Era",
      sourceLabel: "Source",
      votesLabel: "Votes",
      ratingLabel: "Douban Snapshot",
      unratedLabel: "No public rating snapshot",
      synopsisHeading: "Synopsis",
      highlightsHeading: "Key Highlights",
      tagsHeading: "Role & Theme Tags",
      externalLinksHeading: "External References",
      updateLink: "Open",
      emptyWorksTitle: "No matching works found",
      emptyWorksHint: "Try another keyword or clear the category filter.",
      emptyGalleryHint: "No stills match the current filter.",
      statTotalWorks: "Archived Works",
      statTvFilm: "TV / Film Split",
      statCareerSpan: "Career Span",
      statAvgRating: "Avg. Snapshot",
      worksCountTpl: "Showing {shown} of {total} works",
      galleryCountTpl: "Showing {shown} of {total} stills",
      eraWorksHeading: "Works in This Era",
      eraKeywordsHeading: "Era Keywords",
      openImageTpl: "Open full-size preview for {title} ({year})",
      openDetailsTpl: "View details for {title}",
      meterRatingTpl: "{title} rating {rating} out of 10",
      decadeSubTpl: "{tv} TV · {film} Film",
      genreSubTpl: "{pct}% of archived works",
      worksUnit: "works",
      yearsUnit: "yrs",
      langAriaToEn: "Switch to English",
      langAriaToZh: "Switch to Chinese"
    }
  };

  const savedLang = localStorage.getItem("liuyifei-lang");
  let currentLang = savedLang === "en" ? "en" : "zh";

  const state = {
    worksType: "all",
    worksDecade: "all",
    worksSearch: "",
    worksSort: "year-desc",
    newsYear: "all",
    galleryType: "all",
    galleryWorkId: "all",
    activeEraId:
      window.CAREER_ERAS && window.CAREER_ERAS.length
        ? window.CAREER_ERAS[window.CAREER_ERAS.length - 1].id
        : "2022-2026"
  };

  // Modal & Lightbox runtime state
  let activeWorkModalId = null;
  let currentGalleryItems = [];
  let activeLightboxIndex = -1;

  // Singleton IntersectionObserver (fallback when CSS scroll-driven animations are unsupported)
  let revealObserver = null;
  const observedRevealNodes = new WeakSet();

  // Parallax & tilt shared transform state for .poster-focus
  let posterParallaxY = 0;

  // Lazy feature detection for discrete display transitions (Firefox/Safari top-layer exit fallback)
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (
      !window.CSS ||
      typeof window.CSS.supports !== "function" ||
      !window.CSS.supports("transition-behavior", "allow-discrete") ||
      !document.body
    ) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText =
      "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(
      window.CSS &&
        typeof window.CSS.supports === "function" &&
        window.CSS.supports("overlay", "auto") &&
        canTransitionDisplay()
    );
  }

  async function closeTopLayerDialog(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations =
        typeof dialog.getAnimations === "function"
          ? dialog.getAnimations({ subtree: true })
          : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 1000))
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }
    dialog.close();
  }

  // Fallback for browsers without native <dialog closedby="any"> support (e.g., Safari)
  function attachLightDismissFallback(dialog) {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => {
      pressedOutside = isOutside(event);
    });
    dialog.addEventListener("pointerup", (event) => {
      if (pressedOutside && isOutside(event)) {
        closeTopLayerDialog(dialog);
      }
      pressedOutside = false;
    });
  }

  // Conditionally load Popover polyfill only when native Popover API is absent
  function ensurePopoverPolyfill() {
    if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
      import(
        "https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js"
      ).catch(() => {});
    }
  }

  // Responsive popover navbar: dynamically toggles .is-wide when all inline items fit
  function setupResponsiveNavbar() {
    const header = document.querySelector(".topbar");
    const inner = document.querySelector(".topbar-inner");
    const menu = document.querySelector("#site-menu");
    if (!header || !inner || !menu || header.dataset.navBound === "true") return;
    header.dataset.navBound = "true";

    let lastHeaderWidth = 0;
    let rafId = 0;

    const measure = () => {
      const wasOpen =
        !header.classList.contains("is-wide") && menu.matches(":popover-open");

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
      const currentWidth = header.clientWidth;
      const isCurrentlyWide = header.classList.contains("is-wide");
      if (isCurrentlyWide || currentWidth > lastHeaderWidth || lastHeaderWidth === 0) {
        measure();
      }
      lastHeaderWidth = currentWidth;
    };

    measure();
    lastHeaderWidth = header.clientWidth;

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(onResize);
      ro.observe(header);
      ro.observe(menu);
    } else {
      window.addEventListener("resize", measure, { passive: true });
    }

    header.syncNavbar = measure;
  }

  function text(key) {
    return (i18n[currentLang] && i18n[currentLang][key]) || key;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getWorkById(id) {
    if (!window.WORKS_DATA) return null;
    return window.WORKS_DATA.find((item) => item.id === id) || null;
  }

  function getRatingById(id) {
    if (!window.RATING_SNAPSHOT) return null;
    return window.RATING_SNAPSHOT.find((row) => row.id === id) || null;
  }

  function getWorkTitle(item) {
    return currentLang === "zh" ? item.titleZh : item.titleEn;
  }

  function getWorkRole(item) {
    return currentLang === "zh" ? item.roleZh : item.roleEn;
  }

  function getWorkGenre(item) {
    return currentLang === "zh" ? item.genreZh : item.genreEn;
  }

  function getWorkTags(item) {
    const tags = currentLang === "zh" ? item.tagsZh : item.tagsEn;
    return Array.isArray(tags) ? tags : [];
  }

  function getWorkHighlights(item) {
    const list = currentLang === "zh" ? item.highlightsZh : item.highlightsEn;
    return Array.isArray(list) ? list : [];
  }

  function getExternalLinkLabel(item, site) {
    const title = getWorkTitle(item);
    if (currentLang === "zh") {
      if (site === "wiki") return `在维基百科查看《${title}》`;
      if (site === "imdb") return `在 IMDb 查看《${title}》`;
      return `在豆瓣查看《${title}》`;
    }
    if (site === "wiki") return `View ${title} on Wikipedia`;
    if (site === "imdb") return `View ${title} on IMDb`;
    return `View ${title} on Douban`;
  }

  function buildExternalLinksHtml(item) {
    if (!item || !item.links) return "";
    const entries = [
      { key: "wiki", label: text("linkWiki") },
      { key: "imdb", label: text("linkImdb") },
      { key: "douban", label: text("linkDouban") }
    ];
    return entries
      .filter((entry) => Boolean(item.links[entry.key]))
      .map((entry) => {
        const aria = escapeHtml(getExternalLinkLabel(item, entry.key));
        const href = escapeHtml(item.links[entry.key]);
        return `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${aria}">${escapeHtml(entry.label)}</a>`;
      })
      .join("");
  }

  function applyI18n() {
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = text(key);
    });

    document.querySelectorAll("[data-zh][data-en]").forEach((el) => {
      const value =
        currentLang === "zh"
          ? el.getAttribute("data-zh")
          : el.getAttribute("data-en");
      el.innerHTML = value;
    });

    document
      .querySelectorAll("[data-aria-label-zh][data-aria-label-en]")
      .forEach((el) => {
        const value =
          currentLang === "zh"
            ? el.getAttribute("data-aria-label-zh")
            : el.getAttribute("data-aria-label-en");
        el.setAttribute("aria-label", value);
      });

    document
      .querySelectorAll("[data-placeholder-zh][data-placeholder-en]")
      .forEach((el) => {
        const value =
          currentLang === "zh"
            ? el.getAttribute("data-placeholder-zh")
            : el.getAttribute("data-placeholder-en");
        el.setAttribute("placeholder", value);
      });

    document.querySelectorAll("[data-alt-zh][data-alt-en]").forEach((el) => {
      const value =
        currentLang === "zh"
          ? el.getAttribute("data-alt-zh")
          : el.getAttribute("data-alt-en");
      el.setAttribute("alt", value);
    });

    const switchBtn = document.querySelector("#lang-switch");
    if (switchBtn) {
      switchBtn.textContent = text("switchLabel");
      switchBtn.setAttribute("aria-pressed", currentLang === "en" ? "true" : "false");
      switchBtn.setAttribute(
        "aria-label",
        currentLang === "zh" ? text("langAriaToEn") : text("langAriaToZh")
      );
    }

    const header = document.querySelector(".topbar");
    if (header && typeof header.syncNavbar === "function") {
      header.syncNavbar();
    }
  }

  function renderWorkModalContent(item) {
    const body = document.querySelector("#work-modal-body");
    if (!body || !item) return;

    const title = getWorkTitle(item);
    const altTitle = currentLang === "zh" ? item.titleEn : item.titleZh;
    const role = getWorkRole(item);
    const genre = getWorkGenre(item);
    const labelType = item.type === "tv" ? text("typeTv") : text("typeFilm");
    const synopsis =
      currentLang === "zh"
        ? item.synopsisZh || item.summaryZh
        : item.synopsisEn || item.summaryEn;
    const tags = getWorkTags(item);
    const highlights = getWorkHighlights(item);
    const ratingRow = getRatingById(item.id);

    const ratingHtml = ratingRow
      ? `
        <div class="modal-rating-box">
          <div class="metric-meta">
            <span class="metric-title">${escapeHtml(text("ratingLabel"))}</span>
            <span class="metric-value">${ratingRow.rating.toFixed(1)} / 10</span>
          </div>
          <div
            class="metric-track"
            role="meter"
            aria-valuenow="${ratingRow.rating}"
            aria-valuemin="0"
            aria-valuemax="10"
            aria-valuetext="${ratingRow.rating.toFixed(1)} / 10"
            aria-label="${escapeHtml(
              text("meterRatingTpl")
                .replace("{title}", title)
                .replace("{rating}", ratingRow.rating.toFixed(1))
            )}"
          >
            <span class="metric-fill" style="width: ${(ratingRow.rating * 10).toFixed(1)}%"></span>
          </div>
          <p class="metric-sub">${escapeHtml(text("votesLabel"))}: ${ratingRow.votes.toLocaleString()}</p>
        </div>
      `
      : `<p class="modal-unrated">${escapeHtml(text("unratedLabel"))}</p>`;

    const tagsHtml = tags.length
      ? `
        <div class="modal-section">
          <h3 class="modal-section-title">${escapeHtml(text("tagsHeading"))}</h3>
          <div class="tag-list">
            ${tags.map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </div>
      `
      : "";

    const highlightsHtml = highlights.length
      ? `
        <div class="modal-section">
          <h3 class="modal-section-title">${escapeHtml(text("highlightsHeading"))}</h3>
          <ul class="modal-highlights">
            ${highlights.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
          </ul>
        </div>
      `
      : "";

    body.innerHTML = `
      <div class="work-modal-grid">
        <div class="work-modal-poster">
          <img src="${escapeHtml(item.poster)}" alt="${escapeHtml(title)}" referrerpolicy="no-referrer" />
        </div>
        <div class="work-modal-info">
          <div class="badge-row">
            <span class="badge">${item.year}</span>
            <span class="badge">${escapeHtml(labelType)}</span>
            ${genre ? `<span class="badge badge-subtle">${escapeHtml(genre)}</span>` : ""}
          </div>
          <h1 id="work-modal-title" class="work-modal-title">${escapeHtml(title)}</h1>
          <p class="work-modal-alttitle">${escapeHtml(altTitle)}</p>
          <p class="work-modal-role"><strong>${escapeHtml(text("roleLabel"))}:</strong> ${escapeHtml(role)}</p>

          ${ratingHtml}

          <div class="modal-section">
            <h3 class="modal-section-title">${escapeHtml(text("synopsisHeading"))}</h3>
            <p id="work-modal-synopsis" class="work-modal-synopsis">${escapeHtml(synopsis)}</p>
          </div>

          ${tagsHtml}
          ${highlightsHtml}

          <div class="modal-section">
            <h3 class="modal-section-title">${escapeHtml(text("externalLinksHeading"))}</h3>
            <div class="link-row modal-links">
              ${buildExternalLinksHtml(item)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openWorkModal(workId, triggerEl) {
    const modal = document.querySelector("#work-modal");
    const item = getWorkById(workId);
    if (!modal || !item) return;

    // Ensure native dialog focus restoration records the invoker button
    if (triggerEl && typeof triggerEl.focus === "function" && document.activeElement !== triggerEl) {
      triggerEl.focus({ preventScroll: true });
    }

    activeWorkModalId = workId;
    renderWorkModalContent(item);
    modal.removeAttribute("data-closing");
    if (!modal.open) {
      modal.showModal();
    }
  }

  function closeWorkModal() {
    const modal = document.querySelector("#work-modal");
    if (!modal || !modal.open) return;
    closeTopLayerDialog(modal);
  }

  function setupWorkModalEvents() {
    const modal = document.querySelector("#work-modal");
    const closeBtn = document.querySelector("#work-modal-close");
    if (!modal || modal.dataset.bound === "true") return;
    modal.dataset.bound = "true";

    if (closeBtn) {
      closeBtn.addEventListener("click", closeWorkModal);
    }

    attachLightDismissFallback(modal);

    modal.addEventListener("cancel", (event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeTopLayerDialog(modal);
      }
    });

    modal.addEventListener("close", () => {
      activeWorkModalId = null;
      modal.returnValue = "";
    });
  }

  function createWorkCard(item) {
    const card = document.createElement("article");
    card.className = "work-card reveal";
    card.dataset.type = item.type;
    card.dataset.id = item.id;
    card.setAttribute("data-reveal", "");

    const labelType = item.type === "tv" ? text("typeTv") : text("typeFilm");
    const title = getWorkTitle(item);
    const role = getWorkRole(item);
    const genre = getWorkGenre(item);
    const summary = currentLang === "zh" ? item.summaryZh : item.summaryEn;
    const tags = getWorkTags(item).slice(0, 3);
    const ratingRow = getRatingById(item.id);
    const detailAria = text("openDetailsTpl").replace("{title}", title);

    card.innerHTML = `
      <div class="work-card-media">
        <img src="${escapeHtml(item.poster)}" alt="${escapeHtml(title)}" width="800" height="1200" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
        ${
          ratingRow
            ? `<span class="rating-pill" aria-label="${escapeHtml(
                text("meterRatingTpl")
                  .replace("{title}", title)
                  .replace("{rating}", ratingRow.rating.toFixed(1))
              )}">&#9733; ${ratingRow.rating.toFixed(1)}</span>`
            : ""
        }
      </div>
      <div class="content">
        <div class="badge-row">
          <span class="badge">${item.year}</span>
          <span class="badge">${escapeHtml(labelType)}</span>
          ${genre ? `<span class="badge badge-subtle">${escapeHtml(genre)}</span>` : ""}
        </div>
        <h3 class="work-title">${escapeHtml(title)}</h3>
        <p class="work-role">${escapeHtml(text("roleLabel"))}: ${escapeHtml(role)}</p>
        <p class="work-summary">${escapeHtml(summary)}</p>
        ${
          tags.length
            ? `<div class="tag-list card-tags">${tags
                .map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`)
                .join("")}</div>`
            : ""
        }
        <div class="card-footer-row">
          <div class="link-row">
            ${buildExternalLinksHtml(item)}
          </div>
          <button type="button" class="work-detail-btn" aria-label="${escapeHtml(detailAria)}">${escapeHtml(text("viewDetails"))}</button>
        </div>
      </div>
    `;

    const detailBtn = card.querySelector(".work-detail-btn");
    if (detailBtn) {
      detailBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        openWorkModal(item.id, detailBtn);
      });
    }

    card.addEventListener("click", (event) => {
      if (event.target.closest("a") || event.target.closest("button")) return;
      openWorkModal(item.id, detailBtn || card);
    });

    return card;
  }

  function matchesSearch(item, rawQuery) {
    const query = rawQuery.trim().toLowerCase();
    if (!query) return true;

    const haystack = [
      item.year,
      item.titleZh,
      item.titleEn,
      item.roleZh,
      item.roleEn,
      item.genreZh,
      item.genreEn,
      item.summaryZh,
      item.summaryEn,
      item.synopsisZh,
      item.synopsisEn,
      ...(item.tagsZh || []),
      ...(item.tagsEn || []),
      ...(item.highlightsZh || []),
      ...(item.highlightsEn || [])
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  }

  function sortWorks(list, sortKey) {
    if (sortKey === "year-asc") {
      return list.toSorted((a, b) => a.year - b.year);
    }
    if (sortKey === "rating-desc") {
      return list.toSorted((a, b) => {
        const ra = getRatingById(a.id);
        const rb = getRatingById(b.id);
        const scoreA = ra ? ra.rating : -1;
        const scoreB = rb ? rb.rating : -1;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return b.year - a.year;
      });
    }
    return list.toSorted((a, b) => b.year - a.year);
  }

  function renderWorks() {
    const mount = document.querySelector("#works-grid");
    if (!mount || !window.WORKS_DATA) return;

    const filtered = window.WORKS_DATA.filter((item) => {
      const typeOk = state.worksType === "all" || item.type === state.worksType;
      const decadeOk =
        state.worksDecade === "all" || item.decade === state.worksDecade;
      return typeOk && decadeOk && matchesSearch(item, state.worksSearch);
    });

    const sorted = sortWorks(filtered, state.worksSort);

    const countEl = document.querySelector("#works-count");
    if (countEl) {
      countEl.textContent = text("worksCountTpl")
        .replace("{shown}", sorted.length)
        .replace("{total}", window.WORKS_DATA.length);
    }

    mount.replaceChildren();

    if (!sorted.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `
        <p class="empty-title">${escapeHtml(text("emptyWorksTitle"))}</p>
        <p class="empty-hint">${escapeHtml(text("emptyWorksHint"))}</p>
        <button type="button" class="btn-secondary empty-reset-btn">${escapeHtml(text("resetFilters"))}</button>
      `;
      empty.querySelector(".empty-reset-btn").addEventListener("click", () => {
        state.worksType = "all";
        state.worksDecade = "all";
        state.worksSearch = "";
        state.worksSort = "year-desc";
        const searchInput = document.querySelector("#works-search");
        const clearBtn = document.querySelector("#works-search-clear");
        const decadeSelect = document.querySelector("#works-decade");
        const sortSelect = document.querySelector("#works-sort");
        if (searchInput) searchInput.value = "";
        if (clearBtn) clearBtn.hidden = true;
        if (decadeSelect) decadeSelect.value = state.worksDecade;
        if (sortSelect) sortSelect.value = state.worksSort;
        setupFilterButtons();
        renderWorks();
        setupReveal();
      });
      mount.appendChild(empty);
      return;
    }

    sorted.forEach((item) => mount.appendChild(createWorkCard(item)));
  }

  function setupFilterButtons() {
    const bar = document.querySelector("#works-filter");
    if (!bar) return;

    bar.replaceChildren();
    const defs = [
      { key: "all", label: "filterAll" },
      { key: "tv", label: "filterTv" },
      { key: "film", label: "filterFilm" }
    ];

    defs.forEach((def) => {
      const btn = document.createElement("button");
      const isActive = state.worksType === def.key;
      btn.type = "button";
      btn.className = isActive ? "filter-btn is-active" : "filter-btn";
      btn.textContent = text(def.label);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.addEventListener("click", () => {
        state.worksType = def.key;
        setupFilterButtons();
        renderWorks();
        setupReveal();
      });
      bar.appendChild(btn);
    });
  }

  function setupWorksControls() {
    const searchInput = document.querySelector("#works-search");
    const clearBtn = document.querySelector("#works-search-clear");
    const decadeSelect = document.querySelector("#works-decade");
    const sortSelect = document.querySelector("#works-sort");

    if (searchInput && searchInput.dataset.bound !== "true") {
      searchInput.dataset.bound = "true";
      searchInput.value = state.worksSearch;
      searchInput.addEventListener("input", () => {
        state.worksSearch = searchInput.value;
        if (clearBtn) clearBtn.hidden = !state.worksSearch.trim();
        renderWorks();
        setupReveal();
      });
    }

    if (clearBtn && clearBtn.dataset.bound !== "true") {
      clearBtn.dataset.bound = "true";
      clearBtn.hidden = !state.worksSearch.trim();
      clearBtn.addEventListener("click", () => {
        state.worksSearch = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        clearBtn.hidden = true;
        renderWorks();
        setupReveal();
      });
    }

    if (decadeSelect && decadeSelect.dataset.bound !== "true") {
      decadeSelect.dataset.bound = "true";
      decadeSelect.value = state.worksDecade;
      decadeSelect.addEventListener("change", () => {
        state.worksDecade = decadeSelect.value;
        renderWorks();
        setupReveal();
      });
    }

    if (sortSelect && sortSelect.dataset.bound !== "true") {
      sortSelect.dataset.bound = "true";
      sortSelect.value = state.worksSort;
      sortSelect.addEventListener("change", () => {
        state.worksSort = sortSelect.value;
        renderWorks();
        setupReveal();
      });
    }
  }

  function renderHeroStats() {
    const mount = document.querySelector("#hero-stats");
    if (!mount || !window.WORKS_DATA) return;

    const total = window.WORKS_DATA.length;
    const tvCount = window.WORKS_DATA.filter((w) => w.type === "tv").length;
    const filmCount = window.WORKS_DATA.filter((w) => w.type === "film").length;
    const spanLabel =
      (window.ARCHIVE_META && window.ARCHIVE_META.spanLabel) || "2003–2026";

    const items = [
      { value: `${total}`, label: text("statTotalWorks") },
      { value: `${tvCount} / ${filmCount}`, label: text("statTvFilm") },
      { value: spanLabel, label: text("statCareerSpan") }
    ];

    mount.innerHTML = items
      .map(
        (stat) => `
          <div class="hero-stat">
            <span class="hero-stat-value">${escapeHtml(stat.value)}</span>
            <span class="hero-stat-label">${escapeHtml(stat.label)}</span>
          </div>
        `
      )
      .join("");
  }

  function renderFeatured() {
    const mount = document.querySelector("#featured-grid");
    if (!mount || !window.WORKS_DATA) return;

    const featuredIds = ["condor-heroes", "mulan", "tale-of-rose"];
    mount.replaceChildren();
    window.WORKS_DATA.filter((item) => featuredIds.includes(item.id)).forEach(
      (item) => mount.appendChild(createWorkCard(item))
    );
  }

  function renderGalleryControls() {
    const filterBar = document.querySelector("#gallery-filter");
    const workSelect = document.querySelector("#gallery-work-select");

    if (filterBar) {
      filterBar.replaceChildren();
      const defs = [
        { key: "all", label: "filterAll" },
        { key: "tv", label: "filterTv" },
        { key: "film", label: "filterFilm" }
      ];

      defs.forEach((def) => {
        const btn = document.createElement("button");
        const isActive = state.galleryType === def.key;
        btn.type = "button";
        btn.className = isActive ? "filter-btn is-active" : "filter-btn";
        btn.textContent = text(def.label);
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
        btn.addEventListener("click", () => {
          state.galleryType = def.key;
          if (state.galleryWorkId !== "all") {
            const selectedWork = getWorkById(state.galleryWorkId);
            if (
              selectedWork &&
              state.galleryType !== "all" &&
              selectedWork.type !== state.galleryType
            ) {
              state.galleryWorkId = "all";
            }
          }
          renderGalleryControls();
          renderGallery();
          setupReveal();
        });
        filterBar.appendChild(btn);
      });
    }

    if (workSelect && window.WORKS_DATA) {
      const optionsSource = window.WORKS_DATA.filter(
        (item) => state.galleryType === "all" || item.type === state.galleryType
      ).toSorted((a, b) => b.year - a.year);

      workSelect.innerHTML = `<option value="all">${escapeHtml(
        text("galleryAllWorks")
      )}</option>`;

      optionsSource.forEach((item) => {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = `${getWorkTitle(item)} (${item.year})`;
        workSelect.appendChild(opt);
      });

      workSelect.value = state.galleryWorkId;

      if (workSelect.dataset.bound !== "true") {
        workSelect.dataset.bound = "true";
        workSelect.addEventListener("change", () => {
          state.galleryWorkId = workSelect.value;
          renderGallery();
          setupReveal();
        });
      }
    }
  }

  function renderLightboxContent() {
    const lightbox = document.querySelector("#gallery-lightbox");
    if (!lightbox || activeLightboxIndex < 0 || !currentGalleryItems.length) {
      return;
    }
    const item = currentGalleryItems[activeLightboxIndex];
    if (!item) return;

    const title = getWorkTitle(item);
    const role = getWorkRole(item);
    const labelType = item.type === "tv" ? text("typeTv") : text("typeFilm");
    const caption =
      currentLang === "zh"
        ? item.captionZh || item.summaryZh
        : item.captionEn || item.summaryEn;

    const imgEl = document.querySelector("#lightbox-img");
    const titleEl = document.querySelector("#lightbox-title");
    const metaEl = document.querySelector("#lightbox-meta");
    const descEl = document.querySelector("#lightbox-desc");
    const counterEl = document.querySelector("#lightbox-counter");
    const linksEl = document.querySelector("#lightbox-links");
    const prevBtn = document.querySelector("#lightbox-prev");
    const nextBtn = document.querySelector("#lightbox-next");

    if (imgEl) {
      imgEl.src = item.poster;
      imgEl.alt = `${title} (${item.year})`;
    }
    if (titleEl) titleEl.textContent = `${title} (${item.year})`;
    if (metaEl) {
      metaEl.textContent = `${labelType} · ${text("roleLabel")}: ${role}`;
    }
    if (descEl) descEl.textContent = caption;
    if (counterEl) {
      counterEl.textContent = `${activeLightboxIndex + 1} / ${currentGalleryItems.length}`;
    }
    if (linksEl) {
      linksEl.innerHTML = buildExternalLinksHtml(item);
    }

    const disableNav = currentGalleryItems.length <= 1;
    if (prevBtn) prevBtn.disabled = disableNav;
    if (nextBtn) nextBtn.disabled = disableNav;
  }

  function openLightbox(index, triggerEl) {
    const lightbox = document.querySelector("#gallery-lightbox");
    if (!lightbox || !currentGalleryItems.length) return;

    if (triggerEl && typeof triggerEl.focus === "function" && document.activeElement !== triggerEl) {
      triggerEl.focus({ preventScroll: true });
    }

    activeLightboxIndex =
      ((index % currentGalleryItems.length) + currentGalleryItems.length) %
      currentGalleryItems.length;
    renderLightboxContent();

    lightbox.removeAttribute("data-closing");
    if (!lightbox.open) {
      lightbox.showModal();
    }
  }

  function closeLightbox() {
    const lightbox = document.querySelector("#gallery-lightbox");
    if (!lightbox || !lightbox.open) return;
    closeTopLayerDialog(lightbox);
  }

  function navigateLightbox(delta) {
    if (!currentGalleryItems.length || activeLightboxIndex < 0) return;
    activeLightboxIndex =
      (activeLightboxIndex + delta + currentGalleryItems.length) %
      currentGalleryItems.length;
    renderLightboxContent();
  }

  function setupLightboxEvents() {
    const lightbox = document.querySelector("#gallery-lightbox");
    if (!lightbox || lightbox.dataset.bound === "true") return;
    lightbox.dataset.bound = "true";

    const closeBtn = document.querySelector("#lightbox-close");
    const prevBtn = document.querySelector("#lightbox-prev");
    const nextBtn = document.querySelector("#lightbox-next");

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => navigateLightbox(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => navigateLightbox(1));

    attachLightDismissFallback(lightbox);

    lightbox.addEventListener("cancel", (event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeTopLayerDialog(lightbox);
      }
    });

    lightbox.addEventListener("close", () => {
      activeLightboxIndex = -1;
      lightbox.returnValue = "";
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateLightbox(-1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateLightbox(1);
      }
    });
  }

  function renderGallery() {
    const mount = document.querySelector("#gallery-grid");
    if (!mount || !window.WORKS_DATA) return;

    currentGalleryItems = window.WORKS_DATA.filter((item) => {
      const typeOk =
        state.galleryType === "all" || item.type === state.galleryType;
      const workOk =
        state.galleryWorkId === "all" || item.id === state.galleryWorkId;
      return typeOk && workOk;
    }).toSorted((a, b) => b.year - a.year);

    const countEl = document.querySelector("#gallery-count");
    if (countEl) {
      countEl.textContent = text("galleryCountTpl")
        .replace("{shown}", currentGalleryItems.length)
        .replace("{total}", window.WORKS_DATA.length);
    }

    mount.replaceChildren();

    if (!currentGalleryItems.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `<p class="empty-hint">${escapeHtml(
        text("emptyGalleryHint")
      )}</p>`;
      mount.appendChild(empty);
      return;
    }

    currentGalleryItems.forEach((item, index) => {
      const title = getWorkTitle(item);
      const role = getWorkRole(item);
      const labelType = item.type === "tv" ? text("typeTv") : text("typeFilm");
      const openLabel = text("openImageTpl")
        .replace("{title}", title)
        .replace("{year}", item.year);

      const figure = document.createElement("figure");
      figure.className = "gallery-item reveal";
      figure.setAttribute("data-reveal", "");
      figure.innerHTML = `
        <button type="button" class="gallery-trigger" aria-label="${escapeHtml(openLabel)}">
          <div class="gallery-thumb">
            <img src="${escapeHtml(item.poster)}" alt="${escapeHtml(title)}" width="800" height="1200" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
            <span class="gallery-badge">${escapeHtml(labelType)}</span>
          </div>
          <figcaption>
            <span class="gallery-title">${escapeHtml(title)} (${item.year})</span>
            <span class="gallery-role">${escapeHtml(text("roleLabel"))}: ${escapeHtml(role)}</span>
          </figcaption>
        </button>
      `;

      const trigger = figure.querySelector(".gallery-trigger");
      if (trigger) {
        trigger.addEventListener("click", () => openLightbox(index, trigger));
      }

      mount.appendChild(figure);
    });
  }

  function renderNewsFilter() {
    const bar = document.querySelector("#news-filter");
    if (!bar || !window.NEWS_FEED) return;

    const years = Array.from(
      new Set(window.NEWS_FEED.map((item) => item.year).filter(Boolean))
    ).sort((a, b) => Number(b) - Number(a));
    const options = [{ key: "all", label: text("newsAllYears") }].concat(
      years.map((y) => ({ key: y, label: y }))
    );

    bar.replaceChildren();
    options.forEach((opt) => {
      const btn = document.createElement("button");
      const isActive = state.newsYear === opt.key;
      btn.type = "button";
      btn.className = isActive ? "filter-btn is-active" : "filter-btn";
      btn.textContent = opt.label;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.addEventListener("click", () => {
        state.newsYear = opt.key;
        renderNewsFilter();
        renderNews();
        setupReveal();
      });
      bar.appendChild(btn);
    });
  }

  function renderNews() {
    const mount = document.querySelector("#news-grid");
    if (!mount || !window.NEWS_FEED) return;

    const items = window.NEWS_FEED.filter(
      (item) => state.newsYear === "all" || item.year === state.newsYear
    );

    mount.replaceChildren();
    items.forEach((item) => {
      const title = currentLang === "zh" ? item.titleZh : item.titleEn;
      const summary = currentLang === "zh" ? item.summaryZh : item.summaryEn;
      const category =
        currentLang === "zh" ? item.categoryZh : item.categoryEn;
      const isExternal = /^https?:\/\//i.test(item.link || "");
      const linkAttrs = isExternal
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";

      const card = document.createElement("article");
      card.className = "news-card reveal";
      card.setAttribute("data-reveal", "");
      card.innerHTML = `
        <div class="news-meta-row">
          <span class="news-date">${escapeHtml(item.date)}</span>
          ${
            category
              ? `<span class="news-category">${escapeHtml(category)}</span>`
              : ""
          }
        </div>
        <h3 class="news-title">${escapeHtml(title)}</h3>
        <p class="news-summary">${escapeHtml(summary)}</p>
        <a class="news-link" href="${escapeHtml(item.link)}"${linkAttrs} aria-label="${escapeHtml(
          `${text("updateLink")}: ${title}`
        )}">${escapeHtml(text("updateLink"))} &rarr;</a>
      `;
      mount.appendChild(card);
    });
  }

  function renderAnalysisOverview() {
    const kpiMount = document.querySelector("#analysis-kpis");
    const decadeMount = document.querySelector("#decade-chart");
    const genreMount = document.querySelector("#genre-chart");
    if (!window.WORKS_DATA || (!kpiMount && !decadeMount && !genreMount)) return;

    const works = window.WORKS_DATA;
    const total = works.length;
    const tvCount = works.filter((w) => w.type === "tv").length;
    const filmCount = works.filter((w) => w.type === "film").length;
    const years = works.map((w) => w.year);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);

    const ratings = window.RATING_SNAPSHOT || [];
    const avgRating = ratings.length
      ? (
          ratings.reduce((acc, r) => acc + r.rating, 0) / ratings.length
        ).toFixed(1)
      : "--";

    if (kpiMount) {
      const spanLabel =
        (window.ARCHIVE_META && window.ARCHIVE_META.spanLabel) ||
        `${minYear}–${maxYear}`;
      const kpis = [
        { value: `${total}`, label: text("statTotalWorks") },
        { value: `${tvCount} / ${filmCount}`, label: text("statTvFilm") },
        { value: spanLabel, label: text("statCareerSpan") },
        { value: `${avgRating} / 10`, label: text("statAvgRating") }
      ];
      kpiMount.innerHTML = kpis
        .map(
          (kpi) => `
            <article class="kpi-card">
              <p class="kpi-value">${escapeHtml(kpi.value)}</p>
              <p class="kpi-label">${escapeHtml(kpi.label)}</p>
            </article>
          `
        )
        .join("");
    }

    if (decadeMount) {
      const decades = ["2000s", "2010s", "2020s"];
      const counts = decades.map((dec) => {
        const subset = works.filter((w) => w.decade === dec);
        return {
          decade: dec,
          total: subset.length,
          tv: subset.filter((w) => w.type === "tv").length,
          film: subset.filter((w) => w.type === "film").length
        };
      });
      const maxCount = Math.max(...counts.map((c) => c.total), 1);

      decadeMount.replaceChildren();
      counts.forEach((row) => {
        const pct = Math.round((row.total / maxCount) * 100);
        const sub = text("decadeSubTpl")
          .replace("{tv}", row.tv)
          .replace("{film}", row.film);
        const valueText = `${row.total} ${text("worksUnit")}`;
        const block = document.createElement("div");
        block.className = "metric-row";
        block.innerHTML = `
          <div class="metric-meta">
            <span class="metric-title">${escapeHtml(row.decade)}</span>
            <span class="metric-value">${escapeHtml(valueText)}</span>
          </div>
          <div
            class="metric-track"
            role="meter"
            aria-valuenow="${row.total}"
            aria-valuemin="0"
            aria-valuemax="${total}"
            aria-valuetext="${escapeHtml(valueText)}"
            aria-label="${escapeHtml(`${row.decade}: ${valueText} (${sub})`)}"
          >
            <span class="metric-fill" data-width="${pct}"></span>
          </div>
          <p class="metric-sub">${escapeHtml(sub)}</p>
        `;
        decadeMount.appendChild(block);
      });
    }

    if (genreMount) {
      const genreMap = new Map();
      works.forEach((w) => {
        const key = getWorkGenre(w);
        if (!key) return;
        genreMap.set(key, (genreMap.get(key) || 0) + 1);
      });
      const sortedGenres = Array.from(genreMap.entries()).sort(
        (a, b) => b[1] - a[1]
      );
      const maxGenre = Math.max(...sortedGenres.map((g) => g[1]), 1);

      genreMount.replaceChildren();
      sortedGenres.forEach(([genreName, count]) => {
        const barPct = Math.round((count / maxGenre) * 100);
        const sharePct = Math.round((count / total) * 100);
        const sub = text("genreSubTpl").replace("{pct}", sharePct);
        const valueText = `${count} ${text("worksUnit")}`;
        const block = document.createElement("div");
        block.className = "metric-row";
        block.innerHTML = `
          <div class="metric-meta">
            <span class="metric-title">${escapeHtml(genreName)}</span>
            <span class="metric-value">${escapeHtml(valueText)}</span>
          </div>
          <div
            class="metric-track"
            role="meter"
            aria-valuenow="${count}"
            aria-valuemin="0"
            aria-valuemax="${total}"
            aria-valuetext="${escapeHtml(valueText)}"
            aria-label="${escapeHtml(`${genreName}: ${valueText}, ${sub}`)}"
          >
            <span class="metric-fill" data-width="${barPct}"></span>
          </div>
          <p class="metric-sub">${escapeHtml(sub)}</p>
        `;
        genreMount.appendChild(block);
      });
    }

    requestAnimationFrame(() => {
      [decadeMount, genreMount].forEach((container) => {
        if (!container) return;
        container.querySelectorAll(".metric-fill").forEach((el) => {
          el.style.width = `${el.getAttribute("data-width")}%`;
        });
      });
    });
  }

  function renderCareerTimeline() {
    const selector = document.querySelector("#era-selector");
    const panel = document.querySelector("#era-detail-panel");
    if (!selector || !panel || !window.CAREER_ERAS) return;

    selector.replaceChildren();
    window.CAREER_ERAS.forEach((era) => {
      const isActive = era.id === state.activeEraId;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isActive ? "era-tab is-active" : "era-tab";
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.setAttribute("aria-expanded", isActive ? "true" : "false");
      btn.setAttribute("aria-controls", "era-detail-panel");
      btn.innerHTML = `
        <span class="era-tab-span">${escapeHtml(
          currentLang === "zh" ? era.spanZh : era.spanEn
        )}</span>
        <span class="era-tab-title">${escapeHtml(
          currentLang === "zh" ? era.titleZh : era.titleEn
        )}</span>
      `;
      btn.addEventListener("click", () => {
        state.activeEraId = era.id;
        renderCareerTimeline();
      });
      selector.appendChild(btn);
    });

    const activeEra =
      window.CAREER_ERAS.find((e) => e.id === state.activeEraId) ||
      window.CAREER_ERAS[0];
    if (!activeEra) return;

    const eraWorks = (window.WORKS_DATA || [])
      .filter((w) => w.era === activeEra.id)
      .toSorted((a, b) => a.year - b.year);

    const span = currentLang === "zh" ? activeEra.spanZh : activeEra.spanEn;
    const title = currentLang === "zh" ? activeEra.titleZh : activeEra.titleEn;
    const tagline =
      currentLang === "zh" ? activeEra.taglineZh : activeEra.taglineEn;
    const summary =
      currentLang === "zh" ? activeEra.summaryZh : activeEra.summaryEn;
    const keywords =
      currentLang === "zh" ? activeEra.keywordsZh : activeEra.keywordsEn;

    panel.innerHTML = `
      <div class="era-panel-header">
        <span class="badge">${escapeHtml(span)}</span>
        <h3>${escapeHtml(title)}</h3>
        <p class="era-tagline">${escapeHtml(tagline)}</p>
      </div>
      <p class="era-summary">${escapeHtml(summary)}</p>
      <div class="era-keywords">
        <span class="era-sub-label">${escapeHtml(text("eraKeywordsHeading"))}:</span>
        <div class="tag-list">
          ${keywords
            .map((kw) => `<span class="tag-chip">${escapeHtml(kw)}</span>`)
            .join("")}
        </div>
      </div>
      <div class="era-works-block">
        <h4 class="era-works-heading">${escapeHtml(text("eraWorksHeading"))} (${eraWorks.length})</h4>
        <div class="era-works-grid">
          ${eraWorks
            .map((work) => {
              const wTitle = getWorkTitle(work);
              const wRole = getWorkRole(work);
              const wGenre = getWorkGenre(work);
              const ratingRow = getRatingById(work.id);
              return `
                <article class="era-work-chip">
                  <div class="era-work-top">
                    <span class="badge">${work.year}</span>
                    ${
                      ratingRow
                        ? `<span class="era-work-rating">&#9733; ${ratingRow.rating.toFixed(1)}</span>`
                        : ""
                    }
                  </div>
                  <h5>${escapeHtml(wTitle)}</h5>
                  <p>${escapeHtml(text("roleLabel"))}: ${escapeHtml(wRole)} · ${escapeHtml(wGenre)}</p>
                  <div class="link-row">${buildExternalLinksHtml(work)}</div>
                </article>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function renderRatingBars() {
    const mount = document.querySelector("#rating-bars");
    if (!mount || !window.RATING_SNAPSHOT) return;

    mount.replaceChildren();
    const sorted = window.RATING_SNAPSHOT.toSorted(
      (a, b) => b.rating - a.rating
    );

    sorted.forEach((row) => {
      const work = getWorkById(row.id);
      if (!work) return;

      const name = getWorkTitle(work);
      const meterLabel = text("meterRatingTpl")
        .replace("{title}", name)
        .replace("{rating}", row.rating.toFixed(1));
      const block = document.createElement("div");
      block.className = "metric-row";
      block.innerHTML = `
        <div class="metric-meta">
          <span class="metric-title">${escapeHtml(name)}</span>
          <span class="metric-value">${row.rating.toFixed(1)} / 10</span>
        </div>
        <div
          class="metric-track"
          role="meter"
          aria-valuenow="${row.rating}"
          aria-valuemin="0"
          aria-valuemax="10"
          aria-valuetext="${row.rating.toFixed(1)} / 10"
          aria-label="${escapeHtml(meterLabel)}"
        >
          <span class="metric-fill" data-width="${(row.rating * 10).toFixed(1)}"></span>
        </div>
        <p class="metric-sub">${escapeHtml(text("sourceLabel"))}: Douban Snapshot · ${escapeHtml(text("votesLabel"))}: ${row.votes.toLocaleString()}</p>
      `;
      mount.appendChild(block);
    });

    requestAnimationFrame(() => {
      mount.querySelectorAll(".metric-fill").forEach((el) => {
        el.style.width = `${el.getAttribute("data-width")}%`;
      });
    });
  }

  function renderAwards() {
    const mount = document.querySelector("#awards-timeline");
    if (!mount || !window.AWARD_MILESTONES) return;

    mount.replaceChildren();
    window.AWARD_MILESTONES.toSorted((a, b) => b.year - a.year).forEach((item) => {
        const status = currentLang === "zh" ? item.statusZh : item.statusEn;
        const node = document.createElement("article");
        node.className = "mini-item";
        node.innerHTML = `
          <div class="mini-item-head">
            <span class="mini-year">${item.year}</span>
            ${
              status
                ? `<span class="mini-status">${escapeHtml(status)}</span>`
                : ""
            }
          </div>
          <h4>${escapeHtml(
            currentLang === "zh" ? item.titleZh : item.titleEn
          )}</h4>
          <p>${escapeHtml(
            currentLang === "zh" ? item.workZh : item.workEn
          )}</p>
        `;
        mount.appendChild(node);
      });
  }

  function setupReveal() {
    const nodes = document.querySelectorAll("[data-reveal]:not(.in)");
    if (!nodes.length) return;

    // Native CSS scroll-driven view() timeline handles reveal on compositor when supported
    if (
      window.CSS &&
      typeof window.CSS.supports === "function" &&
      window.CSS.supports("(animation-timeline: view()) and (animation-range: entry)")
    ) {
      nodes.forEach((node) => node.classList.add("in"));
      return;
    }

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      nodes.forEach((node) => node.classList.add("in"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          });
        },
        {
          threshold: 0.01,
          rootMargin: "0px 0px 120px 0px"
        }
      );
    }

    const vh = window.innerHeight || 900;
    nodes.forEach((node, index) => {
      if (node.getBoundingClientRect().top < vh + 120) {
        node.classList.add("in");
        return;
      }
      if (observedRevealNodes.has(node)) return;
      observedRevealNodes.add(node);
      node.style.transitionDelay = `${Math.min(index * 24, 180)}ms`;
      revealObserver.observe(node);
    });
  }

  function setupParallax() {
    const moving = Array.from(document.querySelectorAll("[data-parallax]"));
    if (!moving.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let vh = window.innerHeight;
    let isDesktop = !window.matchMedia("(max-width: 900px)").matches;
    let cachedItems = [];
    let scrollRafId = 0;
    let resizeRafId = 0;

    const measure = () => {
      vh = window.innerHeight || 1;
      isDesktop = !window.matchMedia("(max-width: 900px)").matches;
      const scrollY = window.scrollY;

      cachedItems = moving.map((el) => {
        const prevTransform = el.style.transform;
        el.style.transform = "";
        const rect = el.getBoundingClientRect();
        el.style.transform = prevTransform;
        return {
          el,
          speed: Number(el.getAttribute("data-parallax")) || 0,
          baseCenterY: rect.top + scrollY + rect.height * 0.5,
          isPoster: el.classList.contains("poster-focus")
        };
      });
    };

    const applyParallax = () => {
      scrollRafId = 0;
      if (!isDesktop) {
        cachedItems.forEach((item) => {
          item.el.style.transform = "";
        });
        posterParallaxY = 0;
        return;
      }

      const scrollY = window.scrollY;
      cachedItems.forEach((item) => {
        const currentCenterY = item.baseCenterY - scrollY;
        const progress = (currentCenterY - vh * 0.5) / vh;
        const shift = progress * item.speed * -80;
        if (item.isPoster) {
          posterParallaxY = shift;
        }
        item.el.style.transform = `translateY(${shift.toFixed(2)}px)`;
      });
    };

    const scheduleScroll = () => {
      if (scrollRafId) return;
      scrollRafId = requestAnimationFrame(applyParallax);
    };

    const scheduleResize = () => {
      if (resizeRafId) return;
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        measure();
        applyParallax();
      });
    };

    measure();
    applyParallax();
    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", scheduleResize, { passive: true });
  }

  function setupPosterTilt() {
    const poster = document.querySelector(".poster-focus");
    if (!poster) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cachedRect = null;
    let tiltRafId = 0;
    let latestX = 0;
    let latestY = 0;

    const refreshRect = () => {
      if (window.matchMedia("(max-width: 900px)").matches) {
        cachedRect = null;
        return;
      }
      cachedRect = poster.getBoundingClientRect();
    };

    const applyTilt = () => {
      tiltRafId = 0;
      if (!cachedRect || !cachedRect.width || !cachedRect.height) return;
      const x = (latestX - cachedRect.left) / cachedRect.width;
      const y = (latestY - cachedRect.top) / cachedRect.height;
      const rotateY = (x - 0.5) * 10;
      const rotateX = (0.5 - y) * 8;
      const yShift = posterParallaxY - 2;
      poster.style.transform = `translateY(${yShift.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    };

    poster.addEventListener("mouseenter", refreshRect);

    poster.addEventListener("mousemove", (event) => {
      if (window.matchMedia("(max-width: 900px)").matches) return;
      if (!cachedRect) refreshRect();
      latestX = event.clientX;
      latestY = event.clientY;
      if (!tiltRafId) {
        tiltRafId = requestAnimationFrame(applyTilt);
      }
    });

    poster.addEventListener("mouseleave", () => {
      if (tiltRafId) {
        cancelAnimationFrame(tiltRafId);
        tiltRafId = 0;
      }
      poster.style.transform = `translateY(${posterParallaxY.toFixed(2)}px) rotateX(0deg) rotateY(0deg)`;
    });

    window.addEventListener(
      "resize",
      () => {
        cachedRect = null;
      },
      { passive: true }
    );
  }

  function repaint() {
    applyI18n();
    renderHeroStats();
    setupWorksControls();
    setupFilterButtons();
    renderWorks();
    renderFeatured();
    renderGalleryControls();
    renderGallery();
    renderNewsFilter();
    renderNews();
    renderAnalysisOverview();
    renderCareerTimeline();
    renderRatingBars();
    renderAwards();
    setupReveal();

    if (activeWorkModalId) {
      const work = getWorkById(activeWorkModalId);
      if (work) renderWorkModalContent(work);
    }
    if (activeLightboxIndex >= 0) {
      renderLightboxContent();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    ensurePopoverPolyfill();
    setupResponsiveNavbar();

    const switchBtn = document.querySelector("#lang-switch");
    if (switchBtn) {
      switchBtn.addEventListener("click", () => {
        currentLang = currentLang === "zh" ? "en" : "zh";
        localStorage.setItem("liuyifei-lang", currentLang);
        repaint();
      });
    }

    setupWorkModalEvents();
    setupLightboxEvents();
    repaint();
    setupParallax();
    setupPosterTilt();
  });
})();
