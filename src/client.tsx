import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { routePath } from './paths'
import { match } from './routes'
async function init() {
  const node = document.getElementById('root')!
  const route = match(routePath(location.pathname))
  const Page = (await route.load()).default
  const tree = <App path={route.path} Page={Page} />
  document.title = route.title
  if (node.firstElementChild && node.dataset.path === route.path) hydrateRoot(node, tree)
  else createRoot(node).render(tree)
}
init().catch(() => {
  document.documentElement.classList.remove('js')
})
