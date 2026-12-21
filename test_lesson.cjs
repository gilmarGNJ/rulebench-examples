// Manual test run: node test_lesson.cjs (requires Playwright and local Chrome).
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')

async function test() {
  const b = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 840 } })
    const errors = []
    p.on('pageerror', (err) => errors.push(err.message))
    await p.goto(pathToFileURL(path.join(__dirname, 'index.html')).href)
    p.setDefaultTimeout(5500)
    const editor = p.locator('#code')
    const start = await editor.inputValue()
    const result = (hasText) => p.locator('#out').filter({ hasText }).waitFor()
    await p.check('input[value="24"]')
    await p.click('#run')
    await result(/^24$/)
    await p.click('#check')
    await result('Aim for a single fee')
    await editor.fill(start.replace('price * tickets;', 'price * tickets + 3;'))
    await p.click('#check')
    await result('3/3 passed')
    await editor.fill('console.log(;)')
    await p.click('#run')
    await result('SyntaxError')
    await editor.fill('while (true) {}')
    await p.click('#run')
    await result('Stopped after two seconds')
    await p.click('#run')
    await p.click('#reset')
    assert.equal(await editor.inputValue(), start)
    await p.click('#run')
    await result(/^24$/)
    // Give the canceled deadline enough time to fire if it was not cleared.
    await p.waitForTimeout(2200)
    assert.equal(await p.textContent('#out'), '24')
    for (const width of [320, 375, 768, 840, 1200]) {
      await p.setViewportSize({ width, height: 815 })
      assert.ok(await p.locator('html').evaluate(x => x.scrollWidth <= x.clientWidth))
    }
    assert.deepEqual(errors, [])
    console.log('Passed: checkout, scoring, syntax, timeout, reset, five widths.')
  } finally {
    await b.close()
  }
}
test().catch(err => {
  console.error(err.message)
  process.exitCode = 1
})
