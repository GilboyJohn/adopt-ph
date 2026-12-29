<p align="center"><img src="public/icon-192.png" width="84" height="84" alt=""></p>
<h1 align="center">Ampon</h1>
<p align="center"><strong>Find a dog in a Philippine shelter and follow an application through adoption.</strong></p>

<p align="center">
  <a href="https://github.com/GilboyJohn/adopt-ph/actions/workflows/verify.yml"><img src="https://github.com/GilboyJohn/adopt-ph/actions/workflows/verify.yml/badge.svg" alt="Verification status"></a>
  <a href="#quickstart"><img src="https://img.shields.io/badge/Node.js-24%2B-265c48?style=flat-square" alt="Node.js 24 or newer"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-265143?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/GilboyJohn/adopt-ph/stargazers"><img src="https://img.shields.io/github/stars/GilboyJohn/adopt-ph?style=flat-square&amp;logo=github" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="https://adoption.tedxlanang.com"><strong>Open the demo</strong></a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#try-the-workflow">Try the workflow</a> ·
  <a href="https://github.com/GilboyJohn/adopt-ph/releases/latest">Latest release</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="docs/preview.png"><img src="docs/preview.png" width="1000" alt="Ampon gallery with filters for city, size and age above illustrated profiles for Milo, Tala and Biscuit."></a><br>
  <sub>The demo starts with six fictional dogs. Select a heart to keep a profile on this device.</sub>
</p>

## What Ampon does

Visitors can compare adoptable dogs and request a visit. Shelter staff can pause listings, review applications and record placement decisions.

Ampon is a **Maskariño Foundation Incorporated** project maintained by [Gilbert John Maskarino](https://github.com/GilboyJohn). This early release is for evaluation with fictional records only.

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

### Return to a saved dog

Choose the heart on Milo’s card, then open **Saved** to find his profile again.

<p align="center">
  <a href="docs/navigation-feedback.png"><img src="docs/navigation-feedback.png" width="310" alt="Ampon highlights Saved above Milo’s illustration, age and location in Davao City."></a><br>
  <sub>The filled heart shows Milo is on this device’s shortlist.</sub>
</p>

Switch sections with a tap or use **Tab** and **Enter**. The selected icon lifts slightly while its label stays in place. With reduced motion enabled, the icon stays still. The underline marks the current section and the focus ring follows the keyboard.

### Follow Milo from the gallery to adoption

Set **Location** to **Davao City**. Milo and Chico remain. Open Milo’s profile by selecting his illustration.

<p align="center">
  <a href="docs/milo-profile.png"><img src="docs/milo-profile.png" width="800" alt="Milo’s profile shows Riverbend Rescue, care notes and the Apply to adopt button."></a><br>
  <sub>Milo’s profile gives visitors a care note before they start the application.</sub>
</p>

1. Choose **Apply to adopt**. Enter an alias, `visitor@example.org`, a short care plan and a preferred visit date. Submit the application.
2. Open **Shelters**. Advance the application through **Interview**, **Meet and greet** and **Approved**. Choose **Move to Adopted** and confirm the decision.
3. Check **Applications** for **Adopted**, then return to **Find a dog**. Milo has left the available list.

The screenshots show the local demo with fictional records. The [hosted demo](https://adoption.tedxlanang.com) may run a newer build.
**Demo → Reset demo data** clears sample records and preferences in this browser. Use your browser’s install menu to add the app to your home screen. The demo shell works offline after caching.

### Add a shelter photo in the shared workspace

In the source checkout, start a [shared evaluation](docs/OPERATIONS.md). In **Shelters**, choose **Add photo** next to an available dog. Use a fictional JPEG or PNG up to 5 MiB, describe the dog and confirm permission. The gallery displays the resized image. **Remove photo** restores the original illustration.

<p align="center">
  <a href="docs/photo-intake.png"><img src="docs/photo-intake.png" width="496" alt="Shelter photo form for Milo with a sample file, a description and the permission box checked."></a><br>
  <sub>Confirm permission before saving a photo. <a href="docs/photo-mobile.png">See the phone layout.</a></sub>
</p>

## Shared evaluation

The optional server provides a central SQLite workspace, server-side permissions, scoped data and revision checks. API responses stay out of the service worker cache. See the [operator guide](docs/OPERATIONS.md) for configuration, storage and data boundaries.

The gallery uses six original illustrative portraits and fictional Philippine shelters. No real adoption, shelter onboarding, visit booking, identity check or email delivery occurs. Shelter personnel make all placement decisions. Software use is free. Individual shelters set their own policies.

## Documentation

- [Operator guide](docs/OPERATIONS.md) · [Workflow research](replica/recon.md) · [Feature matrix](replica/features.csv)
- [Release notes](CHANGELOG.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)

## Contributing

Check whether the **Saved** list stays understandable after a shelter pauses a listing. If you spot a problem, [search existing reports](https://github.com/GilboyJohn/adopt-ph/issues) before [opening an issue](https://github.com/GilboyJohn/adopt-ph/issues/new/choose). Use fictional data only.

The [contributing guide](CONTRIBUTING.md) covers local checks, screenshots and review. Ask general questions in [Discussions](https://github.com/GilboyJohn/adopt-ph/discussions). Report security concerns [privately](SECURITY.md).

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
