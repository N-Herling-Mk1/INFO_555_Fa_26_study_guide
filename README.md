# Applied NLP practice

Practice quizzes and a grade calculator for a graduate Applied NLP course. The pages are styled after the lecture slides.

**Unofficial.** This repository is not affiliated with, reviewed by or endorsed by the University of Arizona or the course instructor. It contains **no course material**: no slides, notebooks, assignments, or instructor quiz or exam questions. Every course-module question here was written independently for practice from the lecture topics, and is labeled **SYNTHETIC** in the data and on screen.

## What is here

| Page | What it does |
|---|---|
| `index.html` | Every quiz as a clickable tile, grouped by module |
| `quiz.html?set=2.1` | One quiz on one page, in three parts: true/false, multiple choice, short answer. **Check answers** grades parts 1-2 with explanations; each short answer has a **Reveal answer** button |
| `grades.html` | Grade calculator (separate page): paste your D2L grades table (or type scores) and see the course total for any final-exam score, and the final score needed for each letter |

Your answers, best scores and grades are stored only in your browser (`localStorage`). Nothing is uploaded.

## Question sets

| Set | Count | Origin | License |
|---|---|---|---|
| Modules 0-6 (26 sections) | 245 | SYNTHETIC: written for this repo | CC BY 4.0 |
| Hugging Face course, chapters 1-12 | 131 | EXTERNAL: imported from the course's chapter quizzes | Apache-2.0 (see `NOTICE`) |

Question types: true/false and multiple choice (including select-all) are checked; short-answer, fill-in and calculation questions appear in the short-answer part with a written answer you reveal.

Math is rendered with KaTeX from jsDelivr.

## Run it

Open `index.html` in a browser. No server or build step is needed to use it; the quiz data is in `quizzes/bundle.js`.

GitHub Pages: Settings → Pages → deploy from the `main` branch, root folder.

## Edit or add questions

1. Edit or add a file in `quizzes/` (format below).
2. Rebuild and validate:

   ```
   python tools/build_bundle.py
   ```

   The script checks every set and question (required fields, answer types, option indexes, duplicate ids) and writes `quizzes/bundle.js`.

To refresh the Hugging Face sets from a clone of `github.com/huggingface/course`:

```
python tools/import_hf_course.py --course path/to/course
python tools/build_bundle.py
```

### Quiz file format

```json
{
  "id": "2.4", "title": "Semantic Textual Similarity", "module": 2, "module_title": "Text Representation",
  "origin": "synthetic", "source": "SYNTHETIC - ...", "license": "CC BY 4.0",
  "questions": [
    {"id": "2.4-02", "type": "calc", "section": "2.4", "q": "Compute ...", "answer": 0.596, "tol": 0.002, "explain": "..."}
  ]
}
```

| `type` | `answer` | Extra fields |
|---|---|---|
| `tf` | `true` / `false` | |
| `mc` | option index | `options` |
| `multi` | list of option indexes | `options` |
| `fill` | list of accepted strings | |
| `calc` | number | `tol` (absolute; default 1% relative) |
| `short` | — | `model`, `keywords` |

Optional on any question: `code` (shown as a code block), `explain`, `section`. `$...$` is LaTeX.

## Grade calculator notes

- Weights: programming 53%, assignment quizzes 12%, lecture quizzes 20%, final exam 15%.
- Each category's percentage is earned / possible over graded items only, as D2L shows it.
- Letter cutoffs default to 90/80/70/60. Check them against your syllabus and edit them on the page.
- The calculator is a planning aid. Your official grade is what the instructor posts.

## License

- Synthetic questions, pages, styles and scripts: CC BY 4.0 (see `LICENSE`).
- Hugging Face course questions (`quizzes/hf_ch*.json`): Apache License 2.0, copyright the Hugging Face course authors (see `NOTICE`).
