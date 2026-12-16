DeskMVC applications can connect directly to existing database servers. Models run in Electron's main process, where they have access to the Node.js database ecosystem without requiring a separate backend application.

This is particularly useful when developing internal business applications, database management tools, content management interfaces and analytical applications that work with existing infrastructure.

DeskMVC provides plugins for several widely used database systems. Applications can also use existing Node.js database libraries directly within their models.

## Supported databases

| Database | Package | Typical use |
|---|---|---|
| PostgreSQL | `@deskmvc/db-postgres` | Relational application data |
| MySQL | `@deskmvc/db-mysql` | Web applications and content management |
| MariaDB | `@deskmvc/db-mariadb` | Relational application data |
| SQL Server | `@deskmvc/db-sqlserver` | Enterprise data and business systems |
| Oracle | `@deskmvc/db-oracle` | Enterprise databases |
| MongoDB | `@deskmvc/db-mongodb` | Document-oriented data |
| Amazon DynamoDB | [`@deskmvc/db-dynamodb`](/plugins/db-dynamodb) | Managed key-value and document data |
| Redis | `@deskmvc/db-redis` | Caching, messaging and shared state |
| Valkey | `@deskmvc/db-valkey` | Caching, messaging and shared state |

Applications install whichever database plugins they need. There is no requirement to use a particular database or limit an application to a single database system.

Although these databases are commonly hosted on remote servers, the same plugins can connect to database servers running locally.

## Database connectivity

Traditionally, developing an interface for an existing database involved building a backend application, exposing an API and developing a frontend that communicates with that API.

A desktop application can eliminate this intermediate layer when direct database access is appropriate.

```text
DeskMVC Application
  Views
    Controllers
      Models
        Database connections
          PostgreSQL
          SQL Server
          MongoDB
```

Models establish database connections, execute queries and implement business logic. Controllers call model functions and pass the resulting data to React views.

The database plugins provide access to the underlying database drivers rather than introducing a universal query language or object-relational mapping system. Developers retain access to the native capabilities of each database.

## PostgreSQL

PostgreSQL is a general-purpose relational database with extensive support for structured data, JSON documents, full-text search and advanced SQL operations.

Install the PostgreSQL plugin.

```bash
npm install @deskmvc/db-postgres
```

The plugin provides a connection pool that can be used to execute queries and transactions.

```ts
import { connect } from "@deskmvc/db-postgres";

const pool = await connect(process.env.DATABASE_URL!);

try {
  const { rows } = await pool.query(`
    SELECT id, name, email
    FROM customers
    ORDER BY name
  `);

  console.log(rows);
} finally {
  await pool.end();
}
```

PostgreSQL supports parameterized queries, allowing models to safely supply values received from controllers.

```ts
const { rows } = await pool.query(
  "SELECT * FROM customers WHERE id = $1",
  [id]
);
```

The underlying driver also provides support for transactions, prepared statements and individual connections obtained from the pool.

## MySQL

MySQL is widely used by web applications, content management systems and e-commerce platforms.

The MySQL plugin makes it possible to develop specialized desktop interfaces for these existing applications.

```bash
npm install @deskmvc/db-mysql
```

```ts
import { connect } from "@deskmvc/db-mysql";

const pool = await connect(process.env.MYSQL_URL!);

try {
  const [rows] = await pool.query(`
    SELECT id, name, price
    FROM products
    ORDER BY name
  `);

  console.log(rows);
} finally {
  await pool.end();
}
```

Parameterized queries use placeholders for values supplied by the application.

```ts
const [rows] = await pool.execute(
  "SELECT * FROM products WHERE id = ?",
  [id]
);
```

Applications can use the underlying MySQL driver to perform transactions, execute prepared statements and inspect database structures.

## MariaDB

MariaDB is an open-source relational database commonly used as an alternative to MySQL.

```bash
npm install @deskmvc/db-mariadb
```

```ts
import { connect } from "@deskmvc/db-mariadb";

const pool = await connect(process.env.MARIADB_URL!);

try {
  const rows = await pool.query(`
    SELECT id, name, price
    FROM products
    ORDER BY name
  `);

  console.log(rows);
} finally {
  await pool.end();
}
```

