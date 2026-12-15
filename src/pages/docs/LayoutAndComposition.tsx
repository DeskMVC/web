import { CodeBlock } from '../../components/CodeBlock'

const examplesSource = 'https://github.com/DeskMVC/core/tree/main/examples'

const settings = `import { Stack, Row, Heading, Text, Button } from "@deskmvc/ui";

export default function Settings() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={1}>Settings</Heading>
        <Text>Manage your workspace preferences.</Text>
      </Stack>

      <Row gap="sm" justify="end">
        <Button variant="quiet">Cancel</Button>
        <Button>Save settings</Button>
      </Row>
    </Stack>
  );
}`

const preferences = `import { Container, Stack, Section, Text } from "@deskmvc/ui";

export default function Preferences() {
  return (
    <Container width="reading">
      <Stack gap="xl">
        <Section title="General">
          <Text>Manage your application preferences.</Text>
        </Section>

        <Section title="Workspace">
          <Text>Configure your local workspace.</Text>
        </Section>
      </Stack>
    </Container>
  );
}`

const dashboard = `import { Container, Grid, Card, Text } from "@deskmvc/ui";

export default function Dashboard() {
  return (
    <Container>
      <Grid columns={3} gap="lg">
        <Card title="Projects">
          <Text>12 active projects</Text>
        </Card>

        <Card title="Documents">
          <Text>248 documents</Text>
        </Card>

        <Card title="Tasks">
          <Text>8 pending tasks</Text>
        </Card>
      </Grid>
    </Container>
  );
}`

const toolbar = `import { Row, Heading, Spacer, Button } from "@deskmvc/ui";

<Row align="center">
  <Heading level={2}>Projects</Heading>
  <Spacer />
  <Button variant="quiet">Refresh</Button>
  <Button>New project</Button>
</Row>`

const divider = `<Stack gap="lg">
  <GeneralSettings />
  <Divider />
  <WorkspaceSettings />
</Stack>`

const scrollArea = `import { ScrollArea, Stack, Text } from "@deskmvc/ui";

<ScrollArea label="Search results">
  <Stack gap="sm">
    {results.map(result => (
      <Text key={result.id}>{result.title}</Text>
    ))}
  </Stack>
</ScrollArea>`

const editor = `import { SplitPane, ScrollArea } from "@deskmvc/ui";

export default function Editor() {
  return (
    <SplitPane
      orientation="horizontal"
      initial={60}
      first={<DocumentEditor />}
      second={
        <ScrollArea label="Document preview">
          <DocumentPreview />
        </ScrollArea>
      }
    />
  );
}`

const controlledPane = `const [position, setPosition] = useState(60);

<SplitPane
  first={<DocumentEditor />}
  second={<DocumentPreview />}
  value={position}
  onResize={setPosition}
/>`

const documents = `<Stack grow gap="lg">
  <Row align="center">
    <Heading level={1}>Documents</Heading>
    <Spacer />
    <Button>New document</Button>
  </Row>

  <Divider />

  <SplitPane
    initial={30}
    first={<DocumentList />}
    second={<DocumentEditor />}
  />
</Stack>`

const layoutProperties = [
  ['gap', 'Space between child components.'],
  ['padding', 'Space inside the layout container.'],
  ['align', 'Alignment along the cross axis.'],
  ['justify', 'Distribution along the primary axis.'],
  ['grow', 'Allows the container to occupy available space.'],
  ['overflow', 'Controls how overflowing content is handled.'],
]

const spacingTokens = [
  ['none', '0 px'],
  ['xs', '4 px'],
  ['sm', '8 px'],
  ['md', '12 px'],
  ['lg', '20 px'],
  ['xl', '32 px'],
]

const layoutComponents = [
  ['Box', 'Generic padded container.'],
  ['Stack', 'Vertical grouping of related content.'],
  ['Row', 'Horizontal arrangement with optional wrapping.'],
  ['Column', 'Vertical layout region.'],
  ['Grid', 'Adaptive, equal-width columns.'],
  ['Container', 'Padded content area with a predefined width.'],
  ['Section', 'Titled group of related content.'],
  ['Spacer', 'Flexible space between components.'],
  ['Divider', 'Horizontal or vertical separator.'],
  ['ScrollArea', 'Independently scrollable content region.'],
  ['SplitPane', 'Resizable two-pane layout.'],
]

function ReferenceTable({ headings, rows }: {
  headings: [string, string]
  rows: string[][]
}) {
  return <table>
    <thead>
      <tr>
        <th scope="col">{headings[0]}</th>
        <th scope="col">{headings[1]}</th>
      </tr>
    </thead>
    <tbody>
      {rows.map(([name, description]) => <tr key={name}>
        <th scope="row"><code>{name}</code></th>
        <td>{description}</td>
      </tr>)}
    </tbody>
  </table>
}

