import {
  str,
  num,
  check,
  pick,
  day,
  item,
  allowed,
  requireScope,
  id,
} from './rules.js'

export const sizes = ['Small', 'Medium', 'Large']
export const stages = [
  'Applied',
  'Interview',
  'Meet and greet',
  'Approved',
  'Adopted',
]
export const seed = () => ({
  shelters: [
    { id: 'davao', name: 'Riverbend Rescue', city: 'Davao City' },
    { id: 'cebu', name: 'Little Harbor Shelter', city: 'Cebu City' },
    { id: 'qc', name: 'Northside Foster Club', city: 'Quezon City' },
  ],
  dogs: [
    [
      'Milo',
      2,
      'Medium',
      'davao',
      'Loves long walks and laundry baskets. Give him a quiet corner to settle into.',
    ],
    [
      'Tala',
      1,
      'Small',
      'cebu',
      'Chases tennis balls and naps in the nearest patch of sunlight.',
    ],
    [
      'Biscuit',
      4,
      'Large',
      'qc',
      'A gentle walker who likes to stay close to people.',
    ],
    [
      'Chico',
      3,
      'Medium',
      'davao',
      'A quick learner who needs space to run and time to play.',
    ],
    ['Pippa', 5, 'Small', 'qc', 'A quiet companion for a calm home.'],
    [
      'Buko',
      2,
      'Large',
      'cebu',
      'Loves to splash in water and carry a favorite toy everywhere.',
    ],
  ].map(([name, age, size, shelter, bio], i) => ({
    id: 'dog' + i,
    name,
    age,
    size,
    shelter,
    bio,
    art: i,
    status: 'Available',
  })),
  requests: [],
})
export function project(s, u) {
  return {
    revision: s.revision,
    staff: u.staff,
    root: allowed(u, '*'),
    shelters: s.shelters,
    scopes: s.shelters.filter((x) => allowed(u, x.id)),
    dogs: s.dogs.filter(
      (x) => x.status === 'Available' || allowed(u, x.shelter),
    ),
    mine: s.requests
      .filter((x) => x.owner === u.id)
      .map(({ owner, ...r }) => r),
    inbox: s.requests
      .filter((x) => allowed(u, x.shelter))
      .map(({ owner, ...r }) => r),
  }
}
export function apply(s, t, d, u) {
  if (t === 'shelter') {
    requireScope(u, '*')
    const code = str(d.code, 30)
    check(
      /^[a-z][a-z0-9-]+$/.test(code) && !s.shelters.some((x) => x.id === code),
      'Use a unique lowercase shelter code.',
    )
    s.shelters.push({ id: code, name: str(d.name), city: str(d.city) })
    return
  }
  if (t === 'intake') {
    const shelter = item(s.shelters, d.shelter)
    requireScope(u, shelter.id)
    s.dogs.unshift({
      id: id(),
      shelter: shelter.id,
      name: str(d.name, 50),
      age: num(d.age, 0, 30),
      size: pick(d.size, sizes),
      art: num(d.art, 0, 5),
      bio: str(d.bio, 360),
      status: 'Available',
    })
    return
  }
  if (t === 'apply') {
    const dog = item(s.dogs, d.id)
    check(dog.status === 'Available', 'This dog is no longer available.')
    check(
      !s.requests.some(
        (r) =>
          r.dog === dog.id &&
          r.owner === u.id &&
          !['Withdrawn', 'Declined'].includes(r.stage),
      ),
      'You already have an application for this dog.',
    )
    check(
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(str(d.email, 150)),
      'Use a valid reply address.',
    )
    s.requests.unshift({
      id: id(),
      dog: dog.id,
      name: dog.name,
      shelter: dog.shelter,
      owner: u.id,
      alias: str(d.alias, 50),
      email: d.email,
      plan: str(d.plan, 360),
      visit: day(d.visit),
      stage: stages[0],
    })
    return
  }
  if (t === 'listing') {
    const dog = item(s.dogs, d.id)
    requireScope(u, dog.shelter)
    check(dog.status !== 'Adopted')
    dog.status = dog.status === 'Available' ? 'On hold' : 'Available'
    return
  }
  const r = item(s.requests, d.id),
    dog = item(s.dogs, r.dog)
  check(
    stages.slice(0, -1).includes(r.stage) && dog.status !== 'Adopted',
    'Application is closed.',
  )
  if (t === 'withdraw') {
    check(r.owner === u.id)
    r.stage = 'Withdrawn'
    return
  }
  requireScope(u, r.shelter)
  if (t === 'decline') {
    r.stage = 'Declined'
    return
  }
  check(
    t === 'advance' && dog.status === 'Available',
    'Reopen the listing to continue.',
  )
  r.stage = stages[stages.indexOf(r.stage) + 1]
  if (r.stage === 'Adopted') {
    dog.status = 'Adopted'
    for (const other of s.requests)
      if (
        other.dog === dog.id &&
        other.id !== r.id &&
        stages.includes(other.stage)
      )
        other.stage = 'Placed elsewhere'
  }
}
