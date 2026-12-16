Desktop applications are not limited to local resources. They can connect to cloud services, consume external APIs, access remote storage and integrate with existing business applications.

DeskMVC models run in Electron's main process, giving them access to the Node.js ecosystem and the standard APIs provided by cloud service providers.

There is no requirement to develop a separate backend application to communicate with these services when direct access is appropriate.

Start with a setup guide for [Firebase Authentication and Firestore](/plugins/firebase-web), [Firebase Admin](/plugins/firebase-admin), [DynamoDB via the AWS SDK](/docs/dynamodb-with-electron), [OpenAI](/plugins/openai), or the [GitHub REST API](/plugins/github). Review [credential handling in Electron](/docs/electron-credentials) before adding a privileged client.

## Connecting to cloud services

Keep privileged clients in main-process models or on a backend. Client SDKs that authenticate as the end user, such as Firebase Web, can run in the renderer under the service’s authorization rules.

Applications can use standard HTTP requests, official service SDKs or third-party Node.js packages to communicate with external services.

| Service | Examples |
|---|---|
| Object storage | Amazon S3, Google Cloud Storage, Azure Blob Storage |
| Managed databases | Firebase, Supabase, Neon |
| Artificial intelligence | OpenAI, Anthropic, Google Gemini |
| Content management | WordPress, Contentful, Sanity |
| Business applications | Salesforce, Shopify, HubSpot |
| Communication | Slack, Twilio, SendGrid |
| Search | Algolia, Elasticsearch, Pinecone |
| Version control | GitHub, GitLab |

DeskMVC does not require applications to use a particular cloud provider or service abstraction. Developers can work directly with the APIs and SDKs provided by each service.

## Working with HTTP APIs

The simplest way to connect to an external service is to use the standard `fetch()` API.

Consider an application that retrieves published articles from an existing WordPress website.

```ts
// app/models/articles.ts

const baseUrl = "https://example.com/wp-json/wp/v2";

export async function listArticles() {
  const response = await fetch(
    `${baseUrl}/posts?per_page=100`
  );

  if (!response.ok) {
    throw new Error(
      `Unable to retrieve articles: ${response.status}`
    );
  }

  return response.json();
}
```

The controller calls the model and passes the resulting data to its view.

```ts
import type { Request, Response } from "@deskmvc/mvc";
import { listArticles } from "../../models/articles.ts";

export default class ArticlesController {
  async indexAction(_req: Request, res: Response) {
    res.send({
      articles: await listArticles(),
    });
  }
}
```

The view receives the articles as ordinary React props. It does not need to know where the articles originated or how they were retrieved.

Since the HTTP request is performed in Electron's main process rather than the renderer, browser cross-origin restrictions do not apply. The remote service's authentication and authorization requirements still apply.

## Using service SDKs

Most cloud providers maintain official Node.js SDKs that handle authentication, request signing, pagination and other service-specific functionality.

These packages can be installed directly into a DeskMVC application.

For example, an application that manages files stored in Amazon S3 can use the AWS SDK.

```bash
npm install @aws-sdk/client-s3
```

The model initializes an S3 client and exposes functions for working with remote objects.

```ts
// app/models/storage.ts

import {
  S3Client,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "us-west-2",
});

export async function listFiles(bucket: string) {
  const result = await client.send(
    new ListObjectsV2Command({
      Bucket: bucket,
    })
  );

  return (result.Contents ?? []).map(object => ({
    key: object.Key,
    size: object.Size,
    modified: object.LastModified?.toISOString(),
  }));
}
```

The SDK can obtain credentials through its standard credential provider chain, including configured AWS profiles and temporary credentials.

The model returns application-specific objects rather than exposing the underlying SDK response directly to the view.

This same approach can be used with other cloud providers and services.

## Configuring cloud services

Service configuration can be organized within the `settings` section of `app.ts`.

```ts
export default {
  settings: {
    storage: {
      region: "us-west-2",
      bucket: "application-documents",
    },
    wordpress: {
      baseUrl: "https://example.com/wp-json/wp/v2",
    },
    api: {
      baseUrl: "https://api.example.com",
      timeout: 30000,
    },
  },
};
```

