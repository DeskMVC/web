import { CodeBlock } from '../../components/CodeBlock'
import './themes-and-design-tokens.css'

const palette = [
  { heading: 'Surfaces', colors: [
    ['Background', '#141619', '--ui-bg', 'Primary application background.'],
    ['Surface', '#1a1d21', '--ui-surface', 'Sidebars, panels and supporting interface regions.'],
    ['Raised', '#22262c', '--ui-raised', 'Controls and elevated content.'],
    ['Hover', '#292e36', '--ui-hover', 'Interactive hover states.'],
  ] },
  { heading: 'Text and borders', colors: [
    ['Text', '#e6eaf0', '--ui-text', 'Primary text.'],
    ['Muted', '#a7b0bf', '--ui-muted', 'Secondary text and supporting information.'],
    ['Border', '#373e48', '--ui-border', 'Borders and separators.'],
  ] },
  { heading: 'Accent and semantic colors', colors: [
    ['Accent', '#8bb8ff', '--ui-accent', 'Interactive emphasis and focus indicators.'],
    ['Success', '#81c7a3', '--ui-success', 'Successful operations.'],
    ['Warning', '#efc27b', '--ui-warning', 'Warnings and cautionary information.'],
    ['Danger', '#f1959e', '--ui-danger', 'Errors and destructive operations.'],
  ] },
]

const spaces = [
  { name: 'none', pixels: 0 },
  { name: 'xs', pixels: 4 },
  { name: 'sm', pixels: 8 },
  { name: 'md', pixels: 12 },
  { name: 'lg', pixels: 20 },
  { name: 'xl', pixels: 32 },
]

const controlSizes = [
  { label: 'Small', name: 'sm', height: 25, fontSize: 11 },
  { label: 'Medium', name: 'md', height: 32, fontSize: 13 },
  { label: 'Large', name: 'lg', height: 39, fontSize: 15 },
]

const themeLayout = `import { Theme } from "@deskmvc/ui";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Theme>
      {children}
    </Theme>
  );
}`

const accent = `<Theme accent="#9ad1b7">
  {children}
</Theme>`

const overrides = `@import "@deskmvc/ui/styles.css";

body {
  margin: 0;
}

.ui-theme {
  --ui-bg: #181818;
  --ui-surface: #202020;
  --ui-raised: #282828;
  --ui-hover: #303030;
  --ui-border: #383838;
  --ui-accent: #d4a574;
  --ui-text: #e8e8e8;
  --ui-muted: #a0a0a0;
}`

const spacing = `<Stack gap="xl" padding="lg">
  <Stack gap="sm">
    <Heading level={1}>Workspace</Heading>
    <Text>Manage your projects and resources.</Text>
  </Stack>

  <Grid columns={3} gap="md">
    <ProjectCard />
    <ProjectCard />
    <ProjectCard />
  </Grid>
</Stack>`

const fonts = `.ui-theme {
  --ui-font: "Inter", system-ui, sans-serif;
  --ui-mono: "JetBrains Mono", monospace;
}`

const density = `<Row align="center" gap="sm">
  <Button size="sm">Refresh</Button>
  <Button size="md">Save</Button>
  <Button size="lg" variant="primary">Publish</Button>
</Row>`

const corners = `.ui-theme {
  --ui-radius: 2px;
  --ui-radius-sm: 0;
}`

const customComponent = `.document-preview {
  background: var(--ui-surface);
  color: var(--ui-text);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius);
  padding: var(--ui-space-lg);
  font-family: var(--ui-font);
}

.document-preview-meta {
  color: var(--ui-muted);
  margin-top: var(--ui-space-sm);
}`

function TokenTable({ headings, rows }: { headings: string[]; rows: string[][] }) {
  return <table>
    <thead>
      <tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr>
    </thead>
    <tbody>
      {rows.map(([token, ...values]) => <tr key={token}>
        <th scope="row"><code>{token}</code></th>
        {values.map((value, index) => <td key={headings[index + 1]}>{value}</td>)}
      </tr>)}
    </tbody>
  </table>
}

