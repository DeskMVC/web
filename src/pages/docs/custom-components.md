DeskMVC views are ordinary React components. While the UI library provides a comprehensive set of components for building desktop interfaces, applications are not limited to the components provided by the framework.

You can create your own components, use third-party React libraries, write custom CSS or develop an entirely different design system. DeskMVC does not impose any restrictions on how you build your user interface.

The UI library is intended to provide a foundation for application development, not define its limits.

## Creating custom components

Creating a component in DeskMVC is no different from creating a component in any other React application. Components can use props, state, hooks, context and any other standard React features.

By convention, we keep reusable application components in `app/components`, separate from the views associated with individual controller actions.

```text
app/
  components/
    ProjectCard.tsx
    ProjectList.tsx
    ProjectEditor.tsx
  controllers/
    projects/
      projects.controller.ts
      index.tsx
      edit.tsx
  models/
    projects.ts
  Layout.tsx
  styles.css
```

This is an organizational convention, not a framework requirement. Components that are specific to a particular view can also be defined alongside that view.

For example, we might create a reusable component for displaying a project.

```tsx
type ProjectCardProps = {
  name: string;
  description: string;
  onOpen: () => void;
};

export default function ProjectCard({
  name,
  description,
  onOpen,
}: ProjectCardProps) {
  return (
    <article className="project-card">
      <h2>{name}</h2>
      <p>{description}</p>
      <button onClick={onOpen}>Open project</button>
    </article>
  );
}
```

The component can be imported into any view or layout. Its appearance can be defined using ordinary CSS, CSS modules or any other styling approach supported by the application's build environment.

## Using third-party components

Existing React component libraries can be used alongside DeskMVC components. This is particularly useful when developing specialized interfaces that require functionality such as interactive charts, maps, rich text editors or data visualization.

Install the library using your package manager and import its components as you would in any React application.

Third-party components run in Electron's renderer process. Libraries that require direct access to Node.js or local system resources should be integrated through models and controller actions instead.

## Extending core UI components

One of the simplest ways to create custom components is to compose or extend the components provided by `@deskmvc/ui`. This allows us to introduce application-specific functionality while retaining the appearance, accessibility and behavior of the underlying components.

For example, rather than implementing a new save button, we can extend the existing `Button` component with application-specific defaults.

```tsx
import { Button } from "@deskmvc/ui";
import type { ComponentProps } from "react";

type SaveButtonProps = ComponentProps<typeof Button>;

export default function SaveButton({
  children = "Save changes",
  ...props
}: SaveButtonProps) {
  return (
    <Button variant="primary" type="submit" {...props}>
      {children}
    </Button>
  );
}
```

Using React's `ComponentProps` type allows our custom component to inherit the properties of the underlying component without redefining its interface.

We can now use `SaveButton` throughout the application.

```tsx
<SaveButton loading={saving} disabled={!valid} />
```

The custom component inherits the styling, loading indicator, disabled state and other behavior of the core button.

## Composing application-specific components

More sophisticated components can be developed by combining several core UI components into a single reusable component.

Let's revisit our `ProjectCard` example, this time using the DeskMVC UI library.

```tsx
import {
  Card,
  Stack,
  Row,
  Text,
  Badge,
  Button,
  Spacer,
} from "@deskmvc/ui";

type ProjectCardProps = {
  name: string;
  description: string;
  status: string;
  onOpen: () => void;
};

export default function ProjectCard({
  name,
  description,
  status,
  onOpen,
}: ProjectCardProps) {
  return (
    <Card title={name}>
      <Stack gap="md">
        <Text>{description}</Text>

        <Row align="center">
          <Badge>{status}</Badge>
          <Spacer />
          <Button onClick={onOpen}>Open project</Button>
        </Row>
      </Stack>
    </Card>
  );
}
```

This implementation requires no custom CSS. It inherits the application's theme, spacing, typography and interactive states from the components it contains.

The component also provides a higher-level abstraction that is meaningful within our application. Individual views no longer need to know how a project card is constructed.

```tsx
<Grid columns={3} gap="lg">
  {projects.map(project => (
    <ProjectCard
      key={project.id}
      name={project.name}
      description={project.description}
      status={project.status}
      onOpen={() => navigate(`/projects/edit?id=${project.id}`)}
    />
  ))}
</Grid>
```

If we decide to change the appearance of project cards, we only need to modify the shared component.

## Extending application layouts

Custom components can also encapsulate larger portions of an application interface.

The Blog example defines a reusable [`BlogPage`](https://github.com/DeskMVC/core/blob/main/examples/blog/app/views/blog-page.tsx) component that combines several core UI components into a common page structure.

```tsx
import {
  ApplicationShell,
  Container,
  Heading,
  Stack,
  Theme,
  TitleBar,
} from "@deskmvc/ui";
import type { ReactNode } from "react";

export function BlogPage({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Theme>
      <ApplicationShell
        titleBar={<TitleBar title="Blog">{actions}</TitleBar>}
      >
        <Container width="reading">
          <Stack gap="lg">
            <Heading level={1}>{title}</Heading>
            {children}
          </Stack>
        </Container>
      </ApplicationShell>
    </Theme>
  );
}
```

Individual views can use this component to render their content within a consistent interface.

```tsx
<BlogPage
  title="Recent posts"
  actions={<Button onClick={createPost}>New post</Button>}
>
  <PostList posts={posts} />
</BlogPage>
```

This is the same composition pattern used throughout the UI library, extended to accommodate the specific requirements of an application.

## Styling custom components

When developing custom components that require their own CSS, we can use the existing design tokens to maintain visual consistency with the core UI library.

```css
.project-card {
  padding: var(--ui-space-lg);
  background: var(--ui-bg);
  border: 1px solid var(--ui-accent);
}

.project-card-actions {
  display: flex;
  align-items: center;
  gap: var(--ui-space-sm);
}
```

These custom properties are available to components rendered within the application's `Theme`.

Using design tokens rather than hardcoded values allows custom components to participate in the same design system as the core library.

We recommend keeping custom styles scoped to their respective components and avoiding global overrides of core UI component styles. This reduces unintended side effects when introducing new components or modifying existing ones.

## Establishing an application component library

As an application grows, its collection of custom components becomes an application-specific UI library.

A content management application might include `PostEditor`, `MediaBrowser` and `PublishButton`. A data management application might include `ConnectionForm`, `QueryEditor` and `ResultsTable`.

These components provide a vocabulary for developing the application. They encapsulate recurring interface patterns and allow us to build new views using increasingly high-level components.

This is particularly valuable when developing with AI. Coding agents can reuse application-specific components rather than repeatedly generating similar interfaces. We can also document these components in our application-level AI skills, just as DeskMVC documents its core UI library.

The general approach is simple: use the core components where they meet your requirements, compose them into reusable application components where appropriate, and develop custom implementations whenever you need something different.
