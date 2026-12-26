import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function inlineCssPlugin() {
  return {
    name: 'inline-css',
    enforce: 'post',
    generateBundle(_, bundle) {
      const htmlAsset = bundle['index.html']
      if (!htmlAsset || htmlAsset.type !== 'asset') return
      let html = String(htmlAsset.source)
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (fileName.endsWith('.css') && chunk.type === 'asset') {
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const re = new RegExp(`<link[^>]+href="\\/${escaped}"[^>]*>`, 'g')
          if (re.test(html)) {
            html = html.replace(re, `<style>${String(chunk.source)}</style>`)
            delete bundle[fileName]
          }
        }
      }
      htmlAsset.source = html
    },
  }
}

export default defineConfig({
  plugins: [react(), inlineCssPlugin()],
  server: {
    port: 5173
  }
})
