import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS === "true" ? "/amelie-threejs-learn/" : "/",
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
})
