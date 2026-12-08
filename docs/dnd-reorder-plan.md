# מנגנון DND גנרי

התוכנית הזו מומשה. המקור המחייב הוא התיקייה [`dnd-reorder/`](../dnd-reorder/):

- [`dnd-reorder/README.md`](../dnd-reorder/README.md): התכנון, ההחלטות, UX, ביצועים, הרחבה ומיגרציה. למפתחים שאחראים על החבילה.
- [`dnd-reorder/implementation.md`](../dnd-reorder/implementation.md): מדריך מכני לסוכנים שמטמיעים במסך.
- [`dnd-reorder/reorder/`](../dnd-reorder/reorder/): הקוד.

**בקצרה:**
- **יחידה בלתי תלויה:** React ו-dnd-kit בלבד.
- **כל מבנה נתונים וכל מספר רמות:** מוגדרים ב-`levels`.
- **המסך מספק את הלוגיקה:** `onMove` לשמירה, `canDrag` ו-`canDrop` לכללים, `onChange` למצב stateless, ו-`labels` לטקסטים.
- **שמירה אופטימית בתור:** בכישלון ההזזות מתבטלות ו-`onError` מקפיץ toast.

הגרסה הקודמת של התוכנית הייתה תלויה ב-Apollo, והוחלפה.
