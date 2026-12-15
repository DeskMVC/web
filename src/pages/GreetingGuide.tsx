import { ExampleSection } from '../components/ExampleSection'

const greetingFiles = 'https://github.com/DeskMVC/core/blob/main/examples/greeting'

const modelCode = `export function createGreeting() {
  return "Hello, DeskMVC!";
}`

const controllerCode = `import type { Request, Response } from "@deskmvc/mvc";
import { createGreeting } from "../../models/greeting.ts";

export default class IndexController {
  indexAction(_req: Request, res: Response) {
    res.send({message: createGreeting()});
  }
}`

const viewCode = `import { Heading } from "@deskmvc/ui";

export default function Home({ message }: { message: string }) {
  return <Heading level={1}>{message}</Heading>;
}`

export function GreetingGuide() {
  return <div className="project-guide">
    <ExampleSection title="The model is a TypeScript function" snippet={{ code: modelCode, language: 'typescript' }}>
      <p>
        Greeting keeps its application logic in <a href={`${greetingFiles}/app/models/greeting.ts`}><code>app/models/greeting.ts</code></a>.
        The entire model is one exported function that returns a string. It has no imports and needs no API endpoint,
        server, or framework setup. The controller imports it and calls it directly in Electron’s main process.
      </p>
    </ExampleSection>

    <ExampleSection title="The controller calls the model" snippet={{ code: controllerCode, language: 'typescript' }}>
      <p>
        When the Electron window opens, DeskMVC maps the root route (<code>/</code>) to <code>indexAction</code> in{' '}
        <a href={`${greetingFiles}/app/controllers/index/index.controller.ts`}><code>index.controller.ts</code></a>.
        The action calls <code>createGreeting()</code> and uses <code>res.send()</code> to pass the result as a view prop.
      </p>
    </ExampleSection>

    <ExampleSection title="The React view renders the greeting" snippet={{ code: viewCode, language: 'tsx' }}>
      <p>
        DeskMVC passes the controller’s response to Electron’s renderer over IPC. The matching view,{' '}
        <a href={`${greetingFiles}/app/controllers/index/index.tsx`}><code>index.tsx</code></a>,
        receives <code>message</code> as a React prop and renders it as a heading.
        The <a href={`${greetingFiles}/app/Layout.tsx`}>app layout</a> provides the shared theme and window content structure.
      </p>
    </ExampleSection>

    <ExampleSection title="Change the greeting">
      <p>Change the string returned by <code>createGreeting()</code> and relaunch the example to see the new text appear in the heading.</p>
    </ExampleSection>
  </div>
}
