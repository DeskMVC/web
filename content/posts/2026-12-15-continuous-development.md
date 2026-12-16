<!-- blog: published-at 2026-12-15T19:48:00-08:00 -->

# Continuous Development

DeskMVC is 100% agent-generated and human-directed. While this changes how we write software, it also gives us an opportunity to rethink how we develop and maintain an open-source project.

Traditionally, contributing to open-source software requires a considerable investment of time. Even a relatively simple feature request needs to be documented, reviewed, prioritized, implemented, tested, and released. Many good ideas never make it through this process, simply because the people maintaining the project have limited time.

We're experimenting with a different approach that we call continuous development.

![The DeskMVC contribution workflow, from submitting an issue through review, approval, implementation, verification with a working example, documentation, and publication in the plugin catalog.](/images/blog/continuous-development-workflow.png)

## From conversation to contribution

Our knowledge agent helps developers explore the framework, make architectural decisions, and build applications. Through these conversations, we naturally discover opportunities to improve DeskMVC.

When a developer asks about a capability we don't have, the agent can prepare a feature request directly from the conversation. The developer can review, edit, and submit the contribution without leaving the site.

Contributions can also be submitted directly through our contribution page. A simple description of what you want to accomplish is often enough. You don't need to write a technical specification or propose an implementation.

## Reviewing contributions

Our development agents have direct access to the contribution queue. They can work through contributions sequentially or review specific requests at the direction of a maintainer.

Each contribution is evaluated against three criteria:

- **Value:** How useful is this change to developers using DeskMVC?
- **Effort:** What is involved in implementing, testing, and documenting it?
- **Risk:** What architectural, security, or maintenance concerns does it introduce?

The agent examines the existing codebase, researches relevant technologies, and recommends a course of action. A maintainer can approve the recommendation, adjust its scope, or decline the proposal.

We retain human control over the direction of the framework without having to manually manage every aspect of its development.

## Developing the feature

Once a contribution is approved, the development agent creates a feature branch and begins implementation.

Our established architecture, development conventions, and testing requirements provide the context within which the agent works. A new database plugin, for example, should follow the same conventions as our existing database plugins rather than introduce an entirely new approach.

Development includes more than writing code. It encompasses testing, documentation, integration with the existing framework, and working examples where appropriate.

The maintainer reviews the implementation and verifies the functionality before approving its release.

## Completing the cycle

A feature isn't finished simply because its code works. Developers need to understand what it does, how to use it, and where it fits into their applications.

Our React Charts plugin is a good example. What began as a feature request became a reusable plugin, a working desktop dashboard demonstrating four chart types, and a documented example application with source code and instructions for running it locally.

The documentation and examples are part of the development process, not separate projects that need to be scheduled later.

As changes are released, our knowledge agent can draw on the updated documentation, bringing the process full circle.

## A different development model

Continuous integration and continuous delivery fundamentally changed how we build, test, and release software. Continuous development extends these principles to the broader development process, beginning with the identification of a need.

By connecting our community, knowledge agent, contribution system, and development agents, we've created a workflow in which feedback can move continuously from conversation to implementation.

This also changes what it means to contribute to open-source software. Identifying a problem, recognizing a missing capability, or proposing a better approach can be just as valuable as writing the code that implements it.

Our goal isn't to remove people from software development. It's to enable more people to participate in it, while allowing maintainers to spend more of their time making meaningful decisions about the software itself.

DeskMVC is both the product of this process and an ongoing experiment in how it can work.

We invite you to [contribute to DeskMVC](https://deskmvc.com/contribute) and help shape its development.

To apply the same incremental approach to an Electron feature, start with the [AI coding agent guide](/docs/developing-with-ai).
