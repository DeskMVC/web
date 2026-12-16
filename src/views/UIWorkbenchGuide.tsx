import { ExampleSection } from '../components/ExampleSection'

const workbenchFiles = 'https://github.com/DeskMVC/core/blob/main/examples/ui-workbench'

const registryExample = `import registry from "@deskmvc/ui/registry";

// Inside the Workbench view, query is the current search text.
const entries = registry.components
  .filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()))
  .sort((a, b) => a.name.localeCompare(b.name));`

const previewExample = `import * as UI from "@deskmvc/ui";
import type { Preview } from "./previews";

// The Workbench supplies these props from its preview state.
function ButtonPreview(p: Preview) {
  return (
    <UI.Button
      size={p.size}
      variant={p.variant}
      disabled={p.disabled}
      loading={p.loading}
      onClick={() => p.notify("Button pressed")}
    >
      {p.label}
    </UI.Button>
  );
}`

const layoutsExample = `import * as UI from "@deskmvc/ui";

// The individual demo components are defined above this function.
export function ExampleLayouts() {
  return (
    <UI.Tabs label="Example layouts" items={[
      { id: "data", label: "Data management", content: <DataManagement /> },
      { id: "ai", label: "AI workspace", content: <AiWorkspace /> },
      { id: "settings", label: "Settings", content: <Settings /> },
      { id: "files", label: "File manager", content: <FileManager /> },
      { id: "analytics", label: "Analytics", content: <Analytics /> },
    ]} />
  );
}`

export function UIWorkbenchGuide() {
  return <div className="project-guide">
    <ExampleSection title="The component registry" snippet={{ code: registryExample, language: 'typescript' }}>
      <p>
        DeskMVC's UI library includes a{' '}
        <a href={`${workbenchFiles}/app/controllers/index/index.tsx`}>component registry</a> (also available as the <a href="/docs/components">React component reference</a>) that
        provides component names, property definitions, default values and example code.
      </p>
      <p>
        The Workbench uses this registry to generate its navigation, command palette,{' '}
        <strong>Properties</strong> and <strong>Source</strong> tabs. As components are added or updated,
        their metadata and examples can be maintained alongside their implementation.
      </p>
      <p>
        The registry also provides a structured reference for AI-assisted application development.
      </p>
    </ExampleSection>

    <ExampleSection title="Live component previews" snippet={{ code: previewExample, language: 'tsx' }}>
      <p>
        The Workbench lets you explore components interactively and see how their properties affect
        their appearance and behavior. The <strong>Controls</strong> tab allows you to modify properties
        in real time, using the same components available to your application.
      </p>
      <p>
        The following example demonstrates how the Button preview is implemented in the{' '}
        <a href={`${workbenchFiles}/app/views/previews.tsx`}>preview map</a>.
      </p>
    </ExampleSection>

    <ExampleSection title="Application layouts" snippet={{ code: layoutsExample, language: 'tsx' }}>
      <p>
        The Workbench includes five example application layouts that demonstrate how UI components
        can be composed into complete desktop interfaces. These include a project dashboard, chat
        workspace, settings interface, file manager and analytics dashboard.
      </p>
      <p>
        Each example uses local sample data and functional controls, allowing you to explore common
        application patterns and use them as a starting point for your own applications.
      </p>
    </ExampleSection>

    <ExampleSection title="Design tokens">
      <p>
        The DeskMVC UI library uses a shared set of design tokens to maintain visual consistency
        across components. These tokens define the color palette, spacing, typography and border radii.
      </p>
      <p>
        The Design tokens view provides a visual reference for the CSS custom properties used
        throughout the library, including <code>--ui-bg</code> and <code>--ui-accent</code>. Updating
        these values allows you to customize the appearance of an application without modifying
        individual components.
      </p>
    </ExampleSection>
  </div>
}
