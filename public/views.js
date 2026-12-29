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
import { preparePhoto } from './photo.js'
export const labels = () => ['Find a dog', 'Saved', 'Applications', 'Shelters']
const org = (id) => ui.data.shelters.find((x) => x.id === id)
const saved = () => ui.load('saved', [])
const age = (x) =>
  x.age === 0 ? 'Puppy' : x.age + ' year' + (x.age === 1 ? '' : 's')
const place = (x) => e(org(x.shelter).name) + ' · ' + e(org(x.shelter).city)
function picture(x) {
  const photo = ui.shared && x.photo
  const image = photo
    ? `<img class="portrait shelter-photo" src="/api/photo/${e(photo.token)}" alt="${e(photo.alt)}" loading="lazy">`
    : ''
  return image + portrait(x.art)
}
function photoButtons(x) {
  if (!ui.shared) return ''
  const upload = x.status === 'Adopted' ? '' : btn(
    x.photo ? 'Replace photo' : 'Add photo', 'photo', x.id, 'secondary')
  const remove = x.photo ? btn('Remove photo', 'remove-photo', x.id, 'plain') : ''
  return upload + remove
}
function card(x) {
  const liked = saved().includes(x.id)
  return `<article class="pet"><button class="profile" data-do="profile" data-id="${x.id}">${picture(x)}<span class="between"><strong>${e(x.name)}</strong>${icon('arrow-up-right', 24)}</span><span>${age(x)} · ${e(x.size)} · Aspin</span><small>${icon('map-pin', 16)} ${e(org(x.shelter).city)}</small></button><button class="fav ${liked ? 'liked' : ''}" data-do="save" data-id="${x.id}" aria-pressed="${liked}" aria-label="Save ${e(x.name)}">${icon('heart', 21)}</button></article>`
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
                   `<div class="item" role="group" aria-label="${e(x.name)}"><strong>${e(x.name)}</strong>${tag(x.status)}${photoButtons(x)}${x.status === 'Adopted' ? '' : btn(x.status === 'Available' ? 'Pause' : 'Reopen', 'listing', x.id, 'secondary')}</div>`,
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
      `<div class="stack">${picture(x)}<strong>${age(x)} · ${x.size} · Aspin</strong><small>${place(x)}</small><p>${e(x.bio)}</p>${ui.data.mine.some((r) => r.dog === id && stages.includes(r.stage)) ? link('View application', 2) : btn('Apply to adopt', 'apply', id, 'primary', 'paw-print')}</div>`,
    )
  if (ui.shared && t === 'photo')
    return modal('Photo for ' + x.name, form(t,
      `<p>Use a fictional sample here. Only the resized image is shared. The original stays on your device.</p>
       <label for="picture">JPEG or PNG, up to 5 MiB</label>
       <input id="picture" name="picture" type="file" accept="image/jpeg,image/png" required>
       <label for="description">Describe the dog for people who can’t see the photo</label>
       <input id="description" type="text" name="alt" maxlength="180" required>
       <label class="photo-consent"><input type="checkbox" name="rights" required>
       I have permission to publish this photo on the listing.</label>`,
      x.photo ? 'Replace photo' : 'Save photo', id))
  if (ui.shared && t === 'remove-photo')
    return modal('Remove photo?', form(t,
      `<p>Delete the saved photo for ${e(x.name)} and restore the illustration.</p>`,
      'Remove photo', id))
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
export async function submit(t, d, id, fields) {
  if (t === 'photo') {
    const button = fields.querySelector('.primary')
    if (button.disabled) return
    button.disabled = true
    try {
      const pixels = await preparePhoto(d.picture)
      if (!fields.closest('dialog[open]') ||
          fields.elements.picture.files[0] !== d.picture ||
          !fields.elements.rights.checked || !fields.reportValidity()) return
      await act(t, { ...pixels, id, rights: true, alt: fields.elements.alt.value }, 'Photo saved')
    } finally {
      button.disabled = false
    }
    return
  }
  await act(
    t,
    { ...d, id },
    t === 'apply' ? 'Application saved' : 'Shelter updated',
    () => {
      if (t === 'apply') go(2)
    },
  )
}
