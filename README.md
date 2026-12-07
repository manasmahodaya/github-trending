# New GitHub repos by stars

A public, read-only page listing recently created GitHub repositories ranked by stars. A GitHub Action rebuilds
`data.json` every day from GitHub's official Search API, and GitHub Pages serves the page.

This is not GitHub's Trending list. GitHub has no official Trending API, so this uses the Search API with a
"created in the last 7 or 30 days, sorted by stars" query. For the official list, see https://github.com/trending.

## Set up

1. Settings → Pages → Build and deployment: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
2. Actions → Update list → Run workflow, to create the first `data.json`.

## Run locally

    npm run build
    python3 -m http.server 8000     # then open http://localhost:8000
