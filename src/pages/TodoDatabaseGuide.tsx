import { ExampleSection } from '../components/ExampleSection'

const pluginExample = `import { openProjectDatabase } from "@deskmvc/db-sqlite";

// The app configuration and project root are defined separately.

async function initialize() {
  const database = await openProjectDatabase(projectRoot, config.settings["db-sqlite"]);
  try {
    database.schema.exec(\`
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL CHECK (length(trim(title)) > 0),
        completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1))
      ) STRICT
    \`);
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}`

const modelExample = `// The connection and row-mapping helpers are omitted.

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

export async function completeTodo(id: number, completed: boolean) {
  const database = await getDatabase();
  database.update("todos", { completed: completed ? 1 : 0 }, { id });
  return readTodos(database);
}

export async function deleteTodo(id: number) {
  const database = await getDatabase();
  database.delete("todos", { id });
  return readTodos(database);
}`

const controllerExample = `import type { Request, Response } from "@deskmvc/mvc";
import { addTodo, completeTodo, deleteTodo, listTodos } from "../../models/todos.ts";

// Request body and task ID helpers omitted.

export default class IndexController {
  async indexAction(_req: Request, res: Response) {
    res.send({ todos: await listTodos() });
  }

  async addAction(req: Request, res: Response) {
    const { title } = bodyObject(req.body);
    if (typeof title !== "string") throw new Error("Expected a task title.");
    res.json({ todos: await addTodo(title) });
  }

  async completeAction(req: Request, res: Response) {
    const { id, completed } = bodyObject(req.body);
    if (typeof completed !== "boolean") throw new Error("Expected a completion status.");
    res.json({ todos: await completeTodo(todoId(id), completed) });
  }

  async deleteAction(req: Request, res: Response) {
    const { id } = bodyObject(req.body);
    res.json({ todos: await deleteTodo(todoId(id)) });
  }
}`

const viewExample = `import { requestJson } from "@deskmvc/mvc";
import { Checkbox, IconButton, List, ListItem } from "@deskmvc/ui";
import type { Todo } from "../../models/todos.ts";

export default function TodoList({ todos: initialTodos }: { todos: Todo[] }) {
  // React state declarations and the form that calls add() are omitted.

  async function update(path: string, body: object) {
    setBusy(true);
    setError("");
    try {
      const result = await requestJson<{ todos: Todo[] }>(path, body);
      setTodos(result.todos);
      return true;
    } catch {
      setError("Could not update tasks. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add() {
    if (busy || !title.trim()) return;
    if (await update("/index/add", { title })) setTitle("");
  }

  return (
    <List>
      {todos.map(todo => (
        <ListItem key={todo.id} end={
          <IconButton icon="trash" label={\`Delete \${todo.title}\`} disabled={busy}
            onClick={() => void update("/index/delete", { id: todo.id })} />
        }>
          <Checkbox label={todo.title} checked={todo.completed} disabled={busy}
            onChange={completed => void update("/index/complete", { id: todo.id, completed })} />
        </ListItem>
      ))}
    </List>
  );
}`

export function TodoDatabaseGuide() {
  return <div className="project-guide">
    <ExampleSection title="The local database" snippet={{ code: pluginExample, language: 'typescript' }}>
      <p>
        Todo Database uses one of our core plugins, <code>@deskmvc/db-sqlite</code>. The plugin creates
        and manages a local SQLite database, sharing a preconfigured database client with your models.
        The client supports standard SQL queries and runs in Electron’s main process.
      </p>
    </ExampleSection>

    <ExampleSection title="The Todo model" snippet={{ code: modelExample, language: 'typescript' }}>
      <p>
        The model exposes a simple functional API for managing tasks. It uses the SQLite plugin's
        built-in CRUD methods to interact with the local database without having to write SQL.
      </p>
      <p>
        Each function that modifies the database returns the updated task list, giving the application
        a consistent interface for managing its data.
      </p>
    </ExampleSection>

    <ExampleSection title="The Todo controller" snippet={{ code: controllerExample, language: 'typescript' }}>
      <p>
        The index action renders the application's user interface. It retrieves the task list from
        the model and passes it to the React view using <code>res.send()</code>.
      </p>
      <p>
        The add, complete and delete actions provide a simple API for managing tasks. Each action
        calls the corresponding model function and returns the updated task list using <code>res.json()</code>.
        The React view consumes these responses directly to update its state without reloading the page.
      </p>
    </ExampleSection>

    <ExampleSection title="The Todo view" snippet={{ code: viewExample, language: 'tsx' }}>
      <p>
        The Todo view uses standard React components and hooks to build an interactive task list.
        DeskMVC provides <code>requestJson()</code> to call controller actions directly from React,
        giving you a local API without an HTTP server. The view manages its own state and updates
        the interface with the data returned by the controller.
      </p>
    </ExampleSection>
  </div>
}
