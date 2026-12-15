import { CodeBlock } from '../../components/CodeBlock'

const processController = `import type { Request, Response } from "@deskmvc/mvc";
import { getRecords, processRecord } from "../../models/records.ts";

export default class ProcessController {
  async indexAction(_req: Request, res: Response) {
    const records = await getRecords();
    const results = [];

    res.send({
      results,
      progress: 0,
      complete: false,
    });

    for (const record of records) {
      results.push(await processRecord(record));

      res.send({
        results,
        progress: results.length / records.length,
        complete: false,
      });
    }

    res.send({
      results,
      progress: 1,
      complete: true,
    });
  }
}`

const processView = `type Props = {
  results: string[];
  progress: number;
  complete: boolean;
};

export default function ProcessView({
  results,
  progress,
  complete,
}: Props) {
  return (
    <div>
      <h1>Processing records</h1>

      <progress value={progress} max={1} />

      <p>
        {complete
          ? "Processing complete"
          : \`\${Math.round(progress * 100)}% complete\`}
      </p>

      {results.map((result, index) => (
        <p key={index}>{result}</p>
      ))}
    </div>
  );
}`

const generateController = `import type { Request, Response } from "@deskmvc/mvc";
import { generateText } from "../../models/ai.ts";

export default class GenerateController {
  async indexAction(req: Request, res: Response) {
    const prompt = req.params.prompt ?? "";
    let text = "";

    res.send({ text, generating: true });

    for await (const chunk of generateText(prompt)) {
      text += chunk;
      res.send({ text, generating: true });
    }

    res.send({ text, generating: false });
  }
}`

const generateView = `import { Markdown } from "@deskmvc/ui";

type Props = {
  text: string;
  generating: boolean;
};

export default function GenerateView({
  text,
  generating,
}: Props) {
  return (
    <div>
      <Markdown>{text}</Markdown>
      {generating && <p>Generating...</p>}
    </div>
  );
}`

const responseUpdates = `res.send({ message: "Starting", progress: 0 });
res.send({ message: "Processing", progress: 0.5 });
res.send({ message: "Complete", progress: 1 });`

export function StreamingResponses() {
  return <>
    <p>
      Controller actions in DeskMVC can send multiple responses to a view over the course of their
      execution. Rather than waiting for an operation to complete before rendering a view, a
      controller can progressively deliver data as it becomes available.
    </p>
    <p>
      This is particularly useful when working with AI models, processing large datasets, importing
      files or performing other long-running operations.
    </p>
    <p>
      Streaming uses the same <code>res.send()</code> method we've been using throughout the
      documentation. There is no separate streaming API to learn.
    </p>

    <h2>Sending multiple responses</h2>
    <p>
      Every call to <code>res.send()</code> passes a new set of props to the corresponding React
      view. The first response renders the view, and subsequent responses update its props.
    </p>
    <p>
      Consider a controller that processes a series of records. We can render the view immediately
      and update it as each record is processed.
    </p>
    <CodeBlock code={processController} language="typescript" />
    <p>
      The controller continues executing after each call to <code>res.send()</code>. DeskMVC
      delivers each response to the renderer over Electron IPC as the operation progresses.
    </p>

    <h2>Rendering streaming data</h2>
    <p>
      From the view's perspective, a streaming response is simply a change in React props. There is
      no need to establish a connection, subscribe to events or manage a stream.
    </p>
    <CodeBlock code={processView} language="tsx" />
    <p>
      The view renders progressively as the controller sends updates. Because the React component
      remains mounted throughout the action's execution, it can also maintain its own interface
      state between responses.
    </p>

    <h2>Streaming AI responses</h2>
    <p>Streaming is especially useful when developing applications that work with large language models.</p>
    <p>
      A model can provide an asynchronous iterator that yields generated text as it becomes
      available. The controller consumes that iterator and progressively sends the accumulated
      text to its view.
    </p>
    <CodeBlock code={generateController} language="typescript" />
    <p>
      The corresponding view can render the generated content using the <code>Markdown</code>{' '}
      component from <code>@deskmvc/ui</code>.
    </p>
    <CodeBlock code={generateView} language="tsx" />
    <p>
      The implementation of the AI model is independent of the controller and view. It could use a
      locally hosted language model or a remote inference service without changing how the
      application renders its responses.
    </p>

    <h2>Managing response data</h2>
    <p>
      Each call to <code>res.send()</code> provides a complete set of props for the view. Responses
      replace the previous props rather than merging with them.
    </p>
    <p>For example:</p>
    <CodeBlock code={responseUpdates} language="typescript" />
    <p>
      This makes streaming responses predictable. The controller determines the current state of
      the operation, and the view renders that state.
    </p>
    <p>
      For operations that generate updates very frequently, consider batching responses to avoid
      unnecessary serialization, IPC traffic and rendering overhead.
    </p>

    <h2>Navigation during streaming</h2>
    <p>
      Users can navigate to another view while a controller action is still executing. DeskMVC
      associates incoming responses with the navigation request that initiated them and ignores
      responses from previously active routes.
    </p>
    <p>This prevents a long-running action from replacing the view after the user has navigated elsewhere.</p>
    <p>
      Navigation does not, however, automatically cancel the underlying operation. Applications
      that perform expensive computations or long-running inference should implement cancellation
      where appropriate.
    </p>

    <h2>Streaming and JSON responses</h2>
    <p>
      Streaming is supported by <code>res.send()</code>. API actions using <code>res.json()</code>{' '}
      return a single JSON response.
    </p>
    <p>An action cannot combine view responses and JSON responses.</p>
    <table>
      <thead>
        <tr>
          <th scope="col">Method</th>
          <th scope="col">Response</th>
          <th scope="col">Behavior</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>res.send()</code></td>
          <td>React props</td>
          <td>Supports multiple responses</td>
        </tr>
        <tr>
          <td><code>res.json()</code></td>
          <td>JSON data</td>
          <td>Returns a single response</td>
        </tr>
      </tbody>
    </table>
    <p>
      Use streaming view responses when an operation needs to progressively render its results. Use
      JSON actions when an interactive view needs to request data or perform an operation and
      receive its result.
    </p>

    <h2>Keeping it simple</h2>
    <p>
      One of the advantages of streaming in DeskMVC is that it doesn't introduce another
      architectural pattern. Models still perform the work, controllers still manage execution,
      and views still render React props.
    </p>
    <p>The only difference is that the controller can send data more than once.</p>
  </>
}
