import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core/tree/main/examples'
const layoutSource = 'https://github.com/DeskMVC/core/blob/main/examples/layouts'

const defaultLayout = `import { ApplicationShell, Container, Theme, TitleBar } from "@deskmvc/ui";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Theme>
      <ApplicationShell titleBar={<TitleBar title="My Application" />}>
        <Container>{children}</Container>
      </ApplicationShell>
    </Theme>
  );
}`

const layoutTree = `app/
  Layout.tsx
  controllers/
    index/
      index.controller.ts
      index.tsx
    members/
      members.controller.ts
      index.tsx
    settings/
      settings.controller.ts
      index.tsx
      Layout.tsx`

const settingsLayout = `import { navigate } from "@deskmvc/mvc";
import { ApplicationShell, Button, Container, Theme, TitleBar } from "@deskmvc/ui";
import type { ReactNode } from "react";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <Theme>
      <ApplicationShell titleBar={
        <TitleBar title="Settings">
          <Button size="sm" variant="quiet" onClick={() => navigate("/")}>
            Back to dashboard
          </Button>
        </TitleBar>
      }>
        <Container width="reading">{children}</Container>
      </ApplicationShell>
    </Theme>
  );
}`

const loadSettings = `useEffect(() => {
  let active = true;

  void requestJson<{ settings: Settings }>("/settings/current")
    .then(({ settings }) => {
      if (active) setSettings(settings);
    })
    .catch(() => {
      if (active) setSettingsUnavailable(true);
    });

  return () => { active = false; };
}, []);`

export function ApplicationLayouts() {
  return <>
    <p>
      Layouts provide a shared interface for the views in a DeskMVC application. They are ordinary
      React components that wrap the active view and can contain navigation, toolbars, sidebars,
      status bars and other persistent interface elements.
    </p>
    <p>
      Layouts allow individual views to focus on their own content without having to implement the
      surrounding application interface.
    </p>

    <h2>The application layout</h2>
    <p>
      The default application layout is defined in <code>app/Layout.tsx</code>. It receives the active
      view through the React <code>children</code> prop.
    </p>
    <p>
      The simplest layout might provide a shared title bar and content area using components from{' '}
      <code>@deskmvc/ui</code>.
    </p>
    <CodeBlock code={defaultLayout} language="tsx" />
    <p>
      As users navigate between views that share this layout, the layout remains mounted. This
      allows shared interface components to maintain their state independently of the active view.
    </p>

    <h2>Building an application shell</h2>
    <p>
      The <a href={`${examplesSource}/layouts`}>Layouts example</a> demonstrates a more sophisticated
      desktop interface using the <code>ApplicationShell</code> component from <code>@deskmvc/ui</code>.
    </p>
    <p>
      The <a href={`${layoutSource}/app/Layout.tsx`}>application layout</a> includes a title bar,
      menu bar, activity bar, navigation sidebar, inspector, tabs, breadcrumbs, toolbar, session
      log and command palette.
    </p>
    <p>
      The application shell supports resizable panels and can remember layout preferences between
      sessions using its <code>layoutKey</code> property.
    </p>
    <p>
      Each region of the shell is optional, allowing you to compose an interface suited to your
      application rather than working within a predefined layout.
    </p>

    <h2>Controller-specific layouts</h2>
    <p>
      Individual controllers can define their own layouts by including a <code>Layout.tsx</code> file
      alongside their controller and views.
    </p>
    <CodeBlock code={layoutTree} language="plain" />
    <p>
      DeskMVC uses the controller-specific layout when one is available and falls back to the
      application layout otherwise.
    </p>
    <p>
      This allows different sections of an application to have entirely different interfaces while
      sharing the same underlying architecture.
    </p>
    <p>
      In the Layouts example, Dashboard, Members and Activity share the main application shell.
      Settings uses its own simplified layout with a title bar and a single content area.
    </p>
    <p>
      The following is the <a href={`${layoutSource}/app/controllers/settings/Layout.tsx`}>Settings layout</a>.
    </p>
    <CodeBlock code={settingsLayout} language="tsx" />
    <p>The Settings layout replaces the application layout rather than rendering inside it.</p>

    <h2>Interactive layouts</h2>
    <p>
      Layouts support the same React features as views, including state, hooks and event handlers.
      They can also navigate between views and communicate with controller actions using <code>requestJson()</code>.
    </p>
    <p>The Layouts example retrieves workspace settings when the application layout mounts.</p>
    <CodeBlock code={loadSettings} language="typescript" />
    <p>These settings determine the workspace name and whether the session log is displayed.</p>
    <p>
      This allows layouts to manage shared application functionality independently of the
      controllers and views they contain.
    </p>

    <h2>Organizing your interface</h2>
    <p>
      Layouts are particularly useful for separating application-level interface elements from
      individual views. Navigation, command palettes, session logs and shared toolbars belong in
      layouts, while content and page-specific controls belong in views.
    </p>
    <p>
      Like views, layouts are ordinary React components. You can use the DeskMVC UI library, your
      own components or third-party React libraries.
    </p>

    <h2>Examples</h2>
    <ul>
      <li><strong><a href={`${examplesSource}/layouts`}>Layouts</a></strong> — shared application shells, controller-specific layouts, persistent panel preferences and application settings.</li>
      <li><strong><a href={`${examplesSource}/greeting`}>Greeting</a></strong> — a minimal application layout.</li>
      <li><strong><a href={`${examplesSource}/ui-workbench`}>UI Workbench</a></strong> — desktop interface components and example application layouts.</li>
    </ul>
  </>
}
