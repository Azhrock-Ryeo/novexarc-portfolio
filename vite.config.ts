import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { defineConfig, loadEnv, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * main.tsx starts the app with `import("./startApp")`. On its own, the browser
 * would only begin downloading the app when that line runs. This adds preload
 * links to index.html so the app's code and styles download immediately, in
 * parallel with the hero picture.
 */
function preloadApp(): Plugin {
  return {
    name: "novexarc-preload-app",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, context) {
        const chunks = Object.values(context.bundle ?? {});
        const app = chunks.find((chunk) => chunk.type === "chunk" && chunk.facadeModuleId?.replaceAll("\\", "/").endsWith("/src/startApp.tsx"));
        if (!app || app.type !== "chunk") return [];
        const scripts = [app.fileName, ...app.imports];
        const styles = [...(app.viteMetadata?.importedCss ?? [])];
        const earth = chunks.find((chunk) => chunk.type === "chunk" && /(^|\/)createGlobe-/.test(chunk.fileName));
        return [
          // Lets the page fetch the Earth's 3D code ahead of time without running it (useEarthGlobe.ts).
          ...(earth ? [{ tag: "script", children: `window.__novexarcEarthCode=${JSON.stringify("/" + earth.fileName)};`, injectTo: "head" as const }] : []),
          ...scripts.map((file) => ({ tag: "link", attrs: { rel: "modulepreload", crossorigin: true, href: `/${file}` }, injectTo: "head" as const })),
          ...styles.map((file) => ({ tag: "link", attrs: { rel: "preload", as: "style", crossorigin: true, href: `/${file}` }, injectTo: "head" as const })),
        ];
      },
    },
  };
}

/**
 * On Vercel, the files in /api run as server functions. This makes the same
 * files answer on your own computer (npm run dev / npm run preview), so the
 * content manager works locally. Settings come from .env.local.
 */
function cmsApi(): Plugin {
  const serve: Connect.NextHandleFunction = (req, res, next) => {
    const name = /^\/api\/([a-z]+)(\?|$)/.exec(req.url ?? "")?.[1];
    if (!name) return next();
    const file = pathToFileURL(resolve(process.cwd(), "api", `${name}.js`)).href;
    import(/* @vite-ignore */ file).then((module) => module.default(req, res), () => { res.statusCode = 404; res.end("{}"); });
  };
  return {
    name: "novexarc-cms-api",
    config(_config, { mode }) { Object.assign(process.env, loadEnv(mode, process.cwd(), "")); },
    configureServer(server) { server.middlewares.use(serve); },
    configurePreviewServer(server) { server.middlewares.use(serve); },
  };
}

export default defineConfig({
  plugins: [cmsApi(), react(), tailwindcss(), preloadApp()],
});
