import aiWorkspace from '../../assets/shell-diagrams/ai-workspace.svg?url'
import applicationShell from '../../assets/shell-diagrams/application-shell.svg?url'
import contentEditor from '../../assets/shell-diagrams/content-editor.svg?url'
import dataManager from '../../assets/shell-diagrams/data-manager.svg?url'
import developmentEnvironment from '../../assets/shell-diagrams/development-environment.svg?url'
import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core/tree/main/examples'

const regions = [
  ['titleBar', 'Application title and global controls.'],
  ['menuBar', 'Application menus and commands.'],
  ['activityBar', 'Compact navigation between application sections.'],
  ['primarySidebar', 'Navigation, file explorers and content browsers.'],
  ['secondarySidebar', 'Inspectors, properties and contextual information.'],
  ['tabBar', 'Navigation between documents or views.'],
  ['breadcrumbs', 'Current location within the application.'],
  ['toolbar', 'Controls associated with the workspace.'],
  ['bottomPanel', 'Logs, terminals, output and diagnostics.'],
  ['statusBar', 'Application status and contextual information.'],
  ['children', 'The main workspace content.'],
]

const workspaceLayout = `import {
  ApplicationShell,
  Container,
  NavigationItem,
  NavigationList,
  Sidebar,
  StatusBar,
  Theme,
  TitleBar,
} from "@deskmvc/ui";
import { navigate } from "@deskmvc/mvc";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Theme>
      <ApplicationShell
        layoutKey="workspace"
        titleBar={<TitleBar title="My Workspace" />}
        primarySidebar={
          <Sidebar title="Workspace">
            <NavigationList label="Navigation">
              <NavigationItem onClick={() => navigate("/")}>
                Home
              </NavigationItem>
              <NavigationItem onClick={() => navigate("/settings")}>
                Settings
              </NavigationItem>
            </NavigationList>
          </Sidebar>
        }
        statusBar={<StatusBar>Ready</StatusBar>}
      >
        <Container width="full">{children}</Container>
      </ApplicationShell>
    </Theme>
  );
}`

const layoutPreferences = `<ApplicationShell layoutKey="editor-workspace">
  {children}
</ApplicationShell>`

const sections = `const sections = [
  { label: "Dashboard", path: "/", icon: "grid" },
  { label: "Members", path: "/members", icon: "folder" },
  { label: "Activity", path: "/activity", icon: "terminal" },
] as const;`

const activityBar = `<ActivityBar>
  {sections.map(item => (
    <IconButton
      key={item.path}
      icon={item.icon}
      label={\`Open \${item.label}\`}
      selected={section.path === item.path}
      onClick={() => open(item)}
    />
  ))}
</ActivityBar>`

const commandButton = `<TitleBar title={workspace}>
  <CommandButton onClick={() => setCommands(true)} />
</TitleBar>`

const commandPalette = `<CommandPalette
  items={[...destinations, settingsAction, refreshAction]}
  open={commands}
  onOpenChange={setCommands}
/>`

const inspector = `<Inspector title="Page details">
  <DescriptionList items={[
    { term: "Section", value: section.label },
    { term: "Purpose", value: section.purpose },
  ]} />
</Inspector>`

const logPanel = `<Panel header={<PanelHeader title="Session log" />}>
  <LogViewer entries={log} />
</Panel>`

