import settingsScreenshot from '../assets/layouts-settings.webp?url'
import { ExampleSection } from '../components/ExampleSection'

const layoutFiles = 'https://github.com/DeskMVC/core/blob/main/examples/layouts'

const appLayoutExample = `import {
  ApplicationShell, Button, CommandButton, CommandPalette, Container, IconButton,
  LogViewer, Panel, PanelHeader, Theme, TitleBar, Toolbar,
} from "@deskmvc/ui";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  // State, navigation handlers, and settings loading are omitted.

  return (
    <Theme>
      <ApplicationShell
        layoutKey="layouts-admin-shell"
        titleBar={<TitleBar title={workspace}><CommandButton onClick={() => setCommands(true)} /></TitleBar>}
        toolbar={<Toolbar>
          <IconButton icon="refresh" label="Refresh current page" onClick={refresh} />
          <Button size="sm" variant="quiet" onClick={settingsAction.onSelect}>Workspace settings</Button>
        </Toolbar>}
        bottomPanel={(settings?.showActivityPanel ?? true) ? (
          <Panel header={<PanelHeader title="Session log" />}><LogViewer entries={log} /></Panel>
        ) : undefined}
      >
        <Container width="full">{children}</Container>
      </ApplicationShell>
      <CommandPalette items={[...destinations, settingsAction, refreshAction]} open={commands} onOpenChange={setCommands} />
    </Theme>
  );
}`

const settingsLayoutExample = `import { navigate } from "@deskmvc/mvc";
import { ApplicationShell, Button, Container, Theme, TitleBar } from "@deskmvc/ui";
import type { ReactNode } from "react";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <Theme>
      <ApplicationShell titleBar={
        <TitleBar title="Settings">
          <Button size="sm" variant="quiet" onClick={() => navigate("/")}>Back to dashboard</Button>
        </TitleBar>
      }>
        <Container width="reading">{children}</Container>
      </ApplicationShell>
    </Theme>
  );
}`

export function LayoutsGuide() {
  return <div className="project-guide">
    <ExampleSection title="The app layout" snippet={{ code: appLayoutExample, language: 'tsx' }}>
      <p>
        DeskMVC supports a shared application layout defined in{' '}
        <a href={`${layoutFiles}/app/Layout.tsx`}><code>app/Layout.tsx</code></a>.
        The layout is a standard React component that wraps the active view. It remains mounted as
        users navigate between views, preserving the state of shared interface components.
      </p>
      <p>
        This example uses the core UI package to build a persistent application shell with navigation,
        resizable panes, a session log and a command palette. The shell also remembers the user's
        layout preferences between sessions.
      </p>
    </ExampleSection>

    <ExampleSection title="The layout cascade" snippet={{ code: settingsLayoutExample, language: 'tsx' }}>
      <p>
        DeskMVC resolves layouts through the application’s directory structure. Each controller
        inherits the nearest layout unless it defines its own.
      </p>
      <p>For the Settings controller, DeskMVC looks for a layout in the following order:</p>
      <ol>
        <li><a href={`${layoutFiles}/app/controllers/settings/Layout.tsx`}><code>app/controllers/settings/Layout.tsx</code></a></li>
        <li><code>app/controllers/Layout.tsx</code></li>
        <li><code>app/Layout.tsx</code></li>
      </ol>
      <p>
        This allows you to define a default application layout, share layouts across groups of
        controllers or create dedicated layouts for individual sections.
      </p>
    </ExampleSection>

    <ExampleSection title="Controller-specific layouts" screenshot={
      <div className="screenshot-frame">
        <img
          className="example-screenshot"
          src={settingsScreenshot}
          width={2000}
          height={1412}
          alt="The Settings layout with a dedicated title bar, a Back to dashboard button, and a centered workspace settings form."
        />
      </div>
    }>
      <p>
        The Settings controller defines its own layout independent of the main application shell.
        It uses a dedicated title bar and a narrower content area to create a focused settings
        interface. Both layouts use components from DeskMVC’s core UI package to maintain a
        consistent visual style.
      </p>
    </ExampleSection>
  </div>
}
