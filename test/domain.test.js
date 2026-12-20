import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, project, seed, visitToday } from '../public/model.js'
import { Invalid } from '../public/rules.js'

const guest = { id: null, role: 'guest', scope: '', staff: false }
const adopter = { id: 'first', role: 'adopter', scope: '', staff: false }
const other = { ...adopter, id: 'second' }
const davao = { id: 'staff1', role: 'manager', scope: 'davao', staff: true }
const cebu = { ...davao, id: 'staff2', scope: 'cebu' }
const admin = { id: 'root', role: 'admin', scope: '*', staff: true }
const milo = { id: 'dog0' }
const tala = { id: 'dog1' }
const details = {
  ...milo,
  alias: 'Kai',
  email: 'fiction@example.org',
  plan: 'Daily walks and training',
  visit: visitToday(),
}

test('public visitors can browse but never read private records or write', () => {
  const s = seed()
  apply(s, 'apply', details, adopter)
  apply(s, 'save', milo, adopter)
  apply(s, 'listing', tala, cebu)
  const data = project(s, guest)
  assert.equal(data.shelters.length, 3)
  assert.equal(data.dogs.length, 5)
  assert.ok(data.dogs.every((dog) => dog.status === 'Available'))
  for (const key of ['saved', 'mine', 'inbox', 'scopes'])
    assert.deepEqual(data[key], [])
  assert.equal(data.root, false)
  assert.ok(!JSON.stringify(data).includes(details.email))
  const before = structuredClone(s)
  for (const type of [
    'save',
    'apply',
    'listing',
    'intake',
    'shelter',
    'withdraw',
    'decline',
    'advance',
  ])
    assert.throws(() => apply(s, type, details, guest), /Sign in/)
  assert.deepEqual(s, before)
})

test('account saves and applications survive reloads without mixing identities', () => {
  const s = seed()
  delete s.saved // older workspace
  assert.deepEqual(project(s, adopter).saved, [])
  apply(s, 'save', { ...milo, owner: other.id }, adopter)
  apply(s, 'save', tala, other)
  apply(
    s,
    'apply',
    {
      ...details,
      owner: other.id,
      shelter: 'cebu',
      stage: 'Adopted',
      name: 'Other',
    },
    adopter,
  )
  const persisted = JSON.parse(JSON.stringify(s))
  const secondDevice = { ...adopter, displayName: 'Updated alias' }
  const view = project(persisted, secondDevice)
  assert.deepEqual(view.saved, [milo.id])
  assert.equal(view.mine.length, 1)
  assert.equal(view.mine[0].name, 'Milo')
  assert.equal(view.mine[0].shelter, 'davao')
  assert.equal(view.mine[0].stage, 'Applied')
  assert.ok(!('owner' in view.mine[0]))
  assert.deepEqual(project(persisted, other).mine, [])
  assert.deepEqual(project(persisted, admin).saved, [])
  assert.throws(
    () => apply(persisted, 'apply', details, secondDevice),
    /already/,
  )
  apply(persisted, 'save', milo, secondDevice)
  assert.deepEqual(project(persisted, adopter).saved, [])
  assert.deepEqual(project(persisted, other).saved, [tala.id])
})

test('inbox access follows the current shelter and never exposes account identifiers', () => {
  const s = seed()
  apply(s, 'apply', details, adopter)
  apply(s, 'apply', { ...details, ...tala, email: 'other@example.org' }, other)
  const a = project(s, davao)
  assert.deepEqual(
    a.scopes.map((x) => x.id),
    ['davao'],
  )
  assert.equal(a.inbox.length, 1)
  assert.equal(a.inbox[0].email, details.email)
  assert.ok(!('owner' in a.inbox[0]))
  assert.ok(!JSON.stringify(a).includes('other@example.org'))
  assert.deepEqual(
    project(s, cebu).inbox.map((x) => x.dog),
    [tala.id],
  )
  assert.equal(project(s, admin).inbox.length, 2)
  const ref = { id: a.inbox[0].id, shelter: 'cebu' }
  for (const actor of [cebu, adopter, other]) {
    for (const cmd of ['advance', 'decline'])
      assert.throws(() => apply(s, cmd, ref, actor), Invalid)
  }
  for (const actor of [other, davao, admin])
    assert.throws(() => apply(s, 'withdraw', ref, actor), Invalid)
  apply(s, 'advance', ref, davao)
  assert.equal(project(s, adopter).mine[0].stage, 'Interview')
  apply(s, 'decline', ref, davao)
  const closed = project(s, davao).inbox[0]
  assert.equal(closed.stage, 'Declined')
  for (const field of ['email', 'plan', 'visit']) assert.ok(!(field in closed))
  assert.equal(project(s, adopter).mine[0].email, details.email)
  assert.throws(() => apply(s, 'advance', ref, davao), /closed/)
})

