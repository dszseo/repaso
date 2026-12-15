// Genera los iconos PNG de la PWA (signo de dividir).
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'public/icons')
await mkdir(outDir, { recursive: true })
const BG = '#1f4e5f', FG = '#f6f4ef'
const signo = (s) => `<g transform="translate(256 256) scale(${s})" fill="${FG}"><circle cx="0" cy="-120" r="42"/><rect x="-150" y="-26" width="300" height="52" rx="26"/><circle cx="0" cy="120" r="42"/></g>`
const normal = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="96" fill="${BG}"/>${signo(1)}</svg>`
const mask = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="${BG}"/>${signo(0.75)}</svg>`
const png = async (svg, size, name) => writeFile(resolve(outDir, name), await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer())
await png(normal, 192, 'icon-192.png'); await png(normal, 512, 'icon-512.png'); await png(normal, 180, 'apple-touch-icon.png')
await png(mask, 192, 'icon-maskable-192.png'); await png(mask, 512, 'icon-maskable-512.png')
console.log('Iconos hechos')
