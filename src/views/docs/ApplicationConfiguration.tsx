import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core'
const exampleFile = (path: string) => `${examplesSource}/blob/main/examples/${path}`
const exampleDirectory = (name: string) => `${examplesSource}/tree/main/examples/${name}`

const blankConfiguration = `import { resourceLinks } from "./app/models/greeting.ts";

export default {
  window: {
    title: "DeskMVC",
    themeSource: "dark",
    externalLinks: Object.values(resourceLinks),
  },
  settings: {},
};`

const notesConfiguration = `export default {
  window: {
    title: "Notes",
    confirmUnsavedChanges: true,
  },
  settings: {
    workspace: { rootPath: ":project/data" },
  },
};`

const externalLinks = `export default {
  window: {
    externalLinks: [
      "https://deskmvc.com",
      "https://github.com/DeskMVC/core",
    ],
  },
  settings: {},
};`

const todoConfiguration = `export default {
  window: { title: "Todo DB SQLite" },
  settings: {
    "db-sqlite": {
      filePath: ":project/data/todo-db.sqlite",
    },
  },
};`

const openDatabase = `import { fileURLToPath } from "node:url";
import { openProjectDatabase } from "@deskmvc/db-sqlite";
import config from "../../app.ts";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));

const database = await openProjectDatabase(
  projectRoot,
  config.settings["db-sqlite"],
);`

const researchConfiguration = `export default {
  window: { title: "Research Workspace" },
  settings: {
    workspace: {
      rootPath: ":project/data",
    },
    research: {
      maxResults: 100,
      defaultLanguage: "en",
    },
  },
};`

export function ApplicationConfiguration() {
  return <>
    <p>
      DeskMVC applications are configured through an <code>app.ts</code> file located in the root
      of the project. This file defines application-level settings, window behavior and
      configuration for the packages used by the application.
    </p>
    <p>
      Because the configuration is an ordinary TypeScript module, you can import values, define
      constants and organize configuration as you would any other part of your application.
    </p>

    <h2>The configuration file</h2>
    <p>The following configuration is taken from the DeskMVC blank project template.</p>
    <CodeBlock code={blankConfiguration} language="typescript" />
    <p>Configuration is divided into two sections:</p>
    <ul>
      <li><code>window</code> defines the behavior and appearance of the desktop window.</li>
      <li><code>settings</code> contains configuration for individual packages and application services.</li>
    </ul>
    <p>Applications only need to define the settings they use.</p>

    <h2>Window configuration</h2>
    <p>The <code>window</code> section is used to configure the application's Electron window.</p>
    <p>
      For example, the <a href={exampleFile('notes-workspace/app.ts')}>Notes Workspace application</a>{' '}
      enables confirmation before discarding unsaved changes.
    </p>
    <CodeBlock code={notesConfiguration} language="typescript" />
    <p>
      When <code>confirmUnsavedChanges</code> is enabled, DeskMVC displays a native confirmation
      dialog when a view prevents the window from unloading. The user can choose to continue editing
      or discard their changes.
    </p>
    <p>Views remain responsible for determining whether they contain unsaved changes.</p>

    <h2>Opening external links</h2>
    <p>
      Desktop applications often include links to documentation, websites and other external
      resources. The <code>externalLinks</code> setting identifies URLs that should open in the
      user's default browser rather than replace the application's interface.
    </p>
    <CodeBlock code={externalLinks} language="typescript" />
    <p>DeskMVC intercepts navigation to these URLs and opens them using Electron's native shell functionality.</p>
    <p>Only explicitly configured HTTP and HTTPS URLs are handled by this mechanism.</p>

    <h2>Configuring packages</h2>
    <p>
      The <code>settings</code> section provides a central location for configuring the packages used
      by an application. Each package can have its own configuration object.
    </p>
    <p>
      The <a href={exampleFile('todo-db-sqlite/app.ts')}>Todo DB SQLite example</a> configures the
      location of its SQLite database.
    </p>
    <CodeBlock code={todoConfiguration} language="typescript" />
    <p>
      The <code>:project</code> prefix allows supported packages to resolve paths relative to the
      application's project directory.
    </p>
    <p>
      Keeping these values in the application configuration allows us to change where data is
      stored without modifying the models that work with it.
    </p>

    <h2>Accessing configuration</h2>
    <p>
      Models can import the application configuration directly. There is no separate configuration
      service or framework API required.
    </p>
    <p>
      The <a href={exampleFile('todo-db-sqlite/app/models/todos.ts')}>Todo model</a> imports{' '}
      <code>app.ts</code> and passes the SQLite settings to the database package.
    </p>
    <CodeBlock code={openDatabase} language="typescript" />
    <p>
      Packages are configured explicitly by the application. Defining a package's settings in{' '}
      <code>app.ts</code> does not automatically initialize it.
    </p>

    <h2>Application-specific settings</h2>
    <p>The configuration file can also contain settings specific to your application.</p>
    <CodeBlock code={researchConfiguration} language="typescript" />
    <p>
      These settings are available to any model or controller that imports the configuration.
      TypeScript automatically infers their types.
    </p>
    <p>
      Sensitive configuration, such as API keys and database credentials, should be loaded from
      environment variables or an appropriate credential store rather than committed to source control.
    </p>

    <h2>Configuration and user preferences</h2>
    <p>Application configuration defines how an application is initially configured and how its services are connected.</p>
    <p>
      User preferences are a separate concern. Settings that users can modify while working with an
      application should be managed through models and persisted using files, databases or other
      appropriate storage.
    </p>
    <p>
      The <a href={exampleDirectory('layouts')}>Layouts example</a> demonstrates this pattern with a
      dedicated settings model and controller.
    </p>

    <h2>Examples</h2>
    <ul>
      <li><strong><a href={exampleDirectory('notes-workspace')}>Notes Workspace</a></strong> — workspace configuration and unsaved changes confirmation.</li>
      <li><strong><a href={exampleDirectory('todo-db-sqlite')}>Todo DB SQLite</a></strong> — database configuration.</li>
      <li><strong><a href={exampleDirectory('layouts')}>Layouts</a></strong> — managing persistent user preferences.</li>
    </ul>
  </>
}
