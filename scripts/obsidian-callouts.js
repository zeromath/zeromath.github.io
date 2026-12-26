'use strict';

const CALLOUT_MAP = {
  note: { cls: 'info', color: '#428bca' },
  info: { cls: 'info', color: '#428bca' },
  abstract: { cls: 'info', color: '#428bca' },
  tip: { cls: 'success', color: '#5cb85c' },
  success: { cls: 'success', color: '#5cb85c' },
  important: { cls: 'primary', color: '#6f42c1' },
  example: { cls: 'primary', color: '#6f42c1' },
  warning: { cls: 'warning', color: '#f0ad4e' },
  question: { cls: 'warning', color: '#f0ad4e' },
  caution: { cls: 'danger', color: '#d9534f' },
  danger: { cls: 'danger', color: '#d9534f' },
  bug: { cls: 'danger', color: '#d9534f' },
  quote: { cls: 'default', color: '#777' }
};

// Convert Obsidian / GitHub callouts (> [!note] Title) into NexT .note callout boxes
hexo.extend.filter.register('after_post_render', function(data) {
  if (!data.content) return data;

  data.content = data.content.replace(
    /<blockquote>\s*<p>\[!([a-zA-Z]+)\][-+]?(?:[ \t]+([^\n<]*))?(?:<br\s*\/?>|\n)?([\s\S]*?)<\/blockquote>/g,
    (match, rawType, rawTitle, rest) => {
      const key = rawType.toLowerCase();
      const cfg = CALLOUT_MAP[key] || { cls: 'info', color: '#428bca' };
      const title = (rawTitle || '').trim();
      const titleHtml = title
        ? `<div class="callout-title" style="font-weight:700;color:${cfg.color};margin-bottom:6px;">${title}</div>`
        : '';
      const bodyHtml = rest.trim().startsWith('</p>')
        ? rest.trim().slice(4).trim()
        : `<p>${rest.trim()}`;
      return `<div class="note ${cfg.cls}">${titleHtml}${bodyHtml}</div>`;
    }
  );

  return data;
});
