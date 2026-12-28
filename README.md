# Aman Dwivedi — Interactive Portfolio

A responsive, self-contained static portfolio written in HTML, CSS, JavaScript and Three.js (r187). No API keys, build steps, frameworks or external CDNs are required.

## Run locally

Open the project folder in a terminal and run:

```sh
python3 -m http.server 8000 --directory dist
```

Visit http://localhost:8000 in a modern browser. Use a local HTTP server rather than opening index.html as a file, because browser ES module imports need HTTP.

## Deploy

Upload the contents of `dist/` to any static hosting service (GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc.).

## Files

- `dist/index.html` — structure, copy, project cards, experience, technologies and contact information.
- `dist/style.css` — responsive visual design.
- `dist/main.js` — filters, case study dialogs, navigation, copy-email, cursor trail, and the interactive Three.js topographic field and project scenes.
- `dist/vendor/` — locally bundled Three.js library and MIT license.
- `dist/favicon.svg` — original monogram icon.

## Customize

Edit the HTML for personal details and links. Update the project descriptions in the `projects` object in main.js to match your latest work. Adjust the CSS variables at the top of style.css for colors and spacing. The scene functions in main.js let you change geometries, materials, orbital paths, lighting, camera and animation.

The portfolio contains a private-preview version of résumé-supplied professional details; verify the contact details, project claims, dates and credentials before sharing publicly. The illustrative 3D project models are conceptual, not application screenshots.

## Contact form

The Say hello button opens an accessible contact dialog. Direct delivery is configured with your supplied Formspree endpoint. To change the destination, verify the receiving inbox with your email-form service and update both `CONTACT_FORM_ENDPOINT` near the top of `dist/main.js` and the form action in `dist/index.html`. The service must permit cross-origin POST requests with form data. Do not put private API keys or mail credentials in the browser code.

When no endpoint is configured, direct submission clearly reports that it is unavailable. The alternative “Open email draft instead” lets visitors send their completed message using their own email client.

## Accessibility and performance

Responsive layout, keyboard-operable navigation/dialogs, reduced-motion respect, manual animation pause, pointer trail on fine-pointer devices, lazy project-scene initialization, offscreen rendering suspension, and software-rendered interactive 3D hero and animated project artwork for unavailable WebGL.

Three.js is MIT licensed; see dist/vendor/THREE-LICENSE.txt.
