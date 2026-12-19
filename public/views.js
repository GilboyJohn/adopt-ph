import {
  ui,
  save,
  e,
  icon,
  btn,
  link,
  input,
  select,
  form,
  empty,
  tag,
  date,
  today,
  modal,
  notify,
  act,
  go,
  draw,
  signIn,
} from './app.js'

import { sizes, stages } from './model.js'
import { portrait } from './art.js'
export const labels = () => ['Find a dog', 'Saved', 'Applications', 'Shelters']
const org = (id) => ui.data.shelters.find((x) => x.id === id)
const saved = () => ui.load('saved', [])
const age = (x) =>
  x.age === 0 ? 'Puppy' : x.age + ' year' + (x.age === 1 ? '' : 's')
const place = (x) => e(org(x.shelter).name) + ' · ' + e(org(x.shelter).city)
function card(x) {
  const liked = saved().includes(x.id)
  return `<article class="pet"><button class="profile" data-do="profile" data-id="${x.id}">${portrait(x.art)}<span class="between"><strong>${e(x.name)}</strong>${icon('arrow-up-right', 24)}</span><span>${age(x)} · ${e(x.size)} · Aspin</span><small>${icon('map-pin', 16)} ${e(org(x.shelter).city)}</small></button><button class="fav ${liked ? 'liked' : ''}" data-do="save" data-id="${x.id}" aria-pressed="${liked}" aria-label="Save ${e(x.name)}">${icon('heart', 21)}</button></article>`
}
const request = (r, staff) => {
  const open = stages.slice(0, -1).includes(r.stage)
  return `<article class="panel stack"><div class="between"><h3>${e(r.name)} · ${e(r.alias)}</h3>${tag(r.stage)}</div><p>${place(r)}</p><p>${e(r.plan)}</p><small>Preferred visit · ${date(r.visit)} · ${e(r.email)}</small>${open ? `<div class="row">${staff ? btn('Move to ' + stages[stages.indexOf(r.stage) + 1], 'advance', r.id) + btn('Decline', 'decline', r.id, 'secondary') : btn('Withdraw', 'withdraw', r.id, 'secondary')}</div>` : ''}</article>`
}
export function render() {
  const { dogs, shelters, mine, inbox, scopes, root } = ui.data,
    f = ui.filter
  if (ui.page <= 1) {
    const list = dogs.filter(
      (x) =>
        x.status === 'Available' &&
        (ui.page
          ? saved().includes(x.id)
          : (!f.city || org(x.shelter).city === f.city) &&
            (!f.size || x.size === f.size) &&
            (!f.age || (f.age === 'Young' ? x.age <= 2 : x.age > 2))),
    )
    return `<div class="stack"><div class="between"><div class="stack tight"><h1>${ui.page ? 'Saved dogs' : 'Meet your next companion'}</h1><p>${ui.page ? 'Your shortlist on this device.' : 'Dogs ready for adoption in the Philippines.'}</p></div>${tag(list.length + ' available')}</div>
 ${
   ui.page
     ? ''
     : `<div class="filters">${select('Location', 'city', [['', 'All cities'], ...new Set(shelters.map((x) => x.city))], f.city)}${select('Size', 'size', [['', 'Any size'], ...sizes], f.size)}${select(
         'Age',
         'age',
         [
           ['', 'Any age'],
           ['Young', 'Up to 2 years'],
           ['Adult', 'Over 2 years'],
         ],
         f.age,
       )}${btn('Reset', 'resetFilters', '', 'plain', 'rotate-ccw')}</div>`
 }
 <div class="gallery">${list.map(card).join('') || empty(ui.page ? 'Select the heart on a dog to save a profile.' : 'No matching dogs. Reset your filters to see everyone.')}</div></div>`
  }
  if (ui.page === 2)
    return `<div class="stack"><h1>My applications</h1><p>Review your visit requests and follow each shelter’s decision.</p><div class="grid">${mine.map((r) => request(r, false)).join('') || empty('Open a profile to apply for a dog.')}</div></div>`
  return `<div class="stack"><div class="between"><h1>Shelter desk</h1><div class="row">${root ? btn('Add shelter', 'shelter', '', 'secondary', 'house') : ''}${scopes.length ? btn('List a dog', 'intake', '', 'primary', 'plus') : btn('Staff sign in', 'login')}</div></div><p>Free for shelters across the Philippines. Each shelter decides its own adoption requirements.</p><div class="grid"><section class="stack"><h2>${scopes.length ? 'Your listings' : 'Directory'}</h2>
 ${(scopes.length ? scopes : shelters)
   .map(
     (o) =>
       `<div class="panel"><h3>${e(o.name)}</h3><small>${e(o.city)} · ${e(o.id)}</small>${
         scopes.length
           ? dogs
               .filter((x) => x.shelter === o.id)
               .map(
                 (x) =>
                   `<div class="item"><strong>${e(x.name)}</strong>${tag(x.status)}${x.status === 'Adopted' ? '' : btn(x.status === 'Available' ? 'Pause' : 'Reopen', 'listing', x.id, 'secondary')}</div>`,
               )
               .join('')
           : ''
       }</div>`,
   )
   .join('')}</section>
 ${scopes.length ? `<section class="stack"><h2>Application review</h2>${inbox.map((r) => request(r, true)).join('') || empty('New applications will appear here.')}</section>` : ''}</div></div>`
}
export function change(el) {
  if (!el.closest('dialog') && ['city', 'size', 'age'].includes(el.name)) {
    ui.filter[el.name] = el.value
    draw(true)
  }
}
export async function click(t, id) {
  const x = ui.data.dogs.find((p) => p.id === id)
  if (t === 'resetFilters') {
    ui.filter = {}
    return draw(true)
  }
  if (t === 'save') {
    const a = saved()
    save('saved', a.includes(id) ? a.filter((v) => v !== id) : [...a, id])
    draw()
    document
      .querySelector('.fav[data-id="' + CSS.escape(id) + '"]')
      ?.focus({ preventScroll: true })
    return
  }
  if (t === 'profile')
    return modal(
      x.name,
      `<div class="stack">${portrait(x.art)}<strong>${age(x)} · ${x.size} · Aspin</strong><small>${place(x)}</small><p>${e(x.bio)}</p>${ui.data.mine.some((r) => r.dog === id && stages.includes(r.stage)) ? link('View application', 2) : btn('Apply to adopt', 'apply', id, 'primary', 'paw-print')}</div>`,
    )
  if (t === 'apply')
    return modal(
      'Apply for ' + x.name,
      form(
        t,
        '<small>Practice with an alias and a fictional email. No email is sent.</small>' +
          input('Your alias', 'alias') +
          input(
            'Reply email',
            'email',
            'email',
            '',
            'required placeholder="visitor@example.org"',
          ) +
          input(
            'How will you care for this dog?',
            'plan',
            'text',
            '',
            'required maxlength="360"',
          ) +
          input(
            'Preferred visit',
            'visit',
            'date',
            today(),
            'required min="' + today() + '"',
          ),
        'Submit application',
        id,
      ),
    )
  if (t === 'shelter')
    return modal(
      'Add shelter',
      form(
        t,
        input('Shelter name', 'name') +
          input('City or municipality', 'city') +
          input(
            'Shelter code',
            'code',
            'text',
            '',
            'required placeholder="e.g. manila-paws"',
          ),
        'Add shelter',
      ),
    )
  if (t === 'intake')
    return modal(
      'List a dog',
      form(
        t,
        select(
          'Shelter',
          'shelter',
          ui.data.scopes.map((o) => [o.id, o.name]),
        ) +
          input('Dog name', 'name') +
          input(
            'Years old (0 for a puppy)',
            'age',
            'number',
            1,
            'min="0" max="30" required',
          ) +
          select('Size', 'size', sizes) +
          select(
            'Illustration',
            'art',
            ['Golden', 'Black', 'Cream', 'Brown', 'Spotted', 'Grey'].map(
              (v, i) => [i, v],
            ),
          ) +
          input('Home and care needs', 'bio'),
        'Publish listing',
      ),
    )
  if (
    ['decline', 'withdraw'].includes(t) ||
    (t === 'advance' &&
      ui.data.inbox.find((r) => r.id === id)?.stage === 'Approved')
  )
    return modal(
      'Confirm decision',
      form(
        t,
        `<p>${t === 'advance' ? 'Complete this adoption and close competing applications?' : 'Close this application?'}</p>`,
        'Confirm',
        id,
      ),
    )
  if (['listing', 'advance'].includes(t))
    await act(t, { id }, 'Shelter updated')
}
export async function submit(t, d, id) {
  await act(
    t,
    { ...d, id },
    t === 'apply' ? 'Application saved' : 'Shelter updated',
    () => {
      if (t === 'apply') go(2)
    },
  )
}
