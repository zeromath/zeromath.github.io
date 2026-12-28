'use strict';

const fs = require('fs');
const path = require('path');
const pagination = require('hexo-pagination');

const LANG_LABELS = {
  'en': 'English',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  'ja': '日本語',
  'fr': 'Français',
  'de': 'Deutsch',
  'es': 'Español',
  'ko': '한국어',
  'ru': 'Русский'
};

// Map Hexo language codes to Giscus UI language codes
const GISCUS_LANG_MAP = {
  'en': 'en',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  'ja': 'ja',
  'fr': 'fr',
  'de': 'de',
  'es': 'es',
  'ko': 'ko',
  'ru': 'ru'
};

function getConfiguredLanguages(hexo) {
  const raw = hexo.config.language;
  const list = Array.isArray(raw) ? raw : [raw || 'en'];
  return list.filter(l => l && l !== 'default');
}

function getLangPrefix(hexo, lang) {
  const langs = getConfiguredLanguages(hexo);
  return langs.indexOf(lang) === 0 ? '' : `${lang}/`;
}

function parsePostSource(hexo, source) {
  const normalized = (typeof source === 'string' ? source : '').replace(/\\/g, '/');
  const langs = getConfiguredLanguages(hexo);
  const defaultLang = langs[0];

  if (!normalized.startsWith('_posts/')) {
    return { lang: defaultLang, canonicalSlug: null };
  }

  const rel = normalized.slice('_posts/'.length);
  const parts = rel.split('/');
  if (parts.length >= 2 && langs.includes(parts[0])) {
    const lang = parts[0];
    const base = parts.slice(1).join('/').replace(/\.md$/i, '');
    return { lang, canonicalSlug: base };
  }

  return {
    lang: defaultLang,
    canonicalSlug: rel.replace(/\.md$/i, '')
  };
}

// 1. Tag every post with its language and canonical_slug, and format secondary language permalinks as /<lang>/YYYY/MM/DD/<slug>/
hexo.extend.filter.register('before_post_render', function(data) {
  if (data.layout !== 'post' && !(data.source || '').replace(/\\/g, '/').startsWith('_posts/')) {
    return data;
  }
  const { lang, canonicalSlug } = parsePostSource(this, data.source);
  if (canonicalSlug) {
    data.lang = data.lang || lang;
    data.canonical_slug = canonicalSlug;
  }
  return data;
}, 5);

hexo.extend.filter.register('post_permalink', function(permalink) {
  if (typeof permalink !== 'string') return permalink;
  const langs = getConfiguredLanguages(this);
  const secondaryLangs = langs.slice(1);
  if (!secondaryLangs.length) return permalink;

  // Hexo's default post_permalink (priority 10) produces "YYYY/MM/DD/<lang>/<slug>/" for _posts/<lang>/<slug>.md
  // Move <lang>/ to the front: "<lang>/YYYY/MM/DD/<slug>/"
  const match = /^(\d{4}\/\d{2}\/\d{2})\/([^/]+)\/(.+)$/.exec(permalink);
  if (match && secondaryLangs.includes(match[2])) {
    return `${match[2]}/${match[1]}/${match[3]}`;
  }
  return permalink;
}, 15);

// 2. Allow translated posts (_posts/<lang>/<slug>.md) to share images stored in _posts/<slug>/ without duplicating image files
hexo.extend.filter.register('after_post_render', function(data) {
  const { lang, canonicalSlug } = parsePostSource(this, data.source);
  const langs = getConfiguredLanguages(this);
  if (!canonicalSlug || lang === langs[0] || !data.content) return data;

  const sharedAssetDir = path.join(this.source_dir, '_posts', canonicalSlug);
  if (!fs.existsSync(sharedAssetDir)) return data;

  const datePart = data.date.format('YYYY/MM/DD');
  const canonicalAssetPrefix = `/${datePart}/${canonicalSlug}/`;

  data.content = data.content.replace(
    /(<img\b[^>]*?\bsrc=["'])\/?([^"'/]+\.(?:png|jpe?g|gif|svg|webp))(["'])/gi,
    (match, pre, filename, post) => {
      const candidate = path.join(sharedAssetDir, decodeURIComponent(filename));
      if (fs.existsSync(candidate)) {
        return `${pre}${canonicalAssetPrefix}${filename}${post}`;
      }
      return match;
    }
  );

  return data;
}, 15);

