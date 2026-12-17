# DeskMVC website

The DeskMVC website is a static Astro site with React components for the plugin catalog, chat, and contributions.

## Local development

Use Node.js 24 or newer. Run `npm ci` and then `npm run dev`. Open the local URL Astro prints. Run `npm run build` to generate the site in `dist/`, then `npm run preview` to preview it.

## Blog

Add a Markdown file to `content/posts/` with an H1 title and an opening paragraph for the index intro. The filename becomes the URL slug. Use a `YYYY-MM-DD-` filename prefix to sort newer posts first. Undated posts follow dated posts, and filenames break ties. The index expands the latest post and shows intros for up to five older posts. The archives list every post. The `archives` slug is reserved.

## Package docs

The site reads the checked-in package snapshot in `content/packages.json`. To refresh it from a DeskMVC checkout, run:

```sh
npm run sync:docs -- /path/to/desk-mvc
```

The script discovers package manifests under `packages/` and includes any package README. Packages without a README show their manifest entry points and a link to their source. The sync also copies the UI component registry used by the component reference pages. The checked-in snapshots let the site build on its own.

## Plugin catalog

The catalog and detail pages use two snapshots. [`content/plugin-index.json`](content/plugin-index.json) contains categories, statuses, tags, libraries, test counts, and coverage. [`content/plugins.json`](content/plugins.json) contains the associated package versions, install instructions, and READMEs. Plugin detail pages use this metadata for Package details, Test coverage, and Related plugins.

The build refreshes both snapshots from a sibling `../core` checkout when present. Run `npm run sync:plugin-index` to refresh them independently. Builds without that checkout use the checked-in copies.

Run `npm run sync:plugins` to refresh both snapshots from Core’s `main` branch on GitHub, or `npm run sync:plugins -- <ref>` to use a specific revision. Platform icon assets and their sources are documented in the [plugin icons README](src/assets/plugin-icons/README.md).

## Chat and contributions

The site build publishes chat reference files under `dist/chat-context/`. Chat reads documentation excerpts through `load_site_page` and queries the structured `plugins.json` export through `search_plugins`. The plugin export uses the same catalog snapshots as the site. The `share_links` tool attaches relevant DeskMVC page links below the reply. Run `npm run build:chat-context` to regenerate the reference and discovery files from an existing `dist/` build.

The `contribute` callable uses the community manager to review submissions and return a short note. Accepted submissions are saved to Firestore in `issues` with status `new` and the current page path at submission. The `publishCommunityContribution` trigger copies issues marked `approved` or `published` into the public list. The `voteContribution` callable records votes.

## Contributor accounts

Chat, contribution submissions, and voting require a Firebase account. The shared dialog supports Google, email and password, and passwordless email links. On the first visit to `/team/profile` after sign-in, the editor creates a private `contributors/{uid}` document with status `pending`. Contributors can edit their name, bio, website, and thumbnail. Project administrators can review profiles in Firestore.

New profile photos are resized to JPEG thumbnails and stored privately in Cloud Storage at `contributors/{uid}/avatar.jpg`. The editor uses authenticated SDK downloads. The Storage bucket needs GET CORS access for the deployed site origin. Existing Firestore thumbnails still display until replaced or removed.

In Firebase Authentication, enable Google, Email/Password, and Email link sign-in, disable Anonymous sign-in, and authorize the site’s domain for sign-in callbacks. Deploy the Firestore rules and Functions before releasing the account UI to Hosting.

## Deployment

The [Firebase Hosting workflow](.github/workflows/deploy-firebase-hosting.yml) builds the Astro site and deploys `dist/` on pushes to `main`. Firebase Hosting serves generated HTML at each page URL and uses the generated 404 page for unknown paths.

For manual deployment, use the Firebase CLI with the intended project selected.

| Command | Deploys |
| --- | --- |
| `npm run deploy:web` | Astro build and Firebase Hosting files |
| `npm run deploy:functions` | Firebase Functions |
| `npm run deploy:firebase` | Firestore rules, Firestore indexes, and Storage rules |

Install the backend dependencies with `npm --prefix functions ci` before deploying Functions. The chat and contribution review callables require the `OPENAI_API_KEY` Firebase secret. When changing the format of a chat context file or adding one, deploy Hosting before the function that consumes it.

## Search and AI discovery

Astro generates `robots.txt`, `sitemap.xml`, `llms.txt`, and `llms-full.txt` from the production configuration and rendered public pages. Each canonical page also gets a Markdown companion, such as `/plugins/db-sqlite.md`, linked from its HTML and `llms.txt`. The companions and full export preserve headings, links, tables, and code blocks. Add content through the existing documentation, plugin, example, and blog sources. The next build refreshes the discovery files.

The Firebase Hosting workflow validates the build on pull requests and before deployment. Run `npm run verify:discovery` after a local build to check sitemap coverage, canonicals, metadata, structured data, internal links, and the Markdown export. After a Hosting release, `npm run verify:production` checks that the live files match the build and that each sitemap URL serves crawlable HTML.

Verify ownership of `deskmvc.com` in Google Search Console and Bing Webmaster Tools, then submit `https://deskmvc.com/sitemap.xml` in both dashboards. If the domain is already verified, confirm that the current sitemap has been submitted and processed.

## License

The DeskMVC website package is licensed under the [MIT License](LICENSE). Package documentation imported from the DeskMVC framework follows the terms of its [source repository](https://github.com/DeskMVC/core).
