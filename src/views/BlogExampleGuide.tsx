import { ExampleSection } from '../components/ExampleSection'

const blogFiles = 'https://github.com/DeskMVC/core/blob/main/examples/blog'

const workspaceExample = `import { createWorkspace } from "@deskmvc/workspace";
import { resolveWorkspaceRoot } from "@deskmvc/workspace/settings";

// The project root is resolved from the example’s source location.

async function openPosts() {
  const workspace = await createWorkspace(resolveWorkspaceRoot(projectRoot));
  await workspace.mkdir("posts", { recursive: true });
  return workspace;
}`

const routesExample = `import type { Request, Response } from "@deskmvc/mvc";
import { listPosts } from "../../models/posts.ts";

export default class PostsController {
  async indexAction(_req: Request, res: Response) {
    res.send({ posts: (await listPosts()).slice(0, 6) });
  }
}`

const viewExample = `import { navigate } from "@deskmvc/mvc";
import { Button, Card, Markdown, Stack, Text } from "@deskmvc/ui";
import type { Post } from "../../models/posts.ts";

// The surrounding BlogPage and empty state are omitted.
export default function Posts({ posts }: { posts: Post[] }) {
  return (
    <Stack>
      {posts.map((post, index) => (
        <Card key={post.id}>
          <details open={index === 0}>
            <summary><Text as="span">{post.title}</Text></summary>
            <Stack padding="sm">
              <Markdown source={post.markdown} />
              <Button variant="quiet" onClick={() => navigate(\`/posts/edit?id=\${post.id}\`)}>
                Edit post
              </Button>
            </Stack>
          </details>
        </Card>
      ))}
      <Button variant="quiet" onClick={() => navigate("/archives")}>View more</Button>
    </Stack>
  );
}`

const actionsExample = `import type { Request, Response } from "@deskmvc/mvc";
import { deletePost, getPost, savePost } from "../../models/posts.ts";

export default class PostsController {
  // The post list action is shown above.

  async createAction(req: Request, res: Response) {
    if (req.body === undefined) {
      res.send({});
      return;
    }
    res.json({ post: await savePost(undefined, req.body) });
  }

  async editAction(req: Request, res: Response) {
    const id = req.params.id;
    if (req.body === undefined) {
      res.send({ post: await getPost(id) });
      return;
    }
    if (!id) throw new Error("Expected a post ID.");
    res.json({ post: await savePost(id, req.body) });
  }

  async deleteAction(req: Request, res: Response) {
    await deletePost(req.params.id);
    res.json({ deleted: true });
  }
}`

export function BlogExampleGuide() {
  return <div className="project-guide">
    <ExampleSection title="Posts in a local workspace" snippet={{ code: workspaceExample, language: 'typescript' }}>
      <p>
        The <a href={`${blogFiles}/app/models/posts.ts`}>Blog model</a> uses DeskMVC’s workspace plugin
        to store each post as a Markdown file under <code>workspace/posts/</code>. A UUID identifies the
        file. The first heading is the post title, and the Markdown body follows a blank line.
      </p>
      <p>
        The model orders posts by when their files were last modified, so editing a post moves it
        to the top of the list.
      </p>
    </ExampleSection>

    <ExampleSection title="Home, Posts and Archives" snippet={{ code: routesExample, language: 'typescript' }}>
      <p>
        The Blog is organized into three controllers, each responsible for a different section of the
        application. <code>IndexController</code> serves the home page, the{' '}
        <a href={`${blogFiles}/app/controllers/posts/posts.controller.ts`}>Posts controller</a>{' '}
        displays the six most recently updated posts, and the{' '}
        <a href={`${blogFiles}/app/controllers/archives/archives.controller.ts`}>Archives controller</a>{' '}
        lists all posts by title.
      </p>
      <p>
        Each controller uses its <code>indexAction()</code> to prepare the data and pass it to the
        corresponding React view using <code>res.send()</code>.
      </p>
    </ExampleSection>

    <ExampleSection title="Rendering Markdown posts" snippet={{ code: viewExample, language: 'tsx' }}>
      <p>
        The <a href={`${blogFiles}/app/controllers/posts/index.tsx`}>Posts view</a> opens the latest post
        and lets readers expand the others. It uses <code>Markdown</code> from <code>@deskmvc/ui</code>{' '}
        to render the post body and <code>navigate()</code> to open the editor or the archive.
      </p>
    </ExampleSection>

    <ExampleSection title="Creating, editing and deleting posts" snippet={{ code: actionsExample, language: 'typescript' }}>
      <p>
        The create and edit actions serve two purposes: rendering a form and processing its submission.
        Both use the shared <a href={`${blogFiles}/app/views/post-form.tsx`}>PostForm</a>, which submits the
        title and Markdown content to the controller using <code>requestJson()</code>.
      </p>
      <p>
        The controller delegates persistence to the model and returns the saved post as JSON.
        The form also supports deleting existing posts by ID.
      </p>
      <p>
        After saving or deleting a post, the application navigates back to the Posts view, where
        the updated content is loaded from the workspace.
      </p>
    </ExampleSection>
  </div>
}
