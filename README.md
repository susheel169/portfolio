# Gottipalli Susheel Kumar · Portfolio on GitHub Pages

**Public address** [susheel169.github.io/portfolio/](https://susheel169.github.io/portfolio/)  
**Repository** [susheel169/portfolio](https://github.com/susheel169/portfolio) · branch `main`

The project contains the complete source, the original public assets, the official résumé, the developer terminal, both Lab experiments, both case studies and all 15 credential previews. The downloadable PDF contains the owner’s phone number. Anyone with access to the site or public repository can read it.

## Replace the current site on Windows 11

Use Git for Windows, PowerShell and a GitHub account with permission to push workflows. The public URL stays the same. A fresh clone prevents unrelated files and private local changes from entering the commit.

1. In [Settings → Pages](https://github.com/susheel169/portfolio/settings/pages), open **Build and deployment** and set **Source** to **GitHub Actions**. Keep the repository name and custom domain setting unchanged. Keep Actions enabled.
2. Save the original ZIP as **Susheel-Portfolio-Pages.zip** in Downloads. Keep the filename and the folder inside the archive unchanged. If Windows added a suffix, rename the ZIP first.
3. Open a new PowerShell window. Paste the complete block below. It clones the current history without checking out the old files, saves the old tip on a local branch, extracts into the new clone and stages the replacement. Your old working folder stays untouched. No push occurs in this step.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $zip = (Resolve-Path "$HOME\Downloads\Susheel-Portfolio-Pages.zip").Path
    $dest = Join-Path $HOME ("Portfolio-" + [guid]::NewGuid().ToString('N'))
    $repo = Join-Path $dest 'Susheel-Portfolio-Pages'
    git clone --no-checkout --branch main https://github.com/susheel169/portfolio.git "$repo"
    if ($LASTEXITCODE) { throw 'Clone failed.' }
    git -C "$repo" branch backup-before-pages HEAD
    if ($LASTEXITCODE) { throw 'Backup failed.' }
    Expand-Archive -LiteralPath $zip -DestinationPath $dest
    Set-Location -LiteralPath $repo
    git add -A
    if ($LASTEXITCODE) { throw 'Staging failed.' }
    git ls-files --error-unmatch .github/workflows/pages.yml src/paths.ts scripts/generate.mjs public/Susheel-Kumar-Gottipalli.pdf
    if ($LASTEXITCODE) { throw 'Incomplete extraction. Do not push.' }
    git --no-pager diff --cached --stat
}
```

4. Stop if there is an error. Otherwise check the staged changes. The list should include the workflow, scripts, src, tests and public assets. The bundled dist directory is ignored by Git. Run `Get-Location` to see where the fresh clone lives. Keep this window open.
5. Optionally preview the packaged site with `npm.cmd ci` followed by `npm.cmd run preview` using Node 24. Visit [the preview](http://localhost:4173/portfolio/). Press Ctrl+C to stop it.
6. In that same PowerShell window, publish with a regular commit and push.

```powershell
git commit -m "Deploy the updated portfolio on GitHub Pages"
if ($LASTEXITCODE -eq 0) { git push origin main }
```

7. Sign in when Git prompts. Watch [Actions](https://github.com/susheel169/portfolio/actions) for **Deploy portfolio to GitHub Pages**. Check that both jobs finish successfully. Open the public URL in a private window. Directly refresh [the Skillion case](https://susheel169.github.io/portfolio/work/skillion/), [the online résumé](https://susheel169.github.io/portfolio/resume/) and [the Lab cache tab](https://susheel169.github.io/portfolio/lab/#cache). Test the PDF and a certificate preview.

If Git rejects a push because main changed, fetch and review the intervening changes. Avoid force pushing. If branch protection requires a pull request, push the commit to a new branch with `git push origin HEAD:portfolio-pages-update` and open a pull request into main. A merge to main triggers deployment.

## How publishing works

- Vite builds for `/portfolio/`. `src/paths.ts` translates between the public URL and the original application routes. The terminal’s virtual file system stays independent.
- `scripts/generate.mjs` writes directory indexes for seven public pages and a top-level custom 404. Native page links and fragments still work. The URLs in metadata, JSON-LD, social previews and the sitemap use the public origin. The project-level robots.txt points to the sitemap. Site-wide crawler rules are controlled at the root of the host.
- `.github/workflows/pages.yml` runs on pushes to main and manual runs from main. Node 24 installs locked dependencies, checks lint and unit tests, builds and runs `verify:pages`. Only dist is uploaded. GitHub handles the deploy through its Pages environment. No personal token, additional branch, build secrets or separate hosting service is required.
- To redeploy, select the workflow in Actions and use **Run workflow** on main. To undo this commit later, use `git revert <deployment-commit-id>` after reviewing subsequent changes. If reverting removes the workflow, restore the previous Pages source and branch settings too. The local branch backup-before-pages keeps the original commit. Previously missing files will still be missing on that branch.

## Local development and tests

Open the folder containing package.json in VS Code. Install dependencies with `npm.cmd ci`. Use `npm.cmd run dev` and open [the development site](http://localhost:5173/portfolio/). When Vite selects a different port, use the address it prints. For production checks, run the following.

```powershell
npm.cmd run build
npm.cmd run verify:pages
npm.cmd run preview
```

Visit [the production preview](http://localhost:4173/portfolio/). Stop it with Ctrl+C. For the full browser suite install Chromium once using `npx.cmd playwright install chromium` and run `npm.cmd run check`. The optional `npm.cmd run audit:site` targets the prefixed homepage. See [verification](docs/VERIFICATION.md) and [maintenance](docs/GUIDE.md).

## Explore the site

| Feature | How to use it |
| --- | --- |
| Selected work | Open Skillion or ScamShield, then enlarge a product screenshot. |
| Computational Core | Drag it or press the rotation label to turn it. Select the cube for wireframe and Play for continuous motion. |
| Command palette | Press Ctrl+K on Windows or Linux, or Cmd+K on macOS, type part of a name, then use Up, Down and Enter. Escape closes it. |
| Terminal | Select Terminal or press Ctrl+backtick (Cmd+backtick on Mac). Type `help`, `neofetch` or `core`. Try `ls -a`, `cd projects`, `ls`, then `cat skillion/README.md`. |
| Terminal history | Up and Down navigate history. Tab completes names. Ctrl+L (Cmd+L on Mac) clears the screen. `history -c` clears saved commands. Shift+Tab moves focus out of a populated input. |
| Developer Lab | Run A* and BFS against the same obstacles. In Cache lab, advance one request to compare LRU and FIFO. |
| Résumé and contact | Read, print or download the résumé. Copy the email address or open the direct contact links. |

