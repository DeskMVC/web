export function DevelopingWithAI() {
  return <>
    <p>
      Build an Electron application with an AI coding agent by giving it a working React and TypeScript starter, the relevant package APIs, and a testable feature to implement.
    </p>

    <h2>A framework for generation</h2>
    <p>
      AI coding agents are remarkably good at writing code, but generating an entire application
      from scratch often introduces unnecessary complexity. Without established conventions, agents
      make architectural decisions, introduce dependencies and implement functionality that may
      already exist elsewhere in the application.
    </p>
    <p>
      DeskMVC provides a common architecture for both developers and coding agents. Models,
      controllers and views have clearly defined responsibilities, and the framework handles
      routing, process communication and application infrastructure.
    </p>
    <p>
      This allows agents to concentrate on implementing application functionality rather than
      inventing the architecture behind it.
    </p>

    <h2>AI skills</h2>
    <p>
      DeskMVC includes skills that provide coding agents with instructions, conventions and examples
      for working with the framework.
    </p>
    <p>
      These skills cover application structure, models, controllers, views, layouts and the UI
      component library. They give agents a practical understanding of how DeskMVC applications
      are built and how to extend existing applications consistently.
    </p>

    <h2>Generating interfaces</h2>
    <p>
      The DeskMVC UI library is particularly well suited to AI-assisted development. Its components
      provide established implementations of common desktop interface patterns, from simple form
      controls to complete application layouts.
    </p>
    <p>
      The component registry provides a structured reference containing component descriptions,
      properties, default values and examples.
    </p>
    <p>
      Instead of generating custom CSS and implementing interface behavior from scratch, agents
      can compose existing components. This requires considerably less code and reduces the
      likelihood of visual regressions when making changes to an application.
    </p>

    <h2>Give the agent one workflow to build</h2>
    <ol>
      <li>Start with the <a href="/docs/quickstart">Electron starter</a> or a relevant <a href="/examples">example app</a>.</li>
      <li>Point the agent at the <a href="/docs/component-registry">UI component registry</a> and the <a href="/docs/electron-ipc">Electron process boundary</a> before asking it to add dependencies.</li>
      <li>Describe where the feature stores data and how to check it. For example, ask it to add a search field to <a href="/examples/notes-workspace">Notes Workspace</a>, keep file reads in the main-process model, and show an empty state when no notes match.</li>
      <li>Run the app, check the actual renderer interaction, and confirm persisted data still opens after a restart.</li>
    </ol>
    <p>For an application that uses an AI model at runtime, see <a href="/docs/electron-ai-apps">building desktop AI applications with Electron</a>.</p>
  </>
}
