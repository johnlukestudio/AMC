import { defineConfig, type HtmlTagDescriptor, type Plugin, type Connect } from 'vite'
import { createChallenge, PREVIEW_ALTCHA_KEY, verifyPayload } from './scripts/altcha-preview.mjs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import type { ServerResponse } from 'node:http'

import siteConfiguration from './.figma/make/site.json'
import { GA_MEASUREMENT_ID } from './src/analytics.ts'
import { robotsTxt } from './src/launch.ts'
import { ALIASES, aliasTarget, normalizePath, publicPath, resolveRoute } from './src/routes.ts'

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === 'development'

  return {
    base: process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : '/',
    build: {
      sourcemap: emitSourcemaps ? 'inline' : false,
      minify: !emitSourcemaps,
    },
    plugins: [
      react(),
      tailwindcss(),
      figmaSiteConfiguration(siteConfiguration),
      amcRouting(),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: '/src/**/*.stories.{ts,tsx,js,jsx}' }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
      strictPort: true,
      watch: {
        ignored: [
          '**/.figma/**',
],
      },
    },
    preview: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
    },
  }
})

function splitUrl(raw: string) {
  const q = raw.indexOf('?')
  const pathname = q >= 0 ? raw.slice(0, q) : raw
  const search = q >= 0 ? raw.slice(q) : ''
  return { pathname, search }
}

function skipAsset(pathname: string) {
  return (
    pathname.startsWith('/@') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/__') ||
    pathname.startsWith('/.figma') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/media/') ||
    path.posix.basename(pathname).includes('.')
  )
}

/** Gallery and options 2, 3, and 4 are static files. Option 5 is the SPA. */
function serveConceptHtml(pathname: string, res: ServerResponse): boolean {
  if (pathname === '/concepts/5') return false
  if (pathname !== '/concepts' && pathname !== '/concepts/2' && pathname !== '/concepts/3' && pathname !== '/concepts/4') {
    return false
  }
  const rel = pathname === '/concepts' ? 'concepts/index.html' : `${pathname.slice(1)}/index.html`
  const file = path.resolve(__dirname, 'public', rel)
  if (!fs.existsSync(file)) return false
  res.statusCode = 200
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, must-revalidate')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  fs.createReadStream(file).pipe(res)
  return true
}

function redirect(res: ServerResponse, location: string) {
  res.statusCode = 301
  res.setHeader('Location', location)
  res.end()
}

function viteInternal(pathname: string) {
  return (
    pathname.startsWith('/@') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/__') ||
    pathname.startsWith('/.figma')
  )
}

/** Branded 404 document. Status stays 404 so the URL is not a real page. */
function sendNotFound(res: ServerResponse) {
  const notFound = path.resolve(__dirname, 'dist/404.html')
  if (!fs.existsSync(notFound)) return false
  res.statusCode = 404
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, must-revalidate')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  fs.createReadStream(notFound).pipe(res)
  return true
}

function fileIn(rootDir: string, pathname: string) {
  if (pathname.includes('\0') || pathname.split('/').includes('..')) return null
  const root = path.resolve(__dirname, rootDir)
  const file = path.resolve(root, pathname.replace(/^\/+/, ''))
  if (file !== root && !file.startsWith(root + path.sep)) return null
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null
  return file
}

function distAsset(pathname: string) {
  return fileIn('dist', pathname)
}

function publicFile(pathname: string) {
  return fileIn('public', pathname)
}

/** Dev serves the SPA shell for an unknown route, but the HTTP status stays 404. */
function keepDevStatus404(res: ServerResponse) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  const origEnd = res.end.bind(res) as (...args: unknown[]) => ServerResponse
  res.end = ((...args: unknown[]) => {
    if (!res.headersSent && res.statusCode === 200) res.statusCode = 404
    return origEnd(...args)
  }) as typeof res.end
}

/**
 * Local stand-in for public/forms/send.php. It checks the same fields and
 * never sends mail. The host script is what delivers to info@amcmillwork.com.
 */
