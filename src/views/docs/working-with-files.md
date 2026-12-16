Desktop applications have direct access to the local filesystem. Documents, configuration files, research materials, generated content and other application data can be stored and managed without requiring a database or remote storage service.

The recommended approach to working with files in DeskMVC is to use the Workspace plugin. The plugin provides a consistent filesystem interface that constrains file operations to a designated directory, with additional security checks to prevent unintended access to files outside the workspace.

Models can also use the standard Node.js filesystem APIs when unrestricted filesystem access is required.

See the [local-first Electron guide](/docs/local-first-electron) for writable data locations and offline recovery, and the [Notes Workspace example](/examples/notes-workspace) for a complete Markdown editor.

## The Workspace plugin

The `@deskmvc/workspace` package provides a workspace-relative filesystem API for reading, writing, copying, moving, deleting and discovering files.

Install the package in your application directory.

```bash
npm install @deskmvc/workspace
```

A workspace is simply a directory on the filesystem. All file operations performed through the workspace are relative to that directory.

We recommend using the Workspace plugin for application file operations rather than implementing filesystem access directly. This is particularly important when working with user-supplied paths, external content or AI-generated instructions.

## Opening a workspace

The `createWorkspace()` function accepts a directory path and returns an initialized workspace. If the directory does not exist, it is created automatically.

```typescript
import { createWorkspace } from "@deskmvc/workspace";

const workspace = await createWorkspace("/path/to/documents");

await workspace.writeFile("welcome.md", "# Welcome\n");

const content = await workspace.readText("welcome.md");
```

All subsequent file operations use paths relative to the workspace directory.

Workspace paths use forward slashes, regardless of the operating system on which the application is running.

## Configuring a workspace

The default workspace location is `:project/workspace`. Applications can configure a different location in `app.ts`.