Although MariaDB and MySQL share many similarities, their underlying Node.js drivers have different interfaces and return types.

The DeskMVC plugins preserve these native interfaces rather than attempting to abstract away their differences.

## SQL Server

Microsoft SQL Server is widely used within enterprise environments. Many organizations maintain substantial collections of operational and historical data within existing SQL Server databases.

```bash
npm install @deskmvc/db-sqlserver
```

The SQL Server plugin provides access to connection pooling, T-SQL queries and stored procedures.

```ts
import { connect } from "@deskmvc/db-sqlserver";

const pool = await connect(
  process.env.SQLSERVER_CONNECTION_STRING!
);

try {
  const result = await pool.request().query(`
    SELECT TOP 100 id, name, email
    FROM customers
    ORDER BY name
  `);

  console.log(result.recordset);
} finally {
  await pool.close();
}
```

Parameters can be supplied through the request interface.

```ts
const result = await pool.request()
  .input("id", id)
  .query("SELECT * FROM customers WHERE id = @id");
```

This makes it possible to develop dedicated desktop applications that work with existing enterprise databases without replacing the organization's underlying infrastructure.

## Oracle Database

Oracle Database is commonly used for large-scale enterprise applications, financial systems and business-critical data.

```bash
npm install @deskmvc/db-oracle
```

The Oracle plugin provides connection pooling and access to Oracle's SQL and PL/SQL capabilities.

```ts
import { connect } from "@deskmvc/db-oracle";

const pool = await connect({
  user: process.env.ORACLE_USER!,
  password: process.env.ORACLE_PASSWORD!,
  connectString: process.env.ORACLE_CONNECT_STRING!,
});

try {
  const connection = await pool.getConnection();

  try {
    const result = await connection.execute(`
      SELECT id, name
      FROM customers
    `);

    console.log(result.rows);
  } finally {
    await connection.close();
  }
} finally {
  await pool.close(0);
}
```

Applications can borrow individual connections from the pool, perform database operations and return the connections when those operations are complete.

Oracle supports bind variables for parameterized queries.

```ts
const result = await connection.execute(
  "SELECT * FROM customers WHERE id = :id",
  { id }
);
```

The underlying driver also supports transactions, stored procedures and Oracle-specific data types.

## MongoDB

Not all application data fits naturally into relational tables. Document databases provide a flexible way to store records containing nested objects, arrays and varying structures.

MongoDB is particularly useful when developing applications that collect information from heterogeneous sources or work with complex document structures.

```bash
npm install @deskmvc/db-mongodb
```

The MongoDB plugin provides a connected client for working with databases and collections.

```ts
import { connect } from "@deskmvc/db-mongodb";

const client = await connect(process.env.MONGODB_URI!);

try {
  const documents = await client
    .db("research")
    .collection("documents")
    .find({ status: "published" })
    .limit(100)
    .toArray();

  console.log(documents);
} finally {
  await client.close();
}
```

The underlying client provides access to MongoDB's standard document management, querying and aggregation capabilities.

```ts
const collection = client
  .db("research")
  .collection("documents");

await collection.insertOne({
  title: "Research findings",
  status: "draft",
  tags: ["research", "analysis"],
  createdAt: new Date(),
});
```

Models should convert database-specific values, such as MongoDB ObjectIds and BSON data types, into appropriate application data before passing them to controllers.

## Redis

Redis is an in-memory data store commonly used for caching, messaging, counters and shared application state.

Unlike an embedded database such as SQLite, Redis runs as a separate server that applications connect to over a network.

```bash
npm install @deskmvc/db-redis
```

```ts
import { connect } from "@deskmvc/db-redis";

const client = await connect(process.env.REDIS_URL!);

try {
  await client.set("workspace:status", "ready");

  const status = await client.get("workspace:status");

  console.log(status);
} finally {
  await client.quit();
}
```

Redis supports several data structures, including strings, hashes, sets, lists and streams.

A desktop application might use Redis to monitor background processing jobs, cache expensive query results or coordinate operations with other applications.

For example, a model could retrieve the current status of a processing job from a Redis hash.

```ts
const job = await client.hGetAll("jobs:123");
```

## Valkey

Valkey is an open-source in-memory data store derived from Redis. It provides similar capabilities for caching, messaging and managing shared application state.