function previewForm(req: Connect.IncomingMessage, res: ServerResponse, next: Connect.NextFunction) {
  const url = (req.url || '').split('?')[0]
  if (url === '/forms/challenge.php') {
    if (req.method !== 'GET') {
      res.statusCode = 405
      res.setHeader('Content-Type', 'application/json; charset=UTF-8')
      res.setHeader('X-AMC-Form', 'local-preview')
      res.end(JSON.stringify({ ok: false, error: 'Use the form on the site to send a message.' }))
      return
    }
    const challenge = createChallenge(PREVIEW_ALTCHA_KEY)
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json; charset=UTF-8')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-AMC-Form', 'local-preview')
    res.end(JSON.stringify(challenge))
    return
  }
  if (url !== '/forms/send.php') return next()
  const fail = (status: number, error: string) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=UTF-8')
    res.setHeader('X-AMC-Form', 'local-preview')
    res.end(JSON.stringify({ ok: false, error }))
  }
  if (req.method !== 'POST') return fail(405, 'Use the form on the site to send a message.')
  const chunks: Buffer[] = []
  req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
  req.on('end', () => {
    const body = Buffer.concat(chunks).toString('utf8')
    const field = (name: string) => {
      const marker = `name="${name}"`
      const at = body.indexOf(marker)
      if (at < 0) return ''
      const rest = body.slice(at)
      const split = rest.indexOf('\r\n\r\n')
      if (split < 0) return ''
      return rest.slice(split + 4).split('\r\n')[0] ?? ''
    }
    const resumeAt = body.indexOf('name="resume"')
    const resumeName = resumeAt >= 0 ? (/filename="([^"]*)"/.exec(body.slice(resumeAt, resumeAt + 400))?.[1] ?? '') : ''
    if (field('website').trim()) {
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/json; charset=UTF-8')
      res.setHeader('X-AMC-Form', 'local-preview')
      res.end(JSON.stringify({ ok: true }))
      return
    }
    const started = Number(field('started'))
    const age = Math.floor(Date.now() / 1000) - started
    if (!started || age < 3 || age > 172800) return fail(400, 'Please wait a moment and try again.')
    const email = field('email').trim()
    const kind = field('form')
    if (!field('name').trim() || !email || !field('message').trim() || (kind !== 'contact' && kind !== 'careers')) {
      return fail(400, 'Check the required fields and try again.')
    }
    if (kind === 'careers' && !resumeName) return fail(400, 'Add a resume as a PDF, DOC, or DOCX under 10 MB.')
    if (verifyPayload(field('altcha'), PREVIEW_ALTCHA_KEY)) {
      return fail(400, 'Please verify you are a person and try again.')
    }
    if (email === 'fail@example.com') {
      return fail(502, "We couldn't send that. Please try again, or email info@amcmillwork.com.")
    }
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json; charset=UTF-8')
    res.setHeader('X-AMC-Form', 'local-preview')
    res.end(JSON.stringify({ ok: true }))
  })
}

