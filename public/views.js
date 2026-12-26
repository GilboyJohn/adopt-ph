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
  modal,
  notify,
  act,
  go,
  draw,
  signIn,
} from './app.js'

import { sizes, stages, isOpen, visitToday } from './model.js'
import { portrait, park } from './art.js'

export const labels = () => ['Find a dog', 'Saved', 'Applications', 'Shelters']
const org = (id) => ui.data.shelters.find((x) => x.id === id)
const guest = () => ui.shared && !ui.data.account
const saved = () => (ui.shared ? ui.data.saved : ui.load('saved', []))
const age = (x) =>
  x.age === 0 ? 'Puppy' : x.age + ' year' + (x.age === 1 ? '' : 's')
// Only the original sample listings specify a breed.
const details = (x) =>
  age(x) + ' · ' + e(x.size) + (/^dog[0-5]$/.test(x.id) ? ' · Aspin' : '')
const place = (x) => e(org(x.shelter).name) + ' · ' + e(org(x.shelter).city)
const postForm = (...args) =>
  form(...args).replace(
    '<form ',
    '<form method="post" aria-labelledby="dialog-title" ',
  )

function recordButton(label, action, record, style = 'secondary') {
  const context =
    action === 'listing' || action === 'withdraw'
      ? record.name
      : record.name + ' · ' + record.alias
  return `<button type="button" class="${style}" data-do="${action}" data-id="${e(record.id)}"
    name="${action}-${e(record.id)}" aria-label="${e(label)} · ${e(context)}">${e(label)}</button>`
}

function access(label = 'Sign in') {
  return `<div class="row">${btn(label, 'login')}${btn('Create account', 'register', '', 'secondary')}</div>`
}

function card(x, liked) {
  return `<article class="pet">
    <button type="button" class="profile" aria-haspopup="dialog" data-do="profile" data-id="${e(x.id)}">
      <span class="pet-image">${portrait(x.art)}</span>
      <span class="between"><strong>${e(x.name)}</strong><span class="pet-open">${icon('arrow-up-right', 20)}</span></span>
      <span class="dog-size">${details(x)}</span>
      <small class="dog-city">${icon('map-pin', 16)} ${e(org(x.shelter).city)}</small>
    </button>
    <button type="button" class="fav ${liked ? 'liked' : ''}" name="save-${e(x.id)}"
      data-do="save" data-id="${e(x.id)}" ${guest() ? 'aria-haspopup="dialog"' : `aria-pressed="${liked}"`}
      aria-label="${guest() ? 'Sign in to save' : 'Save'} ${e(x.name)}">${icon('heart', 21)}</button>
  </article>`
}