```bash
npm install @deskmvc/db-valkey
```

```ts
import { connect } from "@deskmvc/db-valkey";

const client = await connect(process.env.VALKEY_URL!);

try {
  await client.set("workspace:status", "ready");

  const status = await client.get("workspace:status");

  console.log(status);
} finally {
  await client.quit();
}
```

Both Redis and Valkey are particularly useful when developing desktop applications that interact with distributed systems.

A desktop application could provide a dedicated interface for monitoring processing queues, reviewing cached information or managing shared resources across a collection of services.

## Configuring database connections

Database connection settings can be organized within the `settings` section of `app.ts`, just like other application settings.

```ts
export default {
  settings: {
    "db-postgres": {
      connectionString: process.env.DATABASE_URL,
    },
    "db-mysql": {
      connectionString: process.env.MYSQL_URL,
    },
    "db-mongodb": {
      uri: process.env.MONGODB_URI,
    },
    "db-redis": {
      url: process.env.REDIS_URL,
    },
  },
};
```

Models import the application configuration and pass the appropriate settings to each plugin.

```ts
import { connect } from "@deskmvc/db-postgres";
import config from "../../app.ts";

const url = config.settings["db-postgres"].connectionString;

if (!url) {
  throw new Error("PostgreSQL connection is not configured.");
}

const pool = await connect(url);
```

These configuration objects are application-defined. DeskMVC does not automatically initialize database connections based on the contents of `app.ts`.

Applications can also retrieve connection settings from user preferences, environment variables or secure credential storage.

The following environment variable names can be used to organize connection settings.

| Database | Environment variables |
|---|---|
| PostgreSQL | `DATABASE_URL` |
| MySQL | `MYSQL_URL` |
| MariaDB | `MARIADB_URL` |
| SQL Server | `SQLSERVER_CONNECTION_STRING` |
| Oracle | `ORACLE_USER`, `ORACLE_PASSWORD`, `ORACLE_CONNECT_STRING` |
| MongoDB | `MONGODB_URI` |
| Redis | `REDIS_URL` |
| Valkey | `VALKEY_URL` |

Credentials should never be committed to source control or passed to React views.

## Managing database connections

Opening a new database connection for every controller request introduces unnecessary overhead, particularly when working with remote database servers.

Most relational database drivers provide connection pools that maintain a collection of reusable connections. Applications can execute queries through the pool without managing individual connections for every operation.

A common pattern is to initialize a shared connection pool when it is first needed.

The following model establishes a PostgreSQL connection and reuses it throughout the application's lifetime.

```ts
import { connect } from "@deskmvc/db-postgres";
import config from "../../app.ts";

let connection: ReturnType<typeof connect> | undefined;

export function getDatabase() {
  const url = config.settings["db-postgres"].connectionString;

  if (!url) {
    throw new Error("PostgreSQL connection is not configured.");
  }

  connection ??= connect(url).catch(error => {
    connection = undefined;
    throw error;
  });

  return connection;
}

export async function closeDatabase() {
  if (!connection) return;

  const pool = await connection;

  await pool.end();

  connection = undefined;
}
```

Other model functions retrieve the shared connection whenever they need to perform an operation.

```ts
export async function listCustomers() {
  const db = await getDatabase();

  const { rows } = await db.query(`
    SELECT id, name, email
    FROM customers
    ORDER BY name
  `);

  return rows;
}
```

If the initial connection fails, the stored promise is cleared so that a subsequent operation can try again.

Applications should arrange for persistent connections to be closed when they are no longer needed or when the application shuts down.

## Encapsulating database operations in models

Controllers and views should not need to know which database an application uses.

Models provide a meaningful interface for working with application data, encapsulating database queries, connection management, validation and data transformations.

Consider a customer management application backed by PostgreSQL.

