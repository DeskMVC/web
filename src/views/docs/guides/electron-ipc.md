Electron applications split work between a main process and one or more renderers. With DeskMVC, a TypeScript controller runs in the main process, a React view runs in the renderer, and a preload bridge carries requests and responses between them.

## How a React action reaches the main process

1. A React event calls a view helper such as `requestJson('/index/add', { title })`.
2. The DeskMVC preload uses Electron IPC to send the route and payload to the main process. The registered handler checks that the sender is the expected top-level renderer.
3. DeskMVC dispatches the route to `addAction` on the index controller. The action validates the payload and calls its model.
4. `res.json(...)` returns data to the view that initiated the request. For a rendered route, `res.send(...)` supplies props to its React view. An action can send successive view updates when it needs to show progress.

The [Electron IPC tutorial](https://www.electronjs.org/docs/latest/tutorial/ipc) shows the underlying `ipcMain.handle` and `ipcRenderer.invoke` APIs. DeskMVC wires those pieces together so application code can work with routes and controller actions.

## Example from the SQLite task list

In the [Todo Database app](/examples/todo-db-sqlite), the controller accepts a title, writes to SQLite through its model, and returns the refreshed task list.

```typescript
import type { Request, Response } from "@deskmvc/mvc";
import { addTodo } from "../../models/todos.ts";

export default class IndexController {
  async addAction(req: Request, res: Response) {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        !("title" in body) || typeof body.title !== "string") {
      throw new Error("Expected a task title.");
    }
    res.json({ todos: await addTodo(body.title) });
  }
}
```

Inside the React view, an event handler can await the action before updating its state.

```typescript
import { requestJson } from "@deskmvc/mvc";
import type { Todo } from "../../models/todos.ts";

async function createTask(title: string) {
  const { todos } = await requestJson<{ todos: Todo[] }>("/index/add", { title });
  return todos;
}
```

## What should cross the bridge?

Pass small records containing ordinary data, such as a task ID, title, and completion state. Validate values in the controller even when the React UI already validates the form. Keep database handles, filesystem access, secrets, and network clients in main-process models. Give the renderer a useful error state without exposing credentials or internal driver details.

Context isolation protects the boundary between the page and preload. For an app that adds custom IPC, expose narrow, purpose-specific methods, validate the sender and payload, and keep untrusted pages away from privileged APIs. See [Electron’s security guidance](https://www.electronjs.org/docs/latest/tutorial/security/).

## Related guides

- [Routing and navigation](/docs/routing-and-navigation)
- [Interactive React views](/docs/interactive-views)
- [Streaming controller responses](/docs/streaming-responses)
- [SQLite with Electron and React](/plugins/db-sqlite)
- [Manage credentials in Electron](/docs/electron-credentials)
