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

## Checking the icons

Iconify changed its URL format in 2026 (the old `<set>:<name>.svg` form stopped working), which broke every icon on this site. To catch that early next time:

```bash
node scripts/check-icons.mjs
```

The script finds every Iconify URL in the site's HTML, JS and CSS, and fails if one uses the old format or doesn't return an SVG. The **Check icons** GitHub Action runs it on every push and every Monday.
