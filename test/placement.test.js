import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, project, seed } from '../public/model.js'
import { Invalid } from '../public/rules.js'

const manager = { id: 'manager', staff: true, role: 'manager', scope: 'davao' }

function applyFor(s, dog, id) {
  const person = { id, role: 'adopter', staff: false, scope: '' }
  apply(s, 'apply', {
    id: dog.id, alias: id, email: id + '@example.org',
    plan: 'Daily walks and training', visit: '2099-06-02',
  }, person)
  const request = project(s, person).mine.find((r) => r.dog === dog.id)
  return { person, id: request.id }
}

test('placement distinguishes namesakes and preserves closed decisions', () => {
  const s = seed()
  const milo = s.dogs.find((dog) => dog.name === 'Milo')
  apply(s, 'intake', {
    name: milo.name, shelter: milo.shelter, age: 3, size: 'Small',
    art: 2, bio: 'Likes a quiet garden.',
  }, manager)
  const other = s.dogs.find((dog) => dog.name === milo.name && dog.id !== milo.id)
  const chosen = applyFor(s, milo, 'Lee')
  const waiting = applyFor(s, milo, 'Kai')
  const withdrawn = applyFor(s, milo, 'Sky')
  const unrelated = applyFor(s, other, 'Kai')
  apply(s, 'withdraw', { id: withdrawn.id }, withdrawn.person)

  for (const stage of ['Interview', 'Meet and greet', 'Approved', 'Adopted']) {
    apply(s, 'advance', { id: chosen.id }, manager)
    assert.equal(project(s, chosen.person).mine[0].stage, stage)
  }
  const status = ({ person, id }) => project(s, person).mine.find((r) => r.id === id).stage
  assert.equal(status(waiting), 'Placed elsewhere')
  assert.equal(status(unrelated), 'Applied')
  assert.equal(status(withdrawn), 'Withdrawn')
  assert.equal(other.status, 'Available')
})

test('a hold blocks review without losing progress, then review can resume', () => {
  const s = seed()
  const dog = s.dogs.find((d) => d.shelter === manager.scope)
  const { id, person } = applyFor(s, dog, 'River')
  apply(s, 'advance', { id }, manager)
  apply(s, 'listing', { id: dog.id }, manager)
  const paused = structuredClone(s)
  assert.throws(() => apply(s, 'advance', { id }, manager), Invalid)
  assert.deepEqual(s, paused)
  apply(s, 'listing', { id: dog.id }, manager)
  apply(s, 'advance', { id }, manager)
  assert.equal(project(s, person).mine[0].stage, 'Meet and greet')
})