// Helper: pick one post per canonical_slug for a given language (with automatic fallback if untranslated)
function getDeduplicatedPostsForLang(hexoInstance, allPosts, lang) {
  const langs = getConfiguredLanguages(hexoInstance);
  const defaultLang = langs[0];
  const groups = new Map();

  allPosts.forEach(post => {
    const { lang: pLang, canonicalSlug } = parsePostSource(hexoInstance, post.source);
    const key = canonicalSlug || post._id;
    if (!groups.has(key)) groups.set(key, {});
    groups.get(key)[post.lang || pLang] = post;
  });

  const selected = [];
  for (const variants of groups.values()) {
    const chosen = variants[lang] || variants[defaultLang] || Object.values(variants)[0];
    if (chosen) selected.push(chosen);
  }

  selected.sort((a, b) => {
    const stickyDiff = (b.sticky || 0) - (a.sticky || 0);
    if (stickyDiff !== 0) return stickyDiff;
    return b.date - a.date;
  });

  return { selected, groups };
}

// 3. Scope prev/next post navigation inside each language so Next/Prev doesn't jump between languages
hexo.extend.filter.register('before_generate', function() {
  const Post = this.model('Post');
  const published = Post.find({ published: true });
  const langs = getConfiguredLanguages(this);

  // Build global translation lookup map attached to hexo.locals
  const groups = new Map();
  published.forEach(post => {
    const { lang, canonicalSlug } = parsePostSource(this, post.source);
    const key = canonicalSlug || post._id;
    if (!groups.has(key)) groups.set(key, {});
    groups.get(key)[post.lang || lang] = post;
  });
  this._translationGroups = groups;

  // Link prev/next purely among posts of the same language
  langs.forEach(lang => {
    const sameLangPosts = published
      .filter(p => (p.lang || parsePostSource(this, p.source).lang) === lang)
      .sort('-date')
      .toArray();

    sameLangPosts.forEach((post, i) => {
      post.prev = i > 0 ? sameLangPosts[i - 1] : null;
      post.next = i < sameLangPosts.length - 1 ? sameLangPosts[i + 1] : null;
    });
  });
});

// 4. Multilingual Generators: Home, Archives, Categories, Tags, and Secondary Category/Tag Overview Pages
function makeQuery(PostModel, arr) {
  return new PostModel.Query(arr);
}

hexo.extend.generator.register('index', function(locals) {
  const langs = getConfiguredLanguages(this);
  const paginationDir = this.config.index_generator.pagination_dir || this.config.pagination_dir || 'page';
  const perPage = this.config.index_generator.per_page;
  const Post = this.model('Post');
  const routes = [];

  langs.forEach(lang => {
    const prefix = getLangPrefix(this, lang);
    const { selected } = getDeduplicatedPostsForLang(this, locals.posts, lang);
    routes.push(...pagination(prefix, makeQuery(Post, selected), {
      perPage,
      layout: ['index', 'archive'],
      format: `${paginationDir}/%d/`,
      data: {
        __index: true,
        lang
      }
    }));
  });

  return routes;
});

