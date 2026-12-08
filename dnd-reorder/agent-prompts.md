# הנחיות לסוכן: מיגרציה בשלבים

> **ריצה בלי השגחה (למשל בלילה):** במקום הפרומפטים כאן, נותנים לסוכן הודעה אחת: `Read dnd-reorder/agent-overnight.md and do exactly what it says.` הוא עובר לבד את כל השלבים, כותב הכל ל-`MIGRATION_NOTES.md`, עובד על branch משלו עם commit לכל צעד, ועוצר עם הסבר אם משהו לא ברור.

קובץ לשימוש שלך, לא של הסוכן. כל שלב הוא פרומפט נפרד שמדביקים לסוכן. עוברים לשלב הבא רק אחרי שבדקת את התוצר מול "מה לבדוק".

כללים לשימוש עם מודל איטי:
- **שלב אחד בכל שיחה או תור:** התוצר של כל שלב קצר וקבוע.
- **רשימת קבצים מוגדרת:** כל שלב אומר בדיוק אילו קבצים לקרוא. הסוכן לא צריך לקרוא את מה שבתוך `reorder/` חוץ מ-`index.ts`.
- **פורמט חסר או שגוי:** מבקשים לתקן רק את החלק החסר. לא מתחילים מחדש.

---

## שלב 0: בדיקת סביבה

```text
Do not change any file. Report facts only.

1. From package.json (and the lock file), report the exact installed versions of: react, react-dom, typescript, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities.
2. Report the bundler (vite, webpack, other) and its version.
3. From tsconfig.json, report "target" and "jsx".
4. Report which browser the users run (if a browserslist or a README says so).

Answer as a table: name | value | where you found it. If something is missing, write "missing". Nothing else.
```

**מה לבדוק:**
- **React:** 18 או 19. שתיהן נבדקו.
- **dnd-kit:** שלוש החבילות מותקנות בגרסאות 6.3.1, 10.0.0 ו-3.2.2. אם הן חסרות, עוצרים ומתקינים מה-registry.
- **"target":** ES2017 ומעלה.
- **Bundler:** rspack 2.1.1 נבדק. `example/outline.css` מיובא כ-CSS רגיל, אז הפרויקט צריך כבר לטעון קבצי CSS (כמו ששאר המסכים עושים).

### לבדוק בעצמך לפני שמתחילים (דקה אחת)

- **CSP:** אם לאפליקציה יש Content-Security-Policy שחוסם `<style>` inline, הוויזואל של הגרירה לא יופיע. החבילה מזריקה תגית `<style>` אחת. בודקים ב-DevTools, בלשונית Console, שאין שגיאת CSP בזמן גרירה.
- **CSS גלובלי:** כללים כמו `button { ... }` או `div { ... }` בלי class עלולים לשנות את הידית. בודקים בשלב 4e שהידית נראית כמו באב-טיפוס.
- **מגע:** אם משתמשים באפליקציה במסך מגע, זה לא נבדק אצלי. בודקים בשלב 4e.

---

## שלב 1: להבין את החבילה

```text
Do not change any file and do not write code.
Read only these files, in this order:
  dnd-reorder/README.md
  dnd-reorder/implementation.md
  dnd-reorder/reorder/index.ts
  dnd-reorder/example/DocumentOutline.tsx

Then answer these 12 questions. At most 2 lines each. Quote the exact names from the files.

1. Which three things are exported for building a screen?
2. What does `levels` describe? Write the LEVELS value for subjects → sections → subsections.
3. Which option lets a section move to another subject? Write the exact value for our case (sections move between subjects, subsections move between sections, subjects only reorder).
4. What must `onMove` return, and what happens if it rejects?
5. When a save fails, which moves are undone?
6. What is ROOT_ID and what must you do with it before calling the server?
7. Which object do you render from, `data` or something else? Why?
8. What is the difference between passing `onChange` and not passing it?
9. Where does `{handle}` go, and what happens if you do not render it?
10. Which visuals does the package own, and which come from outline.css?
11. Where does className="outline" go?
12. Which files must you never edit?
```

**מה לבדוק (מפתח תשובות):**
1. `useReorder`, `ReorderScope`, `SortableList`.
2. היכן נמצאים הפריטים של כל רמה: `[{type:'subject',children:'subjects'},{type:'section',children:'sections'},{type:'subsection',children:'subsections'}]`.
3. `crossParent: { section: true, subsection: true }`.
4. Promise של הבקשה. אם הוא נדחה, ההזזה וכל מה שבתור אחריה מתבטלים, ונקרא `onError`.
5. ההזזה שנכשלה וכל ההזזות שחיכו אחריה בתור.
6. ההורה של הרמה העליונה. מחליפים אותו ב-id של המסמך.
7. `reorder.tree`, כי רק הוא כולל את ההזזות שעוד לא נשמרו.
8. עם `onChange` ה-state שלנו מחזיק את העץ (stateless). בלעדיו החבילה מחזיקה אותו.
9. איפה שהמשתמש תופס את הפריט, בדרך כלל בתחילת שורת הכותרת. בלי `{handle}` אי אפשר לגרור את הפריט.
10. החבילה: ידית, כרטיס מורם, משבצת נחיתה, מסגרת רשימה. `outline.css`: הכרטיסים, המספרים והמרווחים.
11. על `ReorderScope`.
12. כל מה שב-`reorder/`.

אם הסוכן טועה ב-3, 4, 7 או 11, הוא לא מוכן. חוזרים על השלב עם תיקון.

---

## שלב 2: לנתח את המימוש הישן

