# DeskMVC website

Run `npm ci` and then `npm run dev`. Open the local URL Vite prints. Use `npm run build` to generate the static site in `dist/` and `npm run preview` to check that build.

## Blog

Add a Markdown file to `content/posts/` with an H1 title and an opening paragraph for the index intro. The filename becomes the URL slug. Use a `YYYY-MM-DD-` filename prefix to sort newer posts first. Undated posts follow dated posts, and filenames break ties. The index expands the latest post and shows intros for up to five older posts. The archives list every post. The `archives` slug is reserved.

## Package docs

The site reads the checked-in package snapshot in `content/packages.json`. To refresh it from a DeskMVC checkout, run:

```sh
npm run sync:docs -- /path/to/desk-mvc
```

The script discovers package manifests under `packages/` and includes any package README. Packages without a README show their manifest entry points and a link to their source. The generated snapshot lets the site build on its own.

Run `npm run sync:plugins` to refresh the Plugins catalog from DeskMVC Core on GitHub. The generated snapshot records the upstream commit and supplies the index, usage examples, and READMEs.

## Deployment

Set the [GitHub Pages publishing source](https://github.com/DeskMVC/web/settings/pages) to **GitHub Actions**. The [Pages workflow](.github/workflows/pages.yml) builds the React site and publishes `dist/` on pushes to `main`. GitHub Pages uses hash URLs for blog and docs routes, so direct visits work without server-side routing.

## License

The DeskMVC website package is licensed under the [MIT License](LICENSE). Package documentation imported from the DeskMVC framework follows the terms of its [source repository](https://github.com/DeskMVC/dev).