hexo.extend.generator.register('archive', function(locals) {
  const langs = getConfiguredLanguages(this);
  const paginationDir = this.config.pagination_dir || 'page';
  const archiveCfg = this.config.archive_generator || {};
  const perPage = archiveCfg.per_page !== undefined ? archiveCfg.per_page : this.config.per_page;
  const baseArchiveDir = this.config.archive_dir.replace(/\/+$/, '') + '/';
  const Post = this.model('Post');
  const fmtNum = n => n.toString().padStart(2, '0');
  const routes = [];

  langs.forEach(lang => {
    const prefix = getLangPrefix(this, lang);
    const archiveDir = prefix + baseArchiveDir;
    const { selected } = getDeduplicatedPostsForLang(this, locals.posts, lang);
    if (!selected.length) return;

    const gen = (routePath, arr, extra = {}) => {
      routes.push(...pagination(routePath, makeQuery(Post, arr), {
        perPage,
        layout: ['archive', 'index'],
        format: `${paginationDir}/%d/`,
        data: Object.assign({ archive: true, lang }, extra)
      }));
    };

    gen(archiveDir, selected);

    if (archiveCfg.yearly === false) return;

    const byYear = {};
    selected.forEach(post => {
      const y = post.date.year();
      const m = post.date.month() + 1;
      if (!byYear[y]) byYear[y] = { all: [], months: {} };
      byYear[y].all.push(post);
      if (!byYear[y].months[m]) byYear[y].months[m] = [];
      byYear[y].months[m].push(post);
    });

    Object.keys(byYear).forEach(yStr => {
      const year = +yStr;
      const yUrl = `${archiveDir}${year}/`;
      gen(yUrl, byYear[year].all, { year });

      if (archiveCfg.monthly !== false) {
        Object.keys(byYear[year].months).forEach(mStr => {
          const month = +mStr;
          gen(`${yUrl}${fmtNum(month)}/`, byYear[year].months[month], { year, month });
        });
      }
    });
  });

  return routes;
});

hexo.extend.generator.register('category', function(locals) {
  const langs = getConfiguredLanguages(this);
  const paginationDir = this.config.pagination_dir || 'page';
  const catCfg = this.config.category_generator || {};
  const perPage = catCfg.per_page !== undefined ? catCfg.per_page : this.config.per_page;
  const Post = this.model('Post');
  const routes = [];

  langs.forEach(lang => {
    const prefix = getLangPrefix(this, lang);
    const { selected } = getDeduplicatedPostsForLang(this, locals.posts, lang);
    const selectedIds = new Set(selected.map(p => p._id));

    locals.categories.forEach(category => {
      const catPosts = category.posts
        .filter(p => selectedIds.has(p._id))
        .sort(catCfg.order_by || '-date')
        .toArray();
      if (!catPosts.length) return;

      routes.push(...pagination(prefix + category.path, makeQuery(Post, catPosts), {
        perPage,
        layout: ['category', 'archive', 'index'],
        format: `${paginationDir}/%d/`,
        data: {
          category: category.name,
          lang
        }
      }));
    });

    // Also generate /<lang>/categories/ overview page for secondary languages
    if (prefix) {
      const catPage = locals.pages.findOne({ type: 'categories' });
      if (catPage) {
        routes.push({
          path: `${prefix}${this.config.category_dir.replace(/\/+$/, '')}/index.html`,
          layout: ['page'],
          data: Object.assign({}, catPage, {
            title: '',
            type: 'categories',
            comments: false,
            lang,
            path: `${prefix}${this.config.category_dir.replace(/\/+$/, '')}/index.html`
          })
        });
      }
    }
  });

  return routes;
});

hexo.extend.generator.register('tag', function(locals) {
  const langs = getConfiguredLanguages(this);
  const paginationDir = this.config.pagination_dir || 'page';
  const tagCfg = this.config.tag_generator || {};
  const perPage = tagCfg.per_page !== undefined ? tagCfg.per_page : this.config.per_page;
  const Post = this.model('Post');
  const routes = [];

  langs.forEach(lang => {
    const prefix = getLangPrefix(this, lang);
    const { selected } = getDeduplicatedPostsForLang(this, locals.posts, lang);
    const selectedIds = new Set(selected.map(p => p._id));

    locals.tags.forEach(tag => {
      const tagPosts = tag.posts
        .filter(p => selectedIds.has(p._id))
        .sort(tagCfg.order_by || '-date')
        .toArray();
      if (!tagPosts.length) return;

      routes.push(...pagination(prefix + tag.path, makeQuery(Post, tagPosts), {
        perPage,
        layout: ['tag', 'archive', 'index'],
        format: `${paginationDir}/%d/`,
        data: {
          tag: tag.name,
          lang
        }
      }));
    });

    // Also generate /<lang>/tags/ overview page for secondary languages
    if (prefix) {
      const tagPage = locals.pages.findOne({ type: 'tags' });
      if (tagPage) {
        routes.push({
          path: `${prefix}${this.config.tag_dir.replace(/\/+$/, '')}/index.html`,
          layout: ['page'],
          data: Object.assign({}, tagPage, {
            title: '',
            type: 'tags',
            comments: false,
            lang,
            path: `${prefix}${this.config.tag_dir.replace(/\/+$/, '')}/index.html`
          })
        });
      }
    }
  });

  return routes;
});

