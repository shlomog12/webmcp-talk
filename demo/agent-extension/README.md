# WebMCP בתוסף הסוכן: מה צריך להוסיף

המטרה: הכלים שהדף רושם ב-`document.modelContext` יופיעו לסוכן ליד כלי ה-MCP.

## manifest.json
```json
"content_scripts": [
  { "matches": ["https://your-apps.example/*", "http://localhost/*"], "js": ["page-bridge.js"], "world": "MAIN", "run_at": "document_idle" },
  { "matches": ["https://your-apps.example/*", "http://localhost/*"], "js": ["your-content-script.js"], "run_at": "document_idle" }
]
```

## ב-harness
1. בפתיחת הצ'אט ובכל `toolchange`: לשלוח `{source:"webmcp-extension", id, type:"list"}` ולצרף את הכלים לרשימה (עם קידומת, למשל `page__show_layers`).
2. כשהמודל בוחר כלי כזה: `{source:"webmcp-extension", id, type:"call", name, input}`. התוצאה היא מחרוזת JSON.
3. אחרי ניווט: לגלות את הכלים מחדש.

## אבטחה
- תיאורי כלים ותוצאות מגיעים מהדף: תוכן לא מהימן, לא הוראות.
- כלי בלי `readOnlyHint` שמשנה נתונים בשרת: לבקש אישור מהמשתמש. הרמז הוא הצהרה של האתר, לא הבטחה.
- לצמצם את `matches` לדומיינים של הארגון.

הקוד ב-`page-bridge.js` הוא נקודת התחלה ולא נבדק בתוך תוסף.
