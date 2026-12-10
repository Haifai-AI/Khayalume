import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative URLs so the build works from any sub-path (artifact viewers, static hosts).
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // Inline the calligraphy mask into the CSS so it never depends on a server path.
    // Everything else (the template pictures) stays a separate, lazily loaded file.
    assetsInlineLimit: (file) => file.endsWith('logo-mask.png'),
  },
});
