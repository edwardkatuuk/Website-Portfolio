import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { storePlugin, storePages } from './vanoworship/store/pages.js';

const loaderStyles = readFileSync(new URL('./shared/stage-loader.css', import.meta.url), 'utf8');
const storeTransitions = readFileSync(new URL('./vanoworship/store/transitions.css', import.meta.url), 'utf8');
const loaderBars = {
  portfolio: '<div class="stage-loader-bar"></div>',
  vanoworship: '<div class="stage-loader-track"><div class="stage-loader-fill"></div></div>',
};

export default defineConfig({
  appType: 'mpa',
  base: './',
  plugins: [storePlugin(), {
    name: 'stage-loader',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const page = html.match(/data-boot-page="(portfolio|vanoworship)"/)?.[1];
        // Opt in before the destination stylesheet or React bundle loads.
        if (context.path.startsWith('/vanoworship/')) {
          html = html.replace(/<meta charset=[^>]+>/i, `$&\n    <style>${storeTransitions}</style>`);
        }
        if (!page) return html;

        return html
          .replace('</head>', `<style>${loaderStyles}</style>
    <noscript><style>
      #stage-loader { display: none; }
      #stage-loader + #root > [data-prerendered] { visibility: visible !important; }
    </style></noscript>
    <script>
      window.addEventListener('error', function (event) {
        if (event.target instanceof HTMLScriptElement && event.target.type === 'module') {
          document.getElementById('stage-loader')?.remove();
        }
      }, true);
    </script>
  </head>`)
          .replace('<div id="root"></div>', `<div id="stage-loader" class="stage-loader" aria-hidden="true">${loaderBars[page]}</div>
    <div id="root"></div>`);
      },
    },
  }],
  build: {
    target: 'es2022',
    outDir: 'dist',
    rolldownOptions: {
      input: {
        portfolio: resolve(import.meta.dirname, 'index.html'),
        vanoworship: resolve(import.meta.dirname, 'vanoworship/index.html'),
        vanoworshipId: resolve(import.meta.dirname, 'vanoworship/id/index.html'),
        ...storePages,
      },
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom)[\\/]/ },
          ],
        },
      },
    },
  },
});
