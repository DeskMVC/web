import websiteLicense from '../../LICENSE?raw'

const githubPrivacy = 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement'
const githubPagesData = 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection'
const frameworkLicense = 'https://github.com/DeskMVC/core/blob/main/LICENSE'

function Privacy() {
  return <>
    <p>This notice covers the DeskMVC website at deskmvc.com.</p>

    <h2>Hosting and request data</h2>
    <p>
      GitHub Pages hosts this website. GitHub logs visitor IP addresses for security, including
      visits from people who are signed out. See the{' '}
      <a href={githubPagesData}>GitHub Pages data collection notice</a> and the{' '}
      <a href={githubPrivacy}>GitHub Privacy Statement</a>.
    </p>

    <h2>Browser storage</h2>
    <p>
      If you dismiss the early development notice, this website saves that preference in your browser’s
      local storage. You can reset the preference by clearing this site’s browser data.
    </p>
    <p>The website operates without visitor accounts and uses no first-party analytics or advertising cookies.</p>

    <h2>External sites and public contributions</h2>
    <p>
      This website links to GitHub and other external sites. Their privacy policies govern your activity
      there. Issues, comments and pull requests you submit to public repositories can be visible to anyone.
    </p>
    <p>
      The contribution panel opens a prefilled draft on GitHub, where you can review and submit it.
    </p>
  </>
}

function Terms() {
  return <>
    <p>These terms cover your use of the DeskMVC website at deskmvc.com.</p>

    <h2>Documentation and examples</h2>
    <p>
      The website provides documentation, examples and project information as is. DeskMVC is in early
      development, so APIs and examples may change. Verify that the material applies to the version
      you use before relying on it.
    </p>

    <h2>Software and content licenses</h2>
    <p>
      The website package is available under the MIT License. The framework, plugins, example
      applications and any third-party material are governed by the licenses supplied with them.
      See the <a href="#/license">License page</a>.
    </p>

    <h2>Use of the website</h2>
    <p>Use the website lawfully and avoid activity that disrupts its availability for others.</p>

    <h2>External services</h2>
    <p>External websites and services, including GitHub, are subject to their own terms and policies.</p>
  </>
}

function License() {
  return <>
    <p>The DeskMVC website package is licensed under the MIT License.</p>
    <pre className="license-text">{websiteLicense}</pre>
    <p><a href="./LICENSE">View the plain-text license</a>.</p>
    <p>
      For DeskMVC framework code and examples, see the <a href={frameworkLicense}>DeskMVC Core license</a>{' '}
      and any license provided with the relevant package.
    </p>
  </>
}

export const sitePolicies = [
  { path: '/privacy', title: 'Privacy', Page: Privacy },
  { path: '/terms', title: 'Terms of Use', Page: Terms },
  { path: '/license', title: 'License', Page: License },
]

export function SitePolicy({ policy }: { policy: (typeof sitePolicies)[number] }) {
  const { Page, title } = policy

  return <div className="home">
    <article className="site-container examples-page article-content" aria-labelledby="policy-title">
      <div className="prose policy-content">
        <h1 id="policy-title">{title}</h1>
        <Page />
      </div>
    </article>
  </div>
}