/** Dev/preview redirects for aliases, plus preview serving of prerendered HTML. */
function amcRouting(): Plugin {
  const hashScript = `<script data-amc-hash-redirect>(function(){var aliases=${JSON.stringify(ALIASES)};var h=location.hash||"";if(h.slice(0,2)!=="#/")return;var rest=h.slice(1),anchor="",cut=rest.indexOf("#");if(cut>=0){anchor=rest.slice(cut);rest=rest.slice(0,cut)}var q=rest.indexOf("?"),search=q>=0?rest.slice(q):"",path=q>=0?rest.slice(0,q):rest;if(!path||path.charAt(0)!=="/")path="/"+path;if(path.length>1)path=path.replace(/\\/+$/,"");if(aliases[path])path=aliases[path];if(path.length>1&&path.charAt(path.length-1)!=="/")path+="/";location.replace(path+search+anchor)})();</script>`

  const onDev: Connect.NextHandleFunction = (req, res, next) => {
    const formPath = (req.url || '').split('?')[0]
    if (formPath === '/forms/send.php' || formPath === '/forms/challenge.php') return previewForm(req, res, next)
    const raw = req.url || '/'
    const { pathname, search } = splitUrl(raw)
    if (pathname === '/index.html') return redirect(res, `/${search}`)
    if (skipAsset(pathname)) {
      if (!viteInternal(pathname) && !publicFile(pathname)) keepDevStatus404(res)
      return next()
    }
    const normalized = normalizePath(pathname)
    const alias = aliasTarget(normalized)
    if (alias) return redirect(res, publicPath(alias) + search)
    if (serveConceptHtml(normalized, res)) return
    if (resolveRoute(normalized).id === 'not-found') keepDevStatus404(res)
    next()
  }

  const onPreview: Connect.NextHandleFunction = (req, res, next) => {
    const formPath = (req.url || '').split('?')[0]
    if (formPath === '/forms/send.php' || formPath === '/forms/challenge.php') return previewForm(req, res, next)
    const raw = req.url || '/'
    const { pathname, search } = splitUrl(raw)
    if (pathname === '/index.html') return redirect(res, `/${search}`)
    if (viteInternal(pathname)) return next()
    const normalized = normalizePath(pathname)
    const alias = aliasTarget(normalized)
    if (alias) return redirect(res, publicPath(alias) + search)
    // A missing file (an image, a script, an old .html URL) is a 404, not the homepage.
    if (path.posix.basename(pathname).includes('.')) {
      if (distAsset(pathname)) return next()
      if (sendNotFound(res)) return
      return next()
    }
    if (normalized !== '/' && !pathname.endsWith('/')) return redirect(res, publicPath(normalized) + search)
    if (normalized === '/') return next()
    const file = path.resolve(__dirname, 'dist', normalized.slice(1), 'index.html')
    if (fs.existsSync(file)) {
      res.statusCode = 200
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, must-revalidate')
      fs.createReadStream(file).pipe(res)
      return
    }
    if (sendNotFound(res)) return
    next()
  }

  return {
    name: 'amc-routing',
    configureServer(server) {
      server.middlewares.use(onDev)
    },
    configurePreviewServer(server) {
      server.middlewares.use(onPreview)
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (html.includes('data-amc-hash-redirect')) return html
        return html.replace('<head>', `<head>\n    ${hashScript}`)
      },
    },
  }
}

