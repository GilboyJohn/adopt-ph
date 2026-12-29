import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { inflateSync } from 'node:zlib'
import { createApp } from '../server.js'

const sample = {
  id: 'dog0', alt: 'A fictional cream dog with a red collar.', rights: true,
  width: 2, height: 1, pixels: 'AP8AAAD/',
}

async function sandbox(t) {
  const keys = { davao: randomUUID(), cebu: randomUUID() }
  const server = createApp({ shared: true, keys })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  function call(path, body, cookie = '') {
    return fetch(origin + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { origin, cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  }
  const login = async (key) => (await call('login', { key }))
    .headers.get('set-cookie').split(';')[0]
  const staff = await login(keys.davao), other = await login(keys.cebu)
  const edit = (values, revision = 0, owner = staff, type = 'photo') =>
    call(type === 'listing' ? 'action' : 'photo', { type, values, revision }, owner)
  return { call, edit, other, staff }
}

test('only assigned staff can save a bounded, described portrait with consent', async (t) => {
  const { call, edit, other } = await sandbox(t)
  assert.equal((await edit(sample, 0, '')).status, 403)
  assert.equal((await edit(sample, 0, other)).status, 400)
  for (const patch of [
    { alt: '  ' }, { alt: 'x'.repeat(181) }, { rights: 'yes' }, { rights: false },
    { width: 0 }, { height: 481 }, { height: 1.5 }, { pixels: '!!!!!!!!' },
    { pixels: 'AAAA' }, { filename: 'private.png' }, { original: 'private' },
  ]) assert.equal((await edit({ ...sample, ...patch })).status, 400)
  assert.equal((await edit({ ...sample, pixels: 'a'.repeat(940001) })).status, 413)
  const data = await (await call('state')).json()
  assert.equal(data.revision, 0)
  assert.equal(data.dogs[0].photo, undefined)
  assert.equal((await call('photo/original')).status, 404)
})

test('serves only RGB PNG, revokes on hold, replacement and confirmed removal', async (t) => {
  const { call, edit, staff, other } = await sandbox(t)
  const first = await (await edit(sample)).json()
  const photo = first.dogs[0].photo
  assert.deepEqual(Object.keys(photo).sort(), ['alt', 'token'])
  assert.equal(photo.alt, sample.alt)
  const old = 'photo/' + photo.token
  const response = await call(old)
  assert.equal(response.headers.get('content-type'), 'image/png')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const bytes = Buffer.from(await response.arrayBuffer())
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  const chunks = []
  for (let i = 8; i < bytes.length;) {
    const size = bytes.readUInt32BE(i)
    chunks.push(bytes.toString('ascii', i + 4, i + 8))
    if (chunks.at(-1) === 'IDAT') {
      const scan = inflateSync(bytes.subarray(i + 8, i + 8 + size))
      assert.equal(scan.subarray(1).toString('base64'), sample.pixels)
    }
    i += 12 + size
  }
  assert.deepEqual(chunks, ['IHDR', 'IDAT', 'IEND'])
  const dog = { id: sample.id }
  assert.equal((await edit(dog, 1, staff, 'listing')).status, 200)
  assert.equal((await call(old)).status, 404)
  assert.equal((await edit(dog, 2, staff, 'listing')).status, 200)
  assert.equal((await call(old)).status, 200)
  assert.equal((await edit(sample, 0)).status, 409)
  const next = await (await edit(sample, 3)).json()
  const current = 'photo/' + next.dogs[0].photo.token
  assert.equal((await call(old)).status, 404)
  assert.equal((await call(current)).status, 200)
  assert.equal((await edit(dog, 4, other, 'remove-photo')).status, 400)
  const deleted = await (await edit(dog, 4, staff, 'remove-photo')).json()
  assert.equal(deleted.dogs[0].photo, undefined)
  assert.equal(deleted.dogs[0].art, 0)
  assert.equal((await call(current)).status, 404)
})