function browse() {
  const shortlist = ui.page === 1
  const { dogs, shelters } = ui.data
  const f = ui.filter
  const favorites = new Set(saved())
  const query = f.query?.trim().toLowerCase()
  const list = dogs.filter((x) => {
    if (x.status !== 'Available') return false
    if (shortlist) return favorites.has(x.id)
    const shelter = org(x.shelter)
    return (
      (!f.shelter || x.shelter === f.shelter) &&
      (!f.city || shelter.city === f.city) &&
      (!f.size || x.size === f.size) &&
      (!f.age || (f.age === 'Young' ? x.age <= 2 : x.age > 2)) &&
      (!query ||
        [x.name, shelter.name, shelter.city].some((v) =>
          v.toLowerCase().includes(query),
        ))
    )
  })
  const filter = (label, name, options) =>
    select(label, name, options, f[name]).replace(
      '<label>' + label,
      '<label><span class="filter-caption">' + label + '</span>',
    )
  const filters = `<search aria-label="Find a dog">
    <form data-form="search" class="filters" aria-label="Dog search and filters">
      <label class="dog-search"><span class="filter-caption">Dog or shelter</span>${icon('search', 20)}
        <input type="search" name="query" maxlength="80" value="${e(f.query)}" placeholder="Dog, shelter or city" enterkeyhint="search" autocomplete="off">
      </label>
      ${filter('Location', 'city', [['', 'All cities'], ...new Set(shelters.map((x) => x.city))])}
      ${filter('Size', 'size', [['', 'Any size'], ...sizes])}
      ${filter('Age', 'age', [
        ['', 'Any age'],
        ['Young', '0–2 yrs'],
        ['Adult', '3+ yrs'],
      ])}
      <button type="submit" class="primary" name="search">Search</button>
    </form>
  </search>`
  const hint = ui.shared
    ? 'Available dogs you’ve saved to your account.'
    : 'Available dogs you’ve saved on this device.'
  const none = shortlist
    ? `<div class="stack"><p>Use the heart on a dog’s profile to save it here.</p><div>${link('Find a dog', 0)}</div></div>`
    : empty(
        query || f.city || f.size || f.age
          ? 'No matching dogs. Try another name or reset your filters.'
          : 'No dogs are available right now. Check back for new listings.',
      )
  return `<div class="am-browse">
    <div class="am-intro">
      <div><h1>${shortlist ? 'Saved dogs' : 'Find a dog to adopt'}</h1>
        <p>${shortlist ? hint : 'Meet dogs from shelters across the Philippines.'}</p></div>
      ${park()}
    </div>
    ${shortlist ? '' : filters}
    <div class="between am-results">
      <p role="status"><strong>${list.length} ${list.length === 1 ? 'dog' : 'dogs'}</strong> ${shortlist ? 'saved' : 'available'}</p>
      ${shortlist ? link('Find a dog', 0, 'plain', 'search') : btn('Reset filters', 'resetFilters', '', 'plain', 'rotate-ccw')}
    </div>
    ${list.length ? `<div class="gallery">${list.map((x) => card(x, favorites.has(x.id))).join('')}</div>` : none}
  </div>`
}

const progress = {
  Applied:
    'The shelter has your application. Your visit date is a preference until the shelter confirms it.',
  Interview: 'The shelter has moved your application to the interview stage.',
  'Meet and greet':
    'You’re ready to meet the dog. Confirm the visit with the shelter.',
  Approved:
    'The shelter approved your application. Arrange the handover with the shelter.',
  Adopted: 'The shelter has recorded your adoption.',
  Withdrawn: 'You withdrew this application.',
  Declined: 'The shelter declined your application.',
  'Placed elsewhere': 'Another family adopted this dog.',
}

function timeline(stage) {
  const at = stages.indexOf(stage)
  if (at < 0) return ''
  return `<ol class="am-steps" aria-label="Adoption steps">${stages
    .map(
      (label, i) =>
        `<li${i === at ? ' aria-current="step"' : ''} class="${i <= at ? 'reached' : ''}">
      <span>${i < at ? icon('check', 16) : i + 1}</span>${e(label)}</li>`,
    )
    .join('')}</ol>`
}
function thumb(dog) {
  return `<span class="am-thumb">${dog ? portrait(dog.art) : icon('paw-print', 24)}</span>`
}

function request(r, staff) {
  const open = isOpen(r.stage)
  const heading = staff ? 'h3' : 'h2'
  const next = stages[stages.indexOf(r.stage) + 1]
  let actions = ''
  if (open && !staff) actions = recordButton('Withdraw', 'withdraw', r)
  if (open && staff && r.canReview) {
    if (!r.paused)
      actions = recordButton(
        next === 'Adopted' ? 'Complete adoption' : 'Move to ' + next,
        'advance',
        r,
        'primary',
      )
    actions += recordButton('Decline', 'decline', r)
  }
  return `<article class="panel stack application">
    <div class="am-subject">
      ${thumb(ui.data.dogs.find((dog) => dog.id === r.dog))}
      <div><${heading}>${e(r.name)}${staff ? ' · ' + e(r.alias) : ''}</${heading}>
      <small>${place(r)}</small></div>${tag(r.stage)}
    </div>
    ${!staff ? timeline(r.stage) : ''}
    ${!staff && !r.paused ? `<p>${e(progress[r.stage])}</p>` : ''}
    ${r.paused ? `<p>${staff ? 'Reopen this listing to resume review.' : 'The shelter has paused this listing. Your application is still open.'}</p>` : ''}
    ${staff && open && !r.canReview ? '<p>Another staff member must review your application.</p>' : ''}
    ${
      !staff || open
        ? `<div class="am-plan">
      <strong class="am-visit">${icon('calendar-days', 18)} Preferred visit · <time datetime="${e(r.visit)}">${date(r.visit)}</time></strong>
      <p>${e(r.plan)}</p><small>${staff ? '' : e(r.alias) + ' · '}${e(r.email)}</small>
    </div>`
        : ''
    }
    ${actions ? `<div class="row">${actions}</div>` : ''}
  </article>`
}