export function ApplicationShells() {
  return <>
    <p>
      Most desktop applications share a familiar interface: a title bar, navigation, a central
      workspace and a collection of supporting panels. Development environments, content editors
      and data management tools all use variations of this pattern.
    </p>
    <p>
      The <code>ApplicationShell</code> component in <code>@deskmvc/ui</code> provides this structure.
      It manages the arrangement, resizing and visibility of interface regions, allowing us to
      concentrate on the content and functionality of our applications.
    </p>
    <p>
      Each region is optional. An application can start with a title bar and a content area and
      introduce additional regions as it grows.
    </p>

    <h2>The shell structure</h2>
    <p>The application shell supports ten optional regions surrounding the main workspace.</p>
    <figure className="shell-diagram">
      <img
        src={applicationShell}
        alt="Shell regions arranged around the active view, with bars above and below and sidebars on either side."
        width={680}
        height={440}
      />
      <figcaption>The available regions of an ApplicationShell.</figcaption>
    </figure>
    <p>
      Each region accepts a React component through a corresponding prop. The main workspace
      renders the shell's <code>children</code>.
    </p>
    <table>
      <thead>
        <tr>
          <th scope="col">Property</th>
          <th scope="col">Purpose</th>
        </tr>
      </thead>
      <tbody>
        {regions.map(([property, purpose]) => <tr key={property}>
          <th scope="row"><code>{property}</code></th>
          <td>{purpose}</td>
        </tr>)}
      </tbody>
    </table>

    <h2>Creating an application shell</h2>
    <p>
      In a DeskMVC application, we typically define the shell in <code>app/Layout.tsx</code>.
      This allows the surrounding interface to remain mounted as users navigate between views.
    </p>
    <p>The following example creates a simple application shell with a title bar, navigation sidebar and status bar.</p>
    <CodeBlock code={workspaceLayout} language="tsx" />
    <p>The individual views don't need to know anything about the shell. They simply render their content within the workspace.</p>

    <h2>Resizing and collapsing panels</h2>
    <p>
      The primary sidebar, secondary sidebar and bottom panel are independently resizable. Users
      can adjust their dimensions by dragging the separators or using keyboard controls.
    </p>
    <p>
      The shell automatically adds visibility controls to the status bar for each of these regions.
      Users can collapse panels when they need more workspace and restore them when needed.
    </p>
    <p>There is no need to implement panel resizing or visibility management in the application itself.</p>

    <h2>Remembering layout preferences</h2>
    <p>The <code>layoutKey</code> property enables persistent layout preferences.</p>
    <CodeBlock code={layoutPreferences} language="tsx" />
    <p>
      When a layout key is provided, the shell stores panel dimensions and visibility preferences
      in local storage. These preferences are restored when the application is reopened.
    </p>
    <p>
      Applications with multiple shells should assign each shell a distinct layout key so their
      preferences are maintained independently.
    </p>

    <h2>Building navigation</h2>
    <p>
      The UI library provides several complementary ways to navigate an application. An activity
      bar can provide access to major sections, while a sidebar can provide more detailed
      navigation within each section.
    </p>
    <p>
      The <a href="https://github.com/DeskMVC/core/blob/main/examples/layouts/app/Layout.tsx">Layouts example</a>{' '}
      defines its navigation destinations in a single array.
    </p>
    <CodeBlock code={sections} language="typescript" />
    <p>These destinations can be used to populate multiple navigation components.</p>
    <CodeBlock code={activityBar} language="tsx" />
    <p>The same destinations are used in the navigation sidebar, tabs, menus and command palette.</p>
    <p>
      By defining navigation in one place, we can provide multiple ways to access application
      functionality without duplicating the underlying logic.
    </p>
    <p>
      The shell itself is independent of routing. The application determines which destination is
      active and what happens when a user selects it.
    </p>

    <h2>Adding a command palette</h2>
    <p>
      A command palette provides quick access to application navigation and operations without
      requiring users to locate individual controls.
    </p>
    <p>The Layouts example includes a <code>CommandButton</code> in its title bar.</p>
    <CodeBlock code={commandButton} language="tsx" />
    <p>The command palette is rendered alongside the application shell and controlled through React state.</p>
    <CodeBlock code={commandPalette} language="tsx" />
    <p>Commands can navigate to views, invoke application operations or modify interface state.</p>
    <p>
      The same commands can also be exposed through menus and toolbars, allowing users to interact
      with the application in whichever way they prefer.
    </p>

    <h2>Inspectors and contextual panels</h2>
    <p>The secondary sidebar is particularly useful for displaying information about the current selection or active view.</p>
    <p>The Layouts example uses an <code>Inspector</code> to display information about the active application section.</p>
    <CodeBlock code={inspector} language="tsx" />
    <p>An inspector could just as easily contain editable document properties, database record details, model parameters or configuration controls.</p>
    <p>Because the inspector is an ordinary React component, its content can change in response to application state.</p>

    <h2>Output and activity panels</h2>
    <p>
      The bottom panel provides a dedicated region for information that supports the main workspace
      but isn't necessarily part of its primary content.
    </p>
    <p>This is particularly useful in applications that perform background processing, execute commands or interact with AI models.</p>
    <p>The Layouts example uses this region to display a session log.</p>
    <CodeBlock code={logPanel} language="tsx" />
    <p>The application maintains the log entries in React state. The <code>LogViewer</code> component handles their presentation.</p>
    <p>Other applications might use this region for terminal output, processing progress, validation results or debugging information.</p>

    <h2>Composing different application environments</h2>
    <p>
      The application shell is not intended to impose a particular interface on every application.
      Its purpose is to provide a consistent set of building blocks for developing different kinds
      of desktop applications.
    </p>
    <p>A few examples of how these regions might be composed:</p>
    <div className="shell-diagram-grid">
      <section>
        <h3>Data manager</h3>
        <img src={dataManager} alt="A left sidebar beside a data grid with a toolbar above it." width={280} height={175} loading="lazy" />
        <p>Table browser, query toolbar and data grid.</p>
      </section>
      <section>
        <h3>AI workspace</h3>
        <img src={aiWorkspace} alt="Conversation history on the left and a chat with a prompt field on the right." width={280} height={175} loading="lazy" />
        <p>Conversation history, chat interface and prompt input.</p>
      </section>
      <section>
        <h3>Content editor</h3>
        <img src={contentEditor} alt="A document editor between a navigation sidebar and a properties inspector." width={280} height={175} loading="lazy" />
        <p>Document navigation, editor and properties inspector.</p>
      </section>
      <section>
        <h3>Development environment</h3>
        <img src={developmentEnvironment} alt="A file explorer beside a tabbed editor, with terminal output below." width={280} height={175} loading="lazy" />
        <p>File explorer, editor tabs and output panel.</p>
      </section>
    </div>
    <p>
      All four interfaces use the same underlying shell. The differences are in the components we
      choose to populate its regions and the application logic behind them.
    </p>

    <h2>Keeping the shell independent</h2>
    <p>The application shell manages the interface structure, not the application's business logic.</p>
    <p>
      Navigation, shared interface state and application-level controls typically belong in the
      layout. Data management and business operations remain in models and controllers, while
      individual views focus on their own content.
    </p>
    <p>
      This separation makes it possible to substantially change the appearance and organization
      of an application without changing its underlying functionality.
    </p>
    <p>
      It also makes application shells particularly well suited to AI-assisted development. A
      coding agent can assemble a sophisticated desktop interface by composing existing components
      rather than implementing window layouts, panel resizing and navigation infrastructure from scratch.
    </p>

    <h2>Examples</h2>
    <ul>
      <li><strong><a href={`${examplesSource}/layouts`}>Layouts</a></strong> — a complete application shell demonstrating all ten regions, shared navigation, inspectors, session logs and a command palette.</li>
      <li><strong><a href={`${examplesSource}/ui-workbench`}>UI Workbench</a></strong> — interactive component previews and several complete application layouts.</li>
    </ul>
  </>
}
