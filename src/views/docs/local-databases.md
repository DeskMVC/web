Many desktop applications need to work with structured data. While files are an excellent choice for documents and configuration, databases provide a more convenient way to query, filter, aggregate and update collections of records.

One of the advantages of developing desktop applications is that we can embed a database directly into the application. There is no database server to provision, no network connection to maintain and no additional infrastructure to deploy.

DeskMVC provides two plugins for embedded databases: SQLite and DuckDB. Both run locally, but they are designed for different types of workloads.

For storage location, backups, and offline testing, see [building local-first Electron applications](/docs/local-first-electron).

## Choosing a local database

| | SQLite | DuckDB |
|---|---|---|
| Package | `@deskmvc/db-sqlite` | `@deskmvc/db-duckdb` |
| Primary purpose | Application data | Analytical processing |
| Storage | Local database file | In-memory or local database file |
| Strengths | Transactions, individual records and frequent updates | Aggregation, large datasets and complex queries |
| Typical applications | Content editors, task managers and project management tools | Research tools, data exploration and analytics dashboards |

An application can use both databases. A research application might use SQLite to manage projects, documents and preferences while using DuckDB to analyze large datasets.

## Working with SQLite

SQLite is an embedded relational database that stores its data in a local file. It is particularly useful for applications that need persistent, structured data without the overhead of a database server.

The DeskMVC SQLite plugin uses Node.js's built-in SQLite driver in Electron's main process. It provides a straightforward interface for defining database schemas, inspecting tables and performing common database operations.

Install the plugin from your application directory.

```bash
npm install @deskmvc/db-sqlite
```

### Configuring the database

