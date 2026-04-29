## Toeic 600 Essential Words

In the project directory, you can run:

### `npm install`

- Load `node_modules` before `npm start`.

### `npm start`

Runs the app in the development mode.<br>
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The first screen lets you choose **English (TOEIC)** or **Japanese (JLPT N5)**. With the default HashRouter URLs:

- `http://localhost:3000/#/` — language select
- `http://localhost:3000/#/en` — TOEIC mode
- `http://localhost:3000/#/ja` — JLPT N5 mode

The page will reload if you make edits.<br>
You will also see any lint errors in the console.

### Data

- TOEIC words: `public/data/toeic_600_words.csv` (local).
- JLPT N5 words: `public/data/n5.csv`, sourced from [open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks) (`src/n5.csv`). Grouping uses `Genki_Ln.*` / `Intermediate_Japanese_Ln.*` tags when present; otherwise **JLPT N5 (general)**.

### Deploy to GitHub Pages

1. Update `homepage` in `package.json`:
   - `https://YOUR_GITHUB_USERNAME.github.io/toeic-600-essential-words-master`
2. Push this project to your GitHub repository.
3. Run:

```bash
npm run deploy
```

4. In GitHub repo settings, open **Pages** and ensure branch `gh-pages` is selected.

### Preview

<img src="https://raw.githubusercontent.com/nguyenquanghuy15091995/toeic-600-essential-words/master/previews/preview_01.jpg" alt="preview_1" />

<img src="https://raw.githubusercontent.com/nguyenquanghuy15091995/toeic-600-essential-words/master/previews/preview_02.jpg" alt="preview_2" />

<img src="https://raw.githubusercontent.com/nguyenquanghuy15091995/toeic-600-essential-words/master/previews/preview_03.jpg" alt="preview_3" />