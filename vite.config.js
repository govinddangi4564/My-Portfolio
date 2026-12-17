import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function localApiDevPlugin(env) {
  return {
    name: 'local-api-dev-middleware',
    apply: 'serve',
    configureServer(server) {
      // Load server-only env vars into Node dev process (never bundled to client)
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }
      if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
        process.env.GEMINI_MODEL = env.GEMINI_MODEL;
      }
      if (env.VITE_CAL_LINK && !process.env.VITE_CAL_LINK) {
        process.env.VITE_CAL_LINK = env.VITE_CAL_LINK;
      }

      const attachApiRoute = (route, modulePath) => {
        server.middlewares.use(route, async (req, res) => {
          try {
            const chunks = [];
            for await (const chunk of req) {
              chunks.push(chunk);
            }
            const rawBody = Buffer.concat(chunks).toString('utf8');
            const { default: handler } = await import(modulePath);

            const mockReq = {
              method: req.method,
              headers: req.headers,
              socket: req.socket,
              body: rawBody,
            };

            const mockRes = {
              setHeader(name, value) {
                res.setHeader(name, value);
              },
              status(code) {
                res.statusCode = code;
                return this;
              },
              json(payload) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify(payload));
                return this;
              },
            };

            await handler(mockReq, mockRes);
          } catch (err) {
            console.error(`Local ${route} middleware error:`, err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Local API middleware error.' }));
          }
        });
      };

      attachApiRoute('/api/chat', './api/chat.js');
      attachApiRoute('/api/github-contributions', './api/github-contributions.js');
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), localApiDevPlugin(env)],
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('three') || id.includes('@react-three')) {
                return 'vendor-three';
              }
              if (id.includes('framer-motion') || id.includes('lenis')) {
                return 'vendor-motion';
              }
              if (id.includes('lucide-react') || id.includes('react-icons')) {
                return 'vendor-icons';
              }
              if (id.includes('react') || id.includes('react-dom')) {
                return 'vendor-react';
              }
            }
          },
        },
      },
    },
  };
});
