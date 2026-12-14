# Introducing DeskMVC

DeskMVC is a minimal MVC framework for desktop applications built with Electron, TypeScript, and React.

Controllers and models run in Electron’s main process. React views run in the renderer and receive controller responses over IPC.

The [Greeting example](https://github.com/DeskMVC/dev/tree/main/examples/greeting) shows how a model returns a value, a controller sends it, and a React view renders it. The [Notes Workspace example](https://github.com/DeskMVC/dev/tree/main/examples/notes-workspace) extends the pattern to reading and saving local Markdown files.