The [Notes Workspace example](https://github.com/DeskMVC/core/blob/main/examples/notes-workspace/app.ts) stores its data in a directory named `data` within the project.

```typescript
export default {
  window: {
    title: "Notes",
    confirmUnsavedChanges: true,
  },
  settings: {
    workspace: {
      rootPath: ":project/data",
    },
  },
};
```

The `resolveWorkspaceRoot()` function resolves the configured path relative to the project directory.

```typescript
import { fileURLToPath } from "node:url";
import { createWorkspace } from "@deskmvc/workspace";
import { resolveWorkspaceRoot } from "@deskmvc/workspace/settings";
import config from "../../app.ts";

const projectRoot = fileURLToPath(
  new URL("../../", import.meta.url)
);

const workspace = await createWorkspace(
  resolveWorkspaceRoot(projectRoot, config.settings.workspace)
);
```

This allows us to change the location of application data without modifying the model's file operations.

## Reading and writing files

The Workspace plugin supports both text and binary data.

Use `readText()` to read UTF-8 text files, such as Markdown documents, JSON files and configuration files.

```typescript
const markdown = await workspace.readText("notes/welcome.md");
```

Use `readFile()` when working with binary data, such as images and attachments.

```typescript
const image = await workspace.readFile("images/photo.png");
```

The `writeFile()` method accepts either a string or a `Uint8Array`.

```typescript
await workspace.mkdir("notes", { recursive: true });

await workspace.writeFile(
  "notes/welcome.md",
  "# My first note\n\nHello, DeskMVC!"
);
```

Existing files can also be extended using `appendFile()`.

```typescript
await workspace.appendFile(
  "logs/session.log",
  "Processing complete\n"
);
```

## Working with structured data

Not every application needs a database. JSON files provide a convenient way to store configuration, application preferences and relatively small collections of structured data.

```typescript
type Preferences = {
  workspaceName: string;
  showLogs: boolean;
};

export async function savePreferences(preferences: Preferences) {
  await workspace.writeFile(
    "preferences.json",
    JSON.stringify(preferences, null, 2)
  );
}

export async function readPreferences(): Promise<Preferences> {
  const content = await workspace.readText("preferences.json");
  return JSON.parse(content);
}
```

Applications should validate structured data when reading it from disk, particularly when files can be modified outside the application.

As data becomes more complex, or when querying and updating individual records becomes important, a local database may be more appropriate.

## Discovering files

The `readdir()` method returns a sorted list of file and directory names within a workspace directory.

```typescript
const entries = await workspace.readdir("notes");
```

The `stat()` method provides information about an individual file or directory.

```typescript
const stats = await workspace.stat("notes/welcome.md");

console.log(stats.size);
console.log(stats.mtime);
console.log(stats.isFile());
```

For more sophisticated file discovery, the Workspace plugin provides a `glob()` method that recursively searches the workspace for files matching a pattern.

```typescript
const documents = await workspace.glob("**/*.md");
const images = await workspace.glob("images/**/*.png");
```

The returned paths are relative to the workspace root and can be passed directly to other workspace methods.

This is particularly useful when developing document browsers, content management applications, research tools and applications that process collections of files.

## Managing files and directories

The Workspace plugin provides familiar filesystem operations through a consistent interface.

| Method | Purpose |
|---|---|
| `readFile(path)` | Read binary file contents. |
| `readText(path)` | Read UTF-8 text. |
| `writeFile(path, data)` | Create or replace a file. |
| `appendFile(path, data)` | Append content to a file. |
| `copyFile(source, destination)` | Copy a file. |
| `rename(source, destination)` | Rename or move a file or directory. |
| `unlink(path)` | Remove a file. |
| `rm(path, options)` | Remove a file or directory. |
| `mkdir(path, options)` | Create a directory. |
| `readdir(path)` | List directory contents. |
| `stat(path)` | Retrieve file or directory metadata. |
| `glob(pattern)` | Find files matching a pattern. |
| `resolveFilePath(path)` | Resolve a workspace-relative file path to an absolute path. |

For example, an application might archive a document by moving it into another directory.

```typescript
await workspace.mkdir("archive", { recursive: true });

await workspace.rename(
  "notes/welcome.md",
  "archive/welcome.md"
);
```

Files can be copied between directories within the workspace.

```typescript
await workspace.copyFile(
  "archive/welcome.md",
  "notes/welcome.md"
);
```

These operations are asynchronous and can be used directly within model functions.

## Encapsulating file operations in models

Controllers and views should not need to know how application data is stored. Models encapsulate filesystem operations and expose functions that describe what the application does rather than how its files are organized.

The [Notes Workspace example](https://github.com/DeskMVC/core/tree/main/examples/notes-workspace) demonstrates how an application can manage a collection of Markdown documents without a database.

Each note is stored as an individual Markdown file with a unique identifier and a creation date stored in its front matter.

```text
data/
  notes/
    31f8b765-52a0-4c7d-8c25-0a743a981f22.md
    728deaf1-19b4-4c51-a61e-02e8c17d3890.md
```

A note might contain the following:

```markdown
---
date: "2026-12-15T09:00:00.000Z"
---

# Project notes

Ideas for the next release.
```

The [Notes model](https://github.com/DeskMVC/core/blob/main/examples/notes-workspace/app/models/notes.ts) is responsible for discovering, reading, parsing and saving these files.

The controller simply calls the model and passes the resulting data to its view.

```typescript
import type { Request, Response } from "@deskmvc/mvc";
import { listNotes } from "../../models/notes.ts";

export default class IndexController {
  async indexAction(_req: Request, res: Response) {
    res.send({
      notes: await listNotes(),
    });
  }
}
```

From the view's perspective, working with files is no different from working with records in a database. It receives structured data as React props and submits changes through controller actions.

The filesystem implementation is encapsulated entirely within the model.

## Saving files safely

When updating important documents, it is often preferable to write the new content to a temporary file before replacing the original.

The Notes model uses this pattern when saving Markdown documents.

```typescript
import { randomUUID } from "node:crypto";

const temporary = `notes/.${randomUUID()}.tmp`;

try {
  await workspace.writeFile(
    temporary,
    `---\ndate: "${note.date}"\n---\n\n${markdown}`
  );

  await workspace.rename(
    temporary,
    `notes/${note.id}.md`
  );
} finally {
  await workspace.rm(temporary, { force: true });
}
```

This reduces the risk of leaving an existing document partially written if an operation fails while writing its contents.

The temporary file is removed when the operation completes, including when an error occurs.

## Filesystem security

Security is one of the primary reasons we recommend using the Workspace plugin.

Unlike the standard Node.js filesystem APIs, which can access any file permitted by the operating system, the Workspace plugin is designed to constrain operations to a designated directory.

The plugin validates workspace-relative paths and rejects absolute paths, parent-directory traversal and unsupported path formats. It also checks filesystem entries to reject symbolic links, hard-linked files and other unsupported file types.

For example, the following operations are rejected:

```typescript
await workspace.readText("../../private.json");

await workspace.readText("/etc/passwd");

await workspace.writeFile("../config.json", "{}");
```

By establishing the workspace boundary once, we avoid having to implement the same filesystem security checks throughout the application.

This is particularly important when developing applications that accept file paths from users, process external documents or allow AI models to perform filesystem operations.

Applications are still responsible for validating requests, protecting sensitive information and determining which operations users are permitted to perform within a workspace. The Workspace plugin provides a filesystem security boundary, but it is not a complete application or process sandbox.

Resolving a workspace path to an absolute path and subsequently accessing it through another filesystem API may bypass the plugin's security checks. Prefer performing operations directly through the workspace whenever possible.

## Using multiple workspaces

An application is not limited to a single workspace. We can establish separate workspaces for different collections of files or different application responsibilities.

```typescript
import { createWorkspace } from "@deskmvc/workspace";

const documents = await createWorkspace("/path/to/documents");
const exports = await createWorkspace("/path/to/exports");

const report = await documents.readText("report.md");

await exports.writeFile("report.md", report);
```

This allows us to establish explicit filesystem boundaries around different parts of an application.

A document management application, for example, might maintain separate workspaces for each project. A data processing application might maintain separate workspaces for source materials and generated output.

Rather than granting a model access to the entire filesystem, we can provide it with access to the particular workspace it needs.

## Using the Node.js filesystem API

DeskMVC does not restrict developers to the Workspace plugin.

Models run in Electron's main process and have access to the standard Node.js filesystem APIs. Applications can use `node:fs` or `node:fs/promises` directly when necessary.

```typescript
import { readFile, writeFile } from "node:fs/promises";

export async function readDocument(path: string) {
  return readFile(path, "utf8");
}

export async function saveDocument(
  path: string,
  content: string
) {
  await writeFile(path, content, "utf8");
}
```

Direct filesystem access can be useful when integrating with existing Node.js libraries, importing files from external locations or performing system-level operations.

However, these APIs do not provide the workspace-relative path validation and filesystem restrictions of the Workspace plugin. When using them directly, the application is responsible for implementing appropriate security checks.

We recommend using the Workspace plugin by default and reserving direct filesystem access for operations that genuinely require it.

## Files as application data

One of the advantages of storing application data in ordinary files is that the data remains accessible outside the application.

Markdown documents can be opened in a text editor. JSON files can be processed by other applications. Collections of documents can be versioned with Git, backed up or transferred between computers using existing tools.

Applications can organize their data into a directory structure that reflects how the information is used.

```text
workspace/
  documents/
  research/
  datasets/
  images/
  reports/
  exports/
  preferences.json
```

Local databases can also be stored within a workspace, allowing applications to combine ordinary files with structured records and analytical datasets.

For many applications, a well-organized workspace is all the persistence infrastructure we need.

## Working with AI

The Workspace plugin is particularly useful when developing AI-powered applications.

AI models can generate documents, process collections of files, extract information from existing content and organize application data. However, filesystem operations generated by AI models should not be given unrestricted access to the user's computer.

By performing these operations through a designated workspace, we establish an explicit boundary around the files the application can access.

A research agent, for example, might be provided with functions that allow it to discover source documents, read their contents and save generated reports.

```typescript
export async function listDocuments() {
  return workspace.glob("documents/**/*.md");
}

export async function readDocument(path: string) {
  return workspace.readText(path);
}

export async function saveReport(
  name: string,
  content: string
) {
  if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
    throw new Error("Invalid report name.");
  }

  await workspace.mkdir("reports", { recursive: true });

  await workspace.writeFile(
    `reports/${name}.md`,
    content
  );
}
```

The model defines the operations available to the agent, while the Workspace plugin provides the underlying filesystem boundary.

Additional restrictions can be implemented within individual model functions. For example, an agent may be permitted to read source documents but only write to a designated reports directory.

Destructive operations should only be exposed when necessary, with appropriate validation and approval requirements.

This allows us to develop sophisticated file-processing applications while maintaining explicit control over how the filesystem is accessed.

## Resources

- [Notes Workspace](https://github.com/DeskMVC/core/tree/main/examples/notes-workspace) — creating, editing and organizing Markdown documents in a local workspace.
- [Blog](https://github.com/DeskMVC/core/tree/main/examples/blog) — managing a collection of Markdown posts through multiple controllers.
- [Workspace plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/workspace) — the filesystem API, configuration and package source.
- [Node.js filesystem documentation](https://nodejs.org/api/fs.html) — the standard Node.js filesystem API.
