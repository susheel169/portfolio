// A local maintenance tool. This script renders the same renderer used by the site.
// It only compiles the project's own, dependency-free geometry module.
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import ts from 'typescript'
const source = await readFile('src/graphics/core.ts', 'utf8')
const js = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: 'var exports = {};\n' + js })
  for (const [name, size, mesh] of [
    ['640', 640, false],
    ['1300', 1300, false],
    ['mesh', 1000, true],
  ]) {
    const data = await page.evaluate(
      ({ size, mesh }) => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = mesh ? size : 1640
        const scene = window.exports.createCore(canvas)
        scene.draw(0, 0, 0, mesh)
        const gl = canvas.getContext('webgl2')
        if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('Core draw failed')
        const still = document.createElement('canvas')
        still.width = still.height = size
        const context = still.getContext('2d')
        context.imageSmoothingQuality = 'high'
        context.drawImage(canvas, 0, 0, size, size)
        scene.dispose()
        return still.toDataURL('image/webp', mesh ? 0.85 : 0.92)
      },
      { size, mesh },
    )
    if (!data.startsWith('data:image/webp;base64,')) throw Error('WebP encoding unavailable')
    await writeFile('public/core-' + name + '.webp', Buffer.from(data.split(',')[1], 'base64'))
  }
} finally {
  await browser.close()
}
