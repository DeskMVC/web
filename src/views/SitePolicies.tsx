import websiteLicense from '../../LICENSE?raw'

const frameworkLicense = 'https://github.com/DeskMVC/core/blob/main/LICENSE'

function Privacy() {
  return <>
    <p>This notice covers the DeskMVC website at deskmvc.com.</p>

    <h2>Hosting</h2>
    <p>Firebase Hosting hosts this website.</p>

    <h2>Browser storage</h2>
    <p>
      The site uses browser storage to remember whether you dismissed the early development notice,
      whether chat is open, and where the visible chat transcript begins after a reset. Clearing the
      site’s browser data resets these preferences.
    </p>
    <h2>Google Analytics</h2>
    <p>
      We use Google Analytics to understand how visitors use the site. It measures page visits and
      interactions such as opening chat, sending a chat message, and submitting a contribution.
      Google Analytics may use cookies to measure visits and interactions. We do not send chat
      messages, contribution titles or details, or account identifiers in these analytics events.
    </p>

    <h2>AI review of chat messages and feedback</h2>
    <p>
      We use AI agents to read chat messages and review feedback, including bug reports, feature requests,
      and ideas. We use these reviews to answer questions, find gaps in our documentation, and improve
      DeskMVC and its support tools.
    </p>
    <p>
      We send your current chat message and recent conversation history to OpenAI to generate a reply.
      If you use the contribution form, we send your submission and the path of the page you submitted
      it from to OpenAI for automated review. See{' '}
      <a href="https://developers.openai.com/api/docs/guides/your-data">OpenAI’s API data controls</a>{' '}
      for information about how OpenAI handles API data.
    </p>
    <p>
      Firebase Authentication handles sign-in with Google, passwords, and email links. We save chat messages and replies
      in Firebase so your conversation can continue, and we save accepted contributions for project follow-up.
      Resetting the chat transcript hides earlier messages from view. It does not delete them from Firebase.
    </p>
    <p>
      If you create a contributor profile, we store the name, bio, website, and image you provide in Firestore
      for project review. Your profile is private to you and project administrators.
    </p>
    <p>
      Your pending contributions are visible to you. Contributions approved for publication can appear
      on the public Contribute page, where signed-in users can vote for them.
    </p>

    <h2>External sites and public contributions</h2>
    <p>
      This website links to GitHub and other external sites. Their privacy policies govern your activity
      there. Issues, comments and pull requests you submit to public repositories can be visible to anyone.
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
      See the <a href="/license">License page</a>.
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
    <p><a href="/license.txt">View the plain-text license</a>.</p>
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
