# Introducing DeskMVC

Nearly twenty years ago, I was working on an open-source project called Digitalus CMS. It grew to become the second-largest project built on Zend Framework, behind Magento. I also wrote a book on Zend Framework, working directly with the framework's director, who served as my technical editor.

It was an exciting time to be developing software. MVC frameworks were changing the way we built web applications. They provided a common architecture, established conventions and a growing collection of reusable components. We could spend more time developing applications and less time solving the same engineering problems over and over again.

A lot has changed since then, but I find myself returning to many of those same ideas.

## Why desktop applications?

For much of my career, building an application meant building a web application. We became accustomed to setting up servers, provisioning databases, developing APIs and deploying infrastructure, even for relatively simple tools.

Meanwhile, the computers sitting on our desks have become extraordinarily powerful. We can process millions of records, run sophisticated databases and even host large language models on our laptops.

I've increasingly found myself building tools that have very little reason to run on a server. Data management applications, research tools, content editors, AI workspaces and specialized engineering utilities are often better suited to local execution.

Local applications can be faster, less expensive to operate and easier to manage. They can also give users considerably more control over their data.

Electron, TypeScript and React provide an excellent foundation for building these applications, but there is still quite a bit of infrastructure to assemble before you can get to work.

That's where DeskMVC comes in.

## Back to MVC

DeskMVC combines the simplicity of traditional Model-View-Controller architecture with the capabilities of modern full-stack development.

Models contain business logic, controllers handle application requests, and views are ordinary React components. The framework manages routing, communication between processes and the underlying application infrastructure.

If you've worked with a traditional MVC framework, much of this should feel familiar. You can render a view by passing data from a controller, or expose API actions that return JSON for more interactive interfaces. The difference is that everything runs locally.

There is also a comprehensive UI library designed specifically for desktop applications. It includes application shells, navigation, resizable panels, data tables, forms, command palettes and many of the other components we routinely need.

None of these ideas are particularly revolutionary. That's rather the point.

## Developing with AI

One of the more interesting things I've discovered working extensively with AI coding agents is how valuable traditional application frameworks have become.

AI is remarkably good at generating interfaces and implementing functionality. It is considerably less reliable when asked to continually modify an application that has no established architecture or consistent design system.

A well-defined framework changes this. Instead of asking an agent to implement a user interface, we can ask it to compose existing components. Instead of asking it to design an application architecture, we can give it a familiar set of conventions to work within.

The resulting applications require less code, are easier to maintain and are less susceptible to regressions as they evolve.

DeskMVC includes AI skills that teach coding agents how to work with the framework, along with a structured component registry that describes the UI library, its properties and usage examples.

You don't necessarily need to spend a week learning DeskMVC before building an application with it. Your coding agent can get started alongside you.

## A different era of open source

Perhaps the most remarkable thing about DeskMVC is how quickly it came together.

The initial framework, UI library and example applications took about a day to develop. By eight the following morning, the documentation site and much of the supporting infrastructure were already coming together.

Having developed substantial open-source projects before, I find this difficult to put into perspective. The amount of work involved in getting a project to this point would once have been measured in months.

Of course, building a framework and building a successful open-source community are two very different things. Software still needs to be tested, used, refined and maintained. Communities still take time to develop.

But the economics of getting started have changed dramatically.

I'm looking forward to seeing what this means for open source over the next few years, particularly for smaller projects that would previously have been difficult to justify developing.

## Getting started

DeskMVC is open source. It includes a CLI, a collection of working example applications, a desktop UI library and packages for working with local data.

You can create your first application with two commands:

```bash
npm install --global @deskmvc/cli
deskmvc new my-desktop-app
```

Start with a blank project or explore one of the included examples. Give your coding agent the DeskMVC skills and see what you can build.

Most importantly, have fun with it. Building software is becoming interesting in an entirely new way, and I think we're just beginning to explore what's possible.

[Create an Electron app with React and TypeScript](/docs/quickstart) or follow the [controller-to-renderer IPC example](/docs/electron-ipc).
