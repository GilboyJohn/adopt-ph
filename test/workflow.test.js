import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed, apply, project } from '../public/model.js'
const admin = { id: 'demo', staff: true, scope: '*' },
  guest = { id: 'visitor', staff: false },
  other = { id: 'other', staff: true, scope: 'unrelated' }
test('applicant data stays with the shelter and applicant', () => {
  const s = seed(),
    d = {
      id: 'dog0',
      alias: 'Sample',
      plan: 'Walks',
      email: 'a@example.org',
      visit: '2030-01-01',
    }
  apply(s, 'apply', d, guest)
  assert.throws(() => apply(s, 'apply', d, guest))
  assert.equal(project(s, other).inbox.length, 0)
  assert.equal(project(s, other).mine.length, 0)
  assert.throws(() => apply(s, 'advance', { id: s.requests[0].id }, other))
  apply(s, 'apply', d, { id: 'visitor2' })
  const r = s.requests[0]
  for (let i = 0; i < 4; i++) apply(s, 'advance', { id: r.id }, admin)
  assert.equal(r.stage, 'Adopted')
  assert.equal(s.requests[1].stage, 'Placed elsewhere')
  assert.equal(project(s, guest).dogs.length, 5)
})
test('only matching staff can pause listings', () => {
  const s = seed()
  assert.throws(() => apply(s, 'listing', { id: 'dog0' }, other))
  apply(s, 'listing', { id: 'dog0' }, admin)
  assert.equal(project(s, guest).dogs.length, 5)
})
