export function Introduction() {
  return <>
    <p>
      DeskMVC is an open-source framework for building desktop applications with TypeScript, React and
      Electron. DeskMVC combines the simplicity of traditional Model-View-Controller architecture
      with the capabilities of modern full-stack development, bringing both to local desktop applications.
    </p>
    <p>
      Building a desktop application shouldn't require spending days setting up infrastructure,
      managing communication between processes or assembling a collection of libraries. DeskMVC takes
      care of these details so you can focus on building your application.
    </p>

    <h2>Why local?</h2>
    <p>
      Over the past two decades, much of application development has moved to the web. While hosted
      applications make sense for many businesses, there are compelling reasons to build software
      that runs directly on the user's computer.
    </p>
    <ul>
      <li><strong>Performance.</strong> Local applications can access files, databases and computing resources without making requests to a remote server. Large datasets and computationally intensive tasks can be processed directly on the user's hardware.</li>
      <li><strong>Security and privacy.</strong> Sensitive information can remain on the user's computer rather than being transmitted to and stored on remote servers. This reduces exposure and simplifies many aspects of data management.</li>
      <li><strong>Capabilities.</strong> Desktop applications have access to the filesystem, local databases, native libraries, GPUs and locally hosted AI models.</li>
      <li><strong>Availability.</strong> Applications can be designed to work without an internet connection or dependence on the availability of a remote service.</li>
      <li><strong>Economics.</strong> Running applications locally can significantly reduce the cost and complexity of hosting, maintaining and scaling server infrastructure.</li>
      <li><strong>Ownership.</strong> Users can retain control over their applications, data and working environments.</li>
    </ul>
    <p>
      Local applications can still connect to remote services, consume APIs and collaborate with
      other users. The difference is that developers can decide where data is stored and where
      processing takes place.
    </p>

    <h2>A familiar architecture</h2>
    <p>
      DeskMVC follows the traditional MVC pattern. Models contain business logic, controllers manage
      application execution, and views are ordinary React components.
    </p>
    <p>
      If you've worked with an MVC web framework, much of DeskMVC will feel familiar. The difference
      is that your application runs locally, without the need to maintain a web server or build a
      separate backend API.
    </p>
    <p>
      Models and controllers run in Electron's main process, separate from the React views running
      in the renderer. This separation provides a natural boundary between the user interface and
      privileged operations such as accessing files, databases and system resources.
    </p>
    <p>
      DeskMVC manages communication between these processes, allowing developers to work with familiar
      TypeScript interfaces rather than implementing their own IPC infrastructure. Applications still
      need to validate requests and manage access to sensitive resources.
    </p>

    <h2>A complete UI library</h2>
    <p>
      DeskMVC includes a UI library designed specifically for desktop applications. It provides
      everything from basic form controls to application shells, resizable panels, data tables,
      navigation and command palettes.
    </p>
    <p>
      Components share a common design system and encapsulate their own styling and behavior.
      Developers can build sophisticated interfaces by composing existing components rather than
      implementing and maintaining them individually.
    </p>
    <p>This approach also reduces the likelihood of visual regressions as applications grow and change.</p>

    <h2>Developing with AI</h2>
    <p>
      DeskMVC was designed with AI-assisted development in mind. Its predictable project structure,
      simple conventions and well-defined component interfaces make it particularly well suited to
      code generation.
    </p>
    <p>
      The framework includes AI skills that teach coding agents how to build DeskMVC applications,
      work with its architecture and compose interfaces using the UI library.
    </p>
    <p>
      A structured component registry provides agents with component definitions, supported
      properties, default values and working examples. Rather than repeatedly generating UI
      implementations, agents can assemble existing, tested components.
    </p>
    <p>
      The objective is to make application development faster without sacrificing the simplicity,
      consistency and maintainability of the resulting code.
    </p>

    <h2>Getting started</h2>
    <p>
      The quickest way to learn DeskMVC is to build something. The <a href="#/docs/quickstart">Quickstart</a>{' '}
      walks you through creating your first desktop application in a matter of minutes.
    </p>
    <p>
      DeskMVC also includes a collection of working example applications, covering everything from
      basic MVC patterns and local file storage to databases, interactive views and complete
      desktop application layouts.
    </p>
    <p>
      <a href="#/examples">Explore the examples</a>, experiment with the code and use them as starting
      points for your own applications.
    </p>
  </>
}
