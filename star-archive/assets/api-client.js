(function () {
  const DEFAULT_TMDB_BASE = "https://api.themoviedb.org/3";
  const TMDB_IMG_W780 = "https://image.tmdb.org/t/p/w780";
  const TMDB_IMG_ORIGINAL = "https://image.tmdb.org/t/p/original";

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

  async function fetchJson(url, signal) {
    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal
    });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  function buildCommonsUrl(filename, width) {
    if (!filename || typeof filename !== "string") return "";
    const normalized = filename.replace(/ /g, "_");
    const encoded = encodeURIComponent(normalized);
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encoded}?width=${width || 1000}`;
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
    const detailUrl =
      `${base}?action=query&prop=extracts|pageimages|pageprops|info` +
      `&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=1000` +
      `&inprop=url&pageids=${encodeURIComponent(String(topHit.pageid))}&format=json&origin=*`;
    const detailData = await fetchJson(detailUrl, signal);
    const pages = detailData?.query?.pages || {};
    const page = pages[String(topHit.pageid)] || Object.values(pages)[0];
    if (!page || page.missing) return null;

    return {
      wikiLang,
      pageId: page.pageid,
      title: page.title || topHit.title || query,
      extract: typeof page.extract === "string" ? page.extract.trim() : "",
      fullUrl: sanitizeUrl(page.fullurl || ""),
      thumbnail: sanitizeUrl(page.thumbnail?.source || ""),
      originalImage: sanitizeUrl(page.original?.source || ""),
      qid: page.pageprops?.wikibase_item || ""
    };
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
    const workIds = extractClaimIds(claims, "P800", 10);
    const awardIds = extractClaimIds(claims, "P166", 8);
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
        `&props=labels|descriptions|claims&languages=zh|zh-hans|en&format=json&origin=*`;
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
        links: {
          wiki: `https://www.wikidata.org/wiki/${encodeURIComponent(id)}`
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

    let wd = null;
    if (wikiResult.qid) {
      try {
        wd = await fetchWikidataProfile(wikiResult.qid, signal);
      } catch (_) {
        wd = null;
      }
    }

    const nameZh = wd?.nameZh || wikiResult.title;
    const nameEn = wd?.nameEn || wikiResult.title;
    const portrait = sanitizeUrl(
      wikiResult.thumbnail || wikiResult.originalImage || wd?.commonsImage || ""
    );

    const gallery = [];
    if (portrait) {
      gallery.push({
        url: portrait,
        titleZh: `${nameZh} · 公开百科主图`,
        titleEn: `${nameEn} · Public Archive Portrait`,
        metaZh: "来源：Wikipedia / Wikimedia Commons",
        metaEn: "Source: Wikipedia / Wikimedia Commons",
        captionZh: wd?.descZh || wikiResult.extract.slice(0, 120),
        captionEn: wd?.descEn || wikiResult.extract.slice(0, 140)
      });
    }
    if (wd?.commonsImage && wd.commonsImage !== portrait) {
      gallery.push({
        url: wd.commonsImage,
        titleZh: `${nameZh} · Wikimedia 高清肖像`,
        titleEn: `${nameEn} · Wikimedia Commons Portrait`,
        metaZh: "来源：Wikidata P18",
        metaEn: "Source: Wikidata P18",
        captionZh: `${nameZh} 公开版权肖像档案。`,
        captionEn: `Public archive portrait for ${nameEn}.`
      });
    }
    (wd?.works || []).forEach((w) => {
      if (w.poster && !gallery.some((g) => g.url === w.poster)) {
        gallery.push({
          url: w.poster,
          titleZh: w.titleZh,
          titleEn: w.titleEn,
          metaZh: w.year ? `${w.year} · 代表作` : "代表作",
          metaEn: w.year ? `${w.year} · Notable Work` : "Notable Work",
          captionZh: w.summaryZh,
          captionEn: w.summaryEn
        });
      }
    });

    const bioText =
      wikiResult.extract ||
      (primaryLang === "zh" ? wd?.descZh : wd?.descEn) ||
      "";

    const careerEras = [
      {
        num: "01",
        span: wd?.birthYear ? `${wd.birthYear}–` : "PROFILE",
        titleZh: "百科与知识图谱概览",
        titleEn: "Encyclopedia & Knowledge Graph Overview",
        summaryZh: wd?.descZh || bioText.slice(0, 140) || "已通过 Wikipedia 与 Wikidata 完成实时基础档案构建。",
        summaryEn: wd?.descEn || bioText.slice(0, 160) || "Real-time profile assembled from Wikipedia and Wikidata."
      },
      {
        num: "02",
        span: `${(wd?.works || []).length} WORKS`,
        titleZh: "代表作索引状态",
        titleEn: "Notable Works Index",
        summaryZh:
          wd && wd.works.length
            ? `已从 Wikidata 实时拉取 ${wd.works.length} 项结构化代表作；配置 TMDB API Key 后可进一步解锁完整竖版海报与评分。`
            : "当前维基条目暂未关联 Wikidata P800 代表作字段，可配置可选 TMDB API Key 获取完整影视年表与剧照。",
        summaryEn:
          wd && wd.works.length
            ? `Indexed ${wd.works.length} structured works from Wikidata. Configure an optional TMDB API Key for full posters and ratings.`
            : "No Wikidata notable-work claims were linked on this entry. Add an optional TMDB API Key for full filmography and posters."
      }
    ];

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
      spanLabel: wd?.birthYear ? `${wd.birthYear}–` : "LIVE",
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
      works: wd?.works || [],
      gallery,
      careerEras,
      awards: wd?.awards || []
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
