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
