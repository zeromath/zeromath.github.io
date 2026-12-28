# ZeroMath Blog (`zeromath.github.io`)

Personal blog powered by **Hexo 8** and **NexT 8 (`Muse` scheme)** with MathJax 3 and local search.

## Branch Structure

- **`hexo` branch** (this branch): Markdown source files (`source/_posts/`), Hexo configuration (`_config.yml`), NexT theme configuration (`_config.next.yml`), custom LaTeX/Stylus helpers (`scripts/`, `source/_data/styles.styl`), and GitHub Actions workflow (`.github/workflows/deploy.yml`).
- **`master` branch**: Compiled static HTML served by GitHub Pages at <https://zeromath.github.io/>.

## Common Commands

```powershell
# 1. Create a new article (creates source/_posts/<slug>.md + asset folder)
npx hexo new "my-new-article-slug"

# 2. Preview locally at http://localhost:4000
npm run server

# 3. Clean & build static files into public/
npm run clean
npm run build

# 4. Deploy static site directly to GitHub Pages (master branch)
npm run deploy
```

> **Tip:** Pushing the `hexo` branch to GitHub (`git push -u origin hexo`) also backs up your Markdown source and triggers `.github/workflows/deploy.yml` to automatically build and publish to `master`.

## Multilingual Posts (`en`, `zh-CN`, `ja`, `fr`, ...)

- **English (default `/`):** Put Markdown files directly in `source/_posts/<slug>.md` (and any images in `source/_posts/<slug>/`).
- **Chinese (`/zh-CN/`):** Put the matching filename in `source/_posts/zh-CN/<slug>.md`. Images in `source/_posts/<slug>/` are shared automatically—no need to copy images!
- **Adding more languages (e.g. Japanese `ja` or French `fr`):**
  1. Add `- ja` or `- fr` under `language:` in `_config.yml`.
  2. Put translated posts in `source/_posts/ja/<slug>.md` or `source/_posts/fr/<slug>.md`.
  3. NexT's UI, header/footer language switchers, per-post language pills, and shared Giscus comments adapt automatically (with fallback if a post hasn't been translated into every language yet).

