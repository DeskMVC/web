A desktop AI app can keep documents and conversation history on the device while sending selected input to a cloud model. It can also use a separate local inference runtime. Decide where inference runs independently of where the app stores its data.

## Follow a working Electron chat application

The [OpenAI Chat example](/examples/openai-chat) uses a React prompt and conversation view. A main-process controller calls a model, and the model uses the [OpenAI plugin](/plugins/openai) to request a reply. The example stores completed exchanges in SQLite. When continuing a conversation, it sends up to 16 previous messages plus the new prompt. Its summarization action uses the saved thread as input.

This design can reopen saved local history without fetching it from OpenAI. Generating a reply or summary requires the service to be reachable and sends the corresponding input to OpenAI. Present those network operations clearly in the UI, especially if users attach their own files.

## Adapt the architecture to on-device inference

Define a model function that accepts the input the user chose and returns a typed result. A controller can call the same app-level function whether the underlying implementation uses the OpenAI API or a local runtime. DeskMVC supplies the application structure, filesystem and database plugins, and controller-to-view communication. It does not ship an on-device inference engine as part of the OpenAI plugin or chat example.

For an on-device application, choose a runtime and model you can distribute under their terms. Keep CPU-heavy inference away from Electron’s main event loop by running it in a separate process. Decide how users obtain models, how much disk space is needed, and what error to show when the runtime or model is unavailable. The [Electron process model](/docs/electron-ipc) and [Electron UtilityProcess API](https://www.electronjs.org/docs/latest/api/utility-process) describe where process isolation fits.

## Build and test one workflow

Start with a bounded action such as summarizing a selected note. Show the selected input, pending state, result, and failure state. Verify what leaves the device by testing with networking disabled and checking the outgoing request for cloud mode. Test reopening saved history when the inference provider is unavailable. If you add progressive updates, use [streaming controller responses](/docs/streaming-responses) to show progress without treating a partial response as a completed result.

## Related guides

- [Build Electron applications with AI coding agents](/docs/developing-with-ai)
- [Manage API keys in Electron](/docs/electron-credentials)
- [Build a local-first Electron app](/docs/local-first-electron)