```ts
// app/models/customers.ts

import { getDatabase } from "./database.ts";

export type Customer = {
  id: number;
  name: string;
  email: string;
};

export async function listCustomers(): Promise<Customer[]> {
  const db = await getDatabase();

  const { rows } = await db.query(`
    SELECT id, name, email
    FROM customers
    ORDER BY name
  `);

  return rows;
}

export async function getCustomer(id: number) {
  const db = await getDatabase();

  const { rows } = await db.query(
    "SELECT id, name, email FROM customers WHERE id = $1",
    [id]
  );

  return rows[0] ?? null;
}

export async function createCustomer(
  name: string,
  email: string
) {
  const db = await getDatabase();

  const { rows } = await db.query(
    `INSERT INTO customers (name, email)
     VALUES ($1, $2)
     RETURNING id, name, email`,
    [name, email]
  );

  return rows[0];
}

export async function deleteCustomer(id: number) {
  const db = await getDatabase();

  await db.query(
    "DELETE FROM customers WHERE id = $1",
    [id]
  );
}
```

The controller simply calls the model and passes the resulting data to its view.

```ts
import type { Request, Response } from "@deskmvc/mvc";
import { listCustomers } from "../../models/customers.ts";

export default class CustomersController {
  async indexAction(_req: Request, res: Response) {
    res.send({
      customers: await listCustomers(),
    });
  }
}
```

The view receives ordinary TypeScript objects as React props. It does not need access to the database connection, credentials or underlying SQL statements.

If we decide to change the underlying database in the future, the controllers and views can remain unchanged as long as the model maintains the same interface.

## Working with multiple databases

DeskMVC applications are not restricted to a single database system.

An application can maintain connections to several databases simultaneously, with separate models responsible for each source of information.

Consider an internal business application that combines customer information, financial records and product data from several existing systems.

```text
app/
  models/
    customers.ts
    accounting.ts
    products.ts
    reporting.ts
    connections/
      postgres.ts
      sqlserver.ts
      mysql.ts
```

Each model manages its own data source.

The reporting model can combine information from these different systems without requiring the controllers to understand how the individual databases are connected.

```ts
import { listCustomers } from "./customers.ts";
import { listProducts } from "./products.ts";
import { getFinancialSummary } from "./accounting.ts";

export async function getBusinessSummary() {
  const [customers, products, financials] = await Promise.all([
    listCustomers(),
    listProducts(),
    getFinancialSummary(),
  ]);

  return {
    customers,
    products,
    financials,
  };
}
```

Independent database operations can run concurrently, reducing the time required to collect information from multiple sources.

This approach is particularly useful when developing internal management applications for organizations whose information is distributed across several existing systems.

## Combining remote and local databases

Remote database connectivity becomes particularly interesting when combined with local storage and analytical processing.

Rather than querying a remote database every time information is needed, an application can retrieve relevant records and maintain a local representation of the data.

SQLite can manage locally cached records, application preferences and metadata. DuckDB can perform analytical operations across datasets collected from multiple sources. The Workspace plugin can manage supporting documents, exports and generated reports.

Consider a business intelligence application.

| Data | Storage |
|---|---|
| Customer records | Remote PostgreSQL database |
| Financial transactions | Remote SQL Server database |
| Product information | Remote MySQL database |
| Cached records | Local SQLite database |
| Analytical datasets | Local Parquet files |
| Analytical queries | Local DuckDB database |
| Generated reports | Local workspace |

This architecture allows us to develop sophisticated analytical applications without repeatedly transferring large amounts of data across a network or performing every analytical operation on a shared database server.

Applications can also continue working with previously retrieved information when remote databases are temporarily unavailable.

Synchronization, cache invalidation, data freshness and conflict resolution remain the responsibility of the application's models.

## Building interfaces for existing applications

Many established applications maintain their data in relational databases. DeskMVC provides a foundation for developing specialized desktop tools that work with these existing systems.

A desktop application might provide:

- A content management interface for an existing publishing platform.
- A product management tool for an e-commerce system.
- A database browser for exploring schemas and records.
- An analytical dashboard for an enterprise accounting system.
- A data migration tool for transferring information between databases.
- A research application that combines information from several sources.

These applications can be developed independently of the original application's user interface.

However, established applications often implement business rules, permissions, validation and event handling outside the database. Directly modifying their records can bypass this functionality.

When integrating with an existing application, use its supported APIs for operations that depend on application-level business logic. Direct database access is particularly useful for reporting, analysis and other read-oriented operations.

## Handling network failures

Unlike embedded databases, remote databases depend on network connectivity and the availability of external infrastructure.