The database location can be defined in `app.ts`. The [Todo DB SQLite example](https://github.com/DeskMVC/core/tree/main/examples/todo-db-sqlite) stores its database in a local `data` directory.

```ts
export default {
  window: { title: "Todo DB SQLite" },
  settings: {
    "db-sqlite": {
      filePath: ":project/data/todo-db.sqlite",
    },
  },
};
```

The `:project/` prefix resolves the path relative to the project directory. Relative paths without this prefix resolve within the default workspace.

The model imports this configuration and opens the database using `openProjectDatabase()`.

```ts
import { fileURLToPath } from "node:url";
import { openProjectDatabase } from "@deskmvc/db-sqlite";
import config from "../../app.ts";

const projectRoot = fileURLToPath(
  new URL("../../", import.meta.url)
);

const database = await openProjectDatabase(
  projectRoot,
  config.settings["db-sqlite"]
);
```

This keeps the database location separate from the business logic that works with it.

### Defining the schema

The `schema.exec()` method executes SQL statements for creating tables, indexes and other database structures.

The [Todo model](https://github.com/DeskMVC/core/blob/main/examples/todo-db-sqlite/app/models/todos.ts) creates its table when the database is initialized.

```ts
database.schema.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    completed INTEGER NOT NULL DEFAULT 0
      CHECK (completed IN (0, 1))
  ) STRICT
`);
```

The schema defines the structure of our records and enforces data integrity rules at the database level.

Applications with more sophisticated schemas can organize their initialization and migration logic into separate TypeScript modules.

### Creating, reading, updating and deleting records

The SQLite plugin provides four methods for common database operations.

**Creating records**

The `insert()` method accepts a table name and an object containing column values.

```ts
database.insert("todos", {
  title: "Write documentation",
  completed: 0,
});
```

**Reading records**

The `select()` method retrieves records from a table.

```ts
const todos = database.select("todos");
```

An optional filter object allows us to retrieve records matching specific column values.

```ts
const incomplete = database.select("todos", {
  completed: 0,
});
```

Multiple filter properties must all match for a record to be selected.

TypeScript types can also be supplied to describe the returned records.

```ts
type TodoRow = {
  id: number;
  title: string;
  completed: number;
};

const todos = database.select<TodoRow>("todos");
```

**Updating records**

The `update()` method accepts a table name, an object containing updated values and a filter identifying the records to update.

```ts
database.update(
  "todos",
  { completed: 1 },
  { id: 12 }
);
```

**Deleting records**

The `delete()` method removes records matching a filter.

```ts
database.delete("todos", { id: 12 });
```

Both `update()` and `delete()` require at least one filter column. This helps prevent accidentally modifying or deleting every record in a table.

### Inspecting the database

The SQLite plugin provides methods for discovering the structure of an existing database.

```ts
const tables = database.schema.tables();
const columns = database.schema.columns("todos");
```

These methods are particularly useful when building database browsers, data management applications and tools that work with databases whose structure is not known in advance.

For example, we could populate a navigation sidebar with the available tables and display the columns of the selected table in an inspector.

## Managing database connections

Applications generally don't need to open a new database connection for every controller request. A model can maintain a shared connection that is initialized the first time it is needed.

The Todo example uses this pattern to initialize its database and create its schema.

```ts
let connection:
  ReturnType<typeof openProjectDatabase> | undefined;

async function initialize() {
  const database = await openProjectDatabase(
    projectRoot,
    config.settings["db-sqlite"]
  );

  try {
    database.schema.exec(`
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0
      ) STRICT
    `);

    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

async function getDatabase() {
  connection ??= initialize().catch(error => {
    connection = undefined;
    throw error;
  });

  return connection;
}
```

The connection promise is shared between model functions. If initialization fails, the stored promise is cleared so that a subsequent operation can try again.

When a database connection is no longer needed, it should be closed using `database.close()`.

## Encapsulating database operations in models

Controllers and views should not need to know how application data is stored. Models provide an interface between the application and its database.

The Todo model defines a TypeScript type representing a task as it is used throughout the application.

```ts
export type Todo = {
  id: number;
  title: string;
  completed: boolean;
};
```

SQLite stores the completion status as an integer. The model converts this value to a boolean before returning records to the application.

```ts
function readTodos(
  database: Awaited<ReturnType<typeof openProjectDatabase>>
): Todo[] {
  return database.select<TodoRow>("todos")
    .sort((a, b) => a.id - b.id)
    .map(todo => ({
      ...todo,
      completed: todo.completed === 1,
    }));
}
```

The model then exposes functions for working with tasks.

```ts
export async function listTodos() {
  return readTodos(await getDatabase());
}

export async function addTodo(title: string) {
  const cleanTitle = title.trim();

  if (!cleanTitle) throw new Error("Enter a task.");

  const database = await getDatabase();
  database.insert("todos", { title: cleanTitle });

  return readTodos(database);
}

export async function completeTodo(
  id: number,
  completed: boolean
) {
  const database = await getDatabase();

  database.update(
    "todos",
    { completed: completed ? 1 : 0 },
    { id }
  );

  return readTodos(database);
}

export async function deleteTodo(id: number) {
  const database = await getDatabase();
  database.delete("todos", { id });

  return readTodos(database);
}
```

The controller simply calls the model and passes the resulting data to its view.

```ts
async indexAction(_req: Request, res: Response) {
  res.send({ todos: await listTodos() });
}
```

The view receives ordinary TypeScript objects as React props. It doesn't need to know anything about SQLite, database connections or SQL.

If we decide to change the underlying database in the future, the controllers and views can remain unchanged as long as the model maintains the same interface.

## Working with DuckDB

DuckDB is an embedded SQL database designed for analytical workloads. It is particularly useful when working with large datasets, generating reports or analyzing information stored in formats such as CSV and Parquet.

Where SQLite excels at managing individual application records, DuckDB excels at processing collections of data.

Install the DeskMVC DuckDB plugin.

```bash
npm install @deskmvc/db-duckdb
```

The plugin provides a `connect()` function that opens an in-memory or file-backed database.

```ts
import { connect } from "@deskmvc/db-duckdb";

const connection = await connect();

try {
  const result = await connection.runAndReadAll(
    "SELECT 1 AS ok"
  );

  console.log(result.getRowObjects());
} finally {
  connection.closeSync();
}
```

An in-memory database is useful for temporary analytical operations. To persist data between application sessions, provide a database file path.

```ts
const connection = await connect(
  "/path/to/analytics.duckdb"
);
```

The connection exposes the underlying DuckDB API, allowing applications to work directly with its SQL and analytical capabilities.

### Analyzing local datasets

One of the particularly interesting capabilities of DuckDB is its ability to query files directly. We don't necessarily need to import a dataset into a database before analyzing it.

Consider a desktop application that analyzes sales records stored in a CSV file.

```ts
import { connect } from "@deskmvc/db-duckdb";

export async function summarizeSales() {
  const connection = await connect();

  try {
    const result = await connection.runAndReadAll(`
      SELECT
        category,
        COUNT(*) AS transactions,
        SUM(amount) AS revenue
      FROM read_csv_auto('data/sales.csv')
      GROUP BY category
      ORDER BY revenue DESC
    `);

    return result.getRowObjects();
  } finally {
    connection.closeSync();
  }
}
```

The model performs the analytical operation and returns the results to the application. A controller can then pass those results to a view containing a data table, chart or dashboard.

Models should normalize database-specific result types, such as large integers, decimals and dates, into suitable application data before passing them to views.

All of this processing takes place locally. The dataset does not need to be uploaded to a remote database or analytical service.

## Combining databases and files

Local databases become particularly useful when combined with ordinary filesystem storage.

Consider a research application that collects information from multiple sources, maintains a collection of documents and performs analytical operations across large datasets.

Each storage technology is used for the type of data and operations it handles best.

| Application data | Storage |
|---|---|
| Projects and preferences | SQLite |
| Research notes | Markdown files |
| Source metadata | SQLite |
| Large datasets | Parquet files |
| Analytical queries | DuckDB |
| Generated reports | Markdown or HTML files |

The Workspace plugin provides a convenient way to organize these resources within a common directory.

SQLite can also open a database directly within an existing workspace.

```ts
import { createWorkspace } from "@deskmvc/workspace";
import { openDatabase } from "@deskmvc/db-sqlite";

const workspace = await createWorkspace("/path/to/project");
const database = await openDatabase(workspace);
```

By default, the database is stored as `db.sqlite` within the workspace.

A research application might organize its workspace as follows.

```text
workspace/
  db.sqlite
  analytics.duckdb
  documents/
  datasets/
    sources.parquet
    observations.csv
  images/
  reports/
```

This creates a self-contained working environment that can be backed up or transferred between computers, provided active database connections are closed or appropriate backup procedures are used.

Models encapsulate the different storage implementations, providing controllers with a consistent interface regardless of where the underlying data is stored.

## Performance considerations

Embedded databases allow applications to take advantage of the user's computing resources without the latency of communicating with a remote database server.

There are, however, several considerations when developing data-intensive applications.

SQLite operations in the DeskMVC plugin are synchronous. Expensive queries and large processing operations can block Electron's main process. Computationally intensive workloads may benefit from worker threads or separate processes.

When presenting large collections of records, perform filtering, aggregation and pagination within the model. There is rarely a reason to transfer millions of records to a React view when the interface only needs to display a small subset or a summary.

DuckDB is particularly useful for reducing large datasets to manageable results before passing them to the renderer.

## Security and data ownership

Local databases allow application data to remain on the user's computer. Sensitive documents, business records and analytical datasets can be processed without transmitting them to an external service.

Database operations should remain within models, with controllers validating incoming requests before performing operations.

Use parameterized queries where supported, and avoid constructing SQL statements from untrusted input. The SQLite plugin's `schema.exec()` method should be used with application-owned SQL rather than arbitrary statements supplied by views.

Local database files are not automatically encrypted. Applications that manage sensitive information should consider filesystem permissions, encryption and appropriate backup strategies.

## Developing data-intensive applications

The combination of embedded databases, local files and modern desktop interfaces opens up a wide range of application possibilities.

We can develop research environments, content management systems, analytical dashboards, dataset editors and AI-powered workspaces that operate entirely on the user's computer.

These applications can also connect to external services when necessary, while retaining local storage and processing capabilities.

With DeskMVC, the architecture remains the same regardless of the amount or complexity of the data involved. Models manage the data, controllers manage application execution, and views present the results.

## Resources

- [Todo DB SQLite](https://github.com/DeskMVC/core/tree/main/examples/todo-db-sqlite) — a complete application demonstrating database initialization, persistent records and interactive database operations.
- [SQLite plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-sqlite) — package documentation and source code.
- [DuckDB plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-duckdb) — package documentation and source code.
- [SQLite documentation](https://www.sqlite.org/docs.html) — database features and SQL reference.
- [Node.js SQLite API](https://nodejs.org/api/sqlite.html) — the underlying SQLite driver.
- [DuckDB documentation](https://duckdb.org/docs/stable/) — analytical SQL, file formats and database capabilities.
