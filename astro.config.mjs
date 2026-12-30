import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://atlas-quimico-ar.vercel.app',
  output: 'static',
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 650,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            const norm = id.replace(/\\/g, '/');
            if (
              norm.includes('/node_modules/react/') ||
              norm.includes('/node_modules/react-dom/') ||
              norm.includes('/node_modules/scheduler/')
            ) {
              return 'react-vendor';
            }
            if (norm.includes('/node_modules/three/')) return 'three-vendor';
            if (norm.includes('/node_modules/@xyflow/')) return 'xyflow-vendor';
            if (norm.includes('/node_modules/d3-')) return 'd3-vendor';
            if (norm.includes('/node_modules/motion/') || norm.includes('/node_modules/framer-motion/')) {
              return 'motion-vendor';
            }
            return undefined;
          },
        },
      },
    },
  },
});
