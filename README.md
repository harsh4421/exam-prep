# MCQ practice

A free website where students practise for college MCQ exams. Pick a subject to get:

- **Practice mode:** filter by module and level (easy, medium, tough), with the answer and explanation shown straight away.
- **Mock exam:** 20 random questions spread across the modules, scored out of 20 with a full review.
- **My mistakes:** only the questions you got wrong, to retry.

There are no accounts. Each student's progress is saved in their own browser.

## Preview on your computer

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>. Opening `index.html` directly as a file won't work, because the pages load the question files over HTTP.

Run the tests with `node --test`.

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

2. **Save it as CSV.** In Excel, use *File → Save As → CSV UTF-8*. In Google Sheets, use *File → Download → Comma-separated values*. Put the file in `subjects/`, for example `subjects/dbms.csv`.

3. **List it.** Add an entry to `subjects/subjects.json`:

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

   - `id`: short and lowercase, with no spaces. It becomes the link: `quiz.html#dbms`.
   - `modules`: the module names, in order. The CSV's `module` column numbers them from 1.
   - `note`, `tips` and `mockMinutes` are optional. With `mockMinutes`, the mock exam counts down and submits itself when time is up. Without it, the timer just counts up.
   - Separate entries with a comma, and keep the whole file inside `[` `]`.

4. **Check it.** Preview the site and open the subject. If a row has a mistake, such as an answer of `E` or a missing column, that row is skipped. The browser console lists which rows were skipped and why.

## Publish on GitHub Pages (free)

1. On github.com, create a new **public** repository, for example `mcq-practice`. Leave it empty: no README.
2. Push this folder to it:

   ```bash
   git remote add origin https://github.com/<your-username>/mcq-practice.git
   git push -u origin main
   ```

3. On GitHub, open the repository's **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, then branch **main** and folder **/ (root)**, then **Save**.
4. After a minute or two the site is live at `https://<your-username>.github.io/mcq-practice/`. Share that link with your class.

To update the site later, commit your changes and run `git push`. GitHub Pages refreshes within a few minutes.
