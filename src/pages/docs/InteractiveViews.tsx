import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core/tree/main/examples'

const indexAction = `async indexAction(_req: Request, res: Response) {
  res.send({ todos: await listTodos() });
}`

const initialState = `export default function TodoList({ todos: initialTodos }: { todos: Todo[] }) {
  const [todos, setTodos] = useState(initialTodos);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // ...
}`

const addRequest = `import { requestJson } from "@deskmvc/mvc";

const result = await requestJson<{ todos: Todo[] }>("/index/add", {
  title: "Write documentation",
});

setTodos(result.todos);`

const addAction = `async addAction(req: Request, res: Response) {
  const { title } = bodyObject(req.body);
  if (typeof title !== "string") throw new Error("Expected a task title.");

  res.json({ todos: await addTodo(title) });
}`

const update = `async function update(path: string, body: object) {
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
}`

const completeControl = `<Checkbox
  label={todo.title}
  checked={todo.completed}
  disabled={busy}
  onChange={completed =>
    void update("/index/complete", { id: todo.id, completed })
  }
/>`

const deleteControl = `<IconButton
  icon="trash"
  label={\`Delete \${todo.title}\`}
  disabled={busy}
  onClick={() => void update("/index/delete", { id: todo.id })}
/>`

export function InteractiveViews() {
  return <>
    <p>
      DeskMVC combines traditional controller-rendered views with the flexibility of interactive
      React applications. A view can receive its initial data from a controller, manage its own
      state and make subsequent requests to controller actions without navigating away from the current view.
    </p>
    <p>
      This allows us to build sophisticated interfaces while keeping business logic and data
      management in our models.
    </p>

    <h2>Initializing view state</h2>
    <p>
      The <a href={`${examplesSource}/todo-db-sqlite`}>Todo DB SQLite example</a> demonstrates this
      pattern. The controller retrieves a list of tasks from the database and passes it to the view.
    </p>
    <CodeBlock code={indexAction} language="typescript" />
    <p>
      The <a href="https://github.com/DeskMVC/core/blob/main/examples/todo-db-sqlite/app/controllers/index/index.tsx">view</a>{' '}
      receives the tasks as props and uses them to initialize its React state.
    </p>
    <CodeBlock code={initialState} language="typescript" />
    <p>From this point forward, the view can manage its own state just like any other React component.</p>

    <h2>Calling API actions</h2>
    <p>
      Interactive views communicate with controller actions using <code>requestJson()</code> from{' '}
      <code>@deskmvc/mvc</code>. This function accepts a route and an optional request body, and
      returns the JSON response from the controller.
    </p>
    <CodeBlock code={addRequest} language="typescript" />
    <p>
      The request is routed to <code>IndexController.addAction()</code>, which validates the
      submitted data, calls the model and returns the updated task list.
    </p>
    <CodeBlock code={addAction} language="typescript" />
    <p>
      The view updates its state with the response. There is no navigation, page reload or need to
      render a new view.
    </p>

    <h2>Managing requests</h2>
    <p>The Todo example uses a shared function to handle requests, update the task list and manage loading and error states.</p>
    <CodeBlock code={update} language="typescript" />
    <p>
      This function can be reused for multiple operations, keeping request handling separate from
      the individual interface components.
    </p>

    <h2>Connecting controls to actions</h2>
    <p>
      React event handlers can call controller actions directly through <code>requestJson()</code>{' '}
      or through a shared function like the one above.
    </p>
    <p>In the Todo example, changing a checkbox updates the completion status of a task in the local database.</p>
    <CodeBlock code={completeControl} language="tsx" />
    <p>Deleting a task follows the same pattern.</p>
    <CodeBlock code={deleteControl} language="tsx" />
    <p>Both operations return the updated task list, which is used to update the view's state.</p>

    <h2>Combining MVC and React</h2>
    <p>
      Not every interaction needs to involve a controller. Interface state, filtering, sorting,
      expanding panels and other presentation logic can be managed entirely within React.
    </p>
    <p>
      When an operation requires business logic, persistent data or access to local system
      resources, the view communicates with a controller action.
    </p>
    <p>
      This gives us the benefits of full-stack development without the overhead of maintaining a
      separate backend application. Controllers and models run locally in Electron's main process,
      and DeskMVC handles communication between them and the React views.
    </p>

    <h2>Examples</h2>
    <ul>
      <li><strong><a href={`${examplesSource}/todo-db-sqlite`}>Todo DB SQLite</a></strong> — interactive database operations, React state and JSON responses.</li>
      <li><strong><a href={`${examplesSource}/blog`}>Blog</a></strong> — creating, editing and deleting content through API actions.</li>
      <li><strong><a href={`${examplesSource}/notes-workspace`}>Notes Workspace</a></strong> — interactive management of local files.</li>
    </ul>
  </>
}
