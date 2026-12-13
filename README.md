# Gottipalli Susheel Kumar · Developer portfolio

The ZIP contains the complete React, TypeScript and Vite source, tests, local fonts, the downloadable résumé, project screenshots, credential excerpts, deployment configuration and the production output in `dist`. You can preview the existing release immediately after installing the locked dependencies.

This edition keeps the SK design and both Developer Lab experiments. The Computational Core replaces the earlier sculpture. The three featured internships are ServiceNow System Administrator, Java Full Stack Developer and Salesforce Developer. The original 15 credential previews remain in the archive. See [the change summary](docs/CHANGES.md) and [verification results](docs/VERIFICATION.md).

**Before publishing** the supplied official PDF contains a phone number. Anyone who opens or downloads that PDF can read it. The number is omitted from the HTML, structured data and terminal output.

## Windows 11 quick start

Install [Node.js 24 LTS](https://nodejs.org/) with npm. No Python, database, Docker, environment file, hosting account or API key is needed. The first `npm ci` needs internet access.

Save **Susheel-Portfolio-Final.zip** in Downloads. Open PowerShell and run the commands below. Choose a new destination if Susheel-Final-Release already exists.

```powershell
Set-Location "$HOME\Downloads"
Expand-Archive -LiteralPath ".\Susheel-Portfolio-Final.zip" -DestinationPath ".\Susheel-Final-Release"
Set-Location ".\Susheel-Final-Release\Susheel-Portfolio-Final"
node --version
npm.cmd --version
npm.cmd ci
npm.cmd run preview
```

Open [http://localhost:4173](http://localhost:4173) or the Local URL printed by Vite. Stop the server with Ctrl+C. Using the .cmd launchers works when PowerShell blocks npm.ps1. Open the site through the server so routes and assets resolve correctly.

For later preview sessions, use these two commands.

```powershell
Set-Location "$HOME\Downloads\Susheel-Final-Release\Susheel-Portfolio-Final"
npm.cmd run preview
```

### Open in VS Code

Choose **File → Open Folder** and select the extracted Susheel-Portfolio-Final folder containing package.json. Open **Terminal → New Terminal**. Run `npm.cmd ci` if this is the first time using that folder. You can use `npm.cmd run preview` for the packaged version or stop it with Ctrl+C and use development mode below.

### Edit the source

Run the following from the directory containing package.json. The development server normally uses [http://localhost:5173](http://localhost:5173).

```powershell
npm.cmd run dev
```

Preview serves the saved output in `dist`. Development mode shows source edits immediately. You only need a new production build after changes or when preparing a deployment with a different public origin.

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

## Tests and production commands

Run the following from the extracted project directory. The Chromium download is only needed for browser tests, Lighthouse and optional media tools. Close an earlier test process if ports 4290, 4291 or 4292 are occupied.

```powershell
npx.cmd playwright install chromium
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run test:e2e
npm.cmd run audit:site
```

These commands check the included source and production output. The browser tests start and stop their own preview. Lighthouse writes fresh reports under `audit-results`. To regenerate production files after editing, use `npm.cmd run build`. For one complete check including that build, use `npm.cmd run check`. A build refreshes `dist` and the temporary `.ssr` directory.

[Verification and limits](docs/VERIFICATION.md) records the tests that actually ran. [Maintenance guide](docs/GUIDE.md) covers content editing, screenshots, credentials, PDF replacement, the terminal and the Lab.

## Publish to your own GitHub repository

Install [Git for Windows](https://git-scm.com/download/win). On GitHub, create a separate empty repository named **susheel-portfolio** under the intended account. Leave the initialization options unchecked. The commands below assume the GitHub account susheel169 and a freshly extracted directory. Check the remote name and staged list before you push.

```powershell
git --version
git init -b main
git add .
git status --short
git commit -m "Add Susheel's developer portfolio"
git remote add origin https://github.com/susheel169/susheel-portfolio.git
git remote -v
git push -u origin main
```

If you chose another repository name or account, use its actual HTTPS remote. Use Git Credential Manager for sign-in. The included ignore file excludes dependencies, generated output, test artifacts and private environment files. Keep the lockfile under version control.

## Deploy on Vercel

1. Import the new repository in your Vercel dashboard. Choose the directory containing package.json as the project root.
2. Use the Vite preset, Node.js 24, install command `npm ci`, build command `npm run build` and output directory `dist`. The supplied vercel.json configures clean URLs, headers and asset caching.
3. The build reads `SITE_URL` first, then `VERCEL_PROJECT_PRODUCTION_URL`. For a custom domain, set SITE_URL to the full HTTPS origin without a subdirectory. Also set it explicitly if system variables are disabled. The bundled preview uses localhost for its canonical URLs. Let the host generate the production pages with the public origin.
4. After deployment, refresh /work/skillion, /work/scamshield, /resume, /credentials and /lab#cache directly. Check the résumé, screenshot zoom, copy button and a missing path. Confirm the sitemap, robots file, canonical links and Open Graph image use your public domain.
5. Push later changes to the connected branch. Update the origin and redeploy if you change domains.

Each route gets its own HTML file. Keep clean URLs enabled and avoid a catch-all rewrite to the homepage. The site expects the root of a host. For a manual production build, enter your real origin at the prompt.

```powershell
$env:SITE_URL = Read-Host "Public HTTPS origin"
npm.cmd run build
Remove-Item Env:SITE_URL
```

Reference links include [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json), [system variables](https://vercel.com/docs/environment-variables/system-environment-variables) and [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).

## Troubleshooting

- If npm cannot find package.json, change to the inner Susheel-Portfolio-Final directory. Reinstall with `npm.cmd ci` after moving between operating systems.
- If Chromium is missing, run `npx.cmd playwright install chromium`. An existing compatible Chromium can also be selected with the optional `CHROME_PATH` environment variable.
- Clipboard access can require HTTPS or localhost and browser permission. The email remains visible for manual copying.
- If WebGL 2 is unavailable, the still image and mesh preview remain usable. The renderer can reduce resolution or pause continuous motion on slower hardware.
- To preview a new edit, use development mode or refresh the production output with the build command.

The SK lettering and Computational Core are original portfolio artwork. Geist and Geist Mono use the supplied SIL Open Font Licenses. React, React DOM, Scheduler and Lucide notices are in public. No third-party analytics, email service, login or external fonts are used.