type FigmaSiteConfiguration = {
  title?: string
  description?: string
  language?: string
  robots?: {
    index?: boolean
  }
  icons?: {
    icon?: string
  }
  openGraph?: {
    image?: string
  }
  analytics?: {
    googleAnalyticsId?: string
  }
  customScripts?: {
    headStart?: string
    headEnd?: string
    bodyStart?: string
    bodyEnd?: string
  }
  accessibility?: {
    addBypassLinks?: boolean
  }
}

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, '') || ''
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content)
  }

  const title = config.title ?? "AMC Millwork"
  const description = config.description ?? ''
  const favicon = config.icons?.icon ?? ''
  const socialImage = config.openGraph?.image ?? ''
  const language = sanitizeHtmlValue(config.language) || 'en'
  const configuredAnalyticsId = sanitizeHtmlValue(config.analytics?.googleAnalyticsId)
  const googleAnalyticsId = sanitizeHtmlValue(GA_MEASUREMENT_ID)
  if (configuredAnalyticsId && configuredAnalyticsId !== googleAnalyticsId) {
    throw new Error(`site.json analytics id ${configuredAnalyticsId} does not match ${googleAnalyticsId}`)
  }
  const headStart = config.customScripts?.headStart ?? ''
  const headEnd = config.customScripts?.headEnd ?? ''
  const bodyStart = config.customScripts?.bodyStart ?? ''
  const bodyEnd = config.customScripts?.bodyEnd ?? ''
  const robotsBody = robotsTxt()

  return {
    name: 'figma-site-configuration',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsBody || req.url?.split('?')[0] !== '/robots.txt') return next()

        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(robotsBody)
      })
    },
    generateBundle() {
      if (!robotsBody) return

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: robotsBody,
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let result = html
        result = replaceHtmlCommentSlot(result, 'figma:lang', language)
        result = replaceHtmlCommentSlot(result, 'figma:title', escapeHtmlText(title))
        result = replaceHtmlCommentSlot(result, 'figma:head-start', headStart)
        result = replaceHtmlCommentSlot(result, 'figma:head-end', headEnd)
        result = replaceHtmlCommentSlot(result, 'figma:body-start', bodyStart)
        result = replaceHtmlCommentSlot(result, 'figma:body-end', bodyEnd)

        const tags: HtmlTagDescriptor[] = []
        if (description) {
          tags.push({ tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' })
        }
        if (config.robots?.index === false) {
          tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' })
        }
        if (favicon) {
          tags.push({ tag: 'link', attrs: { rel: 'icon', href: favicon }, injectTo: 'head' })
        }
        if (title) {
          tags.push({ tag: 'meta', attrs: { property: 'og:title', content: title }, injectTo: 'head' })
        }
        if (description) {
          tags.push({ tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' })
        }
        if (socialImage) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: socialImage }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: socialImage }, injectTo: 'head' },
          )
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: 'script',
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: 'head',
            },
            {
              tag: 'script',
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)}, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
`,
              injectTo: 'head',
            },
          )
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: 'style',
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: 'head',
            },
            {
              tag: 'a',
              attrs: { class: 'figma-bypass-link', href: '#root' },
              children: 'Skip to content',
              injectTo: 'body-prepend',
            },
          )
        }

        return {
          html: result,
          tags,
        }
      },
    },
  }
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: 'figma-error-overlay-replay',
    apply: 'serve',
    configureServer(server) {
      let lastError: object | null = null

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void
      server.ws.send = ((...args: any[]) => {
        const payload = args[0]
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type
          if (type === 'error') {
            lastError = payload as object
          } else if (type === 'update' || type === 'full-reload') {
            lastError = null
          }
        }
        return origSend(...args)
      }) as typeof server.ws.send

      server.ws.on('connection', (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError))
        }
      })
    },
  }
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  type ModuleNode = import('vite').ModuleNode
  const hadRefreshBoundary = new Map<string, boolean>()
  const lostRefreshBoundaries = new Set<string>()
  let sendFullReload: (() => void) | null = null

  return {
    name: 'figma-react-refresh-boundary-fallback',
    apply: 'serve',
    enforce: 'post',
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: 'full-reload', path: '*' })
    },
    handleHotUpdate({ modules, server, timestamp }) {
      if (lostRefreshBoundaries.size === 0) return

      const visited = new Set<ModuleNode>()
      const pending = [...modules]
      while (pending.length > 0) {
        const current = pending.pop()
        if (!current || visited.has(current)) continue
        visited.add(current)

        const moduleId = current.id?.split('?')[0]
        if (moduleId && lostRefreshBoundaries.has(moduleId)) {
          const invalidated = new Set<ModuleNode>()
          for (const updatedModule of modules) {
            server.moduleGraph.invalidateModule(updatedModule, invalidated, timestamp, true)
          }
          sendFullReload?.()
          return []
        }

        pending.push(...current.importers)
      }
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes('/node_modules/')) return null

      const moduleId = id.split('?')[0] ?? id
      const hasRefreshBoundary = code.includes('registerExportsForReactRefresh')
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId)
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary)

      if (hasRefreshBoundary) lostRefreshBoundaries.delete(moduleId)
      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        lostRefreshBoundaries.add(moduleId)
        queueMicrotask(() => sendFullReload?.())
      }

      return null
    },
  }
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob) ? options.storiesGlob : [options.storiesGlob]
  const ROUTE = '/.figma/make/kit.html'
  const VIRTUAL_ID = 'virtual:figma-stories'
  const RESOLVED_ID = '\0' + VIRTUAL_ID
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`

  return {
    name: 'figma-make-kit',
    apply: 'serve',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      return STORIES_MODULE
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || ''
        if (url.split('?')[0] !== ROUTE) return next()

        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP))
        } catch (err) {
          next(err as Error)
        }
      })
    },
  }
}
