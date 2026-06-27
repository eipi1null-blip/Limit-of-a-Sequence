# Rational Sequence Limit Applet

A static classroom applet for exploring sequences of the form:

```text
a_n = (an + b) / (cn + d)
```

The graph plots terms from `n = 1` through the selected value up to `50`. The dashed horizontal line shows the limit `a / c`.

## Features

- `New sequence` button generates a new rational sequence.
- Slider controls how many terms are plotted.
- Formula, first term, and limit are displayed below the graph.
- Runs as plain HTML, CSS, and JavaScript.

## Run Locally

Open `index.html` in a browser.

## Deploy On GitHub Pages

1. Create a new GitHub repository.
2. Upload `index.html`, `styles.css`, `script.js`, `.nojekyll`, and this `README.md` to the repository root.
3. In GitHub, go to `Settings` -> `Pages`.
4. Under `Build and deployment`, choose:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/ (root)`
5. Save. GitHub will publish the applet at your Pages URL.
