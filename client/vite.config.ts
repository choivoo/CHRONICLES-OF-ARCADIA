import { defineConfig } from 'vite';
/** VITE_SERVER_URL 을 주면 정적 호스팅과 게임 서버를 따로 둘 수 있다 (예: wss://game.example.com/ws) */
export default defineConfig({
  base: './',
  build: { outDir: '../dist/client', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 2500, rollupOptions: { output: { manualChunks: (id: string) => id.includes('node_modules/phaser') ? 'phaser' : /shared\/(data|achievements)/.test(id) ? 'data' : undefined } } },
  server: { host: true, port: 5173, proxy: { '/ws': { target: 'ws://127.0.0.1:8787', ws: true } } },
});
