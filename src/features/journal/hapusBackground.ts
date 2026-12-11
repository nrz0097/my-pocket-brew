export interface BackgroundRemovalResult {
  dataUrl: string
  method: 'ai' | 'canvas' | 'original'
}

export interface BackgroundRemovalOptions {
  onProgress?: (percent: number, stage: string) => void
}

/**
 * Resize an image File/Blob to fit within maxDim to keep AI segmentation fast
 * and prevent OOM on high-megapixel Android cameras.
 */
async function loadAndResizeImage(
  source: File | Blob | string,
  maxDim = 800,
): Promise<{ canvas: HTMLCanvasElement; blob: Blob }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    const isString = typeof source === 'string'
    const url = isString ? source : URL.createObjectURL(source)
    el.onload = () => {
      if (!isString) URL.revokeObjectURL(url)
      resolve(el)
    }
    el.onerror = () => {
      if (!isString) URL.revokeObjectURL(url)
      reject(new Error('Gagal membaca gambar'))
    }
    el.src = url
  })

  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas tidak tersedia')
  ctx.drawImage(img, 0, 0, width, height)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Gagal memproses gambar'))),
      'image/png',
    )
  })

  return { canvas, blob }
}

/**
 * Trim excess transparent border around the cutout so coffee bags sit flush
 * on the display shelf, then export a lightweight transparent WebP/PNG data URL.
 */