Applications should anticipate connection failures, expired credentials, query timeouts and temporary service interruptions.

Models can handle these conditions and return meaningful information to controllers.

```ts
export async function getCustomerSummary() {
  try {
    const customers = await listCustomers();

    return {
      available: true,
      customers,
    };
  } catch (error) {
    console.error("Unable to retrieve customers:", error);

    return {
      available: false,
      customers: [],
      message: "The customer database is currently unavailable.",
    };
  }
}
```

The view can present the current connection status and allow the user to retry the operation.

Applications that maintain a local cache can also provide access to previously retrieved information while the remote database is unavailable.

Retry strategies should distinguish between temporary connectivity failures and permanent errors such as invalid credentials or malformed queries. Automatically retrying write operations also requires care to avoid creating duplicate records.

## Performance considerations

Remote database operations introduce network latency. Applications should minimize unnecessary requests and retrieve only the information required by the current operation.

Connection pooling, pagination, filtering and aggregation can significantly reduce the amount of data transferred between the database and the application.

For example, a database browser should retrieve a limited collection of records rather than loading an entire table into a React view.

```ts
const { rows } = await pool.query(
  `SELECT id, name, email
   FROM customers
   ORDER BY id
   LIMIT $1 OFFSET $2`,
  [pageSize, page * pageSize]
);
```

For particularly large datasets, cursor-based pagination may be more efficient than offset-based pagination.

Long-running analytical operations can also use streaming responses to provide progress updates to the interface as information is collected and processed.

Database-specific values, such as large integers, decimals, dates and binary objects, should be normalized into suitable application data before being passed to views.

## Security

Direct database connectivity provides considerable flexibility, but it also introduces responsibilities that would traditionally belong to a backend application.

Database connections and credentials should remain in Electron's main process. Controllers should validate incoming requests, and models should use parameterized queries or bind variables when working with user-supplied values.

Applications should also:

- Use database accounts with only the permissions required by the application.
- Use read-only accounts for reporting and analytical applications whenever possible.
- Use encrypted connections when communicating with remote database servers.
- Store persistent credentials using appropriate operating system credential storage.
- Avoid exposing database credentials or unrestricted query execution to React views.
- Respect existing organizational network and access controls.

Direct database access is particularly well suited to trusted internal environments where users already have appropriate access to the underlying infrastructure.

Publicly distributed applications should not contain shared privileged database credentials. In these situations, an authenticated backend API may still be the appropriate architecture.

## Developing with AI

Database connectivity is particularly useful when developing applications with AI coding agents.

An agent can use an established database plugin to develop a specialized interface for an existing database without implementing connection infrastructure or developing a separate backend application.

We can build tools for exploring database schemas, reviewing records, generating reports, managing content and analyzing business information.

Applications can also combine database operations with AI models to classify records, extract information, generate summaries and enrich existing datasets.

When allowing AI models to generate or execute database queries, applications should establish explicit boundaries around which databases, tables and operations are available. Read-only connections, query validation and approval requirements for destructive operations provide useful additional safeguards.

The architecture remains the same regardless of which database systems or AI providers are involved. Models manage the underlying resources, controllers manage application execution, and views present the results.

## Resources

The individual database plugins provide installation instructions, connection examples and links to their underlying database documentation.

| Plugin | Documentation |
|---|---|
| PostgreSQL | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-postgres) · [PostgreSQL](https://www.postgresql.org/docs/) |
| MySQL | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-mysql) · [MySQL](https://dev.mysql.com/doc/) |
| MariaDB | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-mariadb) · [MariaDB](https://mariadb.com/docs/server) |
| SQL Server | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-sqlserver) · [SQL Server](https://learn.microsoft.com/en-us/sql/sql-server/) |
| Oracle | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-oracle) · [Oracle](https://docs.oracle.com/en/database/) |
| MongoDB | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-mongodb) · [MongoDB](https://www.mongodb.com/docs/) |
| Redis | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-redis) · [Redis](https://redis.io/docs/latest/) |
| Valkey | [DeskMVC plugin](https://github.com/DeskMVC/core/tree/main/packages/plugins/db-valkey) · [Valkey](https://valkey.io/topics/) |
