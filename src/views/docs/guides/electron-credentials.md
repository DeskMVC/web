An Electron app can read a user-supplied API token or database password in its main process and keep it in the operating system’s credential store. For credentials that grant application-wide privileges, use a backend that authenticates users and enforces access.

## Choose where the credential belongs

| Credential | Appropriate location |
| --- | --- |
| A user’s GitHub token, OpenAI key, or database URI for a trusted tool | Main-process model and the OS credential store |
| Firebase Web app configuration | Renderer configuration, with Authentication and Security Rules controlling access |
| Shared service-account key, unrestricted database login, or organization-wide API key | Backend or a managed runtime with narrowly scoped identity |
| AWS credentials for local development | An AWS shared profile and short-lived credentials where available |

A packaged desktop app runs on the user's machine. Main-process isolation helps keep a credential out of renderer code and IPC payloads, but an embedded shared secret can still be extracted. Avoid putting credentials in app source, renderer bundles, configuration checked into Git, logs, or controller responses.

## Read a user-supplied secret from a controller action

`getSecret` from `@deskmvc/mvc/secrets` reads a named secret while a desktop controller action is running. DeskMVC prompts for the value if it is missing and stores it in the OS credential store after entry. A model called by the action can perform the lookup, as in this PostgreSQL connection check.

```typescript
import { getSecret } from "@deskmvc/mvc/secrets";
import { connect } from "@deskmvc/db-postgres";

export async function checkDatabase() {
  const pool = await connect(await getSecret("postgres-url"));
  try {
    const { rows } = await pool.query("SELECT 1 AS ok");
    return { connected: rows[0]?.ok === 1 };
  } finally {
    await pool.end();
  }
}
```

Call this function from an explicit user action such as **Test connection** so the prompt has a clear cause. Surface cancellation or a connection failure without echoing the URI. For frequently used queries, reuse a pool after configuration and close it during application shutdown.

## Verify the trust boundary

- Use credentials scoped to the operations the app needs and revoke test credentials when you are finished.
- Return only state or display data over IPC. Inspect the packaged renderer and error output for accidental secret copies.
- For a service that accepts end-user requests, authorize each operation on the server and keep service-account privileges on that server.

## Related guides

- [Electron IPC and process communication](/docs/electron-ipc)
- [Cloud services in Electron](/docs/cloud-services)
- [Firebase Authentication and Firestore](/plugins/firebase-web)
- [GitHub REST API with Electron](/plugins/github)
- [Amazon DynamoDB with Electron](/docs/dynamodb-with-electron)
