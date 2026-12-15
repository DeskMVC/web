import { ExampleSection } from '../components/ExampleSection'

const workspaceExample = `import { createWorkspace } from "@deskmvc/workspace";
import { resolveWorkspaceRoot } from "@deskmvc/workspace/settings";

const workspace = await createWorkspace(
  resolveWorkspaceRoot(projectRoot, "./notes")
);

await workspace.writeFile("hello.md", "# Hello, DeskMVC!");`

const modelExample = `export async function listNotes() {
  const workspace = await getDefaultWorkspace();
  const notes = [];
  for (const file of await workspace.readdir("notes")) {
    const id = file.slice(0, -3);
    if (file.endsWith(".md") && noteId.test(id) && (await workspace.stat(\`notes/\${file}\`)).isFile()) {
      notes.push(await readNote(id));
    }
  }
  return notes.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

async function readNote(id: string): Promise<Note> {
  const workspace = await getDefaultWorkspace();
  const text = await workspace.readText(\`notes/\${id}.md\`);
  const header = frontMatter.exec(text);
  if (!header) throw new Error(\`Invalid note front matter in \${id}.md\`);
  return { id, date: header[1], markdown: text.slice(header[0].length) };
}

export async function saveNote(id: unknown, markdown: unknown) {`

const controllerExample = `import type { Request, Response } from "@deskmvc/mvc";
import { listNotes, saveNote } from "../../models/notes.ts";

export default class IndexController {
  async indexAction(_req: Request, res: Response) {
    res.send({ notes: await listNotes() });
  }

  async saveAction(req: Request, res: Response) {
    if (!req.body || typeof req.body !== "object" || !("markdown" in req.body)) {
      throw new Error("Expected a note.");
    }
    const id = "id" in req.body ? req.body.id : undefined;
    res.json({ note: await saveNote(id, req.body.markdown) });
  }
}`

const viewExample = `// Additional imports for editor state and saving are omitted.
import {
  Alert, AlertDialog, ApplicationShell, Button, Container, Form, FormField, NavigationItem,
  NavigationList, Row, Sidebar, Spacer, StatusBar, Textarea, Theme, TitleBar,
} from "@deskmvc/ui";
import type { Note } from "../../models/notes.ts";

export default function Notes({ notes: initialNotes }: { notes: Note[] }) {
  // Editor state, the note title helper, and event handlers are omitted here.

  return (
    <Theme>
      <ApplicationShell
        layoutKey="notes-workspace"
        titleBar={<TitleBar title="Notes" />}
        primarySidebar={
          <Sidebar label="Notes">
            <Button size="sm" disabled={saving} onClick={() => select()}>New note</Button>
            <NavigationList label="Saved notes">
              {notes.map(note => (
                <NavigationItem key={note.id} icon="file" disabled={saving} selected={selected?.id === note.id}
                  onClick={() => { if (selected?.id !== note.id) select(note); }}>
                  {title(note.markdown)}
                </NavigationItem>
              ))}
            </NavigationList>
          </Sidebar>
        }
        statusBar={<StatusBar>{feedback}</StatusBar>}
      >
        <Container width="full">
          <Form label="Note editor" onSubmit={save}>
            {/* Editor fields and save controls omitted. */}
          </Form>
        </Container>
      </ApplicationShell>
    </Theme>
  );
}`

export function NotesWorkspaceGuide() {
  return <div className="project-guide">
    <ExampleSection title="The workspace plugin" snippet={{ code: workspaceExample, language: 'typescript' }}>
      <p>
        The Notes app uses one of our core plugins, Workspace, which gives your application a safe place
        to read and write files on the local filesystem. The plugin restricts file access to the folder
        you specify.
      </p>
    </ExampleSection>
    <ExampleSection title="The Notes model" snippet={{ code: modelExample, language: 'typescript' }}>
      <p>
        The model exposes a simple functional API for creating, reading, updating and deleting notes.
        These functions use the workspace plugin to store notes as Markdown files rather than records in a database.
      </p>
    </ExampleSection>
    <ExampleSection title="The Notes controller" snippet={{ code: controllerExample, language: 'typescript' }}>
      <p>
        The index action renders the application’s main view. It retrieves the existing notes from
        the model and passes them to the React view using <code>res.send()</code>.
      </p>
      <p>
        The save action works as an API endpoint. It accepts a note from the view, validates the request
        and saves the note through the model. The action returns the saved note as JSON using <code>res.json()</code>,
        allowing the React view to update its state directly without rendering a new view.
      </p>
    </ExampleSection>
    <ExampleSection title="The Notes view" snippet={{ code: viewExample, language: 'tsx' }}>
      <p>
        The Notes app uses <code>ApplicationShell</code> from DeskMVC’s core UI package. The shell
        provides a standard desktop application layout with a sidebar, main content area and status bar.
        You can use these components or build your own interface entirely in React.
      </p>
      <p>
        The Notes view uses the sidebar to manage and navigate notes, the main content area to edit
        them and the status bar to display save feedback.
      </p>
    </ExampleSection>
  </div>
}