```text
Do not change any file and do not write code.
Find the existing drag-and-drop for subjects, sections and subsections.
Search for: draggable, onDragStart, onDragOver, onDragEnter, onDragLeave, onDrop, onDragEnd, dataTransfer, dragIdx, dragOver, splice.

Fill this template exactly. Use file paths with line numbers.

A. Files and line ranges that contain the reorder drag code:
B. Data:
   - The variable/prop that holds the tree, and where it comes from (state, query, store):
   - Field names: root → subjects field = ?, subject → sections field = ?, section → subsections field = ?
   - The id field of each level:
C. What can move where today (one line per level):
D. The save call:
   - Function/mutation name and file:
   - Its exact arguments (copy the call):
   - When it is called (on drop? after a delay?):
   - What the server expects: item + new parent + position? or the full order of a list? Is the position 0-based or 1-based?
   - What the code does on failure today:
E. State used only for dragging (names):
F. CSS used only for dragging (class names and files):
G. Any OTHER drag-and-drop on the same screen that is NOT reordering (for example dragging fields into text). List it; it must stay untouched.
H. Anything you could not find or are not sure about:
```

**מה לבדוק:**
- **D:** זה הסעיף הכי חשוב. צריך שם פונקציה מדויק, ארגומנטים מועתקים מהקוד, והאם המיקום 0-based או 1-based.
- **G:** חייב להיות מלא, גם אם התשובה היא "אין". גרירה אחרת שלא שייכת לשינוי סדר אסור שתימחק.
- **B:** אם הנתונים מגיעים מ-query ולא מ-state, ההחלטה היא לא להעביר `onChange`.

---

## שלב 3: תוכנית מיגרציה

```text
Do not change any file yet.
Using the package (step 1) and your analysis (step 2), write the migration plan in exactly this template:

1. LEVELS (exact code):
2. crossParent (exact code):
3. Mode: pass onChange or not, and why (one line):
4. onMove (exact code). Map the old save call to the move fields:
   - which old argument comes from move.itemId / move.toParentId (ROOT_ID → document id) / move.afterId / move.toIndex (+1 if the server is 1-based) / lists.to
   - return the request's Promise; no try/catch inside
5. onError (exact code: which existing toast function, which text):
6. Rendering: for each level, which existing JSX element becomes renderItem, and where {handle} goes (file:line of the old handle).
7. Design: confirm outline.css is copied, className="outline" is on ReorderScope, and the class names match the table in implementation.md.
8. Deletions: every line range from step 2 (A, E, F) that will be deleted.
9. Kept untouched: everything from step 2 (G).
10. Steps, each small enough to build and check on its own (see step 4 below).
11. Risks or open questions.
```

**מה לבדוק:**
- **סעיף 4 מול 2D:** הארגומנטים חייבים להתאים, ובלי `try/catch` שבולע את השגיאה.
- **סעיף 9:** לא ריק אם ב-2G נמצא משהו.
- **"index":** אם השרת 1-based, צריך לראות `move.toIndex + 1`.

---

## שלב 4: ביצוע, תת-שלב אחד בכל פעם

מדביקים תת-שלב אחד, בודקים, ורק אז ממשיכים.

```text
4a. Copy dnd-reorder/reorder/ to src/shared/reorder/ and dnd-reorder/example/outline.css next to the screen. Change nothing else. Build. Report: build passed / errors.
```

```text
4b. In the screen, add LEVELS and the useReorder call exactly as in the plan (step 3, items 1–5). Do not change the rendering yet. Do not delete old code yet. Build. Report the diff and the build result.
```

```text
4c. Replace the rendering of the three lists with ReorderScope + SortableList as in the plan (item 6–7). Render from reorder.tree. Remove the old drag props from these elements (draggable, onDrag*, onDrop) in the same change, so two drag systems never run at once. Build. Report the diff.
```

```text
4d. Delete the old drag state, handlers and CSS listed in the plan (item 8). Do not touch item 9. Build. Search the screen for draggable, onDrop, dataTransfer, dragIdx and report what is left (it must be only item 9).
```

```text
4e. Run the "Check before you finish" list from implementation.md in the browser. Report each line as passed / failed with what you saw.
```

---

## מה מכשיל בדרך כלל (לבדוק בכל diff)

| סימן ב-diff | הבעיה |
| --- | --- |
| `items={...}` או רינדור מ-`data` | צריך `parent={reorder.tree}` ורינדור מ-`reorder.tree` |
| `try { await save() } catch {}` בתוך `onMove` | השגיאה נבלעת, ולכן אין ביטול ואין toast |
| `toParentId` נשלח לשרת כמו שהוא ברמה העליונה | צריך להחליף את `ROOT_ID` ב-id של המסמך |
| `toIndex` כשהשרת 1-based | צריך `+ 1` |
| `draggable` או `onDrop` שנשארו על הכרטיסים | שתי מערכות גרירה רצות יחד |
| `splice` או עדכון state ידני אחרי השמירה | ההזזה מוחלת פעמיים. החבילה כבר מעדכנת |
| שינוי בקבצים בתוך `reorder/` | אסור. אם משהו חסר, הסוכן צריך לעצור ולדווח |
| `className="outline"` על div עוטף | צריך להיות על `ReorderScope`, אחרת הכרטיס המורם מאבד את העיצוב |
| CSS חדש ל-opacity, placeholder או קו הנחה | אסור. הוויזואל של הגרירה מגיע מהחבילה |
| `LEVELS` בתוך הקומפוננטה | עובד, אבל צריך להיות מחוצה לה |
| גרירה אחרת במסך נמחקה (מה שהופיע ב-2G) | נזק. מחזירים |
