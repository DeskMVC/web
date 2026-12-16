type GuideLink = { href: string; label: string }

type IntegrationGuide = {
  title: string
  description: string
  useCase: string
  links?: GuideLink[]
}

const localDatabases = { href: '/docs/local-databases', label: 'Choose a local database for Electron' }
const remoteDatabases = { href: '/docs/remote-databases', label: 'Connect Electron to remote databases' }
const cloudServices = { href: '/docs/cloud-services', label: 'Use cloud services in Electron' }
const credentials = { href: '/docs/electron-credentials', label: 'Manage API keys and database credentials' }

export const integrationGuides: Partial<Record<string, IntegrationGuide>> = {
  'db-sqlite': {
    title: 'SQLite with Electron and React',
    description: 'Store desktop app data in SQLite and show it in React. Open a workspace database in Electron’s main process and return task records through a controller.',
    useCase: 'Use SQLite for tasks, settings, or other records users need to edit while offline. DeskMVC opens the file through a workspace. Keep the connection in a main-process model and let your React view call a controller action with a task title or ID. The Todo Database app returns updated rows to the view after each write and keeps them across restarts.',
    links: [
      { href: '/examples/todo-db-sqlite', label: 'Run the SQLite task list with Electron and React' },
      localDatabases,
      { href: '/docs/local-first-electron', label: 'Design an offline desktop app' },
    ],
  },
  'db-duckdb': {
    title: 'DuckDB with Electron',
    description: 'Run local analytics queries in Electron using DuckDB. Connect from the main process and return summarized CSV or Parquet data to a React dashboard.',
    useCase: 'Choose DuckDB for queries that scan and aggregate datasets, such as grouping an imported CSV by month. Start with an in-memory connection for an ad hoc report. Pass a database path if you need to retain imported tables. Return a small aggregate to the renderer and handle file selection separately from query construction.',
    links: [localDatabases, { href: '/examples/chart-gallery', label: 'Explore the React chart dashboard' }],
  },
  'db-postgres': {
    title: 'PostgreSQL with Electron',
    description: 'Connect an Electron app to PostgreSQL from a main-process model. Configure a connection URI and use a pool to query a shared database.',
    useCase: 'A desktop inventory tool on a trusted network can use PostgreSQL for shared stock records and transactions. Reuse a pool across controller actions, use PostgreSQL positional parameters such as $1 for user values, and map query rows to the fields React needs. For a widely distributed app, put the database behind an authenticated API.',
    links: [remoteDatabases, credentials],
  },
  'db-mysql': {
    title: 'MySQL with Electron',
    description: 'Connect Electron to MySQL using a main-process connection pool. Configure a URI and read shared SQL records for a React desktop interface.',
    useCase: 'Use MySQL to let an internal desktop tool look up shared records from an existing application database. The MySQL query returns a tuple containing rows and field metadata. Pass only the required row fields to the renderer. Use placeholders for search terms and configure encrypted transport for remote servers.',
    links: [remoteDatabases, credentials, { href: '/plugins/db-mariadb', label: 'Use the MariaDB connector' }],
  },
  'db-mariadb': {
    title: 'MariaDB with Electron',
    description: 'Query MariaDB from Electron using the DeskMVC connection pool. Keep the connection URI in the main process and render the results in React.',
    useCase: 'Connect an internal desktop tool to an existing MariaDB database for reports or shared records. Use the MariaDB connector’s query result as returned by pool.query, and shape the rows before sending them to React. Keep a pool for the app lifetime and close it during shutdown.',
    links: [remoteDatabases, credentials, { href: '/plugins/db-mysql', label: 'Use the MySQL connector' }],
  },
  'db-mongodb': {
    title: 'MongoDB with Electron',
    description: 'Connect Electron to MongoDB from the main process. Read BSON documents, map them to plain records, and display them in a React view.',
    useCase: 'Use MongoDB to browse shared records with nested fields, such as product documents with variable attributes. Query a named database and collection with a limit. Convert values such as ObjectId to strings before returning a view model, and keep the URI and driver in the main process.',
    links: [remoteDatabases, credentials],
  },
  'db-redis': {
    title: 'Redis with Electron',
    description: 'Connect Electron to Redis from a main-process model. Configure a Redis URL and use key-value operations for transient shared data.',
    useCase: 'Use Redis to display short-lived shared status, such as a cache or a job’s progress. The example checks connectivity with ping. Build on it with a bounded read of known keys, and give React an explicit unavailable state when the network or server fails.',
    links: [remoteDatabases, credentials, { href: '/plugins/db-valkey', label: 'Connect to Valkey' }],
  },
  'db-valkey': {
    title: 'Valkey with Electron',
    description: 'Connect an Electron desktop app to Valkey. Open a main-process client with a Redis-protocol URL and read shared key-value data.',
    useCase: 'Use Valkey for transient state shared with a service, such as job status keys with expiration. The connection uses a redis:// URL for a default local server. Validate connectivity with ping before adding app-specific reads, and use the server’s TLS and authentication settings for remote connections.',
    links: [remoteDatabases, credentials, { href: '/plugins/db-redis', label: 'Connect to Redis' }],
  },
  'db-sqlserver': {
    title: 'SQL Server with Electron',
    description: 'Use a SQL Server connection pool from Electron’s main process. Configure the connection string and run a test query before wiring up a React view.',
    useCase: 'Use SQL Server when an internal desktop tool needs reports from an existing SQL Server database. Create a request from the pool, bind user values with request parameters, and use the recordset to produce a small response for React. Scope credentials to the schemas and operations the tool needs.',
    links: [remoteDatabases, credentials],
  },
  'db-oracle': {
    title: 'Oracle Database with Electron',
    description: 'Connect Electron to Oracle Database using a main-process pool. Configure a service name and password, acquire a connection, and run a SQL query.',
    useCase: 'Use Oracle Database for an internal desktop report or reference lookup backed by an existing Oracle service. Acquire a connection for each unit of work, bind user values, and return the connection to the pool in a finally block. Return a projection of the rows rather than a driver result object.',
    links: [remoteDatabases, credentials],
  },
  'firebase-web': {
    title: 'Firebase Authentication and Firestore with Electron',
    description: 'Use the Firebase Web SDK in an Electron renderer for sign-in and shared data. Initialize public client configuration and enforce access with Security Rules.',
    useCase: 'Use the Web SDK when people sign in and read or write documents under their own identity. A shared notes view can query Firestore once the session is ready. The example initializes a Firebase project and reads up to five documents. Supply a signed-in user first if the collection’s Security Rules require one.',
    links: [cloudServices, credentials, { href: '/plugins/firebase-admin', label: 'Choose when to use the Firebase Admin SDK' }],
  },
  'firebase-admin': {
    title: 'Firebase Admin SDK with Electron',
    description: 'Use Firebase Admin from a trusted Electron main process. Configure service-account credentials and read Firestore from an internal operator tool.',
    useCase: 'Use the Admin SDK for privileged tasks in a trusted environment, such as an operator inspecting Firestore records. Admin operations use IAM and bypass Firestore Security Rules. For an app shipped to end users, keep the service account on a backend and prefer the Web SDK for user-scoped access.',
    links: [cloudServices, credentials, { href: '/plugins/firebase-web', label: 'Use Firebase Authentication and Firestore with the Web SDK' }],
  },
  openai: {
    title: 'OpenAI integration with Electron',
    description: 'Call OpenAI from Electron’s main process for text generation or embeddings. Configure an API key and build a React chat app with local history.',
    useCase: 'Start with a summarizer that passes selected text to a main-process model. An AI chat app can use the same boundary for prompts and replies while SQLite keeps conversation history locally. OpenAI requests send the selected context to a remote service, even when the app stores its records on the device.',
    links: [
      { href: '/examples/openai-chat', label: 'Run the Electron and React chat example' },
      { href: '/docs/electron-ai-apps', label: 'Design the local storage and inference boundary' },
      credentials,
    ],
  },
  github: {
    title: 'GitHub REST API with Electron',
    description: 'Build a GitHub activity panel in Electron. Read commits, pull requests, and issues from a main-process model using a scoped token.',
    useCase: 'Use the plugin to build a repository dashboard or a release review tool. Configure the owner and repository, request a bounded list, and pass display fields such as title and URL to React. Use a token with read access to the resources the app needs and account for rate limits before refreshing.',
    links: [cloudServices, credentials],
  },
  'ui-charts': {
    title: 'React charts and dashboards with Electron',
    description: 'Build Electron dashboards with React charts. Render a typed dataset in a themed bar chart and add a text description for accessibility.',
    useCase: 'Use the renderer-side chart components for trends and comparisons, such as monthly revenue. Aggregate large datasets in a model and pass serializable labels and numbers to the view. Keep a text summary or a companion table when users need exact values.',
    links: [
      { href: '/examples/chart-gallery', label: 'Run the Electron Chart Gallery dashboard' },
      { href: '/docs/ui-library', label: 'Build desktop interfaces with React components' },
      { href: '/docs/themes-and-design-tokens', label: 'Theme a desktop dashboard' },
    ],
  },
  workspace: {
    title: 'Local filesystem access and workspaces in Electron',
    description: 'Read and write Markdown files from Electron’s main process using a workspace. Build a React editor around scoped, relative file paths.',
    useCase: 'Use a workspace for a Markdown editor or file-based content manager. A main-process model can list notes, resolve relative names inside the workspace, and return text to React. Keep file operations behind purpose-specific controller actions and preserve the original files so users can work with them outside the app.',
    links: [
      { href: '/examples/notes-workspace', label: 'Run the local Markdown notes editor' },
      { href: '/examples/blog', label: 'Explore a desktop Markdown content manager' },
      { href: '/docs/working-with-files', label: 'Read and write local files from Electron' },
    ],
  },
}
