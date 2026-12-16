# The safest data is the data you never transmit.

For the better part of two decades, we have been moving our applications and data onto the internet. We have built an enormous industry around hosting, securing and maintaining applications that, in many cases, have no compelling reason to run on a remote server.

The economics of software development are changing, and so are the risks associated with storing and transmitting data over the internet. Two emerging technologies, artificial intelligence and quantum computing, give us good reason to reconsider how and where we build our applications.

## The changing security landscape

Modern internet security depends heavily on cryptography. Advances in quantum computing threaten some of the fundamental cryptographic algorithms that protect our communications, financial transactions and confidential information.

The risk is not limited to the day a sufficiently powerful quantum computer becomes available. Organizations can collect encrypted data today and retain it until they have the technology to decrypt it. The security industry calls this *harvest now, decrypt later*.

Post-quantum cryptography offers a path forward, but replacing the cryptographic infrastructure of the internet is an enormous undertaking.

There is also a much simpler question we should be asking: does this data need to leave the computer in the first place?

## Rethinking the web application

Consider how many applications we use every day that have little inherent need for an internet connection. Accounting software, document editors, personal productivity tools, data analysis platforms and internal business applications are all candidates for local development.

A conventional web application introduces an entire layer of infrastructure between the user and their data. Developers must secure network communications, authenticate users, manage database access and protect remote servers. Businesses must maintain that infrastructure for the lifetime of the application.

A local application can eliminate much of this complexity. It can read and write files, query databases and process information directly on the user's computer.

Local applications still require sound security practices, but they do not need to expose their data or business logic to the internet by default.

## AI changes the economics

Historically, the economics of software development favored centralized applications. Building, distributing and maintaining desktop software required considerable effort, while web applications gave developers a common platform and a centralized deployment model.

Artificial intelligence is changing those economics. Developers can now build sophisticated applications in a fraction of the time previously required. Small businesses can develop software for their own operations, and individuals can build applications specifically for their own needs.

As the cost of developing software falls, the cost and complexity of operating it become increasingly important.

Why maintain a server for an application that serves one person? Why store confidential business data in a remote database when the entire application could run on a laptop?

## Welcome to the local stack

We built DeskMVC to bring everything developers know and love about full-stack web development to the desktop.

DeskMVC combines TypeScript, React and Electron with a simple Model-View-Controller architecture. Developers can build complete applications with local databases, filesystem access, native services and AI integration without maintaining a web server.

Applications can connect to remote services when they need them. They can also operate entirely offline, keeping their data and business logic on the user's computer.

The distinction is that the developer makes that decision based on the requirements of the application, rather than the limitations of the development platform.

## Building for a different future

The internet is an extraordinary platform for connecting people, businesses and information. It does not need to be the foundation of every application we build.

AI gives us the opportunity to build more software for more specific purposes. Advances in quantum computing give us another reason to reconsider where that software runs and where its data lives.

Perhaps the next generation of software will be less centralized, more personal and considerably simpler to operate.

The safest data is the data you never transmit.

For an implementation example, see [building a local-first Electron application](/docs/local-first-electron) and [choosing where desktop AI inference runs](/docs/electron-ai-apps).
