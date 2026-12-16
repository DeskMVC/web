# DeskMVC website

Use Node.js 24 or newer. Run `npm ci` and then `npm run dev`. Open the local URL Astro prints. Use `npm run build` to generate the static site in `dist/` and `npm run preview` to check that build.

## Blog

Add a Markdown file to `content/posts/` with an H1 title and an opening paragraph for the index intro. The filename becomes the URL slug. Use a `YYYY-MM-DD-` filename prefix to sort newer posts first. Undated posts follow dated posts, and filenames break ties. The index expands the latest post and shows intros for up to five older posts. The archives list every post. The `archives` slug is reserved.

## Package docs

The site reads the checked-in package snapshot in `content/packages.json`. To refresh it from a DeskMVC checkout, run:

```sh
npm run sync:docs -- /path/to/desk-mvc
```

The script discovers package manifests under `packages/` and includes any package README. Packages without a README show their manifest entry points and a link to their source. The sync also copies the UI component registry used by the component reference pages. The checked-in snapshots let the site build on its own.

Run `npm run sync:plugins` to refresh the Plugins catalog from DeskMVC Core on GitHub. The generated snapshot records the upstream commit and supplies the index, usage examples, and READMEs.

## Deployment

The [Firebase Hosting workflow](.github/workflows/deploy-firebase-hosting.yml) builds the Astro site and deploys `dist/` on pushes to `main`. Firebase Hosting serves generated HTML at each page URL and uses the generated 404 page for unknown paths.

The build publishes `sitemap.xml`, `robots.txt`, `llms.txt`, and the chat assistant’s JSON reference files. The sitemap and agent index use canonical URLs on `https://deskmvc.com`, configured in `astro.config.mjs`.

## License

The DeskMVC website package is licensed under the [MIT License](LICENSE). Package documentation imported from the DeskMVC framework follows the terms of its [source repository](https://github.com/DeskMVC/dev).