function desk() {
  const { dogs, shelters, inbox, scopes, root } = ui.data
  const tools = scopes.length > 0
  const directory = (tools ? scopes : shelters)
    .map((o) => {
      const here = dogs.filter((x) => x.shelter === o.id)
      const available = here.filter((x) => x.status === 'Available')
      const listings = tools
        ? here
            .map(
              (x) => `<div class="am-listing">
      ${thumb(x)}<div><strong>${e(x.name)}</strong><small>${e(x.status)}</small></div>
      ${x.status === 'Adopted' ? '' : recordButton(x.status === 'Available' ? 'Pause' : 'Reopen', 'listing', x)}
    </div>`,
            )
            .join('')
        : ''
      return `<div class="am-shelter">
      <div class="am-address">
        <h3>${e(o.name)}</h3>
        <small>${icon('map-pin', 16)} ${e(o.city)}${tools ? ' · ' + e(o.id) : ''}</small>
      </div>
      ${
        tools
          ? listings || '<p class="muted">No listings yet.</p>'
          : `<div class="am-lineup">${available.slice(0, 4).map(thumb).join('')}</div>
        ${available.length ? `<button type="button" class="secondary" data-do="shelter-dogs" data-id="${e(o.id)}" aria-label="View dogs (${available.length}) at ${e(o.name)}">${icon('paw-print')}View dogs (${available.length})</button>` : '<p class="muted">No dogs available yet.</p>'}`
      }
    </div>`
    })
    .join('')
  const current = inbox.filter((r) => isOpen(r.stage))
  const closed = inbox.filter((r) => !isOpen(r.stage))
  const stage = ui.filter.reviewStage || ''
  const queue = current.filter((r) => !stage || r.stage === stage)
  return `<div class="stack am-desk">
    <div class="between">
      <h1>${tools ? 'Shelter desk' : 'Shelters'}</h1>
      <div class="row">
        ${root ? btn('Add shelter', 'shelter', '', 'secondary', 'house') : ''}
        ${tools ? btn('List a dog', 'intake', '', 'primary', 'plus') : guest() ? btn('Sign in', 'login') : btn('Request shelter access', 'account')}
      </div>
    </div>
    <p class="muted">${tools ? 'Pause a listing to hide it from searches and put reviews on hold.' : 'Each shelter sets its own adoption requirements. Shelter staff can request access through their account.'}</p>
    ${tools && inbox.length ? btn('Jump to application review (' + current.length + ')', 'review-queue', '', 'secondary am-jump', 'clipboard-list') : ''}
    <div class="${tools ? 'am-workbench' : 'stack'}">
      <section class="stack">
        <h2>${tools ? 'Your listings' : 'Directory'}</h2>
        <div class="${tools ? 'am-register' : 'directory'}">${directory}</div>
      </section>
      ${
        tools
          ? `<section class="stack am-queue">
        <div class="between"><h2 tabindex="-1">Application review (${current.length})</h2>
          ${current.length ? select('Stage', 'reviewStage', [['', 'All open'], ...stages.slice(0, -1)], stage) : ''}
        </div>
        ${queue.map((r) => request(r, true)).join('') || empty(current.length ? 'No applications at this stage. Choose All open to see every request.' : 'New applications will appear here for review.')}
        ${
          closed.length
            ? `<details class="history"><summary>Closed applications (${closed.length})</summary>
          <div class="stack">${closed.map((r) => request(r, true)).join('')}</div>
        </details>`
            : ''
        }
      </section>`
          : ''
      }
    </div>
  </div>`
}

