const routes = [
  { path: '/', controller: 'IndexController', action: 'indexAction' },
  { path: '/posts', controller: 'PostsController', action: 'indexAction' },
  { path: '/posts/create', controller: 'PostsController', action: 'createAction' },
  { path: '/posts/edit', controller: 'PostsController', action: 'editAction' },
  { path: '/archives', controller: 'ArchivesController', action: 'indexAction' },
]

export function BlogRouteTable() {
  return <table>
    <thead>
      <tr>
        <th scope="col">Route</th>
        <th scope="col">Controller</th>
        <th scope="col">Action</th>
      </tr>
    </thead>
    <tbody>
      {routes.map(({ path, controller, action }) => <tr key={path}>
        <td><code>{path}</code></td>
        <td>{controller}</td>
        <td>{action}</td>
      </tr>)}
    </tbody>
  </table>
}
