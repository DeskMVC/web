import { CodeBlock } from '../../components/CodeBlock'

const projectTree = `app.ts
app/
  controllers/
    index/
      index.controller.ts
      index.tsx
  models/
    greeting.ts
  Layout.tsx
  styles.css`

export function CoreConcepts() {
  return <>
    <p>
      DeskMVC is an open-source MVC framework for building desktop applications with TypeScript,
      React and Electron. It separates business logic, application control and presentation into
      three distinct layers.
    </p>
    <p>
      Models and controllers run in Electron's main process, while React views run in the renderer.
      DeskMVC handles <a href="/docs/electron-ipc">communication between the two processes over Electron IPC</a>.
    </p>
    <h2>Models, views and controllers</h2>
    <ul>
      <li><a href="/docs/models">Models</a> contain business logic and manage access to data, files and external services.</li>
      <li><a href="/docs/views">Views</a> are React components responsible for presenting data and handling user interaction.</li>
      <li><a href="/docs/controllers">Controllers</a> handle application requests, interact with models and return responses.</li>
    </ul>
    <p>
      When a user navigates to a route, DeskMVC invokes the corresponding controller action.
      The controller uses <code>res.send()</code> to render a view, passing its response data directly
      to the React component as props.
    </p>
    <p>
      Controllers can also expose API actions that return JSON rather than render a view. Interactive
      views can call these actions using <code>requestJson()</code> to retrieve data, submit forms and
      perform operations without navigating away from the current view.
    </p>
    <h2>Project structure</h2>
    <p>
      DeskMVC applications follow a simple, convention-based directory structure. Application
      configuration is defined in <code>app.ts</code>, models live in <code>app/models</code>, and each
      controller is organized alongside the views it renders.
    </p>
    <p>
      An optional <code>Layout.tsx</code> provides a shared application layout that persists as users
      navigate between views.
    </p>
    <CodeBlock code={projectTree} language="plain" />
    <p>
      The <a href="/examples/greeting">Greeting example</a> demonstrates the relationship between
      models, views and controllers in a minimal application. Additional <a href="/examples">examples</a>{' '}
      cover interactive views, local file storage, SQLite databases and shared application layouts.
    </p>
  </>
}
