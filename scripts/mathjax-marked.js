'use strict';

const { escapeHTML } = require('hexo-util');

// Protect LaTeX math ($...$ and $$...$$) from Marked escaping \{, _, *, or smartypants '
hexo.extend.filter.register('marked:extensions', function(extensions) {
  extensions.push(
    {
      name: 'displayMath',
      level: 'inline',
      start(src) {
        return src.indexOf('$$');
      },
      tokenizer(src) {
        const match = /^\$\$([\s\S]+?)\$\$/.exec(src);
        if (match) {
          return {
            type: 'displayMath',
            raw: match[0],
            text: match[1]
          };
        }
      },
      renderer(token) {
        return `$$${escapeHTML(token.text)}$$`;
      }
    },
    {
      name: 'inlineMath',
      level: 'inline',
      start(src) {
        return src.indexOf('$');
      },
      tokenizer(src) {
        if (src.startsWith('$$')) return;
        const match = /^\$(?!\s)((?:\\.|[^\\$\n])+?)(?<!\s)\$/.exec(src);
        if (match) {
          return {
            type: 'inlineMath',
            raw: match[0],
            text: match[1]
          };
        }
      },
      renderer(token) {
        return `$${escapeHTML(token.text)}$`;
      }
    }
  );
});
