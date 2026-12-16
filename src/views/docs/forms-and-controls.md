The DeskMVC UI library includes a collection of form components and interactive controls designed to work with standard React state and event handlers.

These components handle presentation, accessibility and common interaction patterns. They do not introduce a separate form management system or validation framework. Forms remain ordinary React components, and application operations are handled through controllers and models.

## Creating a form

The `Form` component provides a consistent layout for form fields and handles native form submission. Individual fields are wrapped in `FormField`, which associates an input with its label, description and validation message.

```tsx
import { Form, FormField, Input, Button } from "@deskmvc/ui";

export default function Profile() {
  return (
    <Form onSubmit={data => console.log(data.get("name"))}>
      <FormField label="Name">
        <Input name="name" required />
      </FormField>

      <FormField label="Email address">
        <Input name="email" required />
      </FormField>

      <Button type="submit" variant="primary">
        Save profile
      </Button>
    </Form>
  );
}
```

The `Form` component prevents the browser's default submission behavior and passes a native `FormData` object to its `onSubmit` handler.

For simple forms, this allows us to retrieve submitted values without maintaining individual React state variables for every field.

## Form fields

The `FormField` component provides a consistent structure for labeled inputs, optional help text and validation messages.

```tsx
<FormField
  label="Workspace name"
  description="A descriptive name for your local workspace."
>
  <Input name="workspace" placeholder="My workspace" required />
</FormField>
```

Labels and descriptions are automatically associated with supported input components. There is no need to manually generate field IDs or configure accessibility attributes for each field.

Validation messages can be displayed using the `error` property.

```tsx
<FormField
  label="Workspace name"
  error="A workspace with this name already exists."
>
  <Input name="workspace" value={name} onChange={handleChange} />
</FormField>
```

The field displays the error beneath the input and marks the input as invalid for assistive technologies.

## Input components

The library provides several input components for working with different types of data. These are built around native HTML inputs and support familiar React properties such as `value`, `defaultValue`, `onChange`, `required` and `disabled`, where applicable.

| Component | Purpose |
| --- | --- |
| `Input` | Single-line text input. |
| `Textarea` | Multiline text input. |
| `SearchInput` | Search field with native clearing behavior. |
| `NumberInput` | Numeric input with minimum, maximum and step values. |
| `PasswordInput` | Masked input with a visibility control. |
| `DateInput` | Native date selection. |
| `FileInput` | Native file selection. |

For example, a database configuration form might use several different input types.

```tsx
<FieldGroup title="Connection">
  <FormField label="Hostname">
    <Input name="host" defaultValue="localhost" required />
  </FormField>

  <FormField label="Port">
    <NumberInput name="port" defaultValue={5432} min={1} max={65535} />
  </FormField>

  <FormField label="Username">
    <Input name="username" required />
  </FormField>

  <FormField label="Password">
    <PasswordInput name="password" />
  </FormField>
</FieldGroup>
```

Each input shares the same visual language, spacing and interactive states.

## Prompt composer

Use `PromptInput` for a controlled message composer. It starts at two rows, grows as text wraps or new lines are added, and scrolls once it reaches its height limit. Set `rows` to change the starting height. The optional `toolbar` slot places controls on the left, with an icon-only Send button on the right.

Press Enter to send or Shift+Enter to insert a newline. The input uses its normal border while focused, and the Send icon keeps its accessible label. The [OpenAI Chat example](/examples/openai-chat) places its model and reasoning selectors in the toolbar.

## Grouping related fields

Larger forms can be divided into logical sections using `FieldGroup`. Each group can have a title and its own spacing.

```tsx
<Form>
  <FieldGroup title="General">
    <FormField label="Project name">
      <Input name="name" />
    </FormField>

    <FormField label="Description">
      <Textarea name="description" rows={4} />
    </FormField>
  </FieldGroup>

  <FieldGroup title="Storage">
    <FormField label="Workspace directory">
      <Input name="directory" />
    </FormField>
  </FieldGroup>

  <Button type="submit" variant="primary">
    Save project
  </Button>
</Form>
```

A field group can also be disabled as a whole.

```tsx
<FieldGroup disabled={saving}>
  {/* Form fields and controls */}
</FieldGroup>
```

This is particularly useful while saving data or performing operations that temporarily prevent users from modifying a form.

## Selection controls

The library includes several components for selecting values and modifying application preferences.

| Component | Purpose |
| --- | --- |
| `Checkbox` | Independent boolean selection. |
| `Switch` | On/off application preference. |
| `Toggle` | Two-state button. |
| `RadioGroup` | Selection from mutually exclusive options. |
| `SegmentedControl` | Compact selection between a small number of options. |
| `Select` | Selection from a native dropdown menu. |
| `Combobox` | Editable input with suggested values. |
| `Slider` | Numeric selection within a defined range. |

Select pickers and dropdown menus open upward when their trigger is within 50 pixels of the bottom of the window. Supply an accessible label even when a compact toolbar displays only the selected value.

These components use controlled React state. Unlike the text input components, their `onChange` handlers receive the selected value directly rather than a native change event.

```tsx
const [showLogs, setShowLogs] = useState(true);

<Switch
  label="Show session log"
  checked={showLogs}
  onChange={setShowLogs}
/>
```

Selection components such as `Select`, `RadioGroup` and `SegmentedControl` share a common option structure.

```tsx
const options = [
  { value: "local", label: "Local inference" },
  { value: "remote", label: "Remote inference" },
];

const [provider, setProvider] = useState("local");

<SegmentedControl
  label="Inference provider"
  options={options}
  value={provider}
  onChange={setProvider}
/>
```

