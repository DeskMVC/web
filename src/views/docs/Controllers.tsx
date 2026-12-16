import { BlogRouteTable } from '../../components/BlogRouteTable'
import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core'
const exampleFile = (path: string) => `${examplesSource}/blob/main/examples/${path}`
const exampleDirectory = (name: string) => `${examplesSource}/tree/main/examples/${name}`

const greetingController = `import type { Request, Response } from "@deskmvc/mvc";
import { createGreeting } from "../../models/greeting.ts";

export default class IndexController {
  indexAction(_req: Request, res: Response) {
    res.send({ message: createGreeting() });
  }
}`

const controllerTree = `app/
  controllers/
    index/
      index.controller.ts
      index.tsx
    posts/
      posts.controller.ts
      index.tsx
      create.tsx
      edit.tsx
    archives/
      archives.controller.ts
      index.tsx`

const deletePostAction = `async deleteAction(req: Request, res: Response) {
  await deletePost(req.params.id);
  res.json({ deleted: true });
}`

const listPostsAction = `async indexAction(_req: Request, res: Response) {
  res.send({ posts: (await listPosts()).slice(0, 6) });
}`

const addTodoAction = `async addAction(req: Request, res: Response) {
  const { title } = bodyObject(req.body);

  if (typeof title !== "string") {
    throw new Error("Expected a task title.");
  }

  res.json({ todos: await addTodo(title) });
}`

const createPostAction = `async createAction(req: Request, res: Response) {
  if (req.body === undefined) {
    res.send({});
    return;
  }

  res.json({ post: await savePost(undefined, req.body) });
}`

export function Controllers() {
  return <>
    <p>
      Controllers manage application execution in DeskMVC. They handle incoming requests, call models
      and return responses. A controller can render a React view or return JSON to an interactive view.
    </p>
    <p>
      Controllers run in Electron's main process, alongside models, and have access to Node.js and
      local system resources.
    </p>

    <h2>Creating a controller</h2>
    <p>
      Controllers are TypeScript classes located in <code>app/controllers</code>. Each controller has
      its own directory containing the controller class and the views it renders.
    </p>
    <p>
      The following controller is taken from the{' '}
      <a href={exampleFile('greeting/app/controllers/index/index.controller.ts')}>Greeting example</a>.
    </p>
    <CodeBlock code={greetingController} language="typescript" />
    <p>
      The controller calls the greeting model and passes the result to its view. DeskMVC automatically
      resolves the view and delivers the response data as React props.
    </p>

    <h2>Controllers, actions and routes</h2>
    <p>
      DeskMVC uses conventions to map application routes to controller actions. There is no need to
      maintain a separate routing configuration.
    </p>
    <p>
      Controller methods ending in <code>Action</code> handle application requests.
      The <code>indexAction()</code> is the default action for a controller.
    </p>
    <BlogRouteTable />
    <p>The corresponding views follow the same naming conventions.</p>
    <CodeBlock code={controllerTree} language="plain" />
    <p>
      This structure keeps related application functionality and presentation together, making
      applications easy to navigate and extend.
    </p>

    <h2>Handling requests</h2>
    <p>
      Each action receives a <code>Request</code> and a <code>Response</code> object. The request
      contains information passed to the action, including:
    </p>
    <ul>
      <li><code>req.params</code> — route and query parameters.</li>
      <li><code>req.body</code> — data submitted by the view.</li>
    </ul>
    <p>
      The following action from the{' '}
      <a href={exampleFile('blog/app/controllers/posts/posts.controller.ts')}>Blog example</a>{' '}
      uses a request parameter to identify and delete a post.
    </p>
    <CodeBlock code={deletePostAction} language="typescript" />
    <p>Controllers should validate incoming request data and delegate business logic and persistence to models.</p>

    <h2>Rendering views</h2>
    <p>
      The <code>res.send()</code> method renders the view associated with an action. The properties of
      the object passed to <code>res.send()</code> become props in the corresponding React component.
    </p>
    <p>The Posts controller in the Blog example retrieves the six most recently updated posts from its model.</p>
    <CodeBlock code={listPostsAction} language="typescript" />
    <p>DeskMVC handles view resolution, communication between Electron processes and delivery of the data to React.</p>

    <h2>API actions</h2>
    <p>Not every action needs to render a view. Controllers can also expose API actions that return JSON using <code>res.json()</code>.</p>
    <p>
      This allows interactive views to retrieve data, submit forms and perform operations without
      navigating away from the current view.
    </p>
    <p>
      The following action from the{' '}
      <a href={exampleFile('todo-db-sqlite/app/controllers/index/index.controller.ts')}>SQLite Todo example</a>{' '}
      validates a submitted task, calls the model and returns the updated task list.
    </p>
    <CodeBlock code={addTodoAction} language="typescript" />
    <p>Views call API actions using <code>requestJson()</code> from <code>@deskmvc/mvc</code>.</p>
    <p>
      Unlike a traditional web API, these requests are handled locally through Electron IPC. There
      is no need to configure an HTTP server or develop a separate backend application.
    </p>

    <h2>Combining views and API actions</h2>
    <p>
      An action can render a view or return JSON depending on the request. This is particularly
      useful when working with forms.
    </p>
    <p>The Blog example uses a single action to display the post creation form and process its submission.</p>
    <CodeBlock code={createPostAction} language="typescript" />
    <p>
      Navigating to <code>/posts/create</code> renders the form. Submitting data to the same action
      saves the post and returns the result as JSON.
    </p>
    <p>This combines the simplicity of traditional MVC with the flexibility of modern interactive React applications.</p>

    <h2>Keeping controllers simple</h2>
    <p>
      Controllers should focus on managing application execution. Business logic, database queries,
      file operations and integrations belong in models.
    </p>
    <p>A typical controller action receives a request, validates its input, calls one or more models and returns a response.</p>
    <p>Keeping controllers small makes application behavior easier to understand, test and maintain.</p>

    <h2>Examples</h2>
    <ul>
      <li><strong><a href={exampleDirectory('greeting')}>Greeting</a></strong> — a minimal controller that renders a view.</li>
      <li><strong><a href={exampleDirectory('blog')}>Blog</a></strong> — multiple controllers, routing, forms and JSON responses.</li>
      <li><strong><a href={exampleDirectory('todo-db-sqlite')}>Todo DB SQLite</a></strong> — interactive views backed by API actions.</li>
      <li><strong><a href={exampleDirectory('layouts')}>Layouts</a></strong> — multiple controllers within a shared application layout.</li>
    </ul>
  </>
}
