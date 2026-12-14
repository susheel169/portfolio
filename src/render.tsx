import { renderToString } from 'react-dom/server'
import App from './App'
import { routes } from './routes'
export { person } from './content/profile'
export { routes }
export { sitePath } from './paths'
export async function render(route: (typeof routes)[number]) {
  const Page = (await route.load()).default
  return renderToString(<App path={route.path} Page={Page} />)
}
