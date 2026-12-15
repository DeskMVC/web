import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core'
const exampleFile = (path: string) => `${examplesSource}/blob/main/examples/${path}`
const exampleDirectory = (name: string) => `${examplesSource}/tree/main/examples/${name}`

const greetingModel = `export function createGreeting() {
  return "Hello, DeskMVC!";
}`

const greetingController = `import type { Request, Response } from "@deskmvc/mvc";
import { createGreeting } from "../../models/greeting.ts";

export default class IndexController {
  indexAction(_req: Request, res: Response) {
    res.send({ message: createGreeting() });
  }
}`

const addTodo = `export async function addTodo(title: string) {
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error("Enter a task.");

  const database = await getDatabase();
  database.insert("todos", { title: cleanTitle });

  return readTodos(database);
}`

export function Models() {
  return <>
    <p>
      Models contain the business logic of a DeskMVC application. They are responsible for managing
      data, performing calculations, working with files and databases, and interacting with external services.
    </p>
    <p>
      Models are ordinary TypeScript modules located in <code>app/models</code>. They do not need to
      extend a framework class, implement an interface or register themselves with DeskMVC.
    </p>
    <h2>Creating a model</h2>
    <p>
      Let's start with the simplest possible model, taken from the{' '}
      <a href={exampleFile('greeting/app/models/greeting.ts')}>Greeting example</a>.
    </p>
    <CodeBlock code={greetingModel} language="typescript" />
    <p>
      This model exports a single function. A model can export as many functions, classes and types
      as the application requires.
    </p>
    <h2>Using models in controllers</h2>
    <p>
      Controllers import models directly and call their functions. The following{' '}
      <a href={exampleFile('greeting/app/controllers/index/index.controller.ts')}>controller</a>{' '}
      uses our greeting model and passes the result to its view.
    </p>
    <CodeBlock code={greetingController} language="typescript" />
    <p>
      The message becomes a prop in the corresponding React component. The view doesn't need to
      know where the message came from or how it was generated.
    </p>
    <h2>Working with local resources</h2>
    <p>
      Models run in Electron's main process, where they have access to Node.js and the resources
      available to a desktop application.
    </p>
    <p>
      This allows models to work directly with local files, databases, native libraries, external
      APIs and locally hosted AI models without exposing these operations directly to the renderer.
    </p>
    <p>
      DeskMVC provides a growing collection of plugins for working with these resources, but models
      are not restricted to DeskMVC packages. You can use existing Node.js libraries or write your
      own integrations.
    </p>
    <h2>Managing data</h2>
    <p>
      Models provide a consistent interface for working with application data, regardless of how
      that data is stored.
    </p>
    <p>
      The <a href={exampleFile('todo-db-sqlite/app/models/todos.ts')}>SQLite Todo example</a> uses{' '}
      <code>@deskmvc/db-sqlite</code> to manage tasks in a local database.
    </p>
    <CodeBlock code={addTodo} language="typescript" />
    <p>
      This function handles validation, database access and retrieval of the updated task list.
      The controller simply calls <code>addTodo()</code> and returns the result.
    </p>
    <p>
      The model encapsulates the implementation, allowing us to change how data is stored or
      processed without changing the application's controllers and views, provided the model's
      interface remains consistent.
    </p>
    <h2>Sharing models</h2>
    <p>Models are independent of controllers and can be shared throughout an application.</p>
    <p>
      The <a href={exampleFile('blog/app/models/posts.ts')}>Blog example</a> uses a single posts
      model to manage Markdown files in a local workspace. The Posts and Archives controllers use
      the same model to retrieve content for different views.
    </p>
    <p>
      This keeps business logic and data management in one place rather than duplicating
      functionality across controllers.
    </p>
    <h2>Models and views</h2>
    <p>
      Views can import TypeScript types from models using type-only imports, but should interact
      with model functionality through controller actions.
    </p>
    <p>
      This maintains a clear separation between presentation and business logic. Controllers
      provide the interface through which views retrieve data, submit changes and perform
      application operations.
    </p>
    <h2>Examples</h2>
    <p>Explore the following applications to see different approaches to implementing models:</p>
    <ul>
      <li><strong><a href={exampleDirectory('greeting')}>Greeting</a></strong> — a minimal TypeScript model.</li>
      <li><strong><a href={exampleDirectory('blog')}>Blog</a></strong> — shared models and Markdown file storage.</li>
      <li><strong><a href={exampleDirectory('notes-workspace')}>Notes Workspace</a></strong> — managing files in a local workspace.</li>
      <li><strong><a href={exampleDirectory('todo-db-sqlite')}>Todo DB SQLite</a></strong> — managing structured data in a local database.</li>
    </ul>
  </>
}
