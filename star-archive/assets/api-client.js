(function () {
  const DEFAULT_TMDB_BASE = "https://api.themoviedb.org/3";
  const TMDB_IMG_W780 = "https://image.tmdb.org/t/p/w780";
  const TMDB_IMG_ORIGINAL = "https://image.tmdb.org/t/p/original";

  const IMAGE_EXCLUDE_EXT_RE = /\.(svg|ogg|ogv|webm|pdf|djvu|tif|tiff|gif|midi|wav|flac|mp3)$/i;
  const IMAGE_EXCLUDE_NAME_RE =
    /(flag_of_|icon|logo|symbol|oojs_ui|edit-ltr|ambox|padlock|crystal_|nuvola_|question_book|disambig|stub|folder|speaker|sound|arrow|star_rating|pictogram|locator_map|coat_of_arms|signature|autograph|commons-logo|wiki_letter|wikidata|wikipedia|replace_this_image|no_image|blank|transparent|spacer|barcode|qr_code)/i;

  function sanitizeUrl(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (_) {
      return "";
    }
    return "";
  }

  function sanitizeBaseUrl(raw) {
    const clean = sanitizeUrl(raw);
    if (!clean) return DEFAULT_TMDB_BASE;
    return clean.replace(/\/+$/, "");
  }

  async function fetchJson(url, signal, extraHeaders) {
    const headers = Object.assign({ Accept: "application/json" }, extraHeaders || {});
    const res = await fetch(url, {
      method: "GET",
      headers,
      signal
    });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  async function fetchJsonWithTimeout(url, parentSignal, timeoutMs, extraHeaders) {
    const controller = new AbortController();
    const onParentAbort = () => controller.abort();
    if (parentSignal) {
      if (parentSignal.aborted) {
        controller.abort();
      } else {
        parentSignal.addEventListener("abort", onParentAbort, { once: true });
      }
    }
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetchJson(url, controller.signal, extraHeaders);
    } finally {
      clearTimeout(timer);
      if (parentSignal) {
        parentSignal.removeEventListener("abort", onParentAbort);
      }
    }
  }

  function buildCommonsUrl(filename, width) {
    if (!filename || typeof filename !== "string") return "";
    const normalized = filename.replace(/ /g, "_");
    const encoded = encodeURIComponent(normalized);
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encoded}?width=${width || 1000}`;
  }

  function cleanText(raw) {
    if (!raw || typeof raw !== "string") return "";
    return raw
      .replace(/\[\d+\]/g, "")
      .replace(/\[注\s*\d+\]/g, "")
      .replace(/\[來源請求\]|\[来源请求\]|\[citation needed\]/gi, "")
      .replace(/\[编辑\]|\[編輯\]|\[edit\]/gi, "")
      .replace(/\u200B|\uFEFF/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripBookQuotes(title) {
    let s = cleanText(title);
    const pairs = [
      ["《", "》"],
      ["「", "」"],
      ["『", "』"],
      ["“", "”"],
      ['"', '"'],
      ["'", "'"]
    ];
    for (const [open, close] of pairs) {
      if (s.startsWith(open) && s.endsWith(close) && s.indexOf(close, 1) === s.length - 1) {
        s = s.slice(1, -1).trim();
      }
    }
    return s;
  }

  function normalizeTitleKey(title) {
    return stripBookQuotes(title)
      .toLowerCase()
      .replace(/[：:·・\-—–_（）()\[\]【】《》「」『』,，.。!?！？'"“”‘’\s]+/g, "");
  }

  function extractYear(raw) {
    if (typeof raw === "number" && raw >= 1900 && raw <= 2100) return raw;
    const str = String(raw || "");
    const match = str.match(/\b(19\d{2}|20\d{2})\b/);
    return match ? Number(match[1]) : 0;
  }

  function extractYearSpanFromText(text) {
    const matches = String(text || "").match(/\b(19\d{2}|20\d{2})\b/g);
    if (!matches || !matches.length) return "";
    const nums = [...new Set(matches.map(Number))].toSorted((a, b) => a - b);
    if (nums.length === 1) return String(nums[0]);
    return `${nums[0]}–${nums[nums.length - 1]}`;
  }

  function truncateAtSentence(text, maxLen) {
    const clean = cleanText(text);
    if (clean.length <= maxLen) return clean;
    const slice = clean.slice(0, maxLen);
    const lastStop = Math.max(
      slice.lastIndexOf("。"),
      slice.lastIndexOf("！"),
      slice.lastIndexOf("？"),
      slice.lastIndexOf(". "),
      slice.lastIndexOf("；"),
      slice.lastIndexOf("; ")
    );
    if (lastStop > maxLen * 0.55) {
      return slice.slice(0, lastStop + 1).trim();
    }
    return `${slice.trim()}…`;
  }

  function getCleanNodeText(node) {
    if (!node) return "";
    const clone = node.cloneNode(true);
    clone
      .querySelectorAll("sup, style, script, .mw-editsection, .noprint, .sortkey, .reference")
      .forEach((n) => n.remove());
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    clone.querySelectorAll("small").forEach((sm) => {
      sm.before(" ");
    });
    return cleanText(clone.textContent || "");
  }

  function extractWikiLinksFromCell(cell, wikiLang) {
    const links = [];
    if (!cell) return links;
    const anchors = cell.querySelectorAll("a[href]");
    for (const a of anchors) {
      if (a.classList.contains("new")) continue;
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("/wiki/")) continue;
      const rawTitle = href.slice(6).split("#")[0];
      if (!rawTitle) continue;
      let decoded = "";
      try {
        decoded = decodeURIComponent(rawTitle).replace(/_/g, " ");
      } catch (_) {
        decoded = rawTitle.replace(/_/g, " ");
      }
      if (/^(File|Image|Category|Help|Wikipedia|Special|Template|Portal|Talk|文件|分类|分類|帮助|幫助|维基百科|維基百科|特殊|模板):/i.test(decoded)) {
        continue;
      }
      const label = cleanText(a.textContent || "");
      const url = sanitizeUrl(
        `https://${wikiLang}.wikipedia.org/wiki/${encodeURIComponent(decoded.replace(/ /g, "_"))}`
      );
      if (decoded && url) {
        links.push({ title: decoded, label, url });
      }
    }
    return links;
  }

  function parseWikiTable(tableEl, wikiLang) {
    const rows = Array.from(tableEl.querySelectorAll("tr"));
    if (!rows.length) return { headers: [], rows: [] };

    const grid = [];
    const spanTracker = [];

    for (let r = 0; r < rows.length; r++) {
      const tr = rows[r];
      const cells = Array.from(tr.children).filter(
        (c) => c.tagName === "TD" || c.tagName === "TH"
      );
      const rowData = [];
      let colIdx = 0;

      const advanceOccupied = () => {
        while (spanTracker[colIdx] && spanTracker[colIdx].remaining > 0) {
          rowData.push(spanTracker[colIdx].cell);
          spanTracker[colIdx].remaining -= 1;
          colIdx += 1;
        }
      };

      advanceOccupied();

      for (const cell of cells) {
        advanceOccupied();
        const rowSpan = Math.max(1, Math.min(30, parseInt(cell.getAttribute("rowspan") || "1", 10) || 1));
        const colSpan = Math.max(1, Math.min(12, parseInt(cell.getAttribute("colspan") || "1", 10) || 1));
        const parsedCell = {
          isHeader: cell.tagName === "TH",
          text: getCleanNodeText(cell),
          links: extractWikiLinksFromCell(cell, wikiLang)
        };

        for (let cs = 0; cs < colSpan; cs++) {
          rowData.push(parsedCell);
          if (rowSpan > 1) {
            spanTracker[colIdx] = {
              remaining: rowSpan - 1,
              cell: parsedCell
            };
          }
          colIdx += 1;
        }
      }

      advanceOccupied();
      if (rowData.length) {
        grid.push(rowData);
      }
    }

    if (!grid.length) return { headers: [], rows: [] };

    let headerRowIdx = 0;
    for (let i = 0; i < Math.min(3, grid.length); i++) {
      const headerCount = grid[i].filter((c) => c.isHeader).length;
      if (headerCount >= Math.ceil(grid[i].length / 2)) {
        headerRowIdx = i;
      } else if (i > 0) {
        break;
      }
    }

    const headers = grid[headerRowIdx].map((c) => c.text.toLowerCase());
    const dataRows = grid.slice(headerRowIdx + 1);
    return { headers, rows: dataRows };
  }

  function findColumnIndex(headers, patterns) {
    for (const re of patterns) {
      const idx = headers.findIndex((h) => re.test(h));
      if (idx !== -1) return idx;
    }
    return -1;
  }

  function classifySection(h2Text, h3Text) {
    const combined = `${h2Text} ${h3Text}`.trim();
    const lower = combined.toLowerCase();

    if (/(参考|參考|外部链|外部連|外部链接|注释|注釋|脚注|腳註|reference|external link|see also|further reading|notes)/i.test(lower)) {
      return "ignore";
    }
    if (/(获奖|獲獎|荣誉|榮譽|奖项|獎項|得奖|得獎|提名|awards?|honors?|honours?|accolades?)/i.test(lower)) {
      return "awards";
    }
    if (/(音乐作品|音樂作品|单曲|單曲|专辑|專輯|唱片|discography|singles?|albums?|soundtrack|ost\b|concert|巡演|演唱会|演唱會)/i.test(lower)) {
      return "music";
    }
    if (/(话剧|話劇|舞台剧|舞台劇|舞台作品|theatre|theater|stage)/i.test(lower)) {
      return "stage";
    }
    if (/(综艺|綜藝|真人秀|节目|節目|variety|reality show)/i.test(lower)) {
      return "variety";
    }
    if (/(电视|電視|网络剧|網絡劇|剧集|劇集|连续剧|連續劇|television|tv series|drama|web series)/i.test(lower)) {
      return "tv";
    }
    if (/(电影|電影|微电影|微電影|短片|院线|filmography|films?|movies?|cinema)/i.test(lower)) {
      if (/(电视剧|電視劇|剧集|劇集|television|tv)/i.test(h3Text.toLowerCase())) {
        return "tv";
      }
      return "film";
    }
    if (/(影视作品|影視作品|主要作品|演艺作品|演藝作品|代表作品|作品列表)/i.test(lower)) {
      return "works";
    }
    if (/(早年|生平|背景|个人经历|個人經歷|演艺经历|演藝經歷|演艺生涯|演藝生涯|事业|事業|简介|簡介|early life|biography|career|life and career|acting career|music career|film career)/i.test(lower)) {
      return "career";
    }
    return "other";
  }

  function detectWorkTypeFromHeaders(headers, sectionKind) {
    const joined = headers.join(" ");
    if (sectionKind === "tv") return { type: "tv", genreZh: "电视剧", genreEn: "TV Series" };
    if (sectionKind === "variety") return { type: "tv", genreZh: "综艺节目", genreEn: "Variety Show" };
    if (sectionKind === "film") return { type: "film", genreZh: "电影", genreEn: "Film" };
    if (/(首播|剧名|劇名|频道|頻道|集数|集數|television|series|network|episode)/i.test(joined)) {
      return { type: "tv", genreZh: "电视剧", genreEn: "TV Series" };
    }
    if (/(节目|節目|综艺|綜藝|variety)/i.test(joined)) {
      return { type: "tv", genreZh: "综艺节目", genreEn: "Variety Show" };
    }
    return { type: "film", genreZh: "电影", genreEn: "Film" };
  }

  function isLikelyWorkTable(headers) {
    if (headers.length < 2) return false;
    const joined = headers.join(" ");
    if (/(歌曲|单曲|單曲|专辑|專輯|唱片|album|song|track|single)/i.test(joined)) {
      return false;
    }
    if (/(奖项|獎項|颁奖|頒獎|award|ceremony|category|result|status|结果|結果)/i.test(joined)) {
      return false;
    }
    return /(剧名|劇名|片名|电影|電影|作品|节目|節目|名称|名稱|title|film|drama|series|movie)/i.test(joined);
  }

  function isLikelyAwardTable(headers) {
    if (headers.length < 2) return false;
    const joined = headers.join(" ");
    return /(奖项|獎項|颁奖|頒獎|荣誉|榮譽|类别|類別|结果|結果|award|ceremony|category|result|status|nomination|honor)/i.test(joined);
  }

  function normalizeAwardStatus(raw) {
    const s = cleanText(raw);
    const lower = s.toLowerCase();
    if (!s) return { statusZh: "荣誉", statusEn: "Award" };
    if (/(获奖|獲獎|得奖|得獎|胜出|勝出|冠軍|冠军|won|winner)/i.test(lower)) {
      return { statusZh: "获奖", statusEn: "Won" };
    }
    if (/(提名|入围|入圍|nominated|nominee|shortlist)/i.test(lower)) {
      return { statusZh: "提名", statusEn: "Nominated" };
    }
    if (/(待定|pending)/i.test(lower)) {
      return { statusZh: "待定", statusEn: "Pending" };
    }
    return { statusZh: s.slice(0, 12), statusEn: s.slice(0, 18) };
  }

  function parseWikipediaHtmlDocument(html, wikiLang) {
    const empty = { works: [], careerSections: [], awards: [] };
    if (!html || typeof html !== "string" || typeof DOMParser === "undefined") {
      return empty;
    }

    const doc = new DOMParser().parseFromString(html, "text/html");
    const root = doc.querySelector(".mw-parser-output") || doc.body;
    if (!root) return empty;

    const works = [];
    const awards = [];
    const careerSections = [];
    const seenTables = new Set();

    let currentH2 = "";
    let currentH3 = "";
    let activeCareerBucket = null;

    const flushCareerBucket = () => {
      if (activeCareerBucket && activeCareerBucket.paragraphs.length > 0) {
        careerSections.push(activeCareerBucket);
      }
      activeCareerBucket = null;
    };

    const startCareerBucket = (headingText, parentHeading) => {
      flushCareerBucket();
      activeCareerBucket = {
        heading: headingText,
        parentHeading: parentHeading || "",
        paragraphs: []
      };
    };

    const processWorkTable = (tableEl, sectionKind) => {
      const parsed = parseWikiTable(tableEl, wikiLang);
      if (!parsed.headers.length || !parsed.rows.length) return;
      if (!isLikelyWorkTable(parsed.headers)) return;

      const yearCol = findColumnIndex(parsed.headers, [
        /^(首播|上映|发行|播出|年份|时间|日期|year|release|date)/i,
        /(年份|日期|时间|year)/i
      ]);
      const enTitleCol = findColumnIndex(parsed.headers, [
        /english\s*title/i,
        /英文/i
      ]);
      const zhTitleCol = findColumnIndex(parsed.headers, [
        /chinese\s*title/i,
        /中文/i,
        /^(剧名|劇名|片名|电影名|電影名|作品名|节目名称|節目名稱|作品|名称|名稱)$/i
      ]);
      const genericTitleCol = findColumnIndex(parsed.headers, [
        /^(title|film|drama|series|movie|show|program|work)/i,
        /(剧名|劇名|片名|电影|電影|节目|節目|作品|title|name)/i
      ]);
      const roleCol = findColumnIndex(parsed.headers, [
        /^(角色|饰演|飾演|扮演|role|character)/i,
        /(角色|role|character)/i
      ]);
      const notesCol = findColumnIndex(parsed.headers, [
        /^(备注|備註|说明|說明|简介|簡介|频道|頻道|平台|notes?|network|remarks?)/i,
        /(备注|備註|note|network|channel)/i
      ]);

      const { type, genreZh, genreEn } = detectWorkTypeFromHeaders(parsed.headers, sectionKind);

      for (const row of parsed.rows) {
        const titleCell =
          (wikiLang === "zh"
            ? row[zhTitleCol] || row[genericTitleCol] || row[enTitleCol]
            : row[enTitleCol] || row[genericTitleCol] || row[zhTitleCol]) || null;
        if (!titleCell) continue;

        const rawPrimaryTitle = stripBookQuotes(titleCell.text);
        if (!rawPrimaryTitle || rawPrimaryTitle.length < 1 || /^(待定|待播|未定|tba|tbd|—|-|\/)$/i.test(rawPrimaryTitle)) {
          continue;
        }

        const zhCell = zhTitleCol !== -1 ? row[zhTitleCol] : null;
        const enCell = enTitleCol !== -1 ? row[enTitleCol] : null;

        const titleZh =
          wikiLang === "zh"
            ? rawPrimaryTitle
            : stripBookQuotes(zhCell?.text || "") || rawPrimaryTitle;
        const titleEn =
          wikiLang === "en"
            ? rawPrimaryTitle
            : stripBookQuotes(enCell?.text || "") || rawPrimaryTitle;

        const year = yearCol !== -1 && row[yearCol] ? extractYear(row[yearCol].text) : 0;
        const roleRaw = roleCol !== -1 && row[roleCol] ? cleanText(row[roleCol].text) : "";
        const notesRaw = notesCol !== -1 && row[notesCol] ? cleanText(row[notesCol].text) : "";

        const cleanRole = /^(—|-|不适用|不適用|n\/a|\/)$/i.test(roleRaw) ? "" : roleRaw;
        const cleanNotes = /^(—|-|不适用|不適用|n\/a|\/)$/i.test(notesRaw) ? "" : notesRaw;

        const primaryLink = titleCell.links[0] || null;
        const wikiTitle = primaryLink ? primaryLink.title : "";
        const wikiUrl = primaryLink ? primaryLink.url : "";

        const isMicroFilm = /(微电影|微電影|网络电影|網絡電影|短片|short film|web film)/i.test(cleanNotes);
        const finalType = isMicroFilm ? "film" : type;
        const finalGenreZh = isMicroFilm ? "网络电影" : genreZh;
        const finalGenreEn = isMicroFilm ? "Web Film" : genreEn;

        const summaryZh = cleanNotes
          ? `${year ? `${year}年` : ""}${finalGenreZh}作品${cleanRole ? `，饰演「${cleanRole}」` : ""}。${cleanNotes}`
          : `${year ? `${year}年` : ""}${finalGenreZh}作品${cleanRole ? `，饰演「${cleanRole}」` : ""}，收录自维基百科公开影视年表。`;
        const summaryEn = cleanNotes
          ? `${year ? `${year} ` : ""}${finalGenreEn}${cleanRole ? ` as ${cleanRole}` : ""}. ${cleanNotes}`
          : `${year ? `${year} ` : ""}${finalGenreEn}${cleanRole ? ` featuring role ${cleanRole}` : ""}, indexed from Wikipedia filmography.`;

        works.push({
          id: `wp-${wikiLang}-${normalizeTitleKey(rawPrimaryTitle).slice(0, 24)}-${year || works.length}`,
          year,
          type: finalType,
          genreZh: finalGenreZh,
          genreEn: finalGenreEn,
          titleZh,
          titleEn,
          roleZh: wikiLang === "zh" ? cleanRole : "",
          roleEn: wikiLang === "en" ? cleanRole : "",
          rating: null,
          summaryZh,
          summaryEn,
          synopsisZh: summaryZh,
          synopsisEn: summaryEn,
          tagsZh: [finalGenreZh, "Wikipedia"],
          tagsEn: [finalGenreEn, "Wikipedia"],
          poster: "",
          wikiTitleZh: wikiLang === "zh" ? wikiTitle : "",
          wikiTitleEn: wikiLang === "en" ? wikiTitle : "",
          links: wikiUrl ? { wiki: wikiUrl } : {}
        });
      }
    };

    const processWorkList = (listEl, sectionKind) => {
      if (sectionKind !== "tv" && sectionKind !== "film" && sectionKind !== "works" && sectionKind !== "variety") {
        return;
      }
      const items = Array.from(listEl.querySelectorAll(":scope > li"));
      const isTv = sectionKind === "tv" || sectionKind === "variety";
      const genreZh = sectionKind === "variety" ? "综艺节目" : isTv ? "电视剧" : "电影";
      const genreEn = sectionKind === "variety" ? "Variety Show" : isTv ? "TV Series" : "Film";

      for (const li of items) {
        const text = getCleanNodeText(li);
        if (!text || text.length < 4) continue;
        const year = extractYear(text);
        const links = extractWikiLinksFromCell(li, wikiLang);

        let title = "";
        const bookMatch = text.match(/《([^》]{1,40})》/);
        if (bookMatch) {
          title = cleanText(bookMatch[1]);
        } else if (links[0] && links[0].label.length >= 2) {
          title = stripBookQuotes(links[0].label);
        } else {
          const stripped = text
            .replace(/^\d{4}\s*年?\s*[:：\-—–]?\s*/, "")
            .split(/[（(，,。;；]/)[0];
          title = stripBookQuotes(stripped);
        }

        if (!title || title.length < 2 || title.length > 50 || /^\d+$/.test(title)) continue;

        const roleMatch = text.match(/(?:饰演|飾演|饰|飾|扮演|as)\s*[：:「『"“]?([^，,。；;）)\n]{1,24})/i);
        const cleanRole = roleMatch ? cleanText(roleMatch[1]).replace(/[」』"”]+$/, "") : "";
        const primaryLink = links.find((l) => normalizeTitleKey(l.label) === normalizeTitleKey(title)) || links[0] || null;

        works.push({
          id: `wpl-${wikiLang}-${normalizeTitleKey(title).slice(0, 24)}-${year || works.length}`,
          year,
          type: isTv ? "tv" : "film",
          genreZh,
          genreEn,
          titleZh: title,
          titleEn: title,
          roleZh: wikiLang === "zh" ? cleanRole : "",
          roleEn: wikiLang === "en" ? cleanRole : "",
          rating: null,
          summaryZh: truncateAtSentence(text, 120),
          summaryEn: truncateAtSentence(text, 140),
          synopsisZh: truncateAtSentence(text, 180),
          synopsisEn: truncateAtSentence(text, 200),
          tagsZh: [genreZh, "Wikipedia"],
          tagsEn: [genreEn, "Wikipedia"],
          poster: "",
          wikiTitleZh: wikiLang === "zh" && primaryLink ? primaryLink.title : "",
          wikiTitleEn: wikiLang === "en" && primaryLink ? primaryLink.title : "",
          links: primaryLink ? { wiki: primaryLink.url } : {}
        });
      }
    };

    const processAwardTable = (tableEl) => {
      const parsed = parseWikiTable(tableEl, wikiLang);
      if (!parsed.headers.length || !parsed.rows.length) return;
      if (!isLikelyAwardTable(parsed.headers)) return;

      const yearCol = findColumnIndex(parsed.headers, [/^(年份|时间|日期|year)/i, /(年份|year)/i]);
      const awardCol = findColumnIndex(parsed.headers, [
        /^(奖项|獎項|颁奖|頒獎|award|ceremony|organization|event)/i,
        /(奖项|獎項|award|ceremony)/i
      ]);
      const catCol = findColumnIndex(parsed.headers, [
        /^(类别|類別|项目|項目|奖项名称|獎項名稱|category)/i,
        /(类别|類別|category)/i
      ]);
      const workCol = findColumnIndex(parsed.headers, [
        /^(作品|提名作品|入围作品|work|nominated work|film|drama)/i,
        /(作品|work)/i
      ]);
      const statusCol = findColumnIndex(parsed.headers, [
        /^(结果|結果|状态|狀態|result|status|outcome)/i,
        /(结果|結果|result|status)/i
      ]);

      for (const row of parsed.rows) {
        const yearVal = yearCol !== -1 && row[yearCol] ? extractYear(row[yearCol].text) : 0;
        const awardName = awardCol !== -1 && row[awardCol] ? cleanText(row[awardCol].text) : "";
        const catName = catCol !== -1 && row[catCol] ? cleanText(row[catCol].text) : "";
        const workName = workCol !== -1 && row[workCol] ? stripBookQuotes(row[workCol].text) : "";
        const statusRaw = statusCol !== -1 && row[statusCol] ? cleanText(row[statusCol].text) : "";

        const parts = [awardName, catName].filter(Boolean);
        if (!parts.length) continue;

        let combinedTitle = parts.join(" · ");
        if (workName && !/^(—|-|不适用|不適用|n\/a|\/)$/i.test(workName)) {
          combinedTitle += wikiLang === "zh" ? `（《${workName}》）` : ` (${workName})`;
        }

        const { statusZh, statusEn } = normalizeAwardStatus(statusRaw);
        awards.push({
          year: yearVal ? String(yearVal) : "—",
          statusZh,
          statusEn,
          titleZh: combinedTitle,
          titleEn: combinedTitle
        });
      }
    };

    const processAwardList = (listEl) => {
      const items = Array.from(listEl.querySelectorAll(":scope > li"));
      for (const li of items) {
        const text = getCleanNodeText(li);
        if (!text || text.length < 6) continue;
        const year = extractYear(text);
        const { statusZh, statusEn } = normalizeAwardStatus(text);
        const cleaned = text.replace(/^\d{4}\s*年?\s*[:：\-—–]?\s*/, "").trim();
        if (!cleaned) continue;
        awards.push({
          year: year ? String(year) : "—",
          statusZh,
          statusEn,
          titleZh: truncateAtSentence(cleaned, 110),
          titleEn: truncateAtSentence(cleaned, 130)
        });
      }
    };

    const children = Array.from(root.children);
    for (const node of children) {
      let headingEl = null;
      if (/^H[2-4]$/.test(node.tagName)) {
        headingEl = node;
      } else if (node.classList && node.classList.contains("mw-heading")) {
        headingEl = node.querySelector("h2, h3, h4");
      }

      if (headingEl) {
        const level = Number(headingEl.tagName.slice(1));
        const text = getCleanNodeText(headingEl);
        if (level === 2) {
          currentH2 = text;
          currentH3 = "";
        } else {
          currentH3 = text;
        }
        const kind = classifySection(currentH2, currentH3);
        if (kind === "career") {
          startCareerBucket(currentH3 || currentH2, currentH3 ? currentH2 : "");
        } else {
          flushCareerBucket();
        }
        continue;
      }

      const sectionKind = classifySection(currentH2, currentH3);
      if (sectionKind === "ignore") continue;

      if (sectionKind === "career" && node.tagName === "P") {
        const para = getCleanNodeText(node);
        if (para.length >= 24) {
          if (!activeCareerBucket) {
            startCareerBucket(currentH3 || currentH2, currentH3 ? currentH2 : "");
          }
          activeCareerBucket.paragraphs.push(para);
        }
        continue;
      }

      const tables = node.matches && node.matches("table.wikitable")
        ? [node]
        : node.querySelectorAll
          ? Array.from(node.querySelectorAll("table.wikitable"))
          : [];

      if (tables.length) {
        for (const tbl of tables) {
          if (seenTables.has(tbl)) continue;
          seenTables.add(tbl);
          if (sectionKind === "awards") {
            processAwardTable(tbl);
          } else if (
            sectionKind === "tv" ||
            sectionKind === "film" ||
            sectionKind === "works" ||
            sectionKind === "variety"
          ) {
            processWorkTable(tbl, sectionKind);
          } else if (sectionKind === "other") {
            const probe = parseWikiTable(tbl, wikiLang);
            if (isLikelyAwardTable(probe.headers)) {
              processAwardTable(tbl);
            } else if (isLikelyWorkTable(probe.headers)) {
              processWorkTable(tbl, "works");
            }
          }
        }
        continue;
      }

      if (node.tagName === "UL" || node.tagName === "OL") {
        if (sectionKind === "awards") {
          processAwardList(node);
        } else if (
          sectionKind === "tv" ||
          sectionKind === "film" ||
          sectionKind === "works" ||
          sectionKind === "variety"
        ) {
          processWorkList(node, sectionKind);
        }
      }
    }

    flushCareerBucket();

    return { works, careerSections, awards };
  }

  function buildCareerErasFromSections(zhSections, enSections, meta) {
    const normalizeBucket = (sections, lang) => {
      const items = [];
      for (const sec of sections || []) {
        const heading = cleanText(sec.heading);
        const paras = (sec.paragraphs || []).filter((p) => p.length >= 24);
        if (!paras.length) continue;

        // If a single broad section like "演艺经历" or "Career" has 3+ paragraphs, split into chronological phases
        if (sections.length <= 2 && paras.length >= 3 && /(演艺经历|演藝經歷|演艺生涯|career|biography)/i.test(heading)) {
          const chunkSize = Math.ceil(paras.length / Math.min(3, paras.length));
          for (let i = 0; i < paras.length; i += chunkSize) {
            const chunk = paras.slice(i, i + chunkSize).join(" ");
            const span = extractYearSpanFromText(chunk) || (i === 0 ? "EARLY" : "STAGE");
            const phaseLabelZh =
              i === 0 ? "出道与崭露头角" : i + chunkSize >= paras.length ? "代表作与进阶期" : "多维作品积累期";
            const phaseLabelEn =
              i === 0 ? "Debut & Early Recognition" : i + chunkSize >= paras.length ? "Leading Roles & Momentum" : "Expanding Screen Presence";
            items.push({
              span,
              title: lang === "zh" ? `${heading} · ${phaseLabelZh}` : `${heading} · ${phaseLabelEn}`,
              summary: truncateAtSentence(chunk, lang === "zh" ? 165 : 210)
            });
          }
        } else {
          const joined = paras.slice(0, 2).join(" ");
          const span = extractYearSpanFromText(heading) || extractYearSpanFromText(joined) || "";
          items.push({
            span,
            title: heading,
            summary: truncateAtSentence(joined, lang === "zh" ? 165 : 210)
          });
        }
      }
      return items.slice(0, 4);
    };

    const zhEras = normalizeBucket(zhSections, "zh");
    const enEras = normalizeBucket(enSections, "en");
    const count = Math.max(zhEras.length, enEras.length);

    if (count >= 2) {
      const merged = [];
      for (let i = 0; i < Math.min(4, count); i++) {
        const z = zhEras[i] || zhEras[zhEras.length - 1] || null;
        const e = enEras[i] || enEras[enEras.length - 1] || null;
        const span =
          (z && z.span) ||
          (e && e.span) ||
          (i === 0 && meta.birthYear ? `${meta.birthYear}–` : `PHASE ${i + 1}`);
        merged.push({
          num: `0${i + 1}`,
          span,
          titleZh: z?.title || e?.title || `生涯阶段 0${i + 1}`,
          titleEn: e?.title || z?.title || `Career Phase 0${i + 1}`,
          summaryZh: z?.summary || e?.summary || "",
          summaryEn: e?.summary || z?.summary || ""
        });
      }
      return merged;
    }

    // Fallback: synthesize informative cards from bio + real works/awards stats
    const years = (meta.works || []).map((w) => w.year).filter((y) => y > 1900).toSorted((a, b) => a - b);
    const workSpan = years.length >= 2 ? `${years[0]}–${years[years.length - 1]}` : years[0] ? `${years[0]}–` : (meta.birthYear ? `${meta.birthYear}–` : "PROFILE");
    const filmCount = (meta.works || []).filter((w) => w.type === "film").length;
    const tvCount = (meta.works || []).filter((w) => w.type === "tv").length;

    const firstCard = zhEras[0] || enEras[0];
    return [
      {
        num: "01",
        span: firstCard?.span || (meta.birthYear ? `${meta.birthYear}–` : "PROFILE"),
        titleZh: firstCard?.title || "百科人物概览",
        titleEn: firstCard?.title || "Encyclopedia Overview",
        summaryZh: firstCard?.summary || truncateAtSentence(meta.bioZh || meta.descZh || "已从 Wikipedia 与 Wikidata 完成实时档案构建。", 165),
        summaryEn: firstCard?.summary || truncateAtSentence(meta.bioEn || meta.descEn || "Real-time profile assembled from Wikipedia and Wikidata.", 200)
      },
      {
        num: "02",
        span: workSpan,
        titleZh: "影视与公开作品脉络",
        titleEn: "Screen Filmography & Credits",
        summaryZh: (meta.works || []).length
          ? `已从公开维基百科与 Wikidata 知识图谱整合 ${meta.works.length} 部作品（含 ${tvCount} 部剧集/节目、${filmCount} 部电影），覆盖 ${workSpan} 期间的重要银幕与荧屏节点。`
          : "已索引基础公开资料；可点击外部维基链接或配置可选 TMDB API Key 获取更多影视年表。",
        summaryEn: (meta.works || []).length
          ? `Aggregated ${meta.works.length} screen credits (${tvCount} TV/shows, ${filmCount} films) spanning ${workSpan} from Wikipedia and Wikidata.`
          : "Core public profile indexed. Visit external encyclopedia links or add an optional TMDB API Key for expanded credits."
      }
    ];
  }

  function extractClaimIds(claims, prop, limit) {
    const list = claims && Array.isArray(claims[prop]) ? claims[prop] : [];
    const ids = [];
    for (const item of list) {
      const id = item?.mainsnak?.datavalue?.value?.id;
      if (id && !ids.includes(id)) {
        ids.push(id);
        if (ids.length >= limit) break;
      }
    }
    return ids;
  }

  function extractClaimString(claims, prop) {
    const list = claims && Array.isArray(claims[prop]) ? claims[prop] : [];
    for (const item of list) {
      const val = item?.mainsnak?.datavalue?.value;
      if (typeof val === "string" && val.trim()) {
        return val.trim();
      }
    }
    return "";
  }

  function extractBirthYear(claims) {
    const list = claims && Array.isArray(claims.P569) ? claims.P569 : [];
    for (const item of list) {
      const time = item?.mainsnak?.datavalue?.value?.time;
      if (typeof time === "string") {
        const match = time.match(/([+-]?\d{4})-/);
        if (match) {
          return String(Math.abs(Number(match[1])));
        }
      }
    }
    return "";
  }

  function pickLabel(entity, lang, fallbackLang) {
    const labels = entity && entity.labels ? entity.labels : {};
    if (labels[lang]?.value) return labels[lang].value;
    if (lang === "zh" && labels["zh-hans"]?.value) return labels["zh-hans"].value;
    if (lang === "zh" && labels["zh-cn"]?.value) return labels["zh-cn"].value;
    if (labels[fallbackLang]?.value) return labels[fallbackLang].value;
    const first = Object.values(labels)[0];
    return first?.value || "";
  }

  function pickDescription(entity, lang, fallbackLang) {
    const descs = entity && entity.descriptions ? entity.descriptions : {};
    if (descs[lang]?.value) return descs[lang].value;
    if (lang === "zh" && descs["zh-hans"]?.value) return descs["zh-hans"].value;
    if (descs[fallbackLang]?.value) return descs[fallbackLang].value;
    const first = Object.values(descs)[0];
    return first?.value || "";
  }

  async function searchWikipediaInLang(query, wikiLang, signal) {
    const base = `https://${wikiLang}.wikipedia.org/w/api.php`;
    const searchUrl =
      `${base}?action=query&list=search&srsearch=${encodeURIComponent(query)}` +
      `&srlimit=5&utf8=1&format=json&origin=*`;
    const searchData = await fetchJson(searchUrl, signal);
    const hits = searchData?.query?.search || [];
    if (!hits.length) return null;

    const topHit = hits[0];
    const variantParam = wikiLang === "zh" ? "&variant=zh-cn" : "";
    const detailUrl =
      `${base}?action=query&prop=extracts|pageimages|pageprops|info` +
      `&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=1000&pilicense=any&redirects=1` +
      `&inprop=url&pageids=${encodeURIComponent(String(topHit.pageid))}${variantParam}&format=json&origin=*`;
    const detailData = await fetchJson(detailUrl, signal);
    const pages = detailData?.query?.pages || {};
    const page = pages[String(topHit.pageid)] || Object.values(pages)[0];
    if (!page || page.missing) return null;

    return {
      wikiLang,
      pageId: page.pageid,
      title: page.title || topHit.title || query,
      extract: typeof page.extract === "string" ? cleanText(page.extract) : "",
      fullUrl: sanitizeUrl(page.fullurl || ""),
      thumbnail: sanitizeUrl(page.thumbnail?.source || ""),
      originalImage: sanitizeUrl(page.original?.source || ""),
      qid: page.pageprops?.wikibase_item || ""
    };
  }

  async function fetchWikipediaParse(title, wikiLang, signal) {
    if (!title) return null;
    const base = `https://${wikiLang}.wikipedia.org/w/api.php`;
    const variantParam = wikiLang === "zh" ? "&variant=zh-cn" : "";
    const url =
      `${base}?action=parse&page=${encodeURIComponent(title)}` +
      `&redirects=1&prop=text|sections|images${variantParam}&format=json&origin=*`;
    try {
      const data = await fetchJsonWithTimeout(url, signal, 6500);
      const parsed = data?.parse;
      if (!parsed || !parsed.text?.["*"]) return null;
      const extracted = parseWikipediaHtmlDocument(parsed.text["*"], wikiLang);
      const rawImages = Array.isArray(parsed.images) ? parsed.images : [];
      const candidateImages = rawImages.filter(
        (name) =>
          typeof name === "string" &&
          !IMAGE_EXCLUDE_EXT_RE.test(name) &&
          !IMAGE_EXCLUDE_NAME_RE.test(name)
      );
      return {
        wikiLang,
        title: parsed.title || title,
        works: extracted.works,
        careerSections: extracted.careerSections,
        awards: extracted.awards,
        candidateImages
      };
    } catch (_) {
      return null;
    }
  }

  async function fetchWikipediaImageInfos(filenames, wikiLang, signal) {
    const unique = [...new Set((filenames || []).filter(Boolean))].slice(0, 10);
    if (!unique.length) return [];
    const titlesParam = unique.map((n) => `File:${n}`).join("|");
    const url =
      `https://${wikiLang}.wikipedia.org/w/api.php?action=query` +
      `&titles=${encodeURIComponent(titlesParam)}&prop=imageinfo` +
      `&iiprop=url|size|mime&iiurlwidth=1000&format=json&origin=*`;
    try {
      const data = await fetchJsonWithTimeout(url, signal, 5000);
      const pages = Object.values(data?.query?.pages || {});
      const results = [];
      for (const page of pages) {
        const ii = page?.imageinfo?.[0];
        if (!ii) continue;
        if (!/^image\/(jpeg|jpg|png|webp)$/i.test(ii.mime || "")) continue;
        const w = Number(ii.width) || 0;
        const h = Number(ii.height) || 0;
        if (w < 200 || h < 200) continue;
        const ratio = w / h;
        if (ratio > 3.2 || ratio < 0.3) continue;
        const thumbUrl = sanitizeUrl(ii.thumburl || ii.url || "");
        const origUrl = sanitizeUrl(ii.url || thumbUrl);
        if (!thumbUrl) continue;
        const cleanTitle = String(page.title || "")
          .replace(/^(File|文件):/i, "")
          .replace(/\.[a-z0-9]+$/i, "")
          .replace(/_/g, " ")
          .trim();
        results.push({
          url: thumbUrl,
          originalUrl: origUrl,
          fileTitle: cleanTitle
        });
      }
      return results;
    } catch (_) {
      return [];
    }
  }

  async function fetchWorkPageImages(titles, wikiLang, signal) {
    const unique = [...new Set((titles || []).filter(Boolean))].slice(0, 24);
    const map = new Map();
    if (!unique.length) return map;

    const url =
      `https://${wikiLang}.wikipedia.org/w/api.php?action=query` +
      `&titles=${encodeURIComponent(unique.join("|"))}` +
      `&prop=pageimages&pilicense=any&piprop=thumbnail|original&pithumbsize=1000&redirects=1&format=json&origin=*`;
    try {
      const data = await fetchJsonWithTimeout(url, signal, 5500);
      const queryObj = data?.query || {};
      const normMap = new Map();
      for (const n of queryObj.normalized || []) {
        normMap.set(n.from, n.to);
      }
      const redirMap = new Map();
      for (const r of queryObj.redirects || []) {
        redirMap.set(r.from, r.to);
      }
      const pagesByTitle = new Map();
      for (const p of Object.values(queryObj.pages || {})) {
        if (!p || p.missing) continue;
        const thumb = sanitizeUrl(p.thumbnail?.source || p.original?.source || "");
        if (thumb && p.title) {
          pagesByTitle.set(p.title, thumb);
        }
      }
      for (const orig of unique) {
        const step1 = normMap.get(orig) || orig;
        const step2 = redirMap.get(step1) || step1;
        const found = pagesByTitle.get(step2) || pagesByTitle.get(step1) || pagesByTitle.get(orig);
        if (found) {
          map.set(orig, found);
        }
      }
    } catch (_) {
      return map;
    }
    return map;
  }

  async function fetchWikidataReverseWorks(qid, signal) {
    if (!qid || !/^Q\d+$/.test(qid)) return [];
    const sparql = `SELECT DISTINCT ?work ?workZh ?workEn ?year ?image ?instLabel ?zhWiki ?enWiki WHERE {
  ?work wdt:P161 wd:${qid} .
  OPTIONAL { ?work rdfs:label ?workZh . FILTER(LANG(?workZh) = "zh-hans" || LANG(?workZh) = "zh") }
  OPTIONAL { ?work rdfs:label ?workEn . FILTER(LANG(?workEn) = "en") }
  OPTIONAL { ?work wdt:P577 ?date . BIND(YEAR(?date) AS ?year) }
  OPTIONAL { ?work wdt:P18 ?image . }
  OPTIONAL { ?work wdt:P31 ?inst . }
  OPTIONAL { ?zhWiki schema:about ?work ; schema:isPartOf <https://zh.wikipedia.org/> . }
  OPTIONAL { ?enWiki schema:about ?work ; schema:isPartOf <https://en.wikipedia.org/> . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,zh" . }
} LIMIT 30`;
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
    try {
      const data = await fetchJsonWithTimeout(url, signal, 4500, {
        Accept: "application/sparql-results+json"
      });
      const bindings = data?.results?.bindings || [];
      const byQid = new Map();

      for (const b of bindings) {
        const uri = b.work?.value || "";
        const workQid = uri.split("/").pop() || "";
        if (!workQid) continue;

        const existing = byQid.get(workQid) || {
          qid: workQid,
          titleZh: "",
          titleEn: "",
          year: 0,
          image: "",
          isTv: false,
          zhWiki: "",
          enWiki: ""
        };

        if (!existing.titleZh && b.workZh?.value) existing.titleZh = cleanText(b.workZh.value);
        if (!existing.titleEn && b.workEn?.value) existing.titleEn = cleanText(b.workEn.value);
        const y = extractYear(b.year?.value);
        if (y && (!existing.year || y < existing.year)) existing.year = y;

        if (!existing.image && b.image?.value) {
          const imgVal = b.image.value;
          const filePart = decodeURIComponent(imgVal.split("/").pop() || "");
          if (filePart && !IMAGE_EXCLUDE_EXT_RE.test(filePart)) {
            existing.image = buildCommonsUrl(filePart, 800);
          }
        }
        const instStr = String(b.instLabel?.value || "");
        if (/(television|tv|series|drama|剧|電視|电视)/i.test(instStr)) {
          existing.isTv = true;
        }
        if (!existing.zhWiki && b.zhWiki?.value) existing.zhWiki = sanitizeUrl(b.zhWiki.value);
        if (!existing.enWiki && b.enWiki?.value) existing.enWiki = sanitizeUrl(b.enWiki.value);

        byQid.set(workQid, existing);
      }

      const out = [];
      for (const item of byQid.values()) {
        const titleZh = item.titleZh || item.titleEn;
        const titleEn = item.titleEn || item.titleZh;
        if (!titleZh && !titleEn) continue;

        const zhTitleFromUrl = item.zhWiki
          ? decodeURIComponent(item.zhWiki.split("/wiki/")[1] || "").replace(/_/g, " ")
          : "";
        const enTitleFromUrl = item.enWiki
          ? decodeURIComponent(item.enWiki.split("/wiki/")[1] || "").replace(/_/g, " ")
          : "";

        out.push({
          id: `wd-p161-${item.qid}`,
          year: item.year,
          type: item.isTv ? "tv" : "film",
          genreZh: item.isTv ? "剧集" : "电影",
          genreEn: item.isTv ? "TV Series" : "Film",
          titleZh,
          titleEn,
          roleZh: "主要出演",
          roleEn: "Cast Member",
          rating: null,
          summaryZh: "来自 Wikidata 反向出演关系（P161）的关联影视条目。",
          summaryEn: "Linked screen credit via Wikidata cast relationship (P161).",
          synopsisZh: "通过 Wikidata 知识图谱 P161（演员/主创）反向索引关联的影视作品。",
          synopsisEn: "Screen work discovered via Wikidata reverse cast query (P161).",
          tagsZh: ["Wikidata P161", item.isTv ? "剧集" : "电影"],
          tagsEn: ["Wikidata P161", item.isTv ? "TV" : "Film"],
          poster: item.image || "",
          wikiTitleZh: zhTitleFromUrl,
          wikiTitleEn: enTitleFromUrl,
          links: {
            wiki: item.zhWiki || item.enWiki || `https://www.wikidata.org/wiki/${encodeURIComponent(item.qid)}`
          }
        });
      }
      return out;
    } catch (_) {
      return [];
    }
  }

  function mergeAndDeduplicateWorks(sources) {
    const merged = [];
    const keyIndex = new Map();

    const getKeys = (w) => {
      const keys = [];
      const kZh = normalizeTitleKey(w.titleZh);
      const kEn = normalizeTitleKey(w.titleEn);
      const kWikiZh = normalizeTitleKey(w.wikiTitleZh);
      const kWikiEn = normalizeTitleKey(w.wikiTitleEn);
      if (kZh) keys.push(`zh:${kZh}`);
      if (kEn) keys.push(`en:${kEn}`);
      if (kWikiZh) keys.push(`zh:${kWikiZh}`);
      if (kWikiEn) keys.push(`en:${kWikiEn}`);
      return [...new Set(keys)];
    };

    const isGenericRole = (r) =>
      !r || /^(主要作品|主要出演|参演|Notable Credit|Cast Member|Cast)$/i.test(r);
    const isGenericSummary = (s) =>
      !s || /(来自 Wikidata|Structured notable work|Linked screen credit)/i.test(s);

    const mergeInto = (existing, work, keys) => {
      if (!existing.year && work.year) existing.year = work.year;
      if (!existing.poster && work.poster) existing.poster = work.poster;
      if (!existing.wikiTitleZh && work.wikiTitleZh) existing.wikiTitleZh = work.wikiTitleZh;
      if (!existing.wikiTitleEn && work.wikiTitleEn) existing.wikiTitleEn = work.wikiTitleEn;
      if (existing.titleZh === existing.titleEn && work.titleZh && /[\u4e00-\u9fff]/.test(work.titleZh)) {
        existing.titleZh = work.titleZh;
      }
      if ((!/[a-zA-Z]/.test(existing.titleEn) || existing.titleEn === existing.titleZh) && work.titleEn && /[a-zA-Z]/.test(work.titleEn)) {
        existing.titleEn = work.titleEn;
      }
      if (isGenericRole(existing.roleZh) && work.roleZh && !isGenericRole(work.roleZh)) {
        existing.roleZh = work.roleZh;
      }
      if (isGenericRole(existing.roleEn) && work.roleEn && !isGenericRole(work.roleEn)) {
        existing.roleEn = work.roleEn;
      }
      if (isGenericSummary(existing.summaryZh) && work.summaryZh && !isGenericSummary(work.summaryZh)) {
        existing.summaryZh = work.summaryZh;
        existing.synopsisZh = work.synopsisZh || work.summaryZh;
      }
      if (isGenericSummary(existing.summaryEn) && work.summaryEn && !isGenericSummary(work.summaryEn)) {
        existing.summaryEn = work.summaryEn;
        existing.synopsisEn = work.synopsisEn || work.summaryEn;
      }
      if (work.links?.wiki && !existing.links.wiki) {
        existing.links.wiki = work.links.wiki;
      }
      for (const k of keys) {
        if (!keyIndex.has(k)) keyIndex.set(k, existing);
      }
    };

    for (const source of sources) {
      const list = Array.isArray(source) ? source : source?.list || [];
      const enrichOnly = !Array.isArray(source) && Boolean(source?.enrichOnly);

      for (const work of list) {
        const keys = getKeys(work);
        if (!keys.length) continue;

        let existing = null;
        for (const k of keys) {
          if (keyIndex.has(k)) {
            existing = keyIndex.get(k);
            break;
          }
        }

        // If enriching from secondary language and no title match, match uniquely by (year, type)
        if (!existing && enrichOnly && work.year) {
          const sameSlot = merged.filter((m) => m.year === work.year && m.type === work.type);
          if (sameSlot.length === 1) {
            existing = sameSlot[0];
          }
        }

        if (existing) {
          mergeInto(existing, work, keys);
        } else if (!enrichOnly) {
          const copy = Object.assign({}, work, {
            links: Object.assign({}, work.links || {}),
            tagsZh: [...(work.tagsZh || [])],
            tagsEn: [...(work.tagsEn || [])]
          });
          merged.push(copy);
          for (const k of keys) keyIndex.set(k, copy);
        }
      }
    }

    const allYears = merged.map((w) => w.year).filter((y) => y > 1900).toSorted((a, b) => a - b);
    const sorted = merged
      .toSorted((a, b) => {
        const yearDiff = (b.year || 0) - (a.year || 0);
        if (yearDiff !== 0) return yearDiff;
        return (b.poster ? 1 : 0) - (a.poster ? 1 : 0);
      })
      .slice(0, 24);

    return { works: sorted, allYears };
  }

  function mergeAndDeduplicateAwards(awardLists) {
    const out = [];
    const seen = new Set();
    for (const list of awardLists) {
      for (const aw of list || []) {
        const key = `${aw.year || ""}:${normalizeTitleKey(aw.titleZh || aw.titleEn).slice(0, 36)}`;
        if (!key || seen.has(key)) continue;
        seen.add(key);
        out.push(aw);
      }
    }
    return out
      .toSorted((a, b) => (extractYear(b.year) || 0) - (extractYear(a.year) || 0))
      .slice(0, 16);
  }

  async function fetchWikidataProfile(qid, signal) {
    if (!qid) return null;
    const entityUrl =
      `https://www.wikidata.org/w/api.php?action=wbgetentities` +
      `&ids=${encodeURIComponent(qid)}&props=labels|descriptions|claims|sitelinks` +
      `&languages=zh|zh-hans|en&format=json&origin=*`;
    const data = await fetchJson(entityUrl, signal);
    const entity = data?.entities?.[qid];
    if (!entity || entity.missing) return null;

    const claims = entity.claims || {};
    const occupationIds = extractClaimIds(claims, "P106", 5);
    const nationalityIds = extractClaimIds(claims, "P27", 3);
    const workIds = extractClaimIds(claims, "P800", 12);
    const awardIds = extractClaimIds(claims, "P166", 10);
    const birthYear = extractBirthYear(claims);
    const commonsImageName = extractClaimString(claims, "P18");
    const imdbId = extractClaimString(claims, "P345");

    const allRefIds = [
      ...new Set([...occupationIds, ...nationalityIds, ...workIds, ...awardIds])
    ];
    let refEntities = {};

    if (allRefIds.length > 0) {
      const refUrl =
        `https://www.wikidata.org/w/api.php?action=wbgetentities` +
        `&ids=${encodeURIComponent(allRefIds.slice(0, 45).join("|"))}` +
        `&props=labels|descriptions|claims|sitelinks&languages=zh|zh-hans|en&format=json&origin=*`;
      try {
        const refData = await fetchJson(refUrl, signal);
        refEntities = refData?.entities || {};
      } catch (_) {
        refEntities = {};
      }
    }

    const resolveList = (ids, lang) =>
      ids
        .map((id) => pickLabel(refEntities[id], lang, lang === "zh" ? "en" : "zh"))
        .filter(Boolean);

    const works = workIds.map((id) => {
      const wEnt = refEntities[id] || {};
      const titleZh = pickLabel(wEnt, "zh", "en") || id;
      const titleEn = pickLabel(wEnt, "en", "zh") || titleZh;
      const descZh = pickDescription(wEnt, "zh", "en");
      const descEn = pickDescription(wEnt, "en", "zh");
      const wClaims = wEnt.claims || {};
      const pubTime = wClaims.P577?.[0]?.mainsnak?.datavalue?.value?.time || "";
      const yearMatch = pubTime.match(/([+-]?\d{4})-/);
      const year = yearMatch ? Math.abs(Number(yearMatch[1])) : 0;
      const wImage = extractClaimString(wClaims, "P18");
      const isTv = /television|tv|series|剧/i.test(`${descEn} ${descZh}`);
      const wZhTitle = wEnt.sitelinks?.zhwiki?.title || "";
      const wEnTitle = wEnt.sitelinks?.enwiki?.title || "";

      return {
        id: `wd-${id}`,
        year,
        type: isTv ? "tv" : "film",
        genreZh: isTv ? "剧集" : "代表作",
        genreEn: isTv ? "TV Series" : "Notable Work",
        titleZh,
        titleEn,
        roleZh: "主要作品",
        roleEn: "Notable Credit",
        rating: null,
        summaryZh: descZh || "来自 Wikidata 结构化代表作条目。",
        summaryEn: descEn || "Structured notable work indexed via Wikidata.",
        synopsisZh: descZh || "来自 Wikidata 公开知识图谱的关联代表作。",
        synopsisEn: descEn || "Notable work retrieved from the public Wikidata knowledge graph.",
        tagsZh: ["Wikidata"],
        tagsEn: ["Wikidata"],
        poster: wImage ? buildCommonsUrl(wImage, 800) : "",
        wikiTitleZh: wZhTitle,
        wikiTitleEn: wEnTitle,
        links: {
          wiki: wZhTitle
            ? `https://zh.wikipedia.org/wiki/${encodeURIComponent(wZhTitle.replace(/ /g, "_"))}`
            : wEnTitle
              ? `https://en.wikipedia.org/wiki/${encodeURIComponent(wEnTitle.replace(/ /g, "_"))}`
              : `https://www.wikidata.org/wiki/${encodeURIComponent(id)}`
        }
      };
    });

    const awards = awardIds.map((id) => {
      const aEnt = refEntities[id] || {};
      const titleZh = pickLabel(aEnt, "zh", "en") || id;
      const titleEn = pickLabel(aEnt, "en", "zh") || titleZh;
      return {
        year: "—",
        statusZh: "荣誉",
        statusEn: "Award",
        titleZh,
        titleEn
      };
    });

    const zhTitle = entity.sitelinks?.zhwiki?.title || "";
    const enTitle = entity.sitelinks?.enwiki?.title || "";

    return {
      qid,
      nameZh: pickLabel(entity, "zh", "en"),
      nameEn: pickLabel(entity, "en", "zh"),
      descZh: pickDescription(entity, "zh", "en"),
      descEn: pickDescription(entity, "en", "zh"),
      occupationZh: resolveList(occupationIds, "zh"),
      occupationEn: resolveList(occupationIds, "en"),
      nationalityZh: resolveList(nationalityIds, "zh").join(" / "),
      nationalityEn: resolveList(nationalityIds, "en").join(" / "),
      birthYear,
      commonsImage: commonsImageName ? buildCommonsUrl(commonsImageName, 1000) : "",
      imdbUrl: imdbId ? `https://www.imdb.com/name/${encodeURIComponent(imdbId)}/` : "",
      zhTitle,
      enTitle,
      wikiZhUrl: zhTitle ? `https://zh.wikipedia.org/wiki/${encodeURIComponent(zhTitle.replace(/ /g, "_"))}` : "",
      wikiEnUrl: enTitle ? `https://en.wikipedia.org/wiki/${encodeURIComponent(enTitle.replace(/ /g, "_"))}` : "",
      works,
      awards
    };
  }

  async function searchWikipediaAndWikidata(query, preferredLang, signal) {
    const primaryLang = preferredLang === "en" ? "en" : "zh";
    const fallbackLang = primaryLang === "zh" ? "en" : "zh";

    let wikiResult = await searchWikipediaInLang(query, primaryLang, signal);
    if (!wikiResult) {
      wikiResult = await searchWikipediaInLang(query, fallbackLang, signal);
    }
    if (!wikiResult) {
      return null;
    }

    // Fetch Wikidata entity + primary Wikipedia full parse in parallel
    const [wdSettled, primaryParseSettled] = await Promise.allSettled([
      wikiResult.qid ? fetchWikidataProfile(wikiResult.qid, signal) : Promise.resolve(null),
      fetchWikipediaParse(wikiResult.title, wikiResult.wikiLang, signal)
    ]);

    const wd = wdSettled.status === "fulfilled" ? wdSettled.value : null;
    const primaryParse = primaryParseSettled.status === "fulfilled" ? primaryParseSettled.value : null;

    // Fetch counterpart language Wikipedia parse + Wikidata SPARQL P161 reverse lookup in parallel
    const secondaryLang = wikiResult.wikiLang === "zh" ? "en" : "zh";
    const secondaryTitle = secondaryLang === "en" ? wd?.enTitle : wd?.zhTitle;

    const [secondaryParseSettled, sparqlWorksSettled] = await Promise.allSettled([
      secondaryTitle ? fetchWikipediaParse(secondaryTitle, secondaryLang, signal) : Promise.resolve(null),
      wikiResult.qid ? fetchWikidataReverseWorks(wikiResult.qid, signal) : Promise.resolve([])
    ]);

    const secondaryParse = secondaryParseSettled.status === "fulfilled" ? secondaryParseSettled.value : null;
    const sparqlWorks = sparqlWorksSettled.status === "fulfilled" ? sparqlWorksSettled.value : [];

    const zhParse = wikiResult.wikiLang === "zh" ? primaryParse : secondaryParse;
    const enParse = wikiResult.wikiLang === "en" ? primaryParse : secondaryParse;

    // Merge works from primary Wikipedia, secondary Wikipedia (enrich-only when primary already has >= 5 works), Wikidata P800, and SPARQL P161
    const primaryWorksList = primaryParse?.works || [];
    const secondaryWorksList = secondaryParse?.works || [];
    const { works: mergedWorks, allYears: workYears } = mergeAndDeduplicateWorks([
      { list: primaryWorksList, enrichOnly: false },
      { list: secondaryWorksList, enrichOnly: primaryWorksList.length >= 5 },
      { list: wd?.works || [], enrichOnly: false },
      { list: sparqlWorks || [], enrichOnly: false }
    ]);

    // Merge awards from zh Wikipedia, en Wikipedia, and Wikidata P166
    const mergedAwards = mergeAndDeduplicateAwards([
      zhParse?.awards || [],
      enParse?.awards || [],
      wd?.awards || []
    ]);

    // Collect candidate work Wikipedia titles for poster enrichment (pilicense=any)
    const zhWorkTitles = mergedWorks.map((w) => w.wikiTitleZh).filter(Boolean);
    const enWorkTitles = mergedWorks.map((w) => w.wikiTitleEn).filter(Boolean);

    // Fetch artist page imageinfo (both zh & en) and work pageimages in parallel
    const [zhArtistImgs, enArtistImgs, zhPosterMap, enPosterMap] = await Promise.all([
      fetchWikipediaImageInfos(zhParse?.candidateImages || [], "zh", signal),
      fetchWikipediaImageInfos(enParse?.candidateImages || [], "en", signal),
      fetchWorkPageImages(zhWorkTitles, "zh", signal),
      fetchWorkPageImages(enWorkTitles, "en", signal)
    ]);

    // Attach enriched posters to works
    for (const work of mergedWorks) {
      if (!work.poster) {
        const zhPoster = work.wikiTitleZh ? zhPosterMap.get(work.wikiTitleZh) : "";
        const enPoster = work.wikiTitleEn ? enPosterMap.get(work.wikiTitleEn) : "";
        work.poster = sanitizeUrl(zhPoster || enPoster || "");
      }
    }

    const nameZh = wd?.nameZh || (wikiResult.wikiLang === "zh" ? wikiResult.title : wd?.zhTitle || wikiResult.title);
    const nameEn = wd?.nameEn || (wikiResult.wikiLang === "en" ? wikiResult.title : wd?.enTitle || wikiResult.title);

    const gallery = [];
    const galleryUrls = new Set();
    const pushGalleryItem = (item) => {
      const clean = sanitizeUrl(item.url);
      if (!clean || galleryUrls.has(clean) || gallery.length >= 16) return;
      galleryUrls.add(clean);
      gallery.push(Object.assign({}, item, { url: clean }));
    };

    const primaryPortrait = sanitizeUrl(
      wikiResult.thumbnail || wikiResult.originalImage || wd?.commonsImage || ""
    );

    if (primaryPortrait) {
      pushGalleryItem({
        url: primaryPortrait,
        originalUrl: sanitizeUrl(wikiResult.originalImage || primaryPortrait),
        titleZh: `${nameZh} · 公开百科主图`,
        titleEn: `${nameEn} · Public Archive Portrait`,
        metaZh: "来源：Wikipedia / Wikimedia Commons",
        metaEn: "Source: Wikipedia / Wikimedia Commons",
        captionZh: wd?.descZh || truncateAtSentence(wikiResult.extract, 120),
        captionEn: wd?.descEn || truncateAtSentence(wikiResult.extract, 140)
      });
    }

    if (wd?.commonsImage && wd.commonsImage !== primaryPortrait) {
      pushGalleryItem({
        url: wd.commonsImage,
        titleZh: `${nameZh} · Wikimedia 高清肖像`,
        titleEn: `${nameEn} · Wikimedia Commons Portrait`,
        metaZh: "来源：Wikidata P18",
        metaEn: "Source: Wikidata P18",
        captionZh: `${nameZh} 公开版权肖像档案。`,
        captionEn: `Public archive portrait for ${nameEn}.`
      });
    }

    // Add artist photos from zh & en Wikipedia page images
    for (const img of [...zhArtistImgs, ...enArtistImgs]) {
      pushGalleryItem({
        url: img.url,
        originalUrl: img.originalUrl,
        titleZh: `${nameZh} · ${img.fileTitle || "公开图集"}`,
        titleEn: `${nameEn} · ${img.fileTitle || "Public Still"}`,
        metaZh: "来源：Wikipedia 词条图集",
        metaEn: "Source: Wikipedia Article Media",
        captionZh: `${nameZh} 公开活动或档案影像（${img.fileTitle || "Wikimedia"}）。`,
        captionEn: `Public archive photograph of ${nameEn} (${img.fileTitle || "Wikimedia"}).`
      });
    }

    // Add verified work posters to gallery so artists with few portraits still have a rich visual gallery
    for (const w of mergedWorks) {
      if (w.poster) {
        pushGalleryItem({
          url: w.poster,
          titleZh: w.year ? `《${w.titleZh}》(${w.year})` : `《${w.titleZh}》`,
          titleEn: w.year ? `${w.titleEn} (${w.year})` : w.titleEn,
          metaZh: w.roleZh ? `饰演 ${w.roleZh} · 作品海报` : `${w.genreZh || "代表作"} · 作品海报`,
          metaEn: w.roleEn ? `as ${w.roleEn} · Work Poster` : `${w.genreEn || "Credit"} · Poster`,
          captionZh: w.summaryZh,
          captionEn: w.summaryEn
        });
      }
    }

    const portrait = primaryPortrait || gallery[0]?.url || "";

    const bioText =
      wikiResult.extract ||
      (primaryLang === "zh" ? wd?.descZh : wd?.descEn) ||
      "";

    const careerEras = buildCareerErasFromSections(
      zhParse?.careerSections || [],
      enParse?.careerSections || [],
      {
        birthYear: wd?.birthYear || "",
        bioZh: wikiResult.wikiLang === "zh" ? bioText : wd?.descZh || bioText,
        bioEn: wikiResult.wikiLang === "en" ? bioText : wd?.descEn || bioText,
        descZh: wd?.descZh || "",
        descEn: wd?.descEn || "",
        works: mergedWorks
      }
    );

    const externalLinks = {
      wikiZh:
        wikiResult.wikiLang === "zh"
          ? wikiResult.fullUrl
          : wd?.wikiZhUrl || "",
      wikiEn:
        wikiResult.wikiLang === "en"
          ? wikiResult.fullUrl
          : wd?.wikiEnUrl || "",
      wikidata: wd?.qid
        ? `https://www.wikidata.org/wiki/${encodeURIComponent(wd.qid)}`
        : "",
      imdb: wd?.imdbUrl || ""
    };

    const idSlug = (wd?.qid || `${wikiResult.wikiLang}-${wikiResult.pageId}`).toLowerCase();
    const spanLabel =
      workYears.length >= 2
        ? `${workYears[0]}–${workYears[workYears.length - 1]}`
        : wd?.birthYear
          ? `${wd.birthYear}–`
          : "LIVE";

    return {
      id: `wiki-${idSlug}`,
      sourceType: "wiki",
      nameZh,
      nameEn,
      romanZh: wd?.descZh || `${nameEn.toUpperCase()} · WIKIPEDIA & WIKIDATA LIVE`,
      romanEn: wd?.descEn || `${nameEn.toUpperCase()} · WIKIPEDIA & WIKIDATA LIVE`,
      occupationZh: wd?.occupationZh?.length ? wd.occupationZh : ["公众人物"],
      occupationEn: wd?.occupationEn?.length ? wd.occupationEn : ["Public Figure"],
      nationalityZh: wd?.nationalityZh || "",
      nationalityEn: wd?.nationalityEn || "",
      birthYear: wd?.birthYear || "",
      spanLabel,
      bioZh: bioText || "暂无中文简介，请切换语言或查阅维基百科原文。",
      bioEn: bioText || "No English biography excerpt available; inspect Wikipedia link for full details.",
      portrait,
      spotlightTagZh: "Wikipedia & Wikidata 实时档案",
      spotlightTagEn: "Wikipedia & Wikidata Live",
      spotlightEyebrowZh: (wd?.occupationZh || []).slice(0, 2).join(" · ") || "实时公开资料",
      spotlightEyebrowEn: (wd?.occupationEn || []).slice(0, 2).join(" · ") || "Live Public Data",
      spotlightTitleZh: nameZh,
      spotlightTitleEn: nameEn,
      spotlightMetaZh: [wd?.nationalityZh, wd?.birthYear ? `${wd.birthYear} 年生` : ""].filter(Boolean).join(" · ") || "实时跨语言检索",
      spotlightMetaEn: [wd?.nationalityEn, wd?.birthYear ? `Born ${wd.birthYear}` : ""].filter(Boolean).join(" · ") || "Live Cross-Language Lookup",
      externalLinks,
      works: mergedWorks,
      gallery,
      careerEras,
      awards: mergedAwards
    };
  }

  async function searchTmdbPerson(query, preferredLang, tmdbConfig, signal) {
    const apiKey = (tmdbConfig?.apiKey || "").trim();
    if (!apiKey) return null;

    const baseUrl = sanitizeBaseUrl(tmdbConfig.baseUrl);
    const langParam = preferredLang === "en" ? "en-US" : "zh-CN";

    const searchUrl =
      `${baseUrl}/search/person?api_key=${encodeURIComponent(apiKey)}` +
      `&query=${encodeURIComponent(query)}&language=${encodeURIComponent(langParam)}&include_adult=false`;
    let searchData = await fetchJson(searchUrl, signal);
    let results = Array.isArray(searchData?.results) ? searchData.results : [];

    if (!results.length && langParam !== "en-US") {
      const fallbackUrl =
        `${baseUrl}/search/person?api_key=${encodeURIComponent(apiKey)}` +
        `&query=${encodeURIComponent(query)}&language=en-US&include_adult=false`;
      searchData = await fetchJson(fallbackUrl, signal);
      results = Array.isArray(searchData?.results) ? searchData.results : [];
    }

    if (!results.length) return null;

    const person = results[0];
    const detailUrl =
      `${baseUrl}/person/${encodeURIComponent(String(person.id))}` +
      `?api_key=${encodeURIComponent(apiKey)}&language=${encodeURIComponent(langParam)}` +
      `&append_to_response=combined_credits,images`;
    const detail = await fetchJson(detailUrl, signal);

    const birthYear =
      typeof detail.birthday === "string" && detail.birthday.length >= 4
        ? detail.birthday.slice(0, 4)
        : "";
    const portrait = detail.profile_path
      ? `${TMDB_IMG_W780}${detail.profile_path}`
      : "";

    const rawCast = Array.isArray(detail.combined_credits?.cast)
      ? detail.combined_credits.cast
      : [];

    const dedupMap = new Map();
    for (const item of rawCast) {
      const key = `${item.media_type || "movie"}-${item.id}`;
      if (!dedupMap.has(key)) {
        dedupMap.set(key, item);
      }
    }

    const sortedCredits = [...dedupMap.values()]
      .toSorted((a, b) => {
        const popDiff = (Number(b.popularity) || 0) - (Number(a.popularity) || 0);
        if (Math.abs(popDiff) > 2) return popDiff;
        return (Number(b.vote_count) || 0) - (Number(a.vote_count) || 0);
      })
      .slice(0, 18);

    const works = sortedCredits.map((c) => {
      const isTv = c.media_type === "tv";
      const dateStr = isTv ? c.first_air_date : c.release_date;
      const year =
        typeof dateStr === "string" && dateStr.length >= 4
          ? Number(dateStr.slice(0, 4)) || 0
          : 0;
      const title = c.title || c.name || c.original_title || c.original_name || "Untitled";
      const origTitle = c.original_title || c.original_name || title;
      const rating =
        typeof c.vote_average === "number" && c.vote_average > 0
          ? Number(c.vote_average.toFixed(1))
          : null;
      const poster = c.poster_path ? `${TMDB_IMG_W780}${c.poster_path}` : "";
      const roleText = c.character ? c.character.trim() : "";

      return {
        id: `tmdb-${isTv ? "tv" : "movie"}-${c.id}`,
        year,
        type: isTv ? "tv" : "film",
        genreZh: isTv ? "剧集" : "电影",
        genreEn: isTv ? "TV Series" : "Film",
        titleZh: title,
        titleEn: origTitle,
        roleZh: roleText || "参演",
        roleEn: roleText || "Cast",
        rating,
        summaryZh: c.overview || "TMDB 影视作品条目，点击查看详情与评分。",
        summaryEn: c.overview || "TMDB cinema credit. Click to inspect details and rating.",
        synopsisZh: c.overview || "暂无剧情简介。",
        synopsisEn: c.overview || "No synopsis provided by TMDB.",
        tagsZh: ["TMDB", isTv ? "剧集" : "电影"],
        tagsEn: ["TMDB", isTv ? "TV" : "Film"],
        poster,
        links: {
          tmdb: `https://www.themoviedb.org/${isTv ? "tv" : "movie"}/${encodeURIComponent(String(c.id))}`
        }
      };
    });

    const gallery = [];
    const profiles = Array.isArray(detail.images?.profiles)
      ? detail.images.profiles.slice(0, 6)
      : [];
    profiles.forEach((img, idx) => {
      if (img.file_path) {
        gallery.push({
          url: `${TMDB_IMG_W780}${img.file_path}`,
          originalUrl: `${TMDB_IMG_ORIGINAL}${img.file_path}`,
          titleZh: `${detail.name || query} · 高清写真 #${idx + 1}`,
          titleEn: `${detail.name || query} · HD Portrait #${idx + 1}`,
          metaZh: "TMDB 高清人物写真 (w780)",
          metaEn: "TMDB High-Res Portrait (w780)",
          captionZh: `${detail.name || query} 官方高分辨率人物肖像。`,
          captionEn: `High-resolution portrait of ${detail.name || query} from TMDB.`
        });
      }
    });

    works.slice(0, 6).forEach((w) => {
      if (w.poster) {
        gallery.push({
          url: w.poster,
          titleZh: `${w.titleZh}${w.year ? ` (${w.year})` : ""}`,
          titleEn: `${w.titleEn}${w.year ? ` (${w.year})` : ""}`,
          metaZh: w.roleZh ? `饰演 ${w.roleZh} · TMDB 海报` : "TMDB 竖版海报",
          metaEn: w.roleEn ? `as ${w.roleEn} · TMDB Poster` : "TMDB Poster",
          captionZh: w.summaryZh,
          captionEn: w.summaryEn
        });
      }
    });

    const knownForDept = detail.known_for_department || "Acting";
    const bio =
      (typeof detail.biography === "string" && detail.biography.trim()) ||
      "";

    return {
      id: `tmdb-person-${detail.id}`,
      sourceType: "tmdb",
      nameZh: detail.name || query,
      nameEn: detail.name || query,
      romanZh: `${(detail.name || query).toUpperCase()} · TMDB 高清影视增强档案`,
      romanEn: `${(detail.name || query).toUpperCase()} · TMDB HD CINEMA ENHANCED`,
      occupationZh: [knownForDept === "Acting" ? "演员" : knownForDept],
      occupationEn: [knownForDept],
      nationalityZh: detail.place_of_birth || "",
      nationalityEn: detail.place_of_birth || "",
      birthYear,
      spanLabel: birthYear ? `${birthYear}–` : "TMDB",
      bioZh: bio || `${detail.name || query}（TMDB 增强档案），共检索到 ${works.length} 部高热度影视代表作。`,
      bioEn: bio || `${detail.name || query} (TMDB Enhanced Profile) with ${works.length} top-ranked film & TV credits.`,
      portrait: portrait || (works[0]?.poster || ""),
      spotlightTagZh: "TMDB 高清扩展 · w780",
      spotlightTagEn: "TMDB HD Enhanced · w780",
      spotlightEyebrowZh: `收录 ${works.length} 部影视年表 · 含角色与评分`,
      spotlightEyebrowEn: `${works.length} Credits · Roles & Ratings`,
      spotlightTitleZh: detail.name || query,
      spotlightTitleEn: detail.name || query,
      spotlightMetaZh: [detail.place_of_birth, birthYear ? `${birthYear} 年生` : ""].filter(Boolean).join(" · ") || "TMDB 实时数据",
      spotlightMetaEn: [detail.place_of_birth, birthYear ? `Born ${birthYear}` : ""].filter(Boolean).join(" · ") || "TMDB Live Data",
      externalLinks: {
        tmdb: `https://www.themoviedb.org/person/${encodeURIComponent(String(detail.id))}`,
        imdb: detail.imdb_id ? `https://www.imdb.com/name/${encodeURIComponent(detail.imdb_id)}/` : ""
      },
      works,
      gallery,
      careerEras: [
        {
          num: "01",
          span: `${works.filter((w) => w.type === "film").length} FILMS`,
          titleZh: "大银幕影视年表（TMDB）",
          titleEn: "Cinema Filmography (TMDB)",
          summaryZh: `已按热度与评分拉取 ${works.length} 部主要影视作品，涵盖饰演角色名与观众评分快照。`,
          summaryEn: `Loaded ${works.length} top-ranked screen credits with character names and audience ratings via TMDB.`
        },
        {
          num: "02",
          span: `${gallery.length} HD STILLS`,
          titleZh: "高清竖版海报与写真画廊",
          titleEn: "High-Resolution Posters & Portraits",
          summaryZh: "支持点击任意海报或人物写真进入原生全屏高清灯箱浏览。",
          summaryEn: "Click any poster or portrait to inspect in the native full-screen gallery lightbox."
        }
      ],
      awards: []
    };
  }

  async function searchStar(query, options) {
    const cleanQuery = String(query || "").trim();
    if (!cleanQuery) return null;

    const lang = options?.lang === "en" ? "en" : "zh";
    const tmdbConfig = options?.tmdbConfig || null;
    const signal = options?.signal;

    // Option B: If user configured TMDB API Key, try TMDB first for HD cinema data
    if (tmdbConfig && tmdbConfig.apiKey && tmdbConfig.apiKey.trim()) {
      try {
        const tmdbProfile = await searchTmdbPerson(cleanQuery, lang, tmdbConfig, signal);
        if (tmdbProfile) {
          return tmdbProfile;
        }
      } catch (err) {
        if (err && err.name === "AbortError") throw err;
        // Gracefully fall back to Wikipedia & Wikidata if TMDB fails
      }
    }

    return searchWikipediaAndWikidata(cleanQuery, lang, signal);
  }

  window.StarArchiveAPI = {
    DEFAULT_TMDB_BASE,
    sanitizeUrl,
    sanitizeBaseUrl,
    searchStar
  };
})();
