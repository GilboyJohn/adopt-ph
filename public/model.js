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
const openStages = stages.slice(0, -1)
export const isOpen = (stage) => openStages.includes(stage)
const signedIn = (u) => Boolean(u.id) && u.role !== 'guest'
// The standalone demo uses a single sample account for both sides of a visit.
const selfReview = (r, u) => r.owner === u.id && u.id !== 'demo'

export function visitToday() {
  const zone = 'Asia/Manila'
  return (
    globalThis.Temporal?.Now?.plainDateISO(zone).toString() ??
    new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format()
  )
}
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
  saved: [],
})

function application(r, dog, reviewer) {
  const open = isOpen(r.stage)
  const view = {
    id: r.id,
    dog: r.dog,
    name: r.name,
    shelter: r.shelter,
    alias: r.alias,
    stage: r.stage,
    paused: open && dog.status === 'On hold',
  }
  if (reviewer) view.canReview = open && !selfReview(r, reviewer)
  // Staff history needs the decision, not the applicant's contact details.
  if (!reviewer || open)
    return { ...view, email: r.email, plan: r.plan, visit: r.visit }
  return view
}

export function project(s, u) {
  const member = signedIn(u)
  const staff = member && Boolean(u.staff)
  const byId = new Map(s.dogs.map((dog) => [dog.id, dog]))
  const mine = []
  const inbox = []
  if (member) {
    for (const r of s.requests) {
      const dog = byId.get(r.dog)
      if (!dog || dog.shelter !== r.shelter) continue
      if (r.owner === u.id) mine.push(application(r, dog))
      if (allowed(u, dog.shelter)) inbox.push(application(r, dog, u))
    }
  }
  return {
    revision: s.revision,
    staff,
    root: staff && allowed(u, '*'),
    shelters: s.shelters,
    scopes: s.shelters.filter((x) => staff && allowed(u, x.id)),
    dogs: s.dogs.filter(
      (x) => x.status === 'Available' || (staff && allowed(u, x.shelter)),
    ),
    saved: member
      ? (s.saved ?? [])
          .filter(
            (x) => x.owner === u.id && byId.get(x.dog)?.status === 'Available',
          )
          .map((x) => x.dog)
      : [],
    mine,
    inbox,
  }
}
export function apply(s, t, d, u) {
  check(signedIn(u), 'Sign in to continue.')
  if (t === 'save') {
    const dog = item(s.dogs, d.id)
    check(dog.status === 'Available', 'This dog is no longer available.')
    // Workspaces created before account saves have no saved list yet.
    const saved = (s.saved ??= [])
    const index = saved.findIndex((x) => x.owner === u.id && x.dog === dog.id)
    if (index === -1) saved.push({ owner: u.id, dog: dog.id })
    else saved.splice(index, 1)
    return
  }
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
        (r) => r.dog === dog.id && r.owner === u.id && isOpen(r.stage),
      ),
      'You already have an application for this dog.',
    )
    const email = str(d.email, 150)
    check(
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email),
      'Use a valid reply address.',
    )
    const visit = day(d.visit)
    check(
      visit >= visitToday(),
      'Choose today or a later date in the Philippines.',
    )
    const plan =
      typeof d.plan === 'string' ? d.plan.replace(/\r\n?|\n/g, ' ') : d.plan
    s.requests.unshift({
      id: id(),
      dog: dog.id,
      name: dog.name,
      shelter: dog.shelter,
      owner: u.id,
      alias: str(d.alias, 50),
      email,
      plan: str(plan, 360),
      visit,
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
  check(['withdraw', 'decline', 'advance'].includes(t))
  const r = s.requests.find(
    (x) =>
      x.id === d.id &&
      (t === 'withdraw' ? x.owner === u.id : allowed(u, x.shelter)),
  )
  check(r, 'Record unavailable.')
  const dog = item(s.dogs, r.dog)
  check(dog.shelter === r.shelter, 'Record unavailable.')
  check(isOpen(r.stage) && dog.status !== 'Adopted', 'Application is closed.')
  if (t === 'withdraw') {
    r.stage = 'Withdrawn'
    return
  }
  check(!selfReview(r, u), 'Another staff member must review your application.')
  if (t === 'decline') {
    r.stage = 'Declined'
    return
  }
  check(dog.status === 'Available', 'Reopen the listing to continue.')
  r.stage = stages[stages.indexOf(r.stage) + 1]
  if (r.stage === 'Adopted') {
    dog.status = 'Adopted'
    for (const other of s.requests)
      if (other.dog === dog.id && other.id !== r.id && isOpen(other.stage))
        other.stage = 'Placed elsewhere'
  }
}
