# BT Odoy — Light & Sound Plot

A static, single-page prototype of BT Odoy's personal website. Projects appear as fixtures and audio channels on a stage plot. The timeline shows how the plot changes over time, and selecting a project opens its cue sheet and commit-style history.

**All projects and history are sample content.**

## Edit content

Edit [`content.js`](./content.js) to change the profile, discipline colors, timeline revisions, and projects. Each project contains its own history. After replacing the sample content, set `sample` to `false` to remove the sample-content labels.

## Preview locally

No installation or build step is required. Open `index.html` in a browser, or serve the directory:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Host on GitHub Pages

When you're ready to publish, open the public GitHub repository's **Settings → Pages**, choose **Deploy from a branch**, and select the branch containing the site and the **/(root)** folder. All asset paths are relative, so the site also works at a project URL such as `https://username.github.io/btodoyweb/`.
