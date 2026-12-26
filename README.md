<p align="center"><img src="public/icon-192.png" width="68" height="68" alt=""></p>
<h1 align="center">Ampon</h1>
<p align="center"><strong>Find adoptable dogs across Philippine shelters and manage each application through placement.</strong></p>
<p align="center"><a href="https://adoption.tedxlanang.com">Open staging</a> · <a href="#quickstart">Quickstart</a> · <a href="https://github.com/GilboyJohn/adopt-ph/releases/latest">Latest release</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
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

Choose **Sign in → Create account** and save your recovery code. Use fictional information only. The [operator guide](docs/OPERATIONS.md) explains local administrator setup and approval of role requests.

Browse the dogs, save a favorite and send an application. Use another browser profile with access to that shelter to review the application. Sign back in as the adopter to check progress.

## Install and navigate

Search by dog or shelter, save a favorite and follow the application timeline. Shelter managers can filter reviews by stage and preview listings before intake.

Choose **Install** in the header for installation or browser instructions. A phone uses bottom navigation with the same destinations as desktop. The PWA can open its offline screen without a connection. Shared records require connectivity.

Administrators can use **Account → Manage access** to find requests, review assigned roles, manage suspensions and inspect the activity log.

## Shared evaluation

The default server uses SQLite. Cloudflare Pages uses a separate D1 database with the same API. Sign in on a second device to continue. The installable PWA caches the application shell. Account data and shared updates require connectivity. Set `DEMO=1` on a separate local origin for a browser-only walkthrough with sample administrator access.

The gallery uses six original illustrative portraits and fictional Philippine shelters. No real adoption, shelter onboarding, visit booking, identity check or email delivery occurs. Shelter personnel make all placement decisions. Software use is free. Individual shelters set their own policies.

## Contributing

Read the [workflow research](replica/recon.md), [feature matrix](replica/features.csv), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md). See [release notes](CHANGELOG.md) for changes.

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
