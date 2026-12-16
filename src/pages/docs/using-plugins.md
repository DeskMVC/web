DeskMVC provides a collection of plugins that extend the capabilities of desktop applications. Plugins provide reusable integrations with databases, filesystems and other underlying technologies.

The core framework remains intentionally small. Rather than including every possible integration in the framework itself, applications install the plugins they need.

Plugins are ordinary npm packages that can be imported and used directly within application models.

## Finding plugins

The DeskMVC plugin directory provides a catalog of available plugins, including installation instructions, usage examples and links to their source code.

Each plugin is independently packaged and can be installed without installing unrelated dependencies.

The current collection includes plugins for working with local databases, remote database servers and workspace files.

## Installing a plugin

Plugins are installed using npm from the application directory.

For example, to add SQLite support to an application:

```bash
npm install @deskmvc/db-sqlite
```

To add workspace filesystem support:

```bash
npm install @deskmvc/workspace
```

An application can install and use any number of plugins.

There is no additional plugin registration step. Once a package is installed, its exported functions and types are available to the application.

## Using plugins in models

Plugins are generally used within models, where they provide access to the resources required by the application's business logic.

For example, a document management application might use the Workspace plugin to manage a collection of Markdown documents.

```ts
// app/models/documents.ts

import { createWorkspace } from "@deskmvc/workspace";

const workspace = await createWorkspace(
  "/path/to/documents"
);

export async function listDocuments() {
  return workspace.glob("**/*.md");
}

export async function readDocument(path: string) {
  return workspace.readText(path);
}

export async function saveDocument(
  path: string,
  content: string
) {
  await workspace.writeFile(path, content);
}
```

The model provides an application-specific interface for working with documents. The controller does not need to interact with the plugin directly.

```ts
import type { Request, Response } from "@deskmvc/mvc";
import { listDocuments } from "../../models/documents.ts";

export default class DocumentsController {
  async indexAction(_req: Request, res: Response) {
    res.send({
      documents: await listDocuments(),
    });
  }
}
```

This keeps the underlying implementation independent of the application's controllers and views.

## Configuring plugins

Plugin configuration can be organized within the `settings` section of `app.ts`.

```ts
export default {
  settings: {
    workspace: {
      rootPath: ":project/data",
    },
    "db-sqlite": {
      filePath: ":project/data/application.sqlite",
    },
  },
};
```

Models import the application configuration and pass the appropriate settings to each plugin.

The configuration structure is application-defined, although individual plugins may provide their own configuration types, defaults and helper functions.

DeskMVC does not automatically initialize plugins based on the contents of `app.ts`. Applications retain control over when resources are initialized, how they are used and when they are released.

Consult the documentation for each plugin for its supported configuration options.

## Storing plugin credentials

Use `getSecret` from a desktop controller action or a model it calls. The first call for a key opens a masked password prompt. Saving writes the credential to the system keychain and resumes the action. Later calls reuse the saved value. Cancel or close rejects with `SecretCancelledError`, exported from the same module.

```ts
import { connect } from "@deskmvc/db-postgres";
import { getSecret } from "@deskmvc/mvc/secrets";

export async function openDatabase() {
  return connect(await getSecret("postgres-url"));
}
```

Use a DeskMVC build that exports `@deskmvc/mvc/secrets`. Secrets are stored per app in macOS Keychain, Windows Credential Manager, or a Linux Secret Service keyring. Keep the returned value in main-process code.

The GitHub plugin reads `github-token` automatically on the first request. See the [GitHub plugin](/plugins/github) for an example.

## Combining plugins

Plugins are designed to be used independently or in combination with one another.

A research application, for example, might use several plugins to manage different aspects of its data.

| Plugin | Responsibility |
|---|---|
| Workspace | Source documents and generated reports |
| SQLite | Projects, preferences and document metadata |
| DuckDB | Analytical processing |
| PostgreSQL | Access to existing remote datasets |

Each plugin provides access to a particular resource or technology. Models combine these capabilities to implement application-specific functionality.

A typical application might organize its models as follows.

```text
app/
  models/
    documents.ts
    projects.ts
    analytics.ts
    sources.ts
    reports.ts
```

The documents model uses the Workspace plugin, the projects model uses SQLite, the analytics model uses DuckDB and the sources model connects to PostgreSQL.

The reports model can combine these capabilities without introducing additional complexity into the application's controllers or views.

## Managing plugin resources

Some plugins establish persistent connections or maintain resources that need to be explicitly released.

Database plugins, for example, may maintain connection pools that can be shared across multiple model functions.

Applications should initialize these resources when they are needed, reuse them where appropriate and release them when they are no longer required.

Each plugin documents its own resource management requirements.

## Using third-party packages

DeskMVC plugins are not the only way to extend an application.

Models run in Electron's main process and can use standard Node.js modules, third-party npm packages and external service SDKs.

Applications can integrate technologies that do not currently have a dedicated DeskMVC plugin without modifying the framework.

For example, an application can install the AWS SDK to work with cloud storage.

```bash
npm install @aws-sdk/client-s3
```

The SDK can then be imported and used within a model just like a DeskMVC plugin.

When using third-party packages, consider their compatibility with Electron, particularly when working with packages that include native binaries.

## Plugins and security

Plugins that access databases, filesystems or external services should generally be used within models rather than React views.

This keeps privileged operations in Electron's main process and allows controllers to expose specific application functionality rather than unrestricted access to underlying resources.

We recommend using the Workspace plugin for filesystem operations because it provides additional path validation and filesystem restrictions.

Database connections should use appropriately restricted credentials, and external service integrations should follow the authentication and security recommendations of their respective providers.

Plugins provide access to resources. The application remains responsible for determining how those resources can be used.

## Developing with AI

DeskMVC plugins provide established interfaces that AI coding agents can use when developing applications.

Rather than implementing database connectivity, filesystem security or other infrastructure from scratch, agents can install an appropriate plugin and work with its documented interface.

When developing with AI, provide the agent with the documentation for the plugins used by the application, along with any application-specific requirements and security constraints.

This allows development to focus on business logic and application functionality while reusing established integrations.

## The plugin ecosystem

DeskMVC is designed to grow through its plugin ecosystem rather than through an increasingly complex core framework.

We are working on a community plugin repository where developers will be able to discover, share and contribute integrations for additional technologies.

In the meantime, applications can use the existing DeskMVC plugins alongside any compatible Node.js packages.

## Resources

- [DeskMVC source repository](https://github.com/DeskMVC/core)
- [DeskMVC plugins](https://github.com/DeskMVC/core/tree/main/packages/plugins)
- [Example applications](https://github.com/DeskMVC/core/tree/main/examples)
