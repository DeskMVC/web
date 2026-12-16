import starterScreenshot from '../../assets/quickstart.webp?url'
import { CodeBlock } from '../../components/CodeBlock'
import { ExampleSection } from '../../components/ExampleSection'

const projectName = 'my-desktop-app'

const templatePicker = `Welcome to DeskMVC!
? Choose a project template
❯ Blank project
  Blog
  Greeting
  Layouts
  Notes Workspace
  Todo DB SQLite
  UI Workbench`

const modelCode = `const repository = "https://github.com/DeskMVC/core";

export const resourceLinks = {
  Documentation: \`\${repository}#readme\`,
  GitHub: repository,
};

export function createGreeting() {
  return "Welcome to DeskMVC";
}`

const controllerCode = `import type { Request, Response } from "@deskmvc/mvc";
import { createGreeting, resourceLinks } from "../../models/greeting.ts";

export default class IndexController {
  indexAction(_req: Request, res: Response) {
    res.send({ message: createGreeting(), links: resourceLinks });
  }
}`

const viewCode = `import { Button } from "@deskmvc/ui";
import type { resourceLinks } from "../../models/greeting.ts";

export default function Home({ message, links }: { message: string; links: typeof resourceLinks }) {
  return (
    <section className="welcome" aria-labelledby="welcome-heading">
      <div className="welcome-illustration" aria-hidden="true">
        <span className="welcome-laptop welcome-laptop-back" />
        <span className="welcome-laptop welcome-laptop-front" />
      </div>
      <h1 id="welcome-heading">{message}</h1>
      <p>Build desktop apps with Electron, TypeScript, and React.</p>
      <div className="welcome-actions" role="group" aria-label="DeskMVC resources">
        <Button size="lg" variant="primary" onClick={() => window.open(links.Documentation, "_blank", "noopener,noreferrer")}>
          Documentation <span className="welcome-external" aria-hidden="true">↗</span>
        </Button>
        <Button size="lg" onClick={() => window.open(links.GitHub, "_blank", "noopener,noreferrer")}>
          <span className="welcome-github" aria-hidden="true" /> GitHub
        </Button>
      </div>
    </section>
  );
}`

export function Quickstart() {
  return <>
    <p>Create an Electron desktop app with React and TypeScript. The DeskMVC starter wires a window, a preload bridge, a controller, and a React view together so you can start by writing an application feature.</p>
    <p>Install the DeskMVC CLI and create your first project. Use the Node.js version specified in the <a href="https://github.com/DeskMVC/core#create-an-app">Core setup instructions</a>.</p>
    <CodeBlock code={`npm install --global @deskmvc/cli\ndeskmvc new ${projectName}`} language="bash" />
    <p>
      The CLI includes several example applications that you can use as starting points for your own
      projects. We will start with a blank project.
    </p>
    <CodeBlock code={templatePicker} language="plain" />
    <p>Pick the blank starter to follow this guide. For a starting point with real data or UI, use the <a href="/examples/todo-db-sqlite">SQLite task list</a>, <a href="/examples/notes-workspace">Markdown notes workspace</a>, or <a href="/examples/layouts">desktop layout example</a>. An installed CLI lists the templates included with that release.</p>
    <p>Once the build is complete, Electron will open your new app.</p>
    <div className="screenshot-frame quickstart-preview">
      <img
        className="example-screenshot"
        src={starterScreenshot}
        width={2000}
        height={1456}
        alt="The DeskMVC starter app showing its welcome screen with Documentation and GitHub links."
        style={{ transform: 'scale(1.14)', transformOrigin: '35% center' }}
      />
    </div>
    <p>That's it. You have a working desktop application. Let's open the project in your favorite editor and see what's going on behind the scenes.</p>

    <ExampleSection title="The model" headingId="the-model" snippet={{ code: modelCode, language: 'typescript' }}>
      <p>
        We'll start with <code>app/models/greeting.ts</code>. Our application doesn't do much yet,
        so the model is about as simple as it gets. It provides a welcome message and a couple of links.
      </p>
      <p>
        Models are ordinary TypeScript modules. As your application grows, this is where you'll
        implement your business logic, work with databases, manage files and connect to external services.
      </p>
    </ExampleSection>

    <ExampleSection title="The index controller" headingId="the-index-controller">
      <p>Next, open <code>app/controllers/index/index.controller.ts</code>. This is where our application begins.</p>
      <p>
        When the application opens, DeskMVC routes the request to <code>indexAction()</code>.
        The controller gets the welcome message and links from our model and passes them to the view
        using <code>res.send()</code>.
      </p>
      <CodeBlock code={controllerCode} language="typescript" />
      <p>
        This follows the familiar MVC web pattern. In DeskMVC, the whole flow runs locally
        inside your desktop application.
      </p>
    </ExampleSection>

    <ExampleSection title="The view" headingId="the-view" snippet={{ code: viewCode, language: 'tsx' }}>
      <p>
        Finally, open <code>app/controllers/index/index.tsx</code>. This is the React component that
        renders our welcome screen.
      </p>
      <p>
        The data we passed to <code>res.send()</code> arrives as React props. From here, we're just
        writing React. We've used a couple of buttons from the DeskMVC UI library, but you can build
        your views however you like.
      </p>
    </ExampleSection>

    <ExampleSection title="Make it your own" headingId="make-it-your-own">
      <p>Try changing the welcome message in the model, adding another link or experimenting with the view.</p>
      <p>
        You've already seen the basic pattern behind a DeskMVC application. Whether you're building
        a simple utility, a data management tool or a sophisticated AI workspace, the same three pieces
        work together in much the same way.
      </p>
      <p>Take a look at the <a href="/examples">other example applications</a> to see where you can go from here.</p>
    </ExampleSection>
  </>
}
