<!-- blog: list-last -->

# Rethinking Website Administration

I've spent a considerable portion of my career building content management systems. One thing that has always struck me is how much of the complexity of a website has absolutely nothing to do with what its visitors see.

A typical content management system handles authentication, content editing, media management, publishing workflows, database management, user permissions, reporting and a host of other administrative functions. It then uses that same infrastructure to serve pages to the public.

We've become so accustomed to this architecture that we rarely question it. But what if we separated the process of developing and managing a website from the process of delivering it?

## The website as a publication

Consider how we produce a book. We don't give readers access to the author's writing environment, research materials, editorial tools or publishing software. We give them the finished book.

Why should a website be any different?

Most websites are fundamentally publications. They present information that has been researched, written, organized and prepared for an audience. The work involved in producing that information can be extraordinarily complex, but presenting it doesn't necessarily need to be.

Rather than building increasingly sophisticated administrative systems into our websites, we could move much of that functionality into dedicated desktop applications.

The website becomes a presentation layer. The desktop application becomes the environment in which we develop and manage it.

## The economics of local computing

When we first started building web-based content management systems, there were compelling reasons to centralize everything on a server. Desktop applications were difficult to develop and distribute, and browsers provided a relatively consistent environment for delivering software.

Today, we have extraordinarily powerful computers sitting on our desks, yet we routinely send relatively simple operations to remote servers for processing.

Searching content, processing images, analyzing data, generating reports and preparing pages for publication are all things that can be done locally. In many cases, they can be done considerably faster.

With the emergence of AI, the argument becomes even more compelling. Content development increasingly involves gathering information, analyzing large datasets, generating and evaluating content, and executing multi-step workflows. Much of this work can happen on the user's computer, using local resources and connecting to external services as needed.

There is no particular reason for the infrastructure that supports these activities to be part of the public website.

## A development environment for content

Software developers have long understood the value of a dedicated working environment. We use IDEs to organize projects, search large codebases, manage dependencies, automate tasks and publish our work.

Content management, on the other hand, is still largely conducted through a collection of administrative web pages.

Imagine approaching content management the way we approach software development.

A desktop content management environment could provide a unified workspace for multiple websites, with local copies of content, media, research and business context. We could search across thousands of pages almost instantly, work on multiple documents simultaneously and perform complex operations across entire websites.

We could develop reusable workflows for researching, writing, reviewing, translating and publishing content. We could work with AI models that have access to the context of an entire business rather than the contents of a single text field.

Most importantly, we could design the interface around the work people actually do, rather than around the underlying structure of a web-based content management system.

## Moving complexity away from the public website

One of the more significant benefits of this architecture is what we can remove from the public website.

A website that primarily serves prepared content has fewer responsibilities. It doesn't need to perform complex content generation, run editorial workflows or execute expensive analytical operations in response to visitor requests.

Where appropriate, it may not even need a database.

This has several practical advantages:

- **Performance:** Content can be prepared in advance and delivered with minimal processing.
- **Security:** Administrative functionality, sensitive data and privileged operations can be kept away from the public-facing infrastructure.
- **Scalability:** Serving prepared content is generally much easier than scaling a complex application.
- **Cost:** Hosting and infrastructure requirements can be substantially reduced.
- **Reliability:** Problems in the content production environment need not affect the availability of the published website.

Of course, some websites require authentication, transactions, personalization and other dynamic functionality. The objective isn't to eliminate server-side processing altogether. It's to be much more deliberate about what actually needs to happen on the server.

## Working with existing content management systems

We don't necessarily need to replace WordPress or any of the other established content management systems to begin working this way.

WordPress already provides much of the infrastructure required to publish and present content. It has an enormous ecosystem of themes, plugins and existing websites. There is considerable value in that infrastructure.

But we could fundamentally rethink how we interact with it.

A dedicated desktop application could provide a substantially better administrative experience, connecting to existing WordPress installations through their APIs. It could maintain a local representation of website content, provide a responsive editing environment and handle sophisticated operations across multiple sites.

Over time, more of the work could move into the local environment, leaving WordPress increasingly responsible for publishing and presenting the results.

For new websites, we could take this considerably further, publishing directly to lightweight presentation applications or static hosting infrastructure.

The content management environment would no longer need to be tied to any particular publishing platform.

## Beyond content management

This is one of the reasons I've been developing DeskMVC, an open-source framework for building local desktop applications with TypeScript, React and Electron.

The economics of developing sophisticated desktop applications have changed dramatically. With modern development frameworks and AI-assisted development, we can build specialized working environments that would previously have required considerable investment.

Rather than continually expanding the administrative capabilities of monolithic web applications, we can develop dedicated tools that are better suited to the people using them.

A content management application is a particularly interesting example, but the same principles apply to analytics, research, data management, business operations and many other areas of software development.

For years, we've been moving applications from the desktop to the web. I suspect we're about to spend considerably more time exploring which parts of those applications belong back on the desktop.

The web is an extraordinary medium for distributing information. It doesn't necessarily need to be the place where we do all the work of producing it.

Explore the [desktop Markdown content manager](/examples/blog) and [workspace file APIs](/docs/working-with-files) for working examples of file-based editing.