export function LayoutAndComposition() {
  return <>
    <p>
      The DeskMVC UI library provides a small collection of layout primitives for organizing application
      interfaces. These components handle spacing, alignment, sizing and overflow, allowing us to
      compose sophisticated layouts without writing custom CSS.
    </p>
    <p>
      Layout components share a common set of properties and use the library's design tokens to
      maintain consistent spacing throughout an application.
    </p>

    <h2>Organizing content</h2>
    <p>
      <code>Stack</code>, <code>Row</code> and <code>Column</code> are the fundamental building blocks of
      an interface. They arrange components vertically or horizontally, with consistent spacing and alignment.
    </p>
    <p>
      A simple settings interface might use a <code>Stack</code> to organize its content and a{' '}
      <code>Row</code> to group related controls.
    </p>
    <CodeBlock code={settings} language="tsx" />
    <p>
      Layout components can be nested to create increasingly sophisticated interfaces. Each component
      is responsible for organizing its immediate children.
    </p>
    <p>
      <code>Stack</code> and <code>Column</code> have the same underlying implementation. By convention,
      we can use <code>Stack</code> to group related content and <code>Column</code> to define larger
      vertical regions of an interface.
    </p>

    <h2>Spacing and alignment</h2>
    <p>Layout primitives share a common set of properties for controlling the arrangement of their children.</p>
    <ReferenceTable headings={['Property', 'Description']} rows={layoutProperties} />
    <p>Spacing and padding use named design tokens rather than arbitrary pixel values.</p>
    <ReferenceTable headings={['Token', 'Default value']} rows={spacingTokens} />
    <p>
      Using these values consistently allows us to establish a visual hierarchy across an application.
      Related controls might use <code>sm</code> spacing, while distinct sections of content use{' '}
      <code>lg</code> or <code>xl</code>.
    </p>

    <h2>Containers and sections</h2>
    <p>
      The <code>Container</code> component provides a padded content area with a predefined maximum
      width. It is particularly useful for organizing the main content of a view.
    </p>
    <p>Three widths are available:</p>
    <ul>
      <li><code>reading</code> — forms, articles and other focused content.</li>
      <li><code>wide</code> — general application content.</li>
      <li><code>full</code> — content that occupies the available width.</li>
    </ul>
    <p>The <code>Section</code> component groups related content under an optional heading.</p>
    <CodeBlock code={preferences} language="tsx" />
    <p>
      For smaller regions that don't require a predefined content width, <code>Box</code> provides a
      generic container with token-based padding.
    </p>

    <h2>Grid layouts</h2>
    <p>
      The <code>Grid</code> component arranges content into equal-width columns. It supports between
      one and four columns and reduces the number of columns when the available space becomes constrained.
    </p>
    <p>Grids are particularly useful for dashboards, project browsers and collections of cards.</p>
    <CodeBlock code={dashboard} language="tsx" />
    <p>
      Unlike a fixed desktop interface, a grid can adapt as the user resizes the application window
      or adjusts the surrounding panels.
    </p>

    <h2>Flexible space and separators</h2>
    <p>
      <code>Spacer</code> occupies available space within a row or stack, allowing us to separate groups
      of components without specifying their positions.
    </p>
    <p>This is particularly useful when composing toolbars and section headers.</p>
    <CodeBlock code={toolbar} language="tsx" />
    <p>The <code>Divider</code> component provides a horizontal or vertical separator between groups of content.</p>
    <CodeBlock code={divider} language="tsx" />

    <h2>Scrollable regions</h2>
    <p>
      Desktop applications frequently contain multiple regions that need to scroll independently.
      A file browser, document editor and inspector might each have considerably more content
      than can fit within the application window.
    </p>
    <p>The <code>ScrollArea</code> component provides an independently scrollable, keyboard-focusable region.</p>
    <CodeBlock code={scrollArea} language="tsx" />
    <p>
      This allows us to manage scrolling within individual regions rather than treating the entire
      application as a single scrollable page.
    </p>

    <h2>Resizable layouts</h2>
    <p>
      The <code>SplitPane</code> component divides a region into two independently sized panes.
      Users can resize the panes by dragging the separator or using their keyboard.
    </p>
    <p>
      Split panes are particularly useful for editors, file managers, data exploration tools and
      interfaces that combine content with a preview.
    </p>
    <CodeBlock code={editor} language="tsx" />
    <p>
      The <code>initial</code> property defines the percentage of available space occupied by the
      first pane. Horizontal splits arrange panes side by side, while vertical splits arrange them
      above and below one another.
    </p>
    <p>
      Split panes can also be controlled through React state using the <code>value</code> and{' '}
      <code>onResize</code> properties. This allows applications to manage and persist their own layout preferences.
    </p>
    <CodeBlock code={controlledPane} language="tsx" />

    <h2>Composing complete interfaces</h2>
    <p>
      The real value of layout primitives becomes apparent when we combine them. A sophisticated
      interface can be broken down into a relatively small hierarchy of containers, rows, stacks,
      grids and split panes.
    </p>
    <p>Consider a document management application:</p>
    <CodeBlock code={documents} language="tsx" />
    <p>Each region can be developed independently without requiring changes to the surrounding layout.</p>
    <p>
      This is particularly valuable when developing with AI. Rather than generating and maintaining
      complex CSS rules, coding agents can describe the structure of an interface through a predictable
      hierarchy of layout components.
    </p>

    <h2>Layout component reference</h2>
    <ReferenceTable headings={['Component', 'Purpose']} rows={layoutComponents} />

    <h2>Examples</h2>
    <p>
      The <a href={`${examplesSource}/ui-workbench`}>UI Workbench</a> provides interactive examples of
      every layout primitive, along with complete application interfaces that demonstrate how they
      work together.
    </p>
    <p>
      The <a href={`${examplesSource}/layouts`}>Layouts example</a> demonstrates how these principles
      extend to complete desktop application shells, which we'll explore in the next section.
    </p>
  </>
}
