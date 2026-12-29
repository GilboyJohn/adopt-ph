// Send only the flattened display pixels. Do not read or transmit EXIF,
// camera details, the source filename or the original encoded image.
export async function preparePhoto(file) {
  if (!file || !file.size || file.size > 5 * 1024 * 1024)
    throw Error('Choose a photo up to 5 MiB.')
  if (typeof createImageBitmap !== 'function')
    throw Error('Photo resizing is unavailable in this browser. Keep the illustration or try another browser.')
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  const starts = (bytes) => bytes.every((v, i) => head[i] === v)
  if (!(starts([255, 216, 255]) || starts([137, 80, 78, 71, 13, 10, 26, 10])))
    throw Error('Choose a JPEG or PNG photo.')
  const image = await createImageBitmap(file).catch(() => {
    throw Error('This photo could not be read. Choose another JPEG or PNG.')
  })
  try {
    const scale = Math.min(1, 480 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    const width = canvas.width = Math.max(1, Math.round(image.width * scale))
    const height = canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('Photo resizing is unavailable. Keep the illustration.')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(image, 0, 0, width, height)
    const { data } = ctx.getImageData(0, 0, width, height)
    const rgb = new Uint8Array(width * height * 3)
    for (let i = 0, j = 0; i < data.length; i += 4) {
      rgb[j++] = data[i]
      rgb[j++] = data[i + 1]
      rgb[j++] = data[i + 2]
    }
    let bytes = ''
    for (let start = 0; start < rgb.length; start += 8192)
      bytes += String.fromCharCode(...rgb.subarray(start, start + 8192))
    return { width, height, pixels: btoa(bytes) }
  } finally {
    image.close()
  }
}
