# דמו WebMCP: מפת שכבות

    npm install
    npm run dev       # http://localhost:5173
    npm run solve     # מצב "אחרי": מעתיק את הפתרון ל-src/agentTools.ts
    npm run reset     # מצב "לפני", ללייב קודינג
    npm run verify    # כש-dev רץ ובמצב "אחרי": מפעיל את הכלים ב-Chrome ומצלם verify.png

## איך מודדים לפני ואחרי
הבקשה (זהה בשתי הריצות): **"תראה לי את כל שכבות הנדל״ן באזור המרכז משנת 2020"**

התוצאה הנכונה: 4 שכבות, **14 נקודות**.

| | לפני | אחרי |
|---|---|---|
| זמן (שניות) | | |
| טוקנים קלט + פלט | | |
| קריאות לכלים | | |
| תוצאה נכונה? | | |

אותו סוכן, אותו מודל, שיחה חדשה בכל ריצה, שלוש ריצות לכל מצב, ומציגים חציון.
להקליט מסך של ריצה טובה מכל מצב כגיבוי.

מסך "לפני" מבהיר את הבעיה: הנקודות מצוירות על canvas, ולכן אינן ב-DOM.
המפה צריכה אינטרנט (אריחי OpenStreetMap).

## פריסה ל-GitHub Pages
`.github/workflows/pages.yml` בונה ומפרסם בכל push ל-main שנוגע ב-`demo/`:

- "אחרי" (עם הכלים): https://shlomog12.github.io/webmcp-talk/
- "לפני" (בלי הכלים): https://shlomog12.github.io/webmcp-talk/before/

הגדרה חד-פעמית בריפו: Settings > Pages > Source: **GitHub Actions**.
האתר שמתפרסם פתוח לכולם.
