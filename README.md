# Exam Prep

A free website where students practise for college MCQ exams: <https://harsh4421.github.io/exam-prep/>

Pick a subject to get:

- **Practice:** filter by module and level (easy, medium, tough), with the answer and explanation straight away.
- **Mock exam:** 20 questions spread across the modules, with a question palette, flags for review, a full review afterwards and a chart of past scores.
- **My mistakes, Bookmarks and Weak spots:** retry what you got wrong, star questions to revise, and see your weakest modules first.
- **Streak and daily goal** to keep you practising every day.

There are no accounts. Each student's progress is saved in their own browser, and the site works offline once opened.

## Preview on your computer

You need [Node.js](https://nodejs.org) 22 or later.

```bash
npm install
npm run dev
```

Then open the address it prints (<http://localhost:5173/exam-prep/>). Run the tests with `npm test`.

## Add a subject

1. **Make the question sheet.** Make a spreadsheet with exactly these column headings in row 1:

   | column | what goes in it |
   |---|---|
   | `module` | module number: 1, 2, 3… |
   | `level` | `easy`, `medium` or `tough` |
   | `question` | the question |
   | `a`, `b`, `c`, `d` | the four options |
   | `answer` | the correct option: `A`, `B`, `C` or `D` |
   | `explanation` | one or two lines on why that's the answer |

   Write the options in any order: the site shuffles them for each question. Use a different wording for every question, because progress is saved by question text.

2. **Save it as CSV.** In Excel, use *File → Save As → CSV UTF-8*. In Google Sheets, use *File → Download → Comma-separated values*. Put the file in `public/subjects/`, for example `public/subjects/dbms.csv`.

3. **List it.** Add an entry to `public/subjects/subjects.json`:

   ```json
   {
     "id": "dbms",
     "name": "Database Management Systems",
     "note": "Semester 3",
     "file": "dbms.csv",
     "modules": ["Introduction", "ER model", "SQL", "Normalisation", "Transactions"],
     "tips": "Optional: a few one-line reminders shown beside the quiz.",
     "mockMinutes": 20
   }
   ```

   - `id`: short and lowercase, with no spaces. It becomes the link: `…/exam-prep/#/s/dbms`.
   - `modules`: the module names, in order. The CSV's `module` column numbers them from 1.
   - `note`, `tips` and `mockMinutes` are optional. With `mockMinutes`, the mock exam counts down and submits itself when time is up. Without it, the timer just counts up.
   - Separate entries with a comma, and keep the whole file inside `[` `]`.

4. **Check it.** Preview the site and open the subject. If a row has a mistake, such as an answer of `E` or a missing column, that row is skipped. The browser console lists which rows were skipped and why.

## Publish

Push to `main`. GitHub Actions runs the tests, builds the site and publishes it to GitHub Pages (Settings → Pages → Source must be **GitHub Actions**). If a test or the build fails, nothing is published and the previous version stays live.

Question files are loaded when the page opens, so adding a subject never needs code changes.

## Credits

Built with React, Vite, Tailwind CSS and Motion. Several effects (spotlight cards, rotating text, count-up numbers, click sparks) are inspired by [React Bits](https://reactbits.dev) and written from scratch for this site.
