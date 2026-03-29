# Dr. María Loreto Mardones — Personal Academic Website

A single-page personal website for Dr. M. Loreto Mardones (Marine Biologist),
featuring animated marine-biology backgrounds, publications pulled live from
SciXplorer / ADS, and a fully configurable glass-card UI.

---

## Quick Start (local preview)

Open `index.html` in a browser. Publications show a placeholder card in local mode —
deploy to Netlify for live ADS/SciXplorer data.

---

## Configuration

Edit **`config.json`** to customise the site without touching HTML:

| Key | Values | Description |
|-----|--------|-------------|
| `theme` | `"theme-ocean"`, `"theme-dark"` | Page background gradient |
| `background` | `"bg-bioluminescence"` *(default)*, `"bg-currents"`, `"bg-kelp"` | Animated canvas background |
| `glassEffect` | `"glass-css"`, `"glass-svg"` | Card blur variant (`glass-svg` adds a subtle lens distortion) |
| `cardOpacity` | `0.0` – `1.0` | Frosted-glass panel opacity (try `0.08`–`0.18`) |
| `showPublicationStats` | `true` / `false` | Toggle per-year bar/line charts on the About page |
| `publicationsPerPage` | integer | Publications shown per page |

### Background variants

| Value | Effect |
|-------|--------|
| `bg-bioluminescence` | 80 glowing particles drift upward — bioluminescent plankton |
| `bg-currents` | Particle streams following a sine-wave vector field — ocean currents |
| `bg-kelp` | Swaying kelp strands + filtered light rays from the surface |

---

## Content

Edit **`content.json`** to update biography and research sections:

```json
{
  "about": {
    "paragraphs": ["Paragraph 1", "Paragraph 2", "…"],
    "image": null
  },
  "research": [
    {
      "title": "Section title",
      "image": "filename.jpg",          // file must exist in img/
      "imageAlt": "Alt text",
      "imageCaption": "Short caption shown below the image",
      "imageCredits": "Credit / Copyright line",
      "body": ["Paragraph 1", "Paragraph 2"]
    }
  ]
}
```

- Add as many research sections as needed — they alternate image-left / image-right automatically.
- Set `"image": null` to render a text-only card.
- Place images in the `img/` directory.
- HTML is supported inside paragraph strings (e.g. `<a href="…">link</a>`).

---

## Footer links

Open `index.html` and search for `<!-- TODO:` comments to update:
- ORCID profile URL
- GitHub profile URL
- CV file path

---

## Netlify deployment

1. Push this repo to GitHub under your account.
2. In [Netlify](https://app.netlify.com), click **Add new site → Import an existing project** and link the repo.
3. **Set the environment variable** in Netlify dashboard → Site settings → Environment variables:
   ```
   ADS_API_TOKEN = <your ADS/SciXplorer API token>
   ```
   Get a free token at <https://ui.adsabs.harvard.edu/user/settings/token>.
4. Netlify auto-deploys on every push to `main`.

### Contact form

The contact form uses **Netlify Forms** (zero configuration needed).
After the first deploy, go to **Netlify dashboard → Forms** to:
- Verify the `contact` form is listed.
- Add email notifications under **Form notifications**.

---

## Publications function

`netlify/functions/fetch-publications.js` queries the ADS API using
Dr. Mardones' disambiguated `author_facet_hier` facets (decoded from the
user-supplied SciXplorer search URL).

If you obtain Dr. Mardones' ORCID, uncomment and fill in the `ORCID_ID`
constant in the function for even more precise filtering.