We can change the presentation of the selection control without changing the underlying state or application logic.

## Buttons and actions

The `Button` component supports four variants, allowing us to establish a clear hierarchy between application actions.

| Variant | Purpose |
| --- | --- |
| `default` | Standard application actions. |
| `primary` | The principal action in a form or interface. |
| `quiet` | Secondary actions with less visual emphasis. |
| `danger` | Destructive operations. |

```tsx
<Row justify="end" gap="sm">
  <Button variant="danger" onClick={deletePost}>
    Delete
  </Button>

  <Spacer />

  <Button variant="quiet" onClick={cancel}>
    Cancel
  </Button>

  <Button variant="primary" type="submit">
    Save
  </Button>
</Row>
```

Buttons also support a `loading` property, which displays a progress indicator and prevents further interaction while an operation is running.

```tsx
<Button
  type="submit"
  variant="primary"
  loading={saving}
>
  Save changes
</Button>
```

The `IconButton` component provides a more compact alternative for toolbars, navigation and contextual actions. Each icon button requires a label, which provides an accessible name and tooltip.

```tsx
<IconButton
  icon="trash"
  label="Delete document"
  onClick={deleteDocument}
/>
```

Related buttons can also be grouped using `ButtonGroup`.

## Managing form state

More interactive forms can use standard React state to manage their values, perform validation and respond to changes before submission.

The [Blog example](https://github.com/DeskMVC/core/tree/main/examples/blog) uses a shared `PostForm` component for creating and editing Markdown posts.

The form initializes its state from an existing post when one is provided.

```typescript
const [title, setTitle] = useState(post?.title ?? "");
const [markdown, setMarkdown] = useState(post?.markdown ?? "");
const [busy, setBusy] = useState(false);
const [error, setError] = useState("");
```

The form fields are connected directly to these state variables.

```tsx
<FormField label="Title">
  <Input
    value={title}
    onChange={event => setTitle(event.target.value)}
    required
  />
</FormField>

<FormField label="Markdown">
  <Textarea
    rows={12}
    value={markdown}
    onChange={event => setMarkdown(event.target.value)}
  />
</FormField>
```

This is ordinary React form development. DeskMVC does not impose a particular approach to managing form state.

## Submitting data to controllers

Forms in a DeskMVC application typically submit data to controller actions using `requestJson()`.

The Blog example uses a shared submission function to handle creating, editing and deleting posts.

```typescript
async function submit(path: string, body?: object) {
  setBusy(true);
  setError("");

  try {
    await requestJson(path, body);
    navigate("/posts");
  } catch {
    setError("Could not update the post. Try again.");
    setBusy(false);
  }
}
```

When the user saves a post, the form determines which controller action to call.

```typescript
function save() {
  if (busy || !title.trim()) return;

  const path = post
    ? `/posts/edit?id=${post.id}`
    : "/posts/create";

  void submit(path, { title, markdown });
}
```

The controller receives the submitted data, delegates the operation to the model and returns a JSON response.

All communication takes place locally through Electron IPC. There is no HTTP form submission or separate web server involved.

## Validation and feedback

Forms can combine native input validation, React state and validation performed by models and controllers.

Native validation handles basic requirements such as required fields, numeric ranges and input patterns. React can provide immediate feedback as users enter data, while models and controllers enforce business rules and validate data before performing operations.

Individual field errors can be displayed through `FormField`. Errors that apply to the entire form can be displayed using an `Alert`.

The following excerpt from the [PostForm component](https://github.com/DeskMVC/core/blob/main/examples/blog/app/views/post-form.tsx) brings these patterns together.

```tsx
<Form onSubmit={save}>
  <FieldGroup disabled={busy}>
    <FormField label="Title">
      <Input
        value={title}
        onChange={event => setTitle(event.target.value)}
        required
      />
    </FormField>

    <FormField label="Markdown">
      <Textarea
        rows={12}
        value={markdown}
        onChange={event => setMarkdown(event.target.value)}
      />
    </FormField>

    <Row>
      <Button
        type="submit"
        variant="primary"
        loading={busy}
        disabled={!title.trim()}
      >
        Save
      </Button>

      {post && (
        <Button
          variant="danger"
          onClick={() => void submit(`/posts/delete?id=${post.id}`)}
        >
          Delete
        </Button>
      )}
    </Row>
  </FieldGroup>

  {error && <Alert tone="danger">{error}</Alert>}
</Form>
```

The UI library handles the appearance and behavior of the individual controls. React manages the interface state, and the controller and model handle the application operations.

## Developing forms with AI

Forms are a particularly good example of the advantages of developing with an established component library.

A coding agent doesn't need to implement input styling, label positioning, validation message layouts, loading indicators or disabled states. These behaviors are already defined by the library.

Instead, the agent can concentrate on the data the form collects, how that data is validated and what the application does with it.

As forms become more sophisticated, they continue to use the same components and conventions. This helps maintain consistency across an application without introducing additional styling or interaction patterns for every new form.

## Examples

- [**Blog**](https://github.com/DeskMVC/core/tree/main/examples/blog) — shared forms for creating, editing and deleting content.
- [**Todo DB SQLite**](https://github.com/DeskMVC/core/tree/main/examples/todo-db-sqlite) — interactive controls connected to local database operations.
- [**Layouts**](https://github.com/DeskMVC/core/tree/main/examples/layouts) — application settings and persistent user preferences.
- [**UI Workbench**](https://github.com/DeskMVC/core/tree/main/examples/ui-workbench) — interactive previews of form components, controls and their supported properties.
