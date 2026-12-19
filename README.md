<p align="center"><img src="public/icon-192.png" width="68" height="68" alt=""></p>
<h1 align="center">Ampon</h1>
<p align="center"><strong>Find adoptable dogs across Philippine shelters and manage each application through placement.</strong></p>
<p align="center"><a href="https://adoption.tedxlanang.com">Open the demo</a> · <a href="#quickstart">Quickstart</a> · <a href="https://github.com/GilboyJohn/adopt-ph/releases/latest">Latest release</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
<p align="center"><img src="https://github.com/GilboyJohn/adopt-ph/actions/workflows/verify.yml/badge.svg" alt="Verification status"> <img src="https://img.shields.io/badge/Node.js-24%2B-265c48" alt="Node 24 or newer"> <img src="https://img.shields.io/badge/license-MIT-205781" alt="MIT license"></p>
<p align="center"><img src="docs/preview.png" width="960" alt="Ampon showing find a dog with fictional records"></p>

A **Maskariño Foundation Incorporated** project. This early release is for evaluation with fictional records only.

## Quickstart

Use Node.js 24 or newer. There are no runtime packages to install.

```sh
git clone https://github.com/GilboyJohn/adopt-ph.git
cd adopt-ph
npm run check
npm start
```

Open [the local app](http://127.0.0.1:4183). You can also extract the release ZIP and run the last two commands in its folder. Node may show an experimental SQLite warning.

## Try the workflow

Filter for **Davao City**. Save Milo, open the profile, and apply using a fictional email such as `visitor@example.org`. Use **Shelters** to review the application, schedule the next step and complete adoption. Check **Applications** and the public list.

The public demo is isolated to this browser. **Demo → Reset demo data** clears the example records and preferences. Use your browser’s install menu to add the PWA to your home screen. Once cached, the demo shell works offline.

## Shared evaluation

The optional server provides a central SQLite workspace, server-side permissions, scoped data and revision checks. API responses stay out of the service worker cache. See the [operator guide](docs/OPERATIONS.md) for configuration, storage and data boundaries.

The gallery uses six original illustrative portraits and fictional Philippine shelters. No real adoption, shelter onboarding, visit booking, identity check or email delivery occurs. Shelter personnel make all placement decisions. Software use is free. Individual shelters set their own policies.

## Contributing

Read the [workflow research](replica/recon.md), [feature matrix](replica/features.csv), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md). See [release notes](CHANGELOG.md) for changes.

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
