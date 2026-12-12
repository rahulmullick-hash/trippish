import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base ('./') ensures identical asset loading across
// Capacitor Android WebView, GitHub Pages (/trippish/), and Firebase Hosting (/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
