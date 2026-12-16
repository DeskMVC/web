A local-first Electron app can read and change its primary data offline. Start with a local store and make remote features explicit, so opening a file, editing a task, or searching saved notes does not depend on a network request.

## Pick storage based on what users edit

| Need | Starting point | Working example |
| --- | --- | --- |
| Structured records and transactions | [SQLite](/plugins/db-sqlite) | [Todo Database](/examples/todo-db-sqlite) |
| Portable documents users can open with other tools | [Workspace files](/plugins/workspace) | [Notes Workspace](/examples/notes-workspace) |
| Reports and queries over imported datasets | [DuckDB](/plugins/db-duckdb) | [Local database analytics](/docs/local-databases#working-with-duckdb) |

In the task app, a main-process model opens a local SQLite file. A controller validates IDs and titles, writes the change, and returns the updated list. The React view displays those records. In the notes app, the model saves each note as a Markdown file inside a workspace. Both patterns avoid granting the renderer direct access to the filesystem.

## Plan the data directory and recovery

The examples use application settings and workspace directories. For a packaged app, choose a writable location, such as an app-specific subdirectory under Electron’s `app.getPath("userData")` or a folder the user explicitly chose. Keep the install directory separate from writable data, and test the location from a packaged build. See [Electron’s app path reference](https://www.electronjs.org/docs/latest/api/app#appgetpathname) and the [DeskMVC database configuration guide](/docs/local-databases#configuring-the-database).

Record schema versions if the app will migrate SQLite files. For files, choose a save strategy that recovers gracefully from interruption. Give users a way to export or back up anything they cannot replace.

## Add synchronization deliberately

DeskMVC’s SQLite and Workspace plugins provide local storage. If your app needs to sync, define stable record IDs, deletions, retries, and conflict rules. Treat upload progress as separate state and keep the last locally saved result visible when the remote service is unavailable.

Test the offline contract by disconnecting, creating and editing data, restarting, and reopening it. If you add sync, also test two clients changing the same record and a connection dropping during upload.

## Related guides

- [Working with files in Electron](/docs/working-with-files)
- [Remote databases in Electron](/docs/remote-databases)
- [Desktop AI apps with local data](/docs/electron-ai-apps)
