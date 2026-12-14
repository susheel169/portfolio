# Maintenance guide

## How the portfolio works

The first screen pairs a two-line name and a terminal cursor with an interactive Computational Core. The SK mark appears in navigation, the terminal, the favicon and touch icon. The dark palette uses graphite and pale blue controls. The daylight palette uses light paper and deep blue ink. Skillion and ScamShield keep the lime and coral accents of their own interfaces.

The initial still comes from the same WebGL 2 renderer as the interactive view. In `src/graphics/core.ts`, an indexed mesh assembles the beveled die, radial contacts and heat spreader. A generated texture carries traces and markings. Play animates the view and signal pulses. Manual rotation and the technical view are available while paused. The renderer loads on demand, scales the geometry and resolution to the device, pauses offscreen and releases GPU resources on unmount. The static WebP images cover browsers without WebGL. The initial state is paused, including for visitors who prefer reduced motion.

Vite builds a client and a temporary rendering bundle. Node produces separate route documents at build time. The browser hydrates the existing markup and loads other modules as needed. Native links and history support direct navigation, with cross-document transitions in supporting browsers. The terminal, palette, Lab and graphics are separate chunks.

| File | What to edit |
| --- | --- |
| `src/content/profile.ts` | Name, location, public contact information, education, introduction, skills and learning goals |
| `src/content/work.ts` | Project summaries, stacks, repository URLs, live demo URLs and cover images |
| `src/content/cases.ts` | Case-study text, architecture steps, images, captions and limitations |
| `src/content/credentials.ts` | Certificate metadata and selected internships |
| `src/pages/About.tsx` and `src/pages/Resume.tsx` | Personal narrative and résumé-specific descriptions |
| `src/routes.ts` | Page paths, titles, summaries and module imports |
| `src/App.tsx` and `src/components/shared.tsx` | Navigation, shortcuts, dialogs, contacts and monogram |
| `src/base.css` and `src/pages.css` | Themes, typography, layout, breakpoints and print rules |
| `scripts/generate.mjs` | Static HTML, metadata, canonical links, sitemap and robots |
| `public` | Assets that visitors can access on a public deployment |

After edits, run `npm.cmd run check`. Changing credential counts, routes or example inputs can require matching changes in the tests.

## Personal information and links

The online pages use Gottipalli Susheel Kumar. The homepage keeps the existing two-line name order. The location, skills, grades and internship details come from the supplied profile and résumé. The phone number is visible inside the downloadable PDF only. Before publishing, consider who should have access to that file.

Both Render links and both GitHub repository links are in `src/content/work.ts`. The project pages, online résumé and virtual project files use these entries. A Render service can take time to wake. Review the links periodically.

Keep the repository name and project base path in sync. Review learning goals and project status whenever they change. A portrait is optional.

## Replace an application screenshot

The Skillion dashboard, mock report and skill-gap images came from the original release’s Chromium preview archive. The ScamShield dashboard, scanner and report were captured in the running application with a disposable local database and synthetic messages. The release test counts in each case study belong to those applications.

1. Capture a working screen using synthetic data. Remove real account information, private messages and credentials. Store the original outside the project.
2. Export two WebP variants with the same framing. Skillion uses a 1366 × 960 large image. ScamShield uses 1440 × 940. The small derivative is 720 pixels wide. The large filename ends in -1440.webp for both projects. The actual width is declared in Capture.
3. Under `public/work`, replace the matching -720.webp and -1440.webp pair. The stems are skillion, mock, gaps, scamshield, scanner and report. Update Capture in `src/components/shared.tsx` if dimensions change.
4. Update each asset’s alt text and caption. Verify the phone layout, enlarged view and original-size link.

For a third project, extend the Project ID union, supply a Project object and a matching Case key. Add its accent colors, image dimensions and résumé description. Update the case navigation and regression tests. The terminal directory and palette consume the shared project list.

## Credentials and résumé

The archive contains ten virtual internships and five courses. Training entries describe learning experiences. Preview images omit IDs, QR codes and signature blocks. To add a credential, export a cropped, flattened WebP document excerpt. Inspect the image itself for private details. Add it to `public/proofs`, then update the typed credentials array. Edit the featured training list separately. Omit preview if the document is unsuitable for publication.

The included one-page download is `public/Susheel-Kumar-Gottipalli.pdf`. It is the original file supplied by the owner. The print button uses a separate HTML layout. When replacing the official file, update its SHA-256 fixture in tests/site.spec.ts after checking the document. To regenerate the 1200 × 630 social image after editing, install Playwright Chromium and run these commands in order.

```powershell
npm.cmd run build
npm.cmd run media
npm.cmd run build
```

The media command updates only the social image. Check page count, links and privacy before publishing. For modified geometry, `npm.cmd run sculpture` regenerates the stills from the local graphics module using software WebGL. Run it before the media sequence.

## Extend the terminal

The terminal can only browse its virtual tree and run registered actions. The theme uses localStorage. The latest 60 commands, working directory and start time use sessionStorage for the current tab. The output is kept in memory on the page. Avoid entering anything private. The command `history -c` removes saved history.

- In `src/terminal/files.ts`, map a directory path to null and a virtual file path to an Output containing text and optional curated links. Include all parents.
- In `src/terminal/commands.ts`, add a registry entry with a help string and a run function. It receives parsed arguments and session context. Return a Result with text, approved links or explicit state changes.
- Add the command to help and extend completion for a finite argument list. Hidden commands have a separate registry. Keep command input out of code evaluation, network requests, raw HTML and operating-system interfaces.
- Cover normal and invalid inputs in `tests/logic.test.ts`. Add a keyboard scenario in `tests/site.spec.ts`. The palette uses its own actions in `src/components/Palette.tsx` and fuzzy search in `src/components/search.ts`.

## Extend the Developer Lab

The pathfinder uses a four-neighbor grid with a unit step cost. BFS and A* with Manhattan distance should return the same shortest path length. A smaller grid keeps tiles tappable on phones. Cache lab compares least recently used and first-in, first-out policies with the same sequence and capacity.

1. Write a deterministic algorithm in `src/lab` that returns a sequence of snapshots or a trace. Unit-test known results and edge cases.
2. Add a component for controls and visual state. Provide keyboard access, reset, meaningful feedback and bounded inputs. Stop timers when the component is inactive.
3. Register a stable hash, title and component in `src/pages/Lab.tsx`. Update the Lab styles, virtual files and relevant metadata.
4. Test direct access, back navigation, narrow layouts and invalid input. Keep large modules out of the initial homepage load.

## Optional environment settings

The public origin is fixed in scripts/generate.mjs. Vite supplies the /portfolio/ prefix. CHROME_PATH selects a browser for development tools. REVIEW_DIR enables optional screenshots during browser tests. AUDIT_CONTAINER is for an isolated test environment only. Leave it unset on Windows. No client-side secret is needed.
