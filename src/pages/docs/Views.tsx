import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core'
const exampleFile = (path: string) => `${examplesSource}/blob/main/examples/${path}`
const exampleDirectory = (name: string) => `${examplesSource}/tree/main/examples/${name}`

const viewsTree = `app/
  controllers/
    index/
      index.controller.ts
      index.tsx
    posts/
      posts.controller.ts
      index.tsx
      create.tsx
      edit.tsx`

const greetingController = `import type { Request, Response } from "@deskmvc/mvc";
import { createGreeting } from "../../models/greeting.ts";

export default class IndexController {
  indexAction(_req: Request, res: Response) {
    res.send({ message: createGreeting() });
  }
}`

const greetingView = `import { Heading } from "@deskmvc/ui";

export default function Home({ message }: { message: string }) {
  return <Heading level={1}>{message}</Heading>;
}`

const postsView = `import { Card, Heading, Markdown, Stack } from "@deskmvc/ui";
import type { Post } from "../../models/posts.ts";

export default function Posts({ posts }: { posts: Post[] }) {
  return (
    <Stack>
      {posts.map((post) => (
        <Card key={post.id}>
          <Heading level={2}>{post.title}</Heading>
          <Markdown source={post.markdown} />
        </Card>
      ))}
    </Stack>
  );
}`

export function Views() {
  return <>
    <p>
      Views are React components responsible for presenting application data and handling user
      interaction. DeskMVC uses standard React components without introducing a separate templating
      language or rendering API.
    </p>
    <p>
      Views run in Electron's renderer process, while models and controllers run in the main process.
      DeskMVC handles communication between these processes and delivers controller responses as React props.
    </p>

    <h2>Creating a view</h2>
    <p>
      Views are located alongside their controllers in <code>app/controllers</code>. Each view
      exports a React component as its default export and is named after the action that renders it.
    </p>
    <CodeBlock code={viewsTree} language="plain" />
    <p>When a controller action calls <code>res.send()</code>, DeskMVC resolves and renders the corresponding view.</p>

    <h2>Passing data to views</h2>
    <p>
      Controllers pass data to views using <code>res.send()</code>. Each property of the response
      object becomes a prop in the React component.
    </p>
    <p>
      The <a href={exampleFile('greeting/app/controllers/index/index.controller.ts')}>Greeting controller</a>{' '}
      retrieves a message from its model and passes it to the view.
    </p>
    <CodeBlock code={greetingController} language="typescript" />
    <p>
      The corresponding <a href={exampleFile('greeting/app/controllers/index/index.tsx')}>view</a>{' '}
      receives the message as a React prop.
    </p>
    <CodeBlock code={greetingView} language="tsx" />
    <p>
      The view doesn't need to retrieve its initial data or communicate directly with the model.
      The controller prepares the data before rendering the view.
    </p>

    <h2>Working with application data</h2>
    <p>
      Views can share TypeScript types with models using type-only imports. This allows models,
      controllers and views to work with consistent data structures without importing business logic
      into the renderer.
    </p>
    <p>
      The <a href={exampleFile('blog/app/controllers/posts/index.tsx')}>Posts view</a> in the Blog
      example receives an array of posts and renders their titles and Markdown content.
    </p>
    <p>The following is a simplified version of that view.</p>
    <CodeBlock code={postsView} language="tsx" />
    <p>
      The view is concerned only with presenting the posts. How they are stored, retrieved or
      processed is handled by the model.
    </p>

    <h2>Composing views</h2>
    <p>
      A view can be composed of as many React components as necessary. Reusable components can be
      shared across controllers and organized separately from the views associated with individual actions.
    </p>
    <p>
      The Blog example uses a shared <code>BlogPage</code> component, defined in{' '}
      <a href={exampleFile('blog/app/views/blog-page.tsx')}><code>app/views/blog-page.tsx</code></a>,
      to provide a consistent structure across its pages.
    </p>
    <p>
      Larger applications can also use shared application layouts to provide persistent navigation,
      toolbars, sidebars and other interface elements.
    </p>

    <h2>Using the UI library</h2>
    <p>
      The <code>@deskmvc/ui</code> package provides a comprehensive collection of components designed
      for desktop applications. These include typography, layout primitives, form controls, data
      tables, navigation and complete application shells.
    </p>
    <p>
      Using these components allows you to develop consistent interfaces with relatively little
      code and without writing custom CSS for every view.
    </p>
    <p>
      The UI library is optional. Views are ordinary React components, so you can use your own
      components, styles or third-party React libraries.
    </p>

    <h2>Adding interactivity</h2>
    <p>Views support standard React features, including state, hooks and event handlers.</p>
    <p>
      When a view needs to perform an application operation, it can navigate to another controller
      action using <code>navigate()</code> or call an API action using <code>requestJson()</code>.
    </p>
    <p>
      This allows you to combine traditional controller-rendered views with highly interactive
      React interfaces while keeping business logic and access to local resources in the main process.
    </p>
    <p>We'll explore these patterns in <strong><a href="#/docs/interactive-views">Interactive Views</a></strong>.</p>

    <h2>Examples</h2>
    <ul>
      <li><strong><a href={exampleDirectory('greeting')}>Greeting</a></strong> — passing data from a controller to a React component.</li>
      <li><strong><a href={exampleDirectory('blog')}>Blog</a></strong> — rendering structured data and composing reusable views.</li>
      <li><strong><a href={exampleDirectory('layouts')}>Layouts</a></strong> — rendering views within shared application layouts.</li>
      <li><strong><a href={exampleDirectory('ui-workbench')}>UI Workbench</a></strong> — exploring the UI library and composing complete desktop interfaces.</li>
    </ul>
  </>
}
