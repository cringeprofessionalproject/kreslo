import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Делает основной CSS-файл неблокирующим для первого кадра WebKit/Telegram WebView,
 * чтобы встроенный в index.html экран загрузки «КРЕСЛО» со шкалой прогресса отрисовался за ~80 мс.
 */
function nonBlockingBootCssPlugin(): Plugin {
  return {
    name: 'kreslo-non-blocking-boot-css',
    enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(
        /<link rel="stylesheet" crossorigin href="(\.\/assets\/[^"]+\.css)">/g,
        (_full, href: string) =>
          `<link rel="preload" as="style" crossorigin href="${href}">` +
          `<link rel="stylesheet" id="kreslo-main-css" media="print" onload="this.media='all';window.__kresloCssDone=true;window.__kresloOnCss&&window.__kresloOnCss()" crossorigin href="${href}">` +
          `<noscript><link rel="stylesheet" crossorigin href="${href}"></noscript>`
      );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), nonBlockingBootCssPlugin()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'vendor-react';
          if (id.includes('node_modules/mediabunny')) return 'vendor-mediabunny';
          if (
            id.includes('/src/ui/CharacterArt') ||
            id.includes('/src/ui/SceneBackdrop') ||
            id.includes('/src/ui/Icons')
          ) {
            return 'ui-art';
          }
          if (
            id.includes('/src/game/skillCheckSync') ||
            id.includes('/src/game/skillChecksData')
          ) {
            return 'game-checks';
          }
          if (id.includes('/src/game/proInsights')) return 'game-insights';
        },
      },
    },
  },
});