export function render() {
  if (guest() && (ui.page === 1 || ui.page === 2))
    return `<div class="am-intro am-access"><div class="stack">
      <h1>${ui.page === 1 ? 'Saved dogs' : 'My applications'}</h1>
      <p>${ui.page === 1 ? 'Sign in to save dogs and see your shortlist on any device.' : 'Sign in to apply for a dog and follow the shelter’s decision.'}</p>
      ${access()}
    </div>${park()}</div>`
  if (ui.page <= 1) return browse()
  if (ui.page === 2) {
    const mine = ui.data.mine
    return `<div class="stack"><h1>My applications</h1>
      ${
        mine.length
          ? `<div class="am-requests">${mine.map((r) => request(r, false)).join('')}</div>`
          : `<p>Open a dog’s profile to apply. You can follow the shelter’s decision here.</p><div>${link('Find a dog', 0)}</div>`
      }
    </div>`
  }
  return desk()
}

export function change(el) {
  if (el.name === 'reviewStage') {
    ui.filter.reviewStage = el.value
    return draw(true)
  }
  if (el.form?.dataset.form === 'intake' && el.name === 'art') {
    el.form.querySelector('.am-art-preview').innerHTML = thumb({
      art: Number(el.value),
    })
    return
  }
  if (
    el.form?.dataset.form === 'search' &&
    ['city', 'size', 'age'].includes(el.name)
  ) {
    ui.filter = searchFilters(Object.fromEntries(new FormData(el.form)))
    draw(true)
  }
}

function focusAfterRemoval(id) {
  if (ui.page !== 1) return
  const button = document.activeElement
  if (button?.dataset.id !== id) return
  const pet = button.closest('.pet')
  const next = pet.nextElementSibling || pet.previousElementSibling
  const target = next?.querySelector('.fav') || document.querySelector('main')
  target.focus({ preventScroll: true })
}

