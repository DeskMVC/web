import { CodeBlock } from '../../components/CodeBlock'

const homeView = `import {
  Theme,
  Container,
  Stack,
  Heading,
  Text,
  Button,
} from "@deskmvc/ui";

export default function Home() {
  return (
    <Theme>
      <Container>
        <Stack gap="lg">
          <Heading level={1}>My application</Heading>
          <Text>Welcome to your workspace.</Text>
          <Button>Get started</Button>
        </Stack>
      </Container>
    </Theme>
  );
}`

const groups = [
  ['Layout', 'Containers, stacks, grids, spacing and content organization.'],
  ['Content', 'Typography, Markdown, cards and other content presentation components.'],
  ['Controls', 'Buttons, inputs, forms and selection controls.'],
  ['Shell', 'Application windows, toolbars, sidebars and resizable panels.'],
  ['Navigation', 'Menus, tabs, navigation items and command palettes.'],
  ['Data', 'Tables, data grids and structured data presentation.'],
  ['Workspace', 'Code editors, file explorers, terminals and chat interfaces.'],
  ['Feedback', 'Dialogs, notifications, progress indicators and loading states.'],
]

const projectsView = `import {
  ApplicationShell,
  Card,
  Container,
  Heading,
  Sidebar,
  NavigationItem,
  Stack,
  StatusBar,
  Text,
  Theme,
  TitleBar,
} from "@deskmvc/ui";

export default function Projects() {
  return (
    <Theme>
      <ApplicationShell
        layoutKey="projects"
        titleBar={<TitleBar title="Projects" />}
        primarySidebar={
          <Sidebar title="Browse">
            <NavigationItem selected>Active</NavigationItem>
          </Sidebar>
        }
        statusBar={<StatusBar>Ready</StatusBar>}
      >
        <Container>
          <Stack gap="lg">
            <Heading level={1}>Active projects</Heading>
            <Card title="Desktop">
              <Text>In review</Text>
            </Card>
          </Stack>
        </Container>
      </ApplicationShell>
    </Theme>
  );
}`

const accentExample = `<Theme accent="#9ad1b7">
  {children}
</Theme>`

const spacingExample = `<Stack gap="lg">
  <Heading level={1}>Settings</Heading>
  <Stack gap="sm">
    <Text>Workspace preferences</Text>
    <Button>Save settings</Button>
  </Stack>
</Stack>`