export function ThemesAndDesignTokens() {
  return <>
    <p>
      The DeskMVC UI library uses a centralized design system to maintain visual consistency across
      applications. Colors, typography, spacing, border radii and control sizes are defined through
      CSS custom properties shared by the entire component library.
    </p>
    <p>
      DeskMVC provides a neutral dark theme by default, inspired by modern desktop development
      environments. Applications can customize this theme without modifying the underlying components.
    </p>

    <h2>The Theme component</h2>
    <p>
      The <code>Theme</code> component establishes the visual environment for an application. All UI
      component styles are scoped to this component, allowing the library to coexist with custom
      components and third-party React libraries.
    </p>
    <p>In a typical DeskMVC application, we define the theme in <code>app/Layout.tsx</code>.</p>
    <CodeBlock code={themeLayout} language="tsx" />
    <p>Every view rendered within this layout inherits the same design tokens and component styles.</p>
    <p>The library's stylesheet should be imported in <code>app/styles.css</code>.</p>
    <CodeBlock code={'@import "@deskmvc/ui/styles.css";'} language="css" />

    <h2>The color palette</h2>
    <p>
      The default palette uses several levels of neutral dark surfaces to establish a visual hierarchy.
      Application workspaces, sidebars, panels, controls and overlays use these shared colors rather
      than defining their own.
    </p>
    {palette.map(({ heading, colors }) => <section key={heading}>
      <h3>{heading}</h3>
      <ul className="token-samples color-samples">
        {colors.map(([label, color]) => <li key={label}>
          <span className="color-swatch" style={{ backgroundColor: color }} aria-hidden="true" />
          <strong>{label}</strong>
          <code>{color}</code>
        </li>)}
      </ul>
    </section>)}
    <TokenTable headings={['Token', 'Purpose']} rows={palette.flatMap(({ colors }) =>
      colors.map(([, , token, purpose]) => [token, purpose]))} />

    <h2>Customizing the accent color</h2>
    <p>
      The simplest way to give an application its own visual identity is to change its accent color.
      The <code>Theme</code> component accepts an <code>accent</code> property.
    </p>
    <CodeBlock code={accent} language="tsx" />
    <p>
      The accent color is inherited by components throughout the application, including links,
      primary actions, selection controls and focus indicators.
    </p>

    <h2>Customizing the theme</h2>
    <p>
      Applications can override the default design tokens in their own stylesheet. Since the UI
      library defines its tokens on the <code>.ui-theme</code> class, we can customize them using
      the same selector after importing the library's stylesheet.
    </p>
    <CodeBlock code={overrides} language="css" />
    <p>
      These changes propagate throughout the application. Buttons, forms, navigation, panels and
      other components automatically use the updated palette.
    </p>
    <p>There is no need to maintain separate styles for each component.</p>

    <h2>Spacing</h2>
    <p>
      The library uses a shared spacing scale for organizing content. Layout primitives expose
      these values through properties such as <code>gap</code> and <code>padding</code>.
    </p>
    <ul className="token-samples spacing-samples">
      {spaces.filter(({ pixels }) => pixels > 0).map(({ name, pixels }) => <li key={name}>
        <code>{name}</code>
        <div className="spacing-sample"><span style={{ width: pixels, height: pixels }} aria-hidden="true" /></div>
        <span>{pixels} px</span>
      </li>)}
    </ul>
    <TokenTable headings={['Token', 'CSS property', 'Default']} rows={spaces.map(({ name, pixels }) =>
      [name, `--ui-space-${name}`, `${pixels} px`])} />
    <p>
      Smaller spacing values are useful for grouping related controls, while larger values establish
      separation between distinct sections of an interface.
    </p>
    <CodeBlock code={spacing} language="tsx" />
    <p>Applications can adjust the spacing scale globally without modifying the layout of individual views.</p>

    <h2>Typography</h2>
    <p>
      The default theme uses system fonts to give applications a familiar desktop appearance.
      Two design tokens define the font families used throughout the library.
    </p>
    <TokenTable headings={['Token', 'Default']} rows={[
      ['--ui-font', 'System sans-serif'],
      ['--ui-mono', 'System monospace'],
    ]} />
    <p>
      The base font size is 13 pixels with a line height of 1.5. Headings establish a compact
      typographic hierarchy suited to desktop interfaces.
    </p>
    <ul className="token-samples typography-samples">
      <li><strong style={{ fontSize: 23 }}>Application heading</strong><span>H1 · 23 px</span></li>
      <li><strong style={{ fontSize: 17 }}>Section heading</strong><span>H2 · 17 px</span></li>
      <li><strong style={{ fontSize: 14 }}>Content heading</strong><span>H3 · 14 px</span></li>
      <li><span>Standard application text</span><span>13 px</span></li>
      <li><span className="typography-muted">Supporting information</span><span>Muted</span></li>
      <li><code>{'const workspace = "local";'}</code><span>Monospace</span></li>
    </ul>
    <p>Custom fonts can be introduced by overriding the font tokens.</p>
    <CodeBlock code={fonts} language="css" />
    <p>The application is responsible for loading any custom fonts it uses.</p>

    <h2>Component density</h2>
    <p>
      Desktop applications often need to present considerably more information than conventional
      websites. The UI library provides three standard control sizes to accommodate different
      interface requirements.
    </p>
    <ul className="token-samples density-samples">
      {controlSizes.map(({ label, height, fontSize }) => <li key={label}>
        <strong>{label}</strong>
        <span className="density-button" style={{ height, fontSize }}>Save changes</span>
        <span className="density-input" style={{ height, fontSize }}>Project name</span>
        <span>{height} px</span>
      </li>)}
    </ul>
    <TokenTable headings={['Size', 'Control height', 'Font size']} rows={controlSizes.map(({ name, height, fontSize }) =>
      [name, `${height} px`, `${fontSize} px`])} />
    <p>
      Small controls are particularly useful in toolbars, inspectors and compact interfaces.
      Medium controls are the default, while large controls provide additional emphasis or space
      where appropriate.
    </p>
    <CodeBlock code={density} language="tsx" />

    <h2>Borders, corners and overlays</h2>
    <p>The default theme uses subtle borders, restrained corner radii and a shared shadow for floating interface elements.</p>
    <TokenTable headings={['Token', 'Default']} rows={[
      ['--ui-radius', '5 px'],
      ['--ui-radius-sm', '3 px'],
      ['--ui-control-height', '32 px'],
      ['--ui-overlay-shadow', '0 9px 30px #080a0d8c'],
    ]} />
    <p>These values establish a consistent appearance across controls, cards, menus, dialogs and other interface elements.</p>
    <p>An application that favors a more angular visual style can adjust its corner radii globally.</p>
    <CodeBlock code={corners} language="css" />

    <h2>Using design tokens in custom components</h2>
    <p>Custom components can participate in the same design system by referencing the library's CSS custom properties.</p>
    <p>Consider a custom document preview component that requires its own styling.</p>
    <CodeBlock code={customComponent} language="css" />
    <p>The component inherits the application's visual language and automatically adapts when the theme changes.</p>
    <p>This is preferable to introducing independent color palettes, spacing scales and typography rules for individual components.</p>

    <h2>Maintaining visual consistency</h2>
    <p>The purpose of a design system is to separate visual decisions from component implementation.</p>
    <p>
      When we want to change the appearance of an application, we can work with a relatively small
      collection of design tokens rather than modifying dozens of individual components.
    </p>
    <p>
      This is particularly important when developing with AI. By instructing coding agents to use
      existing components and design tokens, we reduce the likelihood of introducing inconsistent
      spacing, arbitrary colors and unintended styling changes.
    </p>
    <p>Custom CSS is still available whenever we need it. The objective is to make it the exception rather than the foundation of every view.</p>
    <p>When customizing a theme, remember to check text contrast, focus indicators and interactive states throughout the application.</p>

    <h2>Exploring the design system</h2>
    <p>
      The <a href="https://github.com/DeskMVC/core/tree/main/examples/ui-workbench">UI Workbench</a>{' '}
      includes a <strong>Design tokens</strong> view that provides a reference for the CSS custom
      properties used by the library.
    </p>
    <p>
      Its component previews and application layouts also provide a useful environment for evaluating
      changes to a theme across a wide range of interface patterns.
    </p>
    <p>
      The complete default theme and component styles are defined in the UI library's{' '}
      <a href="https://github.com/DeskMVC/core/blob/main/packages/ui/src/styles.css">stylesheet</a>.
    </p>
  </>
}
