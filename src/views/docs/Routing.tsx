import { BlogRouteTable } from '../../components/BlogRouteTable'
import { CodeBlock } from '../../components/CodeBlock'

const exampleSource = 'https://github.com/DeskMVC/core/tree/main/examples'

const postsTree = `app/
  controllers/
    posts/
      posts.controller.ts
      index.tsx
      create.tsx
      edit.tsx`

const navigateExample = `import { navigate } from "@deskmvc/mvc";
import { Button } from "@deskmvc/ui";

<Button onClick={() => navigate("/posts/create")}>
  New post
</Button>`

const editButton = `<Button onClick={() => navigate(\`/posts/edit?id=\${post.id}\`)}>
  Edit post
</Button>`

const editAction = `async editAction(req: Request, res: Response) {
  const id = req.params.id;
  res.send({ post: await getPost(id) });
}`

const requestExample = `import { requestJson } from "@deskmvc/mvc";

await requestJson("/posts/create", {
  title: "My first post",
  markdown: "Hello, DeskMVC!",
});`

export function Routing() {
  return <>
    <p>
      DeskMVC uses convention-based routing to connect application routes to controller actions and
      their corresponding views. Routes are resolved automatically from the application’s
      directory structure, without the need for a separate routing configuration.
    </p>
    <p>
      Although routes resemble URLs in a web application, requests are handled locally through
      Electron IPC. No HTTP server is required.
    </p>

    <h2>Route conventions</h2>
    <p>A route consists of a controller name and an optional action name.</p>
    <CodeBlock code="/controller/action" language="plain" />
    <p>
      When no controller is specified, DeskMVC uses the <code>index</code> controller. When no
      action is specified, it calls <code>indexAction()</code>.
    </p>
    <p>The following routes are taken from the <a href={`${exampleSource}/blog`}>Blog example</a>.</p>
    <BlogRouteTable />
    <p>Adding a new controller or action automatically makes its corresponding route available.</p>

    <h2>Resolving views</h2>
    <p>
      DeskMVC uses the same conventions to resolve React views. Each view is located alongside its
      controller and named after the action that renders it.
    </p>
    <CodeBlock code={postsTree} language="plain" />
    <p>
      Navigating to <code>/posts/create</code> invokes <code>PostsController.createAction()</code>.
      When the controller calls <code>res.send()</code>, DeskMVC renders <code>create.tsx</code>,
      passing the response data to the React component as props.
    </p>

    <h2>Navigating between views</h2>
    <p>The <code>navigate()</code> function from <code>@deskmvc/mvc</code> handles navigation within an application.</p>
    <p>
      The following example is adapted from the{' '}
      <a href="https://github.com/DeskMVC/core/blob/main/examples/blog/app/controllers/posts/index.tsx">Posts view</a>.
    </p>
    <CodeBlock code={navigateExample} language="tsx" />
    <p>
      Navigation invokes the corresponding controller action and renders its view without reloading
      the application window. Shared application layouts remain mounted as users navigate between views.
    </p>

    <h2>Passing parameters</h2>
    <p>
      Routes can include query parameters, which are made available to controller actions through{' '}
      <code>req.params</code>.
    </p>
    <p>For example, the Blog application passes a post ID when navigating to the editor.</p>
    <CodeBlock code={editButton} language="tsx" />
    <p>The controller uses this parameter to retrieve the appropriate post from its model.</p>
    <CodeBlock code={editAction} language="typescript" />
    <p>Query parameters are passed to controllers as strings and should be validated before use.</p>

    <h2>Making requests without navigating</h2>
    <p>
      Interactive views often need to communicate with controllers without replacing the current view.
      DeskMVC provides <code>requestJson()</code> for these operations.
    </p>
    <CodeBlock code={requestExample} language="typescript" />
    <p>
      The request follows the same routing conventions, but the controller returns data using{' '}
      <code>res.json()</code> rather than rendering a view.
    </p>
    <p>This provides two complementary ways to interact with controllers:</p>
    <ul>
      <li><code>navigate()</code> — execute a controller action and render its view.</li>
      <li><code>requestJson()</code> — execute a controller action and return JSON to the current view.</li>
    </ul>
    <p>Both use the same routing system and communicate with controllers through Electron IPC.</p>

    <h2>Examples</h2>
    <ul>
      <li><strong><a href={`${exampleSource}/blog`}>Blog</a></strong> — navigation between controllers, query parameters and JSON requests.</li>
      <li><strong><a href={`${exampleSource}/layouts`}>Layouts</a></strong> — navigation within a persistent application shell.</li>
      <li><strong><a href={`${exampleSource}/todo-db-sqlite`}>Todo DB SQLite</a></strong> — interactive views that communicate with controllers without navigating.</li>
    </ul>
  </>
}