Models import the configuration and use the appropriate settings when initializing clients or making requests.

```ts
import { S3Client } from "@aws-sdk/client-s3";
import config from "../../app.ts";

const client = new S3Client({
  region: config.settings.storage.region,
});
```

These configuration objects are application-defined. DeskMVC does not automatically initialize cloud service connections based on the contents of `app.ts`.

Separating configuration from implementation allows us to change service endpoints, storage locations and other settings without modifying the application's business logic.

Applications that connect to user-specific services can also retrieve configuration from locally stored preferences.

## Authentication and credentials

Cloud services use several different authentication mechanisms.

| Authentication method | Typical use |
|---|---|
| API keys | AI providers and developer APIs |
| OAuth 2.0 | User-authorized access to external applications |
| Access tokens | Authenticated API requests |
| Temporary credentials | Cloud infrastructure and object storage |
| Service accounts | Automated operations within trusted environments |

Read an API key from the [system keychain](/docs/using-plugins#storing-plugin-credentials) inside a controller action or its model. DeskMVC prompts for the value when it is first needed.

```ts
import { getSecret } from "@deskmvc/mvc/secrets";

const apiKey = await getSecret("service-api-key");
```

For GitHub, the plugin retrieves the token automatically when you make a request. Pass the owner and repository to [`connect`](/plugins/github).

Authenticated HTTP requests can then be performed within the model.

```ts
const response = await fetch(
  "https://api.example.com/documents",
  {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
  }
);
```

For distributed desktop applications, users will generally need to provide their own credentials or authorize the application to access their accounts.

Credentials should never be committed to source control, included in application bundles or passed to React views.

## OAuth authentication

Many cloud services use OAuth to allow users to authorize applications without sharing their account passwords.

Desktop applications typically initiate authentication by opening the user's default browser. The user signs in to the external service and authorizes the application to access specific resources.

The application then receives an authorization response through a supported callback mechanism.

```text
Desktop application
  Open authorization URL
    User's browser
      Cloud service authentication
    Authorization callback
  Exchange authorization code
  Store access credentials
  Connect to service
```

For native desktop applications, the authorization code flow with PKCE is generally the preferred approach when supported by the provider.

Applications should use the authentication libraries and callback mechanisms recommended by the service provider.

Authentication logic, token refresh operations and credential storage should remain outside React views.

## Managing service clients

Applications generally do not need to initialize a new service client for every controller request.

A model can maintain a shared client that is reused throughout the application's lifetime.

```ts
import { S3Client } from "@aws-sdk/client-s3";
import config from "../../app.ts";

let client: S3Client | undefined;

export function getStorageClient() {
  client ??= new S3Client({
    region: config.settings.storage.region,
  });

  return client;
}

export function closeStorageClient() {
  client?.destroy();
  client = undefined;
}
```

Other model functions can retrieve the shared client whenever they need to perform an operation.

Applications that support multiple accounts or projects may maintain separate clients for each connection.

For example, a cloud storage management application might allow users to connect to several AWS accounts and manage resources across them from a single interface.

Each connection should maintain its own configuration and authentication context.

## Combining cloud services

An application can connect to any number of external services. Models provide a convenient way to organize these integrations independently.

Consider a content management application that retrieves articles from WordPress, stores media in Amazon S3 and uses an AI service to generate descriptions.

```text
app/
  models/
    articles.ts
    media.ts
    descriptions.ts
    publishing.ts
    services/
      wordpress.ts
      storage.ts
      ai.ts
```

Each service module manages its own connection and service-specific operations.

The application's business models combine these capabilities into meaningful workflows.

```ts
import { getArticle } from "./articles.ts";
import { listArticleMedia } from "./media.ts";
import { generateDescription } from "./descriptions.ts";

export async function prepareArticle(id: number) {
  const [article, media] = await Promise.all([
    getArticle(id),
    listArticleMedia(id),
  ]);

  const description = await generateDescription(
    article.content
  );

  return {
    article,
    media,
    description,
  };
}
```

The controller calls a single model function without needing to understand the individual services involved.

This separation becomes particularly useful as applications grow to incorporate additional data sources and external capabilities.

## Combining cloud services with local storage

One of the advantages of desktop applications is that they can combine remote services with local files, embedded databases and local processing.

Rather than performing every operation against a remote service, an application can retrieve information, store it locally and work with it independently.

Consider a research application that collects information from several external APIs.

| Resource | Implementation |
|---|---|
| Source information | External APIs |
| Original documents | Local workspace |
| Document metadata | SQLite |
| Analytical datasets | DuckDB and Parquet |
| Generated summaries | Local Markdown files |
| Published reports | Cloud object storage |

The application retrieves information from external services, processes it locally and publishes selected results back to the cloud.

This reduces unnecessary network requests, provides greater control over application data and allows some operations to continue when external services are unavailable.

The Workspace plugin is the recommended approach for managing downloaded files and locally generated content.

## Downloading remote files

Cloud services frequently provide access to documents, images and other binary resources.

These resources can be downloaded and stored within a designated workspace.

```ts
import { createWorkspace } from "@deskmvc/workspace";

const workspace = await createWorkspace(
  "/path/to/workspace"
);

export async function downloadDocument(
  url: string,
  filename: string
) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    throw new Error(
      `Download failed: ${response.status}`
    );
  }

  const content = new Uint8Array(
    await response.arrayBuffer()
  );

  await workspace.mkdir("downloads", {
    recursive: true,
  });

  await workspace.writeFile(
    `downloads/${filename}`,
    content
  );
}
```

Using the Workspace plugin ensures that local file operations are subject to its workspace-relative path validation and filesystem restrictions.

Applications should also validate remote URLs, restrict downloads to appropriate sources and enforce file size limits.

For particularly large files, use streaming downloads rather than buffering the entire response in memory.

## Uploading local files

Files stored within a workspace can also be uploaded to cloud services.

The following model uploads a locally generated report to Amazon S3.

```ts
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getStorageClient } from "./services/storage.ts";

export async function publishReport(filename: string) {
  const content = await workspace.readFile(
    `reports/${filename}`
  );

  const client = getStorageClient();

  await client.send(
    new PutObjectCommand({
      Bucket: "application-reports",
      Key: `reports/${filename}`,
      Body: content,
      ContentType: "text/markdown",
    })
  );
}
```

The application maintains a local copy of the report while making it available through a remote storage service.

This pattern is useful for publishing applications, document management systems, media processing tools and applications that synchronize selected resources between local and remote environments.

Applications should validate destination paths and object keys independently of local filesystem paths.

## Providing progress updates

Cloud operations can take considerably longer than local filesystem or database operations.

Downloading collections of documents, processing information through an AI service or uploading generated content may require multiple network requests.

DeskMVC's streaming responses allow controllers to provide progress updates while these operations are being performed.

```ts
async importAction(_req: Request, res: Response) {
  const sources = await listSources();

  let completed = 0;

  res.send({
    status: "Importing documents",
    completed,
    total: sources.length,
  });

  for (const source of sources) {
    await importDocument(source);

    completed++;

    res.send({
      status: "Importing documents",
      completed,
      total: sources.length,
    });
  }

  res.send({
    status: "Import complete",
    completed,
    total: sources.length,
  });
}
```

Each response updates the props of the active view, allowing the interface to display the current state of the operation.

This is particularly useful when developing applications that perform long-running data collection, synchronization or AI processing workflows.

Applications should also consider cancellation, partial failures and the ability to resume interrupted operations.

## Handling service failures

Cloud services introduce dependencies that are outside the application's control.

Network connections can fail, credentials can expire, services can become temporarily unavailable and providers can impose request limits.

Models should anticipate these conditions and provide meaningful information to the application.

```ts
export async function getArticles() {
  try {
    const articles = await listArticles();

    return {
      available: true,
      articles,
    };
  } catch (error) {
    console.error("Unable to retrieve articles:", error);

    return {
      available: false,
      articles: [],
      message: "The publishing service is unavailable.",
    };
  }
}
```

The view can present the current service status and allow the user to retry the operation.

Applications that maintain locally cached information can continue presenting previously retrieved data while remote services are unavailable.

Retry strategies should distinguish between temporary failures and permanent errors. For example, a temporary network interruption may justify retrying a request, while invalid credentials require the user to reconnect their account.

When retrying operations that create or modify remote resources, use idempotency mechanisms where supported to avoid duplicate operations.

## Managing API usage

Many cloud services impose usage limits or charge for individual operations.

This is particularly important when working with AI services, paid search APIs and large-scale data processing services.

Applications should consider:

- Caching frequently requested information locally.
- Avoiding unnecessary or duplicate requests.
- Limiting concurrent operations.
- Respecting provider rate limits.
- Tracking usage and associated costs.
- Establishing configurable processing limits.
- Providing visibility into long-running operations.

A desktop application that processes thousands of documents through an AI service, for example, should maintain a record of completed operations rather than processing the entire collection again every time it runs.

SQLite provides a convenient way to maintain processing history, usage records and synchronization state.

## Security

Cloud service integrations should follow the same architectural principles as other privileged operations within DeskMVC.

Connections, authentication credentials and service SDKs should remain within models running in Electron's main process.

Controllers should validate requests and expose specific application operations rather than unrestricted access to external services.

For example, a publishing application might expose a `publishArticle()` model function rather than allowing the renderer to construct arbitrary authenticated HTTP requests.

Applications should also use appropriately restricted credentials, validate external URLs and responses, and avoid logging sensitive authentication information.

When distributing an application publicly, remember that running code in Electron's main process does not make embedded credentials inaccessible to the person running the application.

Shared privileged API keys should not be distributed with desktop applications. If an integration requires credentials that users must not have access to, an authenticated backend service is still necessary.

## Working with AI services

AI services can be integrated into DeskMVC applications using the same approach as any other cloud service.

Install the provider's SDK, configure the connection and encapsulate the underlying operations within a model.

The [OpenAI plugin](/plugins/openai) exposes the official SDK from a main-process model. `connect()` reads the API key from the environment or system keychain and prompts when a key is missing.

```bash
npm install @deskmvc/openai
```

```ts
import { connect } from "@deskmvc/openai";

export async function summarizeDocument(content: string) {
  const client = await connect();
  const response = await client.responses.create({
    model: process.env.OPENAI_TEXT_MODEL!,
    instructions: "Summarize the supplied document.",
    input: content,
  });

  return response.output_text;
}
```

The [OpenAI Chat example](/examples/openai-chat) combines the plugin with a React composer and locally saved SQLite threads.

Models can combine AI services with local databases, workspace files and other external resources to implement more sophisticated processing workflows.

Applications can also combine cloud-based AI services with locally hosted models, selecting the appropriate model for each operation.

When processing local documents through a cloud AI service, remember that their contents are being transmitted outside the user's computer. Applications should make this behavior clear and respect applicable data handling requirements.

## Building hybrid applications

Desktop applications do not need to be entirely local or entirely dependent on cloud infrastructure.

We can use local resources for storage, processing and interactive application functionality while using cloud services for capabilities that benefit from remote infrastructure.

A content management application might maintain its working documents locally while publishing to an existing website.

A research application might collect information from external APIs, analyze it using DuckDB and generate reports using a combination of local and cloud-based AI models.

A business management application might connect to existing enterprise services while maintaining local caches and application preferences.

DeskMVC provides the same application architecture for all of these approaches. Models manage the underlying resources, controllers manage application execution, and views present the results.

## Resources

- [Node.js Fetch API](https://nodejs.org/api/globals.html#fetch) — making HTTP requests from Node.js.
- [AWS SDK for JavaScript](https://docs.aws.amazon.com/sdk-for-javascript/) — working with Amazon Web Services.
- [Google Cloud Node.js SDKs](https://cloud.google.com/nodejs/docs/reference) — connecting to Google Cloud services.
- [Azure SDK for JavaScript](https://learn.microsoft.com/en-us/javascript/api/overview/azure/) — connecting to Microsoft Azure services.
- [OpenAI API](https://platform.openai.com/docs/) — integrating OpenAI services.
- [OAuth for Native Applications](https://www.rfc-editor.org/rfc/rfc8252) — authentication practices for desktop and mobile applications.
- [Workspace plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/workspace) — managing local files and workspace boundaries.