test('a paused profile and its saves return when reopened, while requests remain withdrawable', () => {
  const s = seed()
  apply(s, 'save', milo, adopter)
  apply(s, 'apply', details, adopter)
  apply(s, 'listing', milo, davao)
  const ref = { id: project(s, adopter).mine[0].id }
  assert.equal(project(s, adopter).mine[0].paused, true)
  assert.deepEqual(project(s, adopter).saved, [])
  assert.ok(!project(s, cebu).dogs.some((dog) => dog.id === milo.id))
  assert.equal(project(s, davao).dogs[0].status, 'On hold')
  assert.throws(() => apply(s, 'save', milo, other), Invalid)
  assert.throws(() => apply(s, 'apply', details, other), Invalid)
  assert.throws(() => apply(s, 'advance', ref, davao), /Reopen/)
  apply(s, 'withdraw', ref, adopter)
  apply(s, 'listing', milo, davao)
  assert.deepEqual(project(s, adopter).saved, [milo.id])
  apply(s, 'apply', details, adopter)
  assert.deepEqual(
    project(s, adopter).mine.map((x) => x.stage),
    ['Applied', 'Withdrawn'],
  )
  assert.throws(() => apply(s, 'withdraw', ref, adopter), /closed/)
})

test('a new staff grant does not permit deciding one’s own application', () => {
  const s = seed()
  apply(s, 'apply', details, adopter)
  const promoted = { ...davao, id: adopter.id }
  const review = project(s, promoted).inbox[0]
  assert.equal(review.canReview, false)
  for (const cmd of ['advance', 'decline'])
    assert.throws(
      () => apply(s, cmd, { id: review.id }, promoted),
      /Another staff/,
    )
  apply(s, 'advance', { id: review.id }, admin)
  assert.equal(project(s, promoted).mine[0].stage, 'Interview')
  assert.deepEqual(project(s, adopter).inbox, [])
})

test('completion closes only competing open applications and removes the public listing', () => {
  const s = seed()
  apply(s, 'apply', details, adopter)
  apply(s, 'withdraw', { id: s.requests[0].id }, adopter)
  apply(s, 'apply', details, adopter)
  apply(s, 'apply', details, other)
  apply(s, 'apply', { ...details, ...tala }, other)
  const ref = { id: project(s, adopter).mine[0].id }
  for (const stage of ['Interview', 'Meet and greet', 'Approved', 'Adopted']) {
    apply(s, 'advance', ref, davao)
    assert.equal(project(s, adopter).mine[0].stage, stage)
  }
  assert.deepEqual(
    project(s, other).mine.map((x) => x.stage),
    ['Applied', 'Placed elsewhere'],
  )
  assert.equal(project(s, adopter).mine[1].stage, 'Withdrawn')
  assert.ok(!project(s, guest).dogs.some((x) => x.id === milo.id))
  assert.throws(() => apply(s, 'listing', milo, admin), Invalid)
  assert.throws(() => apply(s, 'withdraw', ref, adopter), Invalid)
  assert.throws(() => apply(s, 'apply', details, other), Invalid)
})

test('only administrators create shelters and managers list dogs in their own shelter', () => {
  const s = seed()
  const shelter = { code: 'south', name: 'Sample Rescue', city: 'Tagum' }
  const dog = {
    name: 'Chai',
    size: 'Small',
    age: 1,
    art: 2,
    bio: 'Loves a walk',
    shelter: 'davao',
  }
  assert.throws(() => apply(s, 'shelter', shelter, davao), Invalid)
  apply(s, 'shelter', shelter, admin)
  assert.throws(() => apply(s, 'shelter', shelter, admin), Invalid)
  assert.throws(() => apply(s, 'intake', dog, cebu), Invalid)
  assert.throws(() => apply(s, 'intake', dog, adopter), Invalid)
  apply(s, 'intake', dog, davao)
  assert.equal(project(s, guest).dogs[0].name, dog.name)
  assert.equal(project(s, guest).shelters.at(-1).id, shelter.code)
})

test('invalid data does not leave a partial application and the demo can still complete a visit', () => {
  const s = seed()
  for (const input of [
    { email: 'missing-domain' },
    { visit: '2020-01-01' },
    { visit: '2040-02-31' },
    { plan: ' ' },
    { alias: 'a'.repeat(51) },
  ])
    assert.throws(
      () => apply(s, 'apply', { ...details, ...input }, adopter),
      Invalid,
    )
  assert.deepEqual(s.requests, [])
  const demo = { id: 'demo', scope: '*', staff: true }
  apply(s, 'apply', { ...details, plan: 'Walks\nTraining' }, demo)
  assert.equal(project(s, demo).inbox[0].canReview, true)
  for (let i = 0; i < 4; i++)
    apply(s, 'advance', { id: s.requests[0].id }, demo)
  assert.equal(project(s, demo).mine[0].stage, 'Adopted')
})