// 5. Override i18n_path & template_locals so NexT menus, sidebar counts, category/tag clouds, and switcher links are 100% language-aware
hexo.extend.helper.register('i18n_path', function(targetLang) {
  const langs = getConfiguredLanguages(hexo);
  const targetPrefix = langs.indexOf(targetLang) === 0 ? '' : `/${targetLang}`;
  const page = this.page || {};

  // If on a blog post, jump directly to that post's translation if it exists (or fallback to target portal home)
  const { canonicalSlug } = parsePostSource(hexo, page.source);
  if (canonicalSlug && hexo._translationGroups && hexo._translationGroups.has(canonicalSlug)) {
    const variants = hexo._translationGroups.get(canonicalSlug);
    if (variants[targetLang]) {
      return this.url_for(variants[targetLang].path);
    }
    return this.url_for(`${targetPrefix}/`);
  }

  // Otherwise strip current language prefix from page.path and prepend targetPrefix
  let cleanPath = (page.path || '').replace(/^\/+/, '').replace(/index\.html$/, '');
  for (const l of langs) {
    if (cleanPath === l || cleanPath === `${l}/` || cleanPath.startsWith(`${l}/`)) {
      cleanPath = cleanPath.slice(l.length).replace(/^\/+/, '');
      break;
    }
  }
  return this.url_for(`${targetPrefix}/${cleanPath}`);
});

hexo.extend.helper.register('language_label', function(lang) {
  return LANG_LABELS[lang] || lang;
});

hexo.extend.helper.register('post_translations', function(post) {
  const langs = getConfiguredLanguages(hexo);
  const { canonicalSlug } = parsePostSource(hexo, post && post.source);
  if (!canonicalSlug || !hexo._translationGroups || !hexo._translationGroups.has(canonicalSlug)) {
    return [];
  }
  const variants = hexo._translationGroups.get(canonicalSlug);
  const list = [];
  langs.forEach(l => {
    if (variants[l]) {
      list.push({
        lang: l,
        label: LANG_LABELS[l] || l,
        url: this.url_for(variants[l].path),
        current: (post.lang || langs[0]) === l
      });
    }
  });
  return list;
});

hexo.extend.helper.register('canonical_comment_term', function(post) {
  if (!post) return '';
  const { canonicalSlug } = parsePostSource(hexo, post.source);
  if (canonicalSlug && post.date) {
    return `${post.date.format('YYYY/MM/DD')}/${canonicalSlug}/`;
  }
  const langs = getConfiguredLanguages(hexo);
  let p = (post.path || '').replace(/^\/+/, '');
  for (const l of langs) {
    if (p.startsWith(`${l}/`)) {
      p = p.slice(l.length + 1);
      break;
    }
  }
  return p.replace(/index\.html$/, '');
});

hexo.extend.helper.register('giscus_ui_lang', function(lang) {
  return GISCUS_LANG_MAP[lang] || 'en';
});