export async function click(t, id) {
  const x = ui.data.dogs.find((p) => p.id === id)
  if (t === 'review-queue') {
    const heading = document.querySelector('.am-queue h2')
    heading.focus({ preventScroll: true })
    return heading.scrollIntoView({ block: 'start' })
  }
  if (t === 'shelter-dogs') {
    const shelter = org(id)
    ui.filter = { city: shelter.city, query: shelter.name, shelter: id }
    return go(0)
  }
  if (t === 'resetFilters') {
    ui.filter = {}
    document
      .querySelector('.filters [name="query"]')
      ?.focus({ preventScroll: true })
    return draw(true)
  }
  if ((t === 'save' || t === 'apply') && guest()) return signIn()
  if (t === 'save') {
    const a = saved()
    const remove = a.includes(id)
    const message = remove
      ? x.name + ' removed from saved dogs'
      : x.name + ' saved'
    if (ui.shared)
      return act('save', { id }, message, () => focusAfterRemoval(id))
    save('saved', remove ? a.filter((v) => v !== id) : [...a, id])
    focusAfterRemoval(id)
    draw()
    return notify(message)
  }
  if (t === 'profile') {
    const pending = ui.data.mine.some((r) => r.dog === id && isOpen(r.stage))
    const action = guest()
      ? access('Sign in to apply')
      : pending
        ? link('View application', 2)
        : btn('Apply to adopt', 'apply', id, 'primary', 'paw-print')
    return modal(
      x.name,
      `<div class="am-profile">${portrait(x.art)}<strong>${details(x)}</strong>
      <small>${icon('map-pin', 16)} ${place(x)}</small><p>${e(x.bio)}</p>${action}</div>`,
    )
  }
  if (t === 'apply') {
    const today = visitToday()
    return modal(
      'Apply for ' + x.name,
      postForm(
        t,
        `<div class="am-subject">${thumb(x)}<div><strong>${e(x.name)}</strong><small>${place(x)}</small></div></div><small id="application-hint">Use fictional details only. All fields are required. ${
          ui.shared
            ? e(org(x.shelter).name) +
              ' and network administrators can review your application.'
            : 'Your application stays in this browser.'
        } No email is sent.</small>` +
          input(
            'Your alias',
            'alias',
            'text',
            '',
            'required maxlength="50" autocomplete="off" aria-describedby="application-hint"',
          ) +
          input(
            'Reply email',
            'email',
            'email',
            '',
            'required maxlength="150" autocomplete="off" autocapitalize="none" spellcheck="false" pattern=".+@.+[.].+" placeholder="visitor@example.org"',
          ) +
          '<label for="care-plan">How will you care for this dog?<textarea id="care-plan" name="plan" rows="3" required maxlength="360"></textarea></label>' +
          input(
            'Preferred visit (Philippine date)',
            'visit',
            'date',
            today,
            'required min="' + today + '"',
          ),
        'Submit application',
        id,
      ),
    )
  }
  if (t === 'shelter')
    return modal(
      'Add shelter',
      postForm(
        t,
        input('Shelter name', 'name', 'text', '', 'required maxlength="80"') +
          input(
            'City or municipality',
            'city',
            'text',
            '',
            'required maxlength="80"',
          ) +
          input(
            'Shelter code',
            'code',
            'text',
            '',
            'required maxlength="30" autocapitalize="none" spellcheck="false" placeholder="e.g. manila-paws"',
          ),
        'Add shelter',
      ),
    )
  if (t === 'intake')
    return modal(
      'List a dog',
      postForm(
        t,
        select(
          'Shelter',
          'shelter',
          ui.data.scopes.map((o) => [o.id, o.name]),
        ) +
          input('Dog name', 'name', 'text', '', 'required maxlength="50"') +
          input(
            'Years old (0 for a puppy)',
            'age',
            'number',
            1,
            'min="0" max="30" required',
          ) +
          select('Size', 'size', sizes) +
          `<div class="am-art-choice"><div class="am-art-preview">${thumb({ art: 0 })}</div>` +
          select(
            'Illustration',
            'art',
            ['Golden', 'Black', 'Cream', 'Brown', 'Spotted', 'Grey'].map(
              (v, i) => [i, v],
            ),
          ) +
          '</div>' +
          input(
            'Home and care needs',
            'bio',
            'text',
            '',
            'required maxlength="360"',
          ),
        'Publish listing',
      ),
    )
  if (
    ['decline', 'withdraw'].includes(t) ||
    (t === 'advance' &&
      ui.data.inbox.find((r) => r.id === id)?.stage === 'Approved')
  ) {
    const applications = t === 'withdraw' ? ui.data.mine : ui.data.inbox
    const r = applications.find((a) => a.id === id)
    const decision = {
      advance: [
        'Complete adoption',
        'This will close all other open applications for this dog.',
      ],
      decline: [
        'Decline application',
        'The applicant will see this decision in My applications.',
      ],
      withdraw: [
        'Withdraw application',
        'The shelter will stop reviewing your application.',
      ],
    }[t]
    return modal(
      decision[0] + '?',
      postForm(
        t,
        `<p><strong>${e(r.name)} · ${e(r.alias)}</strong><br>${place(r)}</p><p>${decision[1]}</p>`,
        decision[0],
        id,
      ),
    )
  }
  if (['listing', 'advance'].includes(t))
    await act(t, { id }, 'Shelter updated')
}

function searchFilters(fields) {
  const shelter = org(ui.filter.shelter)
  if (shelter && fields.query === shelter.name && fields.city === shelter.city)
    fields.shelter = shelter.id
  return fields
}

export async function submit(t, d, id) {
  if (t === 'search') {
    ui.filter = searchFilters(d)
    return draw(true)
  }
  const message = {
    apply: 'Application submitted',
    withdraw: 'Application withdrawn',
    decline: 'Application declined',
    advance: 'Adoption completed',
  }[t]
  await act(t, { ...d, id }, message || 'Shelter updated', () => {
    if (t === 'apply') go(2)
  })
}