async function trimAndExportTransparent(
  source: Blob | HTMLCanvasElement,
  maxOutDim = 540,
): Promise<string> {
  let canvas: HTMLCanvasElement
  if (source instanceof HTMLCanvasElement) {
    canvas = source
  } else {
    const loaded = await loadAndResizeImage(source, 900)
    canvas = loaded.canvas
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas tidak tersedia')

  const { width, height } = canvas
  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data

  let minX = width
  let minY = height
  let maxX = 0
  let maxY = 0
  let hasOpaque = false

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha > 90) {
        hasOpaque = true
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  if (!hasOpaque) {
    minX = 0
    minY = 0
    maxX = width - 1
    maxY = height - 1
  }

  const cropW = Math.max(1, maxX - minX + 1)
  const cropH = Math.max(1, maxY - minY + 1)
  const padX = Math.round(cropW * 0.01)
  const padY = Math.round(cropH * 0.01)

  const targetW = cropW + padX * 2
  const targetH = cropH + padY * 2
  const outScale = Math.min(1, maxOutDim / Math.max(targetW, targetH))
  const finalW = Math.max(1, Math.round(targetW * outScale))
  const finalH = Math.max(1, Math.round(targetH * outScale))

  const outCanvas = document.createElement('canvas')
  outCanvas.width = finalW
  outCanvas.height = finalH
  const outCtx = outCanvas.getContext('2d')
  if (!outCtx) throw new Error('Canvas output tidak tersedia')

  outCtx.drawImage(
    canvas,
    minX,
    minY,
    cropW,
    cropH,
    Math.round(padX * outScale),
    Math.round(padY * outScale),
    Math.round(cropW * outScale),
    Math.round(cropH * outScale),
  )

  // Prefer WebP with alpha for compact IndexedDB & backup size; fallback to PNG
  const webp = outCanvas.toDataURL('image/webp', 0.88)
  if (webp.startsWith('data:image/webp')) {
    return webp
  }
  return outCanvas.toDataURL('image/png')
}

/**
 * Offline fallback: edge-connected flood fill background removal using border color samples.
 */
function removeBackgroundCanvasFallback(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const { width, height } = canvas
  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data

  // Sample 4 corner blocks to estimate background color
  const sampleCoords: [number, number][] = [
    [2, 2],
    [width - 3, 2],
    [2, height - 3],
    [width - 3, height - 3],
    [Math.floor(width / 2), 2],
    [2, Math.floor(height / 2)],
    [width - 3, Math.floor(height / 2)],
  ]

  let rSum = 0
  let gSum = 0
  let bSum = 0
  let count = 0
  for (const [sx, sy] of sampleCoords) {
    const cx = Math.max(0, Math.min(width - 1, sx))
    const cy = Math.max(0, Math.min(height - 1, sy))
    const idx = (cy * width + cx) * 4
    rSum += data[idx]
    gSum += data[idx + 1]
    bSum += data[idx + 2]
    count++
  }

  const bgR = rSum / count
  const bgG = gSum / count
  const bgB = bSum / count

  const visited = new Uint8Array(width * height)
  const queue = new Int32Array(width * height)
  let head = 0
  let tail = 0

  const hardThreshold = 52
  const softThreshold = 78

  const colorDist = (pIdx: number) => {
    const dr = data[pIdx] - bgR
    const dg = data[pIdx + 1] - bgG
    const db = data[pIdx + 2] - bgB
    return Math.sqrt(dr * dr + dg * dg + db * db)
  }

  const enqueue = (x: number, y: number) => {
    const pos = y * width + x
    if (visited[pos]) return
    const dist = colorDist(pos * 4)
    if (dist <= softThreshold) {
      visited[pos] = 1
      queue[tail++] = pos
    }
  }

  for (let x = 0; x < width; x++) {
    enqueue(x, 0)
    enqueue(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y)
    enqueue(width - 1, y)
  }

  while (head < tail) {
    const pos = queue[head++]
    const pIdx = pos * 4
    const dist = colorDist(pIdx)

    if (dist <= hardThreshold) {
      data[pIdx + 3] = 0
    } else {
      const ratio = (dist - hardThreshold) / (softThreshold - hardThreshold)
      data[pIdx + 3] = Math.round(data[pIdx + 3] * Math.min(1, Math.max(0, ratio)))
    }

    const x = pos % width
    const y = (pos - x) / width
    if (x > 0) enqueue(x - 1, y)
    if (x < width - 1) enqueue(x + 1, y)
    if (y > 0) enqueue(x, y - 1)
    if (y < height - 1) enqueue(x, y + 1)
  }

  ctx.putImageData(imgData, 0, 0)
  return canvas
}

/**
 * Remove background from a coffee bag photo automatically.
 * Primary: AI on-device via @imgly/background-removal.
 * Fallback: Offline Canvas edge-floodfill if AI fails or device is offline without cached model.
 */
export async function hapusBackgroundOtomatis(
  file: File | Blob,
  options: BackgroundRemovalOptions = {},
): Promise<BackgroundRemovalResult> {
  const { onProgress } = options
  onProgress?.(10, 'Menyiapkan foto…')

  const { canvas, blob } = await loadAndResizeImage(file, 760)

  try {
    onProgress?.(20, 'Memuat model AI penghapus background…')
    const { removeBackground } = await import('@imgly/background-removal')

    const resultBlob = await removeBackground(blob, {
      model: 'isnet_quint8',
      output: {
        format: 'image/png',
        quality: 0.9,
      },
      progress: (_key: string, current: number, total: number) => {
        if (total > 0) {
          const pct = Math.min(92, Math.max(25, Math.round(25 + (current / total) * 65)))
          onProgress?.(pct, 'Menghapus background dengan AI…')
        }
      },
    })

    onProgress?.(95, 'Merapikan potongan bungkus kopi…')
    const dataUrl = await trimAndExportTransparent(resultBlob)
    onProgress?.(100, 'Selesai')
    return { dataUrl, method: 'ai' }
  } catch (err) {
    console.warn('AI background removal gagal, beralih ke mode offline Canvas:', err)
    onProgress?.(65, 'Mode offline: memproses background…')
    const cleanedCanvas = removeBackgroundCanvasFallback(canvas)
    onProgress?.(95, 'Merapikan potongan…')
    const dataUrl = await trimAndExportTransparent(cleanedCanvas)
    onProgress?.(100, 'Selesai (Mode Offline)')
    return { dataUrl, method: 'canvas' }
  }
}

/**
 * Convert original photo to a compact data URL (for user toggle if they prefer keeping original background).
 */
export async function prosesFotoAsliRingan(file: File | Blob, maxDim = 600): Promise<string> {
  const { canvas } = await loadAndResizeImage(file, maxDim)
  const webp = canvas.toDataURL('image/webp', 0.85)
  if (webp.startsWith('data:image/webp')) return webp
  return canvas.toDataURL('image/jpeg', 0.85)
}
