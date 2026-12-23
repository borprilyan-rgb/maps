import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdir, readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'

const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
}
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    const file = resolve('dist', '.' + (path === '/' ? '/index.html' : path))
    if (!file.startsWith(resolve('dist') + sep)) throw Error()
    const data = await readFile(file)
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
    res.end(data)
  } catch {
    res.writeHead(404).end()
  }
})
await mkdir('.checks', { recursive: true })
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const url = 'http://127.0.0.1:' + server.address().port
let browser
try {
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e)
    console.log(e)
  })
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) console.log(m.type(), m.text().slice(0, 320))
  })
  const snap = async (name) => {
    await page.waitForTimeout(450)
    await page.screenshot({ path: '.checks/' + name + '.png' })
    console.log('Captured', name)
  }
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await page.goto(url)
  await page.locator('.pins').waitFor({ timeout: 30000 })
  await page.getByRole('button', { name: 'GF · Ground Floor' }).waitFor()
  await snap('solo')
  await click('Gunakan Bahasa Indonesia')
  await page.getByRole('button', { name: 'GF · Lantai Dasar' }).waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), 'id')
  assert.equal(new URL(page.url()).searchParams.get('lang'), 'id')
  await snap('solo-id')
  await click('Panduan peta')
  await page.getByText(/Peta ilustrasi independen/).waitFor()
  await click('Jelajahi mal')
  await click('Switch to English')
  assert.ok(await page.locator('canvas').isVisible())
  await click('LG · Lower Ground')
  await snap('lower')
  await click('FF · First Floor')
  await snap('first')
  await click('SF · Second Floor')
  await snap('second')
  await click('The Park Mall Solo Baru home')
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('solo-mobile')
  const entryX = () => page.locator('[data-place="entry"]').evaluate((b) => b.style.left)
  const originX = await entryX()
  await click('Gunakan Bahasa Indonesia')
  await snap('solo-id-mobile')
  assert.equal(await entryX(), originX)
  await click('Cari toko dan tempat')
  await page.getByRole('searchbox').fill('bioskop')
  await page.locator('.result').filter({ hasText: 'Cinema XXI' }).click()
  await click('Lihat rute')
  await click('Tanpa tangga')
  await page.getByText('Gunakan lift ke SF', { exact: true }).waitFor()
  await snap('solo-id-route')
  // Capture the share target without using the system clipboard.
  await page.evaluate(() => {
    navigator.clipboard.writeText = async (value) => {
      window.sharedLink = value
    }
  })
  await click('Salin tautan rute')
  await page.getByRole('button', { name: 'Tautan disalin' }).waitFor()
  const shared = new URL(await page.evaluate(() => window.sharedLink))
  assert.deepEqual(Object.fromEntries(shared.searchParams), {
    mall: 'solo',
    lang: 'id',
    from: 'entry',
    to: 'cinema-xxi',
    stepFree: '1',
  })
  await click('Lanjut di SF')
  await click('Langkah')
  await page
    .getByText(/Ke arah utara/)
    .first()
    .waitFor()
  await snap('solo-id-steps')
  await click('Kembali ke peta')
  await click('Switch to English')
  await page.getByText('Arrive at Cinema XXI', { exact: true }).waitFor()
  await click('Finish')
  await click('The Park Mall Solo Baru home')
  await click('Switch to 2D')
  await snap('solo-plan')
  await click('Search shops and places')
  await page.getByRole('searchbox').fill('Cinema XXI')
  await page.locator('.result').first().click()
  await click('Preview route')
  await click('Step-free')
  await page.getByText('Take the elevator to SF', { exact: true }).waitFor()
  await snap('solo-walk')
  await click('Continue on SF')
  await click('Steps')
  await snap('solo-steps')
  await click('Back to map')
  await click('Finish')
  await click('Switch mall')
  await page.getByRole('link', { name: /Little Plaza/ }).click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.locator('.pins').waitFor({ timeout: 30000 })
  await snap('desktop')
  assert.equal(await page.locator('canvas').isVisible(), true)
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('phone')
  await page.locator('[data-place="entry"]').waitFor()
  await page.locator('[data-place="bean"]').click()
  await snap('details')
  await click('Get directions')
  await snap('walk')
  await click('Steps')
  await page.getByText('Back to map').click()
  await click('Close route')
  await click('L1 · Style Avenue')
  await page.locator('[data-place="pearl"]').waitFor()
  await click('L2 · Play Park')
  await snap('play')
  await click('L3 · Sky Terrace')
  await click('Switch to 2D')
  await snap('plan')
  const caption = await page.locator('.floor-caption').boundingBox()
  const lift = await page.locator('[data-place="lift-3"]').boundingBox()
  assert.ok(caption.y + caption.height < lift.y)
  await click('Switch to 3D')
  await click('Search shops and places')
  await page.getByRole('searchbox').fill('Sky Cafe')
  await page.locator('.result').first().click()
  await click('Get directions')
  await click('Step-free')
  await page.getByText('Take the elevator to L3', { exact: true }).waitFor()
  await click('Continue on L3')
  await snap('upper')
  await click('Finish')
  await page.setViewportSize({ width: 1280, height: 720 })
  await click('Little Plaza home')
  await snap('laptop')
  await click('Dining')
  assert.equal((await page.locator('.result').count()) > 8, true)
  await page.keyboard.press('Escape')
  await click('Directions')
  await page.getByRole('searchbox').fill('echo')
  await page.locator('.result').first().click()
  await snap('route')
  await click('Steps')
  await snap('steps')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Close route' }).waitFor()
  await page.goto(url + '/?from=market&to=boba')
  await page.getByText('Take the escalators to L1', { exact: true }).waitFor()
  await page.locator('.pins').waitFor()
  await click('Step-free')
  await page.getByText('Take the elevator to L1', { exact: true }).waitFor()
  await click('Continue on L1')
  await click('Finish')
  await click('Map guide')
  await click('Explore the mall')
  await click('Zoom in')
  await click('Zoom out')
  await click('Reset map view')
  await click('Show starting point')
  if (existsSync('The Park Mall Solo Baru.html')) {
    await page.goto(pathToFileURL(resolve('The Park Mall Solo Baru.html')).href)
    await page.locator('.pins').waitFor()
    assert.ok(await page.locator('canvas').isVisible())
    await click('Switch mall')
    await click('Map guide & sources')
    await page.getByText(/Independent concept map/).waitFor()
    await click('Explore the mall')
    await click('SF · Second Floor')
    await page.locator('[data-place="cinema-xxi"]').waitFor()
    await click('Gunakan Bahasa Indonesia')
    await page.getByRole('button', { name: 'SF · Lantai 2', pressed: true }).waitFor()
    await click('Switch to English')
    console.log('Solo Baru portable file passed')
  }
  if (existsSync('Little Plaza.html')) {
    await page.goto(pathToFileURL(resolve('Little Plaza.html')).href)
    await page.locator('.pins').waitFor()
    assert.equal(await page.locator('canvas').isVisible(), true)
    await click('L2 · Play Park')
    await page.locator('[data-place="cosmo"]').waitFor()
    console.log('Portable HTML works directly from disk')
  }
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name === 'webgl2' ? null : get.call(this, name, ...args)
    }
  })
  await page.goto(shared.href)
  await page.locator('.plan').waitFor()
  await click('Lanjut di SF')
  await page.getByText('Tiba di Cinema XXI', { exact: true }).waitFor()
  await click('Selesai')
  await page.goto(url + '/?mall=solo&from=entry&to=cinema-xxi&stepFree=1')
  await page.locator('.plan').waitFor()
  await click('Continue on SF')
  await page.getByText('Arrive at Cinema XXI', { exact: true }).waitFor()
  await click('Finish')
  // The longer Solo Baru title must leave both header actions and language switch reachable.
  for (const [width, height] of [
    [320, 640],
    [375, 812],
    [430, 932],
    [768, 1024],
    [568, 320],
    [844, 390],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    const ok = await page.locator('header').evaluate((h) => {
      const [brand, search, actions] = Array.from(h.children, (c) => c.getBoundingClientRect())
      return (
        actions.right <= innerWidth + 1 &&
        brand.right <= actions.left &&
        (search.top >= actions.bottom || (brand.right <= search.left && search.right <= actions.left))
      )
    })
    assert.ok(ok, 'Overlapping map controls at ' + width + ' × ' + height)
  }
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(url + '/?mall=plaza')
  await page.locator('.plan').waitFor()
  await click('L3 · Sky Terrace')
  await page.locator('[data-place="sky"]').click()
  await click('Get directions')
  await page.locator('.trail').waitFor()
  assert.deepEqual(errors, [])
  console.log('Browser checks passed')
} finally {
  await browser?.close()
  server.close()
}