export function UILibrary() {
  return <>
    <p>
      DeskMVC includes a comprehensive React component library designed specifically for desktop
      applications. Inspired by modern development environments, it provides a consistent visual
      language for building everything from simple desktop utilities to sophisticated, multi-pane
      applications.
    </p>
    <p>
      The library is designed around composition. Rather than implementing individual interface
      elements and writing CSS for every view, we can assemble applications using existing components
      that share a common design system.
    </p>
    <p>
      The UI library is available as <code>@deskmvc/ui</code>. It is independent of the MVC framework
      and can also be used in other React applications.
    </p>

    <h2>Using the UI library</h2>
    <p>The DeskMVC project templates already include the UI library. To add it to an existing application, install the package:</p>
    <CodeBlock code="npm install @deskmvc/ui" language="bash" />
    <p>Import the library's stylesheet in <code>app/styles.css</code>.</p>
    <CodeBlock code={'@import "@deskmvc/ui/styles.css";'} language="css" />
    <p>
      Components are rendered within a <code>Theme</code> component, which establishes the design
      tokens and styles used throughout the interface.
    </p>
    <CodeBlock code={homeView} language="tsx" />
    <p>
      In a typical DeskMVC application, <code>Theme</code> is defined in the application layout
      rather than in individual views. This allows every view to inherit the same visual environment.
    </p>

    <h2>Exploring the components</h2>
    <p>Find each component’s props and usage in the <a href="/docs/components">React component reference</a>. The library is organized into eight groups.</p>
    <table>
      <thead>
        <tr>
          <th scope="col">Group</th>
          <th scope="col">Purpose</th>
        </tr>
      </thead>
      <tbody>
        {groups.map(([group, purpose]) => <tr key={group}>
          <td>{group}</td>
          <td>{purpose}</td>
        </tr>)}
      </tbody>
    </table>
    <p>
      These components are designed to work together, with consistent naming conventions, property
      definitions, spacing and interactive behavior.
    </p>

    <h2>Building desktop interfaces</h2>
    <p>
      The library includes an <code>ApplicationShell</code> component that provides the foundation
      for a complete desktop application interface.
    </p>
    <p>
      The following example creates a project management interface with a title bar, navigation
      sidebar, content area and status bar.
    </p>
    <CodeBlock code={projectsView} language="tsx" />
    <p>
      Each region of the application shell is optional. Applications can start with a simple content
      area and introduce navigation, toolbars, inspectors and additional panels as they grow.
    </p>
    <p>Resizable panels, keyboard interactions and persistent layout preferences are handled by the library.</p>

    <h2>Connecting components to application logic</h2>
    <p>The UI library is concerned with presentation and interaction, not application logic.</p>
    <p>
      A file explorer displays files and exposes callbacks for interacting with them. A terminal
      displays output and accepts commands. A chat interface presents messages and provides controls
      for composing new ones.
    </p>
    <p>
      The components themselves do not read files, execute commands or communicate with AI models.
      These operations are implemented by the application.
    </p>
    <p>
      In DeskMVC, we connect these components to controller actions and models using the same patterns
      covered in the application development documentation.
    </p>
    <p>This separation allows components to be reused across applications with entirely different implementations.</p>

    <h2>Visual consistency</h2>
    <p>All components share a centralized set of design tokens governing colors, typography, spacing, borders and interactive states.</p>
    <p>The library uses a neutral dark theme with a configurable accent color.</p>
    <CodeBlock code={accentExample} language="tsx" />
    <p>Layout components use named spacing values rather than requiring developers to specify individual pixel measurements.</p>
    <CodeBlock code={spacingExample} language="tsx" />
    <p>
      By establishing these conventions at the framework level, applications can maintain a
      consistent appearance as new features and interfaces are introduced.
    </p>

    <h2>Developing with AI</h2>
    <p>One of the primary motivations behind the UI library is to make interface generation more predictable.</p>
    <p>
      When a coding agent generates an interface from scratch, it must make decisions about styling,
      layout, component behavior and interaction. As the application evolves, those decisions can
      become inconsistent and introduce visual regressions.
    </p>
    <p>
      The DeskMVC UI library provides an established vocabulary for generating interfaces. Rather
      than implementing a table, form or application shell from scratch, an agent can compose existing
      components with well-defined properties and behavior.
    </p>
    <p>
      The library includes a machine-readable component registry, usage examples and AI skills that
      provide coding agents with the information they need to work with these components.
    </p>
    <p>
      This reduces the amount of generated code and allows both developers and agents to concentrate
      on application functionality.
    </p>

    <h2>The UI Workbench</h2>
    <p>
      The best way to become familiar with the library is to explore the{' '}
      <a href="https://github.com/DeskMVC/core/tree/main/examples/ui-workbench">UI Workbench</a>.
    </p>
    <p>
      The Workbench provides an interactive reference for the component library, including live
      previews, configurable properties, source code examples and design tokens.
    </p>
    <p>
      It also includes five complete application layouts demonstrating how components can be composed
      into project management tools, chat workspaces, settings interfaces, file managers and analytics
      dashboards.
    </p>
    <p>You can create a copy of the Workbench using the DeskMVC CLI.</p>
    <CodeBlock code="deskmvc new ui-workbench" language="bash" />
    <p>Select <strong>UI Workbench</strong> from the available project templates and follow the instructions to launch the application.</p>
    <p>
      The Workbench is itself a DeskMVC application, making it a useful reference for both the
      individual components and the architecture of a complete desktop interface.
    </p>
  </>
}