hexo.extend.filter.register('template_locals', function(locals) {
  const langs = getConfiguredLanguages(this);
  const defaultLang = langs[0];
  const page = locals.page || {};

  // Ensure page.lang is always one of our configured languages
  if (!page.lang || !langs.includes(page.lang)) {
    page.lang = defaultLang;
  }

  // Filter NexT's 25 built-in languages down to ONLY configured languages
  locals.languages = [...langs];

  // Clear default English title on /categories/ and /tags/ so NexT translates the heading ('Categories' / '分类' / 'カテゴリー')
  if ((page.type === 'categories' || page.type === 'tags') && (page.title === 'categories' || page.title === 'tags')) {
    page.title = '';
  }

  // Scope sidebar post/category/tag counts and category/tag cloud paths to the active language
  const Post = this.model('Post');
  const { selected } = getDeduplicatedPostsForLang(this, locals.site.posts, page.lang);
  const selectedIds = new Set(selected.map(p => p._id));
  const prefix = getLangPrefix(this, page.lang);

  const scopedPosts = makeQuery(Post, selected);

  // Wrap categories & tags so list_categories() and tagcloud() use localized counts and /<lang>/ prefixes
  const wrapTaxonomies = (collection, modelName) => {
    const Model = this.model(modelName);
    const wrapped = collection
      .map(item => {
        const filteredPosts = item.posts.filter(p => selectedIds.has(p._id));
        if (!filteredPosts.length) return null;
        return Object.create(item, {
          path: { value: prefix + item.path, enumerable: true },
          posts: { value: filteredPosts, enumerable: true },
          length: { value: filteredPosts.length, enumerable: true }
        });
      })
      .filter(Boolean);

    return new Model.Query(wrapped);
  };

  locals.site = Object.assign({}, locals.site, {
    posts: scopedPosts,
    categories: wrapTaxonomies(locals.site.categories, 'Category'),
    tags: wrapTaxonomies(locals.site.tags, 'Tag')
  });

  // Scope post prev/next navigation and post category/tag links to the current language
  if (page.__post || page.layout === 'post') {
    const idx = selected.findIndex(p => p._id === page._id);
    if (idx !== -1) {
      page.prev = idx > 0 ? selected[idx - 1] : null;
      page.next = idx < selected.length - 1 ? selected[idx + 1] : null;
    }
    if (prefix) {
      if (page.categories) page.categories = wrapTaxonomies(page.categories, 'Category');
      if (page.tags) page.tags = wrapTaxonomies(page.tags, 'Tag');
    }
  }

  // Localize top menu links when viewing a secondary language portal (/zh-CN/, /ja/, /fr/)
  // IMPORTANT: Keep config.root === '/' so url_for('/css/...') and asset paths never get prefixed with /<lang>/!
  if (prefix && locals.theme) {
    const prefixUrl = p => {
      if (!p || /^https?:\/\//i.test(p)) return p;
      const clean = p.startsWith('/') ? p : `/${p}`;
      if (clean.startsWith(`/${page.lang}/`) || clean === `/${page.lang}`) return clean;
      return `/${page.lang}${clean}`;
    };

    const localizedMenu = {};
    if (locals.theme.menu) {
      for (const [k, v] of Object.entries(locals.theme.menu)) {
        if (typeof v === 'string') {
          const parts = v.split('||');
          parts[0] = `${prefixUrl(parts[0].trim())} `;
          localizedMenu[k] = parts.join('||');
        } else {
          localizedMenu[k] = v;
        }
      }
    }

    const localizedMainMenu = Array.isArray(locals.theme.main_menu)
      ? locals.theme.main_menu.map(node => Object.assign({}, node, { path: prefixUrl(node.path) }))
      : locals.theme.main_menu;

    locals.theme = Object.assign({}, locals.theme, {
      menu: localizedMenu,
      main_menu: localizedMainMenu
    });
  }

  return locals;
}, 20);

// On secondary language HTML pages (/zh-CN/...), point the top ZeroMath brand link to /<lang>/ instead of /
hexo.extend.filter.register('after_render:html', function(html, data) {
  const langs = getConfiguredLanguages(this);
  const page = data && data.page;
  if (!page || !page.lang || page.lang === langs[0] || !langs.includes(page.lang)) {
    return html;
  }
  return html.replace('<a href="/" class="brand" rel="start">', `<a href="/${page.lang}/" class="brand" rel="start">`);
});

// Fix url_for when locals.config.root was localized: asset paths (/css, /js, /images) must stay at domain root '/'
// Wait: NexT uses config.root ONLY in brand.njk (<a href="{{ config.root }}" class="brand">)!
// Wait: url_for() uses hexo.config.root (NOT locals.config.root), so /css, /js, /images stay cleanly at '/' while brand.njk links to '/<lang>/'!

// 6. Inject Top Header Language Switcher, Per-Post Translation Switcher, SEO hreflang tags, and Shared Giscus Comment Thread
hexo.extend.filter.register('theme_inject', function(injects) {
  // SEO hreflang links in <head>
  injects.head.raw('multilingual-hreflang', `
  {%- if languages and languages.length > 1 %}
    {%- for l in languages %}
      <link rel="alternate" hreflang="{{ l }}" href="{{ config.url }}{{ i18n_path(l) }}">
    {%- endfor %}
  {%- endif %}
  `);

  // Header language bar right under top navigation menu
  injects.header.raw('multilingual-header-bar', `
  {%- if languages and languages.length > 1 %}
    <div class="header-lang-bar" aria-label="Language switcher">
      <i class="fa fa-globe"></i>
      {%- for l in languages %}
        <a href="{{ i18n_path(l) }}" class="{% if page.lang == l %}active-lang{% endif %}">{{ language_label(l) }}</a>
        {%- if not loop.last %}<span>·</span>{% endif %}
      {%- endfor %}
    </div>
  {%- endif %}
  `);

  // Per-article translation pill bar at the start of post body (only on full post page when >= 2 translations exist)
  injects.postBodyStart.raw('multilingual-post-bar', `
  {%- if is_post() %}
    {%- set trList = post_translations(post) %}
    {%- if trList.length > 1 %}
      <div class="post-lang-notice">
        <i class="fa fa-language"></i>
        {%- for tr in trList %}
          <a href="{{ tr.url }}" class="{% if tr.current %}current{% endif %}">{{ tr.label }}</a>
          {%- if not loop.last %}<span>|</span>{% endif %}
        {%- endfor %}
      </div>
    {%- endif %}
  {%- endif %}
  `);

  // Override Giscus bodyEnd script so ALL translations of an article share ONE comment thread while localizing Giscus UI language
  if ((hexo.theme.config.giscus && hexo.theme.config.giscus.enable) || (hexo.config.giscus && hexo.config.giscus.enable)) {
    injects.bodyEnd.raw('giscus', `
{{ next_data('giscus', theme.giscus) }}
<script>
document.addEventListener('page:loaded', () => {
  if (!CONFIG.page.comments) return;

  NexT.utils.loadComments('.giscus-container')
    .then(() => NexT.utils.getScript('https://giscus.app/client.js', {
      attributes: {
        async                   : true,
        crossOrigin             : 'anonymous',
        'data-repo'             : CONFIG.giscus.repo,
        'data-repo-id'          : CONFIG.giscus.repo_id,
        'data-category'         : CONFIG.giscus.category,
        'data-category-id'      : CONFIG.giscus.category_id,
        'data-mapping'          : 'specific',
        'data-term'             : {{ canonical_comment_term(page) | dump }},
        'data-strict'           : CONFIG.giscus.strict,
        'data-reactions-enabled': CONFIG.giscus.reactions_enabled,
        'data-emit-metadata'    : CONFIG.giscus.emit_metadata,
        'data-theme'            : CONFIG.giscus.theme,
        'data-lang'             : {{ giscus_ui_lang(page.lang) | dump }},
        'data-input-position'   : CONFIG.giscus.input_position,
        'data-loading'          : CONFIG.giscus.loading
      },
      parentNode: document.querySelector('.giscus-container')
    }));
});
</script>
    `);
  }
}, 99);
