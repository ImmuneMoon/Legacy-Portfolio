# Legacy Portfolio

[![Live site](https://img.shields.io/website?url=https%3A%2F%2Fimmunemoon.github.io%2FLegacy-Portfolio%2F&label=live%20site&up_message=online&down_message=offline)](https://immunemoon.github.io/Legacy-Portfolio/)
![Status: archived](https://img.shields.io/badge/Status-archived-lightgrey)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-styling-06B6D4?logo=tailwindcss&logoColor=white)
![Sass](https://img.shields.io/badge/Sass-SCSS-CC6699?logo=sass&logoColor=white)
![jQuery](https://img.shields.io/badge/jQuery-3-0769AD?logo=jquery&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

My first portfolio website, built with Tailwind CSS, SCSS, and jQuery. It is no longer used and is kept here as a record.

The current portfolio lives at [fulllioncreativeworks.com](https://fulllioncreativeworks.com), with its source in the [Portfolio](https://github.com/ImmuneMoon/Portfolio) repository.

## Built with

- HTML
- Tailwind CSS and SCSS
- jQuery
- [Iconify](https://iconify.design/) icons, loaded as `https://api.iconify.design/<set>/<name>.svg`

The live stylesheet is `styles.css` in the root, edited directly. The `scss/` folder is an early 2023 prototype that no longer matches it; don't edit it expecting the site to change.

## Testing the page

Browser tests check that:

- the page fits the screen at common phone, tablet and desktop sizes (nothing sticking out to the right),
- the About Me text is centered and never overlaps its label,
- the floating nav highlights Contact, About and Projects as you scroll, and its buttons scroll to each section (the switch points are measured from the section headings in `JS/script.js`, not fixed pixel numbers),
- the small-screen contact menu opens from the sandwich button, stays open while scrolling, and closes on a second tap or a tap outside the header.

```bash
npm ci --ignore-scripts
npx playwright test
```

Locally the tests drive the installed Microsoft Edge. The **Site tests** GitHub Action runs them on every push with Chromium. `node scripts/serve.mjs` serves the site at http://localhost:4173/ if you want to look at it yourself.

## Checking the icons

Iconify changed its URL format in 2026 (the old `<set>:<name>.svg` form stopped working), which broke every icon on this site. To catch that early next time:

```bash
node scripts/check-icons.mjs
```

The script finds every Iconify URL in the site's HTML, JS and CSS, and fails if one uses the old format or doesn't return an SVG. The **Check icons** GitHub Action runs it on every push and every Monday.
