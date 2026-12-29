import { randomUUID } from 'node:crypto'
import { crc32, deflateSync } from 'node:zlib'
import { check, item, requireScope, str } from './public/rules.js'

function chunk(type, data) {
  const bytes = Buffer.alloc(data.length + 12)
  bytes.writeUInt32BE(data.length)
  bytes.write(type, 4, 'ascii')
  data.copy(bytes, 8)
  bytes.writeUInt32BE(crc32(bytes.subarray(4, -4)), bytes.length - 4)
  return bytes
}

// Accept only bounded, uncompressed RGB pixels. A file, source name,
// GPS tag, text chunk or embedded attachment has no field in this format.
function portrait({ width, height, pixels }) {
  for (const side of [width, height])
    check(Number.isInteger(side) && side > 0 && side <= 480, 'Invalid dimensions.')
  const stride = width * 3
  check(typeof pixels === 'string' && pixels.length === width * height * 4,
    'Unexpected pixel count.')
  const rgb = Buffer.from(pixels, 'base64')
  check(rgb.length === stride * height && rgb.toString('base64') === pixels,
    'Invalid pixels.')
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  const lines = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++)
    rgb.copy(lines, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header), chunk('IDAT', deflateSync(lines, { level: 1 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// Called inside the workspace revision transaction. The original stays
// with the operator. Only a freshly encoded, metadata-free portrait is saved.
export function changePhoto(db, state, user, action, data) {
  const dog = item(state.dogs, data.id)
  requireScope(user, dog.shelter)
  if (action === 'remove-photo') {
    db.prepare('DELETE FROM portraits WHERE dog=?').run(dog.id)
    delete dog.photo
    return
  }
  check(action === 'photo' && dog.status !== 'Adopted')
  const keys = ['id', 'alt', 'rights', 'width', 'height', 'pixels']
  check(Object.keys(data).length === keys.length && keys.every((k) => Object.hasOwn(data, k)))
  check(data.rights === true, 'Confirm permission to publish this photo.')
  const alt = str(data.alt, 180)
  const png = portrait(data)
  const token = randomUUID()
  db.prepare('INSERT OR REPLACE INTO portraits (dog, token, image, confirmed) VALUES (?, ?, ?, ?)')
    .run(dog.id, token, png, new Date().toISOString())
  dog.photo = { token, alt }
}
