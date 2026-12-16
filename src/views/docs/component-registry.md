The DeskMVC UI library includes a machine-readable registry describing its components, properties, default values and composition rules. It provides a structured reference for developers, coding agents and tools that work with the library.

Rather than maintaining a separate set of component definitions, DeskMVC generates the registry directly from its TypeScript source code. As the library evolves, the registry can be regenerated to reflect changes to component interfaces and their usage examples.

The [React component reference](/docs/components) renders this registry as browsable pages with Workbench excerpts and related Electron examples.

## Accessing the registry

The registry is available through `@deskmvc/ui/registry`.

```typescript
import registry from "@deskmvc/ui/registry";

console.log(registry.components);
```

The registry is a JSON document containing a schema version, package name and collection of component definitions.

Because it is structured data rather than a collection of documentation pages, it can be used programmatically to build component browsers, documentation tools, interface generators and other development utilities.

## Component definitions

Each component in the registry includes the information needed to understand its purpose and how it should be used.

| Property | Description |
| --- | --- |
| `name` | The exported component name. |
| `category` | The group to which the component belongs. |
| `description` | A description of the component's purpose. |
| `properties` | The component's React prop definitions. |
| `composition` | Instructions for using the component with other components. |
| `example` | Source code from the component's Workbench preview. |

For example, we can retrieve the definition of the `SplitPane` component.

```typescript
const component = registry.components.find(
  component => component.name === "SplitPane"
);

console.log(component?.description);
console.log(component?.properties);
console.log(component?.composition);
```

The composition instructions explain that `SplitPane` uses the `first` and `second` properties for its pane content, and that controlled sizing is handled through `value` and `onResize`.

This provides information that would be difficult to communicate through TypeScript interfaces alone.

## Property definitions

Each component property is described individually, including its TypeScript type, whether it is required, its default value and its allowed values where these can be determined.

The following property definition is taken from the `Box` component's registry entry.

```json
{
  "name": "padding",
  "type": "Space | undefined",
  "required": false,
  "allowedValues": [
    "none",
    "xs",
    "sm",
    "md",
    "lg",
    "xl"
  ],
  "default": null
}
```

This tells us that `padding` is optional and accepts one of six predefined spacing tokens.

The registry preserves TypeScript type information while also providing explicit allowed values for properties defined using literal types. Default values are recorded as source expressions where available.

This makes it possible to generate property editors, validate supported values and provide coding agents with precise component interfaces.

## Generating the registry

The registry is generated using the TypeScript compiler API. The [registry generator](https://github.com/DeskMVC/core/blob/main/packages/ui/scripts/registry.mjs) examines the exported components, extracts their property definitions and documentation comments, and associates each component with its Workbench preview.

From the framework's development workspace, the registry can be regenerated using:

```bash
pnpm --filter @deskmvc/ui run registry
```

The generator also enforces several requirements:

- Every component must have a description.
- Every component must have a corresponding Workbench preview.
- Every Workbench preview must correspond to an existing component.

This helps keep the implementation, documentation and examples synchronized as the library grows.

The generated `registry.json` file is included in the published UI package. Applications consuming the library do not need to run the generator themselves.

## Building tools with the registry

The [UI Workbench](https://github.com/DeskMVC/core/tree/main/examples/ui-workbench) is a practical example of an application built around the component registry.

Rather than maintaining its own list of components, the Workbench uses the registry to populate its navigation, search interface and command palette.

The following example retrieves components belonging to the Layout category.

```typescript
import registry from "@deskmvc/ui/registry";

const components = registry.components
  .filter(component => component.category === "Layout")
  .sort((a, b) => a.name.localeCompare(b.name));
```

We can then use these definitions to populate a navigation list.

```tsx
<NavigationList label="Layout components">
  {components.map(component => (
    <NavigationItem
      key={component.name}
      selected={selected === component.name}
      onClick={() => setSelected(component.name)}
    >
      {component.name}
    </NavigationItem>
  ))}
</NavigationList>
```

The Workbench uses the same registry to determine which interactive controls to display for each component and to populate its **Properties** and **Source** tabs.

The live previews themselves are implemented as React components in the [preview map](https://github.com/DeskMVC/core/blob/main/examples/ui-workbench/app/views/previews.tsx). The registry describes these previews and includes their source code, but does not execute them.

This distinction allows us to use the registry independently of the Workbench or any particular rendering environment.

## Developing with AI

One of the primary motivations behind the component registry is to make UI generation more deterministic.

A coding agent working with a conventional React library often needs to search documentation, examine source code and infer how individual components are intended to work together.

The registry provides much of this information in a single, structured resource.

An agent developing a document management application, for example, can identify the components it needs, examine their supported properties and understand how they should be composed before generating any code.

The [AI generation guide](https://github.com/DeskMVC/core/blob/main/packages/ui/AI.md) complements the registry with instructions for common application patterns.

| Application requirement | Component composition |
| --- | --- |
| Browse and select records | `SearchInput` + `DataGrid` + `Inspector` |
| Edit application settings | `Form` + `FieldGroup` + `FormField` |
| Browse and edit files | `SplitPane` + `FileExplorer` + `CodeEditor` |
| Build an AI conversation interface | `Chat` + `PromptInput` |
| Present application metrics | `Grid` + `Card` + `Stat` + `Progress` |
| Confirm a destructive operation | `AlertDialog` |

Rather than generating new implementations of these interface patterns, agents can compose existing components with known interfaces and established behavior.

The objective is not simply to generate interfaces faster. It is to generate interfaces that remain consistent and maintainable as applications evolve.

## A foundation for development tools

The registry is intentionally independent of any particular coding agent or development environment.

While the Workbench demonstrates its use as an interactive component reference, the same information could be used to build visual interface editors, automated documentation, component selection tools and application generators.

As the UI library grows, these tools can take advantage of new components without maintaining separate definitions of the library.

## Resources

- [**Component registry**](https://github.com/DeskMVC/core/blob/main/packages/ui/registry.json) — the complete machine-readable component reference.
- [**Registry generator**](https://github.com/DeskMVC/core/blob/main/packages/ui/scripts/registry.mjs) — the TypeScript-based generation script.
- [**AI generation guide**](https://github.com/DeskMVC/core/blob/main/packages/ui/AI.md) — conventions and composition patterns for coding agents.
- [**UI Workbench**](https://github.com/DeskMVC/core/tree/main/examples/ui-workbench) — a working application demonstrating the registry in use.
