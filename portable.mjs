// Generate a file:// build with no imports or fetches at runtime.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile } from 'node:fs/promises'
const { output } = await build({
  configFile: false,
  plugins: [react()],
  build: {
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: Infinity,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const code = output.find((a) => a.type === 'chunk' && a.isEntry).code
const styles = output.find((a) => a.fileName.endsWith('.css')).source
const logo = 'data:image/svg+xml;base64,' + (await readFile('public/bag.svg')).toString('base64')
const html = (await readFile('index.html', 'utf8'))
  .replace('</head>', () => '<style>' + styles + '</style></head>')
  .replace(
    '<script type="module" src="/src/main.jsx"></script>',
    () => '<script type="module">' + code.replaceAll('</script', '<\\/script') + '</script>',
  )
  .replaceAll('/bag.svg', logo)
await writeFile('The Park Mall Solo Baru.html', html)
await writeFile('Little Plaza.html', html.replace('<html lang="en">', '<html lang="en" data-mall="plaza">'))
console.log('Wrote The Park Mall Solo Baru.html and Little Plaza.html')
