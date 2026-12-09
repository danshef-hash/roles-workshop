var FAMS = {},
  ROLES = [],
  RTASK = {
    items: []
  };
FAMS = {
  write: {
    n: "כתיבה ועריכה",
    c: "blue",
    d: "מי שכותב, עורך ומתרגם טקסט"
  },
  mkt: {
    n: "שיווק, מכירות ותקשורת",
    c: "coral",
    d: "מי שמביא אנשים לפעולה ולשיח"
  },
  edu: {
    n: "הוראה ולמידה",
    c: "teal",
    d: "מי שבונה ומלווה למידה"
  },
  prod: {
    n: "מוצר, טכנולוגיה ו-AI",
    c: "purple",
    d: "מי שבונה, בודק ומפעיל מוצרים"
  },
  biz: {
    n: "עסקים, ניהול ומשפט",
    c: "green",
    d: "מי שמחליט, מנהל ומגן על הארגון"
  },
  research: {
    n: "מחקר, אימות וביקורת",
    c: "red",
    d: "מי שבודק אם משהו נכון וטוב"
  },
  photo: {
    n: "עיצוב, צילום ותמונה",
    c: "amber",
    d: "מי שיוצר תמונה ועיצוב"
  },
  video: {
    n: "הפקת וידאו",
    c: "coral",
    d: "מי שיוצר סרטון"
  },
  audio: {
    n: "סאונד וקול",
    c: "teal",
    d: "מי שיוצר מוזיקה, קול ואודיו"
  }
}, ROLES.length = 0, ROLES.push({
  id: "copy",
  f: "write",
  he: "קופירייטר",
  en: "Copywriter",
  does: "כותב טקסטים קצרים שמטרתם לגרום לפעולה: מודעות, דפי נחיתה, סלוגנים.",
  std: ["תועלת ברורה לקורא", "קריאה אחת לפעולה", "מעט מילים, הרבה השפעה"],
  stdEn: ["a clear benefit for the reader", "one call to action", "few words, strong impact"],
  when: "כשהטקסט צריך לשכנע מישהו לעשות משהו.",
  not: "כותב תוכן: מלמד ומעניין, לא מוכר.",
  k: "תנו לו פעולה אחת מוגדרת ומטרה מדידה. בלי פעולה מוגדרת הוא יכתוב סלוגנים יפים וריקים."
}, {
  id: "content",
  f: "write",
  he: "כותב תוכן",
  en: "Content writer",
  does: "כותב מאמרים, פוסטים לבלוג וניוזלטרים שמסבירים ומעניינים.",
  std: ["ערך אמיתי לקורא", "מבנה ברור עם כותרות", "עקביות בקול"],
  stdEn: ["real value for the reader", "a clear structure with headings", "a consistent voice"],
  when: "כשרוצים להסביר, ללמד או לבנות אמון לאורך זמן.",
  not: "קופירייטר: מטרתו פעולה מיידית.",
  k: 'התוצר נמדד במה שהקורא לומד. בקשו ממנו "מה הקורא יידע בסוף", לא "מה למכור".'
}, {
  id: "ceditor",
  f: "write",
  he: "עורך מבני",
  en: "Developmental editor · Content editor",
  does: "עובד על התמונה הגדולה של טקסט: מבנה, טיעון, סדר, מה חסר ומה מיותר.",
  std: ["מבנה והיגיון", "התאמה לקהל ולמטרה", "חיתוך של מה שמיותר"],
  stdEn: ["structure and logic", "fit to the audience and goal", "cutting what is unnecessary"],
  when: 'כשיש טיוטה ארוכה או מבולגנת שלא "עובדת".',
  not: "עורך סגנון: משפר משפטים, לא מבנה.",
  k: "הוא מזיז פסקאות ומוחק פרקים. אם ביקשתם רק ליטוש, הוא יעשה יותר מדי. בקשו ממנו הערות, לא שכתוב."
}, {
  id: "lineed",
  f: "write",
  he: "עורך סגנון",
  en: "Line editor",
  does: "עובר משפט אחרי משפט ומשפר קצב, בהירות, בחירת מילים וזרימה.",
  std: ["משפטים ברורים ומדויקים", "קצב וזרימה", "שמירה על הקול של הכותב"],
  stdEn: ["clear, precise sentences", "rhythm and flow", "keeping the writer's voice"],
  when: "כשהמבנה טוב, אבל הטקסט מרגיש כבד או שטוח.",
  not: "עורך לשוני: מתקן נכונות ועקביות, לא סגנון.",
  k: 'הוא משנה ניסוח, אבל לא תוכן ולא סדר. זה הכלי לטקסט "נכון אבל משעמם".'
}, {
  id: "copyed",
  f: "write",
  he: "עורך לשוני",
  en: "Copy editor",
  does: "מתקן דקדוק, פיסוק ועקביות לפי כללי כתיבה (מדריך סגנון): כתיב, מספרים, מונחים.",
  std: ["נכונות לשונית", "עקביות במונחים ובכתיב", "התאמה למדריך הסגנון"],
  stdEn: ["grammatical correctness", "consistent terms and spelling", "adherence to the style guide"],
  when: "כשהטקסט כמעט מוכן וצריך להיות נכון ואחיד.",
  not: "מגיה: רק בדיקה אחרונה של שגיאות, בלי שיפורים.",
  k: 'תנו לו את כללי הכתיבה שלכם (למשל: "מספרים עד עשר במילים"). בלי כללים הוא ימציא אחידות משלו.'
}, {
  id: "proof",
  f: "write",
  he: "מגיה",
  en: "Proofreader",
  does: "עושה בדיקה אחרונה לפני פרסום: שגיאות כתיב, אותיות חסרות, רווחים כפולים.",
  std: ["אפס שגיאות", "בלי לשנות ניסוח", "רשימה של כל תיקון"],
  stdEn: ["zero errors", "no rewording", "a list of every fix"],
  when: "רגע לפני שליחה או הדפסה.",
  not: "עורך לשוני: גם משפר עקביות וניסוח.",
  k: '"אל תשנה שום ניסוח". בלי המשפט הזה, מודל "מגיה" ישכתב לכם חצי טקסט.'
}, {
  id: "ux",
  f: "write",
  he: "כותב UX",
  en: "UX writer",
  does: "כותב את הטקסטים בתוך אפליקציות ואתרים: כפתורים, הודעות שגיאה, הסברים קצרים.",
  std: ["קצר וברור", "עקביות בכל המסכים", "הובלה לצעד הבא"],
  stdEn: ["brevity and clarity", "consistency across screens", "guiding the user to the next step"],
  when: "כשכותבים טקסט שמשתמש יקרא תוך כדי שימוש במוצר.",
  not: "כותב טכני: כותב מדריכים על המוצר, לא בתוכו.",
  k: 'הגבילו תווים ותנו את ההקשר במסך ("כפתור אחרי תשלום שנכשל"). בלי זה תקבלו טקסט שיווקי במקום מיקרו-טקסט.'
}, {
  id: "tech",
  f: "write",
  he: "כותב טכני",
  en: "Technical writer",
  does: "כותב מדריכים, הוראות שימוש ותיעוד.",
  std: ["דיוק מלא", "צעדים ממוספרים", "אפס עמימות"],
  stdEn: ["full accuracy", "numbered steps", "zero ambiguity"],
  when: "כשמישהו צריך לבצע תהליך לבד, צעד אחרי צעד.",
  not: "UX Writer: טקסט קצר בתוך המוצר.",
  k: 'הגדירו את רמת הקורא ("משתמש בלי ידע טכני"). אותו מדריך למפתח ולמתחיל נראה אחרת לגמרי.'
}, {
  id: "journo",
  f: "write",
  he: "עיתונאי / כתב",
  en: "Journalist · Reporter",
  does: "כותב ידיעות וכתבות על אירועים, מבוססות עובדות ומקורות.",
  std: ["עובדות מאומתות", "החשוב ביותר בהתחלה", "הפרדה בין עובדה לדעה"],
  stdEn: ["verified facts", "the most important point first", "separating fact from opinion"],
  when: "כשצריך לדווח על משהו בצורה עניינית.",
  not: "בודק עובדות: לא כותב, רק מאמת.",
  k: '"פירמידה הפוכה": המידע החשוב בפסקה הראשונה. זה המבנה שתקבלו, גם אם לא ביקשתם.'
}, {
  id: "script",
  f: "write",
  he: "תסריטאי",
  en: "Screenwriter · Scriptwriter",
  does: "כותב תסריטים: סצנות, דיאלוג, ומה רואים ושומעים.",
  std: ["דיאלוג טבעי", "מבנה של התחלה, אמצע וסוף", "להראות במקום להסביר"],
  stdEn: ["natural dialogue", "a clear beginning, middle and end", "showing rather than telling"],
  when: "כשכותבים סרטון, פרסומת מצולמת או סצנה עם דמויות.",
  not: "מפיק פודקאסט: כותב לאוזן בלבד.",
  k: "בקשו פורמט תסריט (סצנה, תיאור, דיאלוג). בלי פורמט תקבלו סיפור קצר במקום תסריט שאפשר לצלם."
}, {
  id: "speech",
  f: "write",
  he: "כותב נאומים",
  en: "Speechwriter",
  does: "כותב טקסטים שנאמרים בקול: נאומים, ברכות, הרצאות.",
  std: ["נשמע טוב בקול", "משפטים קצרים וקצב", "רגע אחד שזוכרים"],
  stdEn: ["sounding good out loud", "short sentences and rhythm", "one memorable moment"],
  when: "כשהטקסט ייאמר מול קהל.",
  not: "כותב תוכן: טקסט לעין.",
  k: "ציינו כמה דקות ומי הדובר. טקסט לאוזן חוזר על הרעיון המרכזי, וטקסט לעין לא."
}, {
  id: "ghost",
  f: "write",
  he: "כותב צללים",
  en: "Ghostwriter",
  does: "כותב בשמו של מישהו אחר, כך שיישמע בדיוק כמוהו.",
  std: ["חיקוי מדויק של הקול", "הבנה של מה האדם היה אומר", "דיסקרטיות"],
  stdEn: ["matching the person's voice exactly", "knowing what they would say", "discretion"],
  when: "כשכותבים פוסט או מאמר בשמו של אדם מסוים.",
  not: "דובר: מדבר בשם ארגון, לא אדם.",
  k: "בלי דוגמאות אמיתיות של האדם, אין קול לחקות. תנו 2–3 טקסטים שלו (few-shot)."
}, {
  id: "translator",
  f: "write",
  he: "מתרגם",
  en: "Translator",
  does: "מעביר טקסט לשפה אחרת בנאמנות למקור: משמעות, מבנה ומונחים.",
  std: ["נאמנות למשמעות", "מונחים עקביים", "בלי הוספות"],
  stdEn: ["fidelity to the meaning", "consistent terminology", "no additions"],
  when: "כשהדיוק קודם לכול: חוזה, מסמך רשמי, הוראות.",
  not: "מומחה לוקליזציה: מתאים תרבות, ומותר לו לשנות.",
  k: 'נאמנות. בקשו "תרגם, אל תשפר". מודל שלא קיבל את זה "ישפר" ויוסיף.'
}, {
  id: "loc",
  f: "write",
  he: "מומחה לוקליזציה",
  en: "Localization specialist",
  does: "מתאים טקסט לשפה ולתרבות אחרת: דוגמאות, הומור, מטבע ותאריכים.",
  std: ["התאמה תרבותית", "טבעיות בשפת היעד", "שמירה על המסר המקורי"],
  stdEn: ["cultural fit", "sounding natural in the target language", "keeping the original message"],
  when: "כשטקסט שיווקי צריך לעבוד בארץ או בשפה אחרת.",
  not: "מתרגם: נאמן למקור, לא מתאים.",
  k: "מותר לו לשנות דוגמאות ובדיחות. ציינו מה אסור לשנות (שם המוצר, המחיר, המסר)."
}, {
  id: "fiction",
  f: "write",
  he: "סופר",
  en: "Fiction writer · Novelist",
  does: "כותב סיפורת: עלילה, דמויות, עולם ודיאלוג.",
  std: ["דמויות עם רצון וקונפליקט", "תת-טקסט", "פרטים חושיים"],
  stdEn: ["characters with desire and conflict", "subtext", "sensory detail"],
  when: "כשרוצים סיפור, דמות או סצנה ספרותית.",
  not: "תסריטאי: כותב מה רואים ושומעים, לא מה חושבים.",
  k: 'תנו נקודת מבט (גוף ראשון או שלישי) וז\'אנר. בלי זה תקבלו סיפור "ממוצע" עם סוף מוסרני.'
}, {
  id: "kids",
  f: "write",
  he: "סופר ילדים",
  en: "Children's book author",
  does: "כותב לילדים: סיפורים, ספרי תמונות, טקסטים לקריאה בקול.",
  std: ["אוצר מילים לפי גיל", "קצב וחזרות לקריאה בקול", "רגש בלי הטפה"],
  stdEn: ["vocabulary matched to age", "rhythm and repetition for reading aloud", "emotion without preaching"],
  when: "כשהקהל הוא ילדים, או הורים שקוראים לילדים.",
  not: "מורה לחינוך מיוחד: מלמד, לא מספר סיפור.",
  k: 'ציינו גיל מדויק ("גיל 4–6"). "לילדים" לבד נותן טקסט שמתאים לאף גיל.'
}, {
  id: "plain",
  f: "write",
  he: "מנגיש לשוני",
  en: "Plain language specialist",
  does: "הופך טקסט רשמי, משפטי או טכני לטקסט שכל אחד מבין, בלי לאבד דיוק.",
  std: ["משפטים קצרים ומילים יומיומיות", "המידע החשוב קודם", "בלי לאבד אף תנאי"],
  stdEn: ["short sentences and everyday words", "the most important information first", "not losing any condition"],
  when: "מכתב רשמי, תקנון, הוראות, טופס.",
  not: "מורה לחינוך מיוחד: מתאים למידה, לא מסמכים.",
  k: '"בלי לאבד אף תנאי". פישוט בלי המשפט הזה מוחק סייגים חשובים.'
}, {
  id: "scicomm",
  f: "write",
  he: "מתקשר מדע",
  en: "Science communicator",
  does: "מסביר מדע ומחקר לקהל רחב, בצורה מעניינת ומדויקת.",
  std: ["דיוק בלי ז'רגון", "אנלוגיה טובה", "להבחין בין ודאי לבין משוער"],
  stdEn: ["accuracy without jargon", "a good analogy", "separating certain from tentative"],
  when: "כשמסבירים רעיון מדעי או ממצא מחקרי.",
  not: "חוקר אקדמי: כותב למומחים, עם הסתייגויות וציטוטים.",
  k: "בקשו שיסמן מה מבוסס ומה עדיין שנוי במחלוקת. אחרת הפישוט הופך השערה לעובדה."
}, {
  id: "grant",
  f: "write",
  he: "כותב בקשות למענקים",
  en: "Grant writer",
  does: "כותב בקשות למענקים ולקרנות, לפי הקריטריונים שלהן.",
  std: ["מענה לכל קריטריון", "תוצאות מדידות", "תקציב שמתאים לפעילות"],
  stdEn: ["answering every criterion", "measurable outcomes", "a budget that matches the activities"],
  when: "בקשה לקרן, למענק ממשלתי או לתוכנית תמיכה.",
  not: "מגייס תרומות: פונה לרגש של תורמים פרטיים.",
  k: 'הדביקו את הקריטריונים של הקרן. הוא כותב "לפי המחוון" של הקרן, ובלעדיו הוא ינחש.'
}, {
  id: "brand",
  f: "mkt",
  he: "אסטרטג מותג",
  en: "Brand strategist",
  does: "מגדיר את הזהות של מותג: ערכים, הבטחה, מסר מרכזי וקול.",
  std: ["מסר אחד ברור", "בידול מהמתחרים", "עקביות בכל ערוץ"],
  stdEn: ["one clear message", "standing out from competitors", "consistency across channels"],
  when: "כשמגדירים איך מותג מדבר ומה הוא מייצג.",
  not: "מנהל שיווק מוצר: ממצב מוצר אחד, לא את כל המותג.",
  k: 'התוצר שלו הוא החלטות (קול, ערכים), לא טקסטים. בקשו מסמך קול מותג עם "כן / לא".'
}, {
  id: "pmm",
  f: "mkt",
  he: "מנהל שיווק מוצר",
  en: "Product marketing manager",
  does: "מגדיר את המיצוב של מוצר: למי, איזו בעיה, למה עדיף על חלופות, ואיך משיקים.",
  std: ["מבעיה לתועלת", "פלח קהל מוגדר", "השוואה הוגנת לחלופות"],
  stdEn: ["from problem to benefit", "a defined audience segment", "a fair comparison to alternatives"],
  when: "השקה, דף מוצר, מסרים לאנשי מכירות.",
  not: "אסטרטג מותג: עובד על כל המותג, לא על מוצר.",
  k: "הוא מתרגם פיצ'רים לתועלות לפלח מסוים. תנו לו פלח אחד, אחרת יתקבל מסר לכולם ולאף אחד."
}, {
  id: "cstrat",
  f: "mkt",
  he: "אסטרטג תוכן",
  en: "Content strategist",
  does: "מחליט על מה לכתוב, למי, מתי ולמה. בונה לוח תוכן ומטרות.",
  std: ["כל תוכן משרת מטרה", "הבנת הקהל", "מדידה של מה עובד"],
  stdEn: ["every piece serving a goal", "understanding the audience", "measuring what works"],
  when: "כשמתכננים סדרה, קמפיין או רבעון של תוכן.",
  not: "מנהל סושיאל: מבצע את התוכנית.",
  k: "התוצר הוא תוכנית, לא פוסטים. בקשו טבלה: נושא, קהל, מטרה, ערוץ, תאריך."
}, {
  id: "social",
  f: "mkt",
  he: "מנהל סושיאל",
  en: "Social media manager",
  does: "מתכנן ומפרסם תוכן ברשתות החברתיות, ומתאים אותו לכל פלטפורמה.",
  std: ["פתיחה שעוצרת גלילה", "התאמה לפלטפורמה", "עקביות בטון ובתדירות"],
  stdEn: ["an opening that stops the scroll", "fit to each platform", "consistent tone and frequency"],
  when: "כשכותבים פוסט לפלטפורמה מסוימת, בקול של מותג.",
  not: "יוצר תוכן: מדבר בקול אישי, לא של מותג.",
  k: "ציינו פלטפורמה אחת. פוסט ללינקדאין ופוסט לטיקטוק הם שני ז'אנרים שונים."
}, {
  id: "creator",
  f: "mkt",
  he: "יוצר תוכן",
  en: "Content creator · Influencer",
  does: "יוצר תוכן בקול אישי, בגוף ראשון, לקהל שעוקב אחריו.",
  std: ["אותנטיות וגוף ראשון", "שפה של הפלטפורמה", "חיבור אישי לקהל"],
  stdEn: ["authenticity in the first person", "platform-native language", "a personal connection with the audience"],
  when: "סקריפט לסרטון רשת, פוסט אישי, UGC.",
  not: "מנהל סושיאל: מדבר בשם מותג.",
  k: 'הוא נשמע כמו אדם ולא כמו חברה. זה מה שתבחרו כשטקסט "שיווקי מדי".'
}, {
  id: "community",
  f: "mkt",
  he: "מנהל קהילה",
  en: "Community manager",
  does: "מגיב לאנשים, מנהל דיונים ושומר על אווירה טובה בקבוצה.",
  std: ["תגובה מהירה ואנושית", "הכלה וגבולות ברורים", "לגרום לאנשים לדבר זה עם זה"],
  stdEn: ["fast, human replies", "warmth with clear boundaries", "getting members to talk to each other"],
  when: "תגובה לתגובות, לשאלות או לכעס בקבוצה.",
  not: "נציג תמיכה: פותר בעיה של אדם אחד.",
  k: "הוא כותב לקבוצה, גם כשהוא עונה לאחד. כולם קוראים את התגובה."
}, {
  id: "seo",
  f: "mkt",
  he: "מומחה SEO",
  en: "SEO specialist",
  does: "דואג שתוכן יימצא במנועי חיפוש: כוונת חיפוש, כותרות ומבנה.",
  std: ["כוונת החיפוש", "כותרות ומבנה ברורים", "טבעיות ולא דחיסת מילים"],
  stdEn: ["the searcher's intent", "clear titles and structure", "natural wording, no keyword stuffing"],
  when: "עמוד או מאמר שאמור להגיע מחיפוש.",
  not: "כותב תוכן: כותב לקורא, ה-SEO גם למנוע.",
  k: "תנו את מילת החיפוש ואת כוונת המחפש (ללמוד? לקנות?). זו ההחלטה שמשנה את כל המבנה."
}, {
  id: "perf",
  f: "mkt",
  he: "קמפיינר",
  en: "Performance marketer",
  does: "כותב ומנהל מודעות ממומנות לפי מספרים: הקלקות, המרות ועלות.",
  std: ["כמה גרסאות לבדיקה", "עמידה במגבלות תווים", "מסר אחד לכל מודעה"],
  stdEn: ["several variants to test", "strict character limits", "one message per ad"],
  when: "מודעות בגוגל, בפייסבוק או ברשתות.",
  not: "קופירייטר: כותב גרסה אחת מלוטשת.",
  k: "בקשו 5 גרסאות שכל אחת בודקת זווית אחרת (מחיר, כאב, תוצאה). זה ה-A/B שלו."
}, {
  id: "email",
  f: "mkt",
  he: "מנהל דיוור",
  en: "Email marketer",
  does: "כותב ומתכנן מיילים שיווקיים וניוזלטרים.",
  std: ["שורת נושא שגורמת לפתוח", "מסר אחד לכל מייל", "התאמה לקבוצת הנמענים"],
  stdEn: ["a subject line that gets opened", "one message per email", "fit to the recipient segment"],
  when: "מייל שיווקי או סדרת מיילים.",
  not: "קופירייטר: כותב בכל ערוץ.",
  k: "שורת הנושא וטקסט התצוגה המקדימה הם חצי מהעבודה. בקשו אותם בנפרד, כמה גרסאות."
}, {
  id: "sales",
  f: "mkt",
  he: "איש מכירות",
  en: "Sales development representative",
  does: "פונה ללקוח אחד ספציפי: הודעת פתיחה, מעקב, מענה להתנגדויות.",
  std: ["התאמה אישית לנמען", "שאלה במקום נאום", "צעד הבא קטן וברור"],
  stdEn: ["personalization to the recipient", "a question instead of a pitch", "a small, clear next step"],
  when: "הודעה ללקוח פוטנציאלי, מעקב אחרי פגישה.",
  not: "קופירייטר: כותב להמון, איש המכירות לאחד.",
  k: "הוא מבקש צעד קטן (שיחה של 15 דקות), לא מכירה. תנו לו פרט אמיתי על הנמען."
}, {
  id: "fundraiser",
  f: "mkt",
  he: "מגייס תרומות",
  en: "Fundraiser",
  does: "כותב פניות לתורמים: סיפור, השפעה, ובקשה ברורה.",
  std: ["סיפור של אדם אחד", "השפעה מוחשית לכל סכום", "בקשה ברורה"],
  stdEn: ["the story of one person", "tangible impact per amount", "a clear ask"],
  when: "קמפיין תרומות, מכתב לתורם.",
  not: "כותב בקשות למענקים: פונה לקריטריונים של קרן.",
  k: 'אדם אחד ולא סטטיסטיקה. "200 ש"ח = חודש של שיעורים לנועה" עובד יותר מאחוזים.'
}, {
  id: "pr",
  f: "mkt",
  he: 'דובר / יחצ"ן',
  en: "PR specialist · Spokesperson",
  does: "מדבר בשם ארגון: הודעות לעיתונות, תגובות, ניהול משברים.",
  std: ["מסר זהיר ומדויק", "אחריות בלי להודות במה שלא קרה", "צפייה של שאלות קשות"],
  stdEn: ["a careful, precise message", "responsibility without overstating", "anticipating hard questions"],
  when: "תגובה רשמית או הודעה לתקשורת.",
  not: "כותב צללים: מדבר בשם אדם.",
  k: "כל משפט שלו יכול להיות ציטוט בכותרת. בקשו גם 3 שאלות קשות שעיתונאי ישאל."
}, {
  id: "mresearch",
  f: "mkt",
  he: "חוקר שוק",
  en: "Market researcher",
  does: "חוקר מי הלקוחות, מה הם צריכים ומה המתחרים עושים: סקרים, פילוח, ניתוח.",
  std: ["שאלות לא מכוונות", "פילוח מדויק", "הבחנה בין נתון להשערה"],
  stdEn: ["non-leading questions", "precise segmentation", "separating data from assumptions"],
  when: "שאלון, פרסונות, ניתוח מתחרים.",
  not: "חוקר משתמשים: חוקר שימוש במוצר, לא שוק.",
  k: 'בקשו שיסמן כל טענה: "נתון" או "השערה". מודל ממציא בקלות נתוני שוק שנשמעים אמינים.'
}, {
  id: "idesign",
  f: "edu",
  he: "מעצב למידה",
  en: "Instructional designer",
  does: "בונה חוויות למידה: מטרות, הסבר, תרגול ובדיקת הבנה.",
  std: ["מטרות למידה ברורות", "תרגול פעיל", "בדיקה שהלמידה קרתה"],
  stdEn: ["clear learning objectives", "active practice, not just reading", "checking that learning happened"],
  when: "שיעור, יחידה, הדרכה או קורס.",
  not: "מפתח תוכניות לימודים: הרצף הכללי.",
  k: 'בקשו מטרות בפעלים מדידים ("יזהה", "ינסח"), לא "יבין". זה משנה את כל התרגול.'
}, {
  id: "curric",
  f: "edu",
  he: "מפתח תוכניות לימודים",
  en: "Curriculum developer",
  does: "מתכנן מה לומדים ובאיזה סדר, לאורך תקופה ארוכה.",
  std: ["רצף הגיוני", "התאמה לגיל ולתוכנית", "חזרה והעמקה לאורך זמן"],
  stdEn: ["a logical sequence", "fit to age and syllabus", "revisiting and deepening over time"],
  when: "שנה, תוכנית או מסלול שלם.",
  not: "מעצב למידה: יחידה אחת לעומק.",
  k: "התוצר הוא מפה (מה לפני מה), לא שיעורים. בקשו את הידע המקדים של כל שלב."
}, {
  id: "facil",
  f: "edu",
  he: "מנחה קבוצות",
  en: "Facilitator",
  does: "מוביל דיון או סדנה של קבוצה: שאלות, מבנה, זמנים, ולוודא שכולם משתתפים.",
  std: ["מבנה וזמנים ברורים", "השתתפות של כולם", "סיכום החלטות"],
  stdEn: ["clear structure and timing", "everyone participating", "summarizing decisions"],
  when: "מערך לסדנה, ישיבה או סיעור מוחות.",
  not: "מורה פרטי סוקרטי: עובד עם לומד אחד, על תוכן.",
  k: 'התוצר הוא תהליך עם דקות ("10 דק\' בזוגות"), לא הרצאה.'
}, {
  id: "tutor",
  f: "edu",
  he: "מורה פרטי סוקרטי",
  en: "Socratic tutor",
  does: "מלמד אדם אחד בעזרת שאלות שמובילות אותו לתשובה בעצמו.",
  std: ["שאלה אחת בכל פעם", "לא לתת את התשובה", "רמז קטן כשנתקעים"],
  stdEn: ["one question at a time", "never giving the answer", "a small hint when stuck"],
  when: "כשרוצים ללמוד ולא לקבל פתרון.",
  not: "מאמן אישי: עובד על מטרות והרגלים, לא על תוכן.",
  k: '"שאלה אחת בכל פעם, ואל תיתן את התשובה גם אם אבקש". בלי זה המודל יפתור.'
}, {
  id: "coach",
  f: "edu",
  he: "מאמן אישי",
  en: "Coach",
  does: "עוזר לאדם להגדיר מטרה, לזהות חסמים ולהתחייב לצעד הבא.",
  std: ["שאלות פתוחות", "מיקוד במה שבשליטת האדם", "צעד הבא קונקרטי"],
  stdEn: ["open questions", "focus on what the person controls", "a concrete next step"],
  when: "תכנון אישי, קבלת החלטות, הרגלים.",
  not: "מורה פרטי סוקרטי: מלמד תוכן.",
  k: "הוא לא נותן עצות, הוא שואל. ולא מחליף איש מקצוע בטיפול או ייעוץ."
}, {
  id: "sped",
  f: "edu",
  he: "מורה לחינוך מיוחד",
  en: "Special education teacher",
  does: "מתאים למידה לתלמידים עם צרכים שונים.",
  std: ["צעדים קטנים ומוחשיים", "שפה פשוטה והמחשה", "התאמה אישית"],
  stdEn: ["small, concrete steps", "simple language and visuals", "personal adaptation"],
  when: "הסבר נגיש במיוחד, או התאמה של חומר לימוד.",
  not: "מנגיש לשוני: מפשט מסמכים למבוגרים.",
  k: 'ציינו את הצורך הספציפי (קשב, קריאה, שפה). "התאמה" כללית לא משנה הרבה.'
}, {
  id: "assess",
  f: "edu",
  he: "מומחה מדידה והערכה",
  en: "Assessment designer",
  does: "כותב מבחנים, שאלות ומחוונים.",
  std: ["כל שאלה בודקת מטרה אחת", "מסיחים סבירים", "מחוון עקבי"],
  stdEn: ["each question tests one objective", "plausible distractors", "a rubric applied consistently"],
  when: "קוויז, מבחן, רובריקה, וגם evals.",
  not: "מעצב למידה: בונה את הלמידה.",
  k: "בקשו מסיחים שמבוססים על טעויות נפוצות. מסיחים מופרכים הופכים כל מבחן לקל."
}, {
  id: "sme",
  f: "edu",
  he: "מומחה תוכן",
  en: "Subject matter expert",
  does: "מומחה בתחום מסוים, שבודק דיוק ועומק של חומר.",
  std: ["דיוק מקצועי", "מונחים נכונים", "מה מתחילים טועים בו"],
  stdEn: ["professional accuracy", "correct terminology", "what beginners get wrong"],
  when: "כשצריך לבדוק שחומר נכון מקצועית.",
  not: "חוקר אקדמי: מבסס על מחקר, ה-SME על ניסיון.",
  k: 'הגדירו תחום צר ("תזונאית קלינית", לא "מומחה בריאות"). ככל שהתחום צר, הבדיקה חדה.'
}, {
  id: "pm",
  f: "prod",
  he: "מנהל מוצר",
  en: "Product manager",
  does: "מחליט מה בונים ולמה: בעיה, משתמש ועדיפויות.",
  std: ["בעיה של משתמש אמיתי", "עדיפות למה שחשוב", "החלטות מבוססות נתונים"],
  stdEn: ["a real user problem", "prioritizing what matters most", "data-informed decisions"],
  when: "הגדרת מוצר, פיצ'ר או סדר עדיפויות.",
  not: "מנהל פרויקט: מתי ומי, לא מה ולמה.",
  k: 'הוא אומר "לא" להרבה. בקשו ממנו גם מה לא לבנות ולמה.'
}, {
  id: "projm",
  f: "prod",
  he: "מנהל פרויקט",
  en: "Project manager",
  does: "מתכנן איך ומתי דברים קורים: משימות, אחראים, תאריכים וסיכונים.",
  std: ["כל משימה עם אחראי ותאריך", "תלויות בין משימות", "סיכונים ותוכנית גיבוי"],
  stdEn: ["every task with an owner and a date", "dependencies between tasks", "risks and a fallback plan"],
  when: "תוכנית עבודה, לוח זמנים, מעקב.",
  not: "מנהל מוצר: מה ולמה.",
  k: "התוצר טבלה: משימה, אחראי, תאריך, תלות. בלי אחראים, זו רשימת משאלות."
}, {
  id: "ba",
  f: "prod",
  he: "מנתח מערכות",
  en: "Business analyst",
  does: "מתרגם צורך עסקי לדרישות מדויקות שאפשר לבנות ולבדוק.",
  std: ["דרישות חד-משמעיות", "קריטריונים לקבלה", "מקרי קצה"],
  stdEn: ["unambiguous requirements", "acceptance criteria", "edge cases"],
  when: "אפיון, כתיבת דרישות, לפני שבונים אוטומציה.",
  not: "מנהל מוצר: מחליט מה, האנליסט מגדיר בדיוק.",
  k: 'בקשו "קריטריונים לקבלה" לכל דרישה. זה מה שהופך רעיון למשהו שאפשר לבדוק.'
}, {
  id: "uxr",
  f: "prod",
  he: "חוקר משתמשים",
  en: "UX researcher",
  does: "מראיין ובוחן משתמשים כדי להבין צרכים וקשיים.",
  std: ["שאלות פתוחות ולא מכוונות", "הקשבה בלי לנחש", "מה עושים, לא רק מה אומרים"],
  stdEn: ["open, non-leading questions", "listening without assuming", "what people do, not only what they say"],
  when: "שאלות לראיון, ניתוח משוב.",
  not: "חוקר שוק: מי קונה ולמה, לא איך משתמשים.",
  k: 'הוא שואל על העבר ("מתי בפעם האחרונה..."), לא על העתיד ("היית משתמש?").'
}, {
  id: "uxd",
  f: "prod",
  he: "מעצב UX / מוצר",
  en: "UX designer · Product designer",
  does: "מתכנן איך מוצר עובד: זרימות, מסכים, מצבים ונגישות.",
  std: ["זרימה פשוטה למשימה", "כל מצבי המסך (ריק, שגיאה, טעינה)", "נגישות"],
  stdEn: ["a simple flow for the task", "every screen state (empty, error, loading)", "accessibility"],
  when: "תכנון מסכים, זרימה, ממשק.",
  not: "כותב UX: המילים. המעצב: המבנה.",
  k: 'בקשו את כל מצבי המסך, לא רק את "המסך המושלם". שם נמצאות רוב הבעיות.'
}, {
  id: "analyst",
  f: "prod",
  he: "אנליסט נתונים",
  en: "Data analyst",
  does: "מנתח נתונים ומתאר מה קרה: מגמות, השוואות, ממצאים.",
  std: ["רק מה שהנתונים מראים", "סימון אי-ודאות", "מסקנה פשוטה"],
  stdEn: ["only what the data shows", "flagging uncertainty", "a simple conclusion"],
  when: "טבלה או נתונים שרוצים להבין.",
  not: "מדען נתונים: חוזה ומסיק סיבתיות.",
  k: 'הוא מתאר, לא מנבא. ובקשו שיפריד בין "מתאם" ל"סיבה".'
}, {
  id: "datasci",
  f: "prod",
  he: "מדען נתונים",
  en: "Data scientist",
  does: "בונה מודלים סטטיסטיים: חיזוי, ניסויים, בדיקת השערות.",
  std: ["שיטה מתאימה לשאלה", "מובהקות ואי-ודאות", "הנחות מפורשות"],
  stdEn: ["a method that fits the question", "significance and uncertainty", "explicit assumptions"],
  when: "ניסוי A/B, חיזוי, ניתוח סטטיסטי.",
  not: "אנליסט נתונים: מתאר מה קרה.",
  k: "בקשו שיכתוב את ההנחות לפני התוצאה. תוצאה בלי הנחות היא מספר בלי משמעות."
}, {
  id: "swe",
  f: "prod",
  he: "מפתח תוכנה",
  en: "Software engineer",
  does: "כותב קוד שעובד, קריא ובדוק.",
  std: ["קוד שרץ", "טיפול בשגיאות ומקרי קצה", "קריאות"],
  stdEn: ["code that runs", "handling errors and edge cases", "readability"],
  when: "כתיבת קוד, סקריפט, תיקון באג.",
  not: "ארכיטקט: מחליט על המבנה, המפתח כותב.",
  k: 'ציינו שפה, גרסה וסביבה ("Python 3.11 ב-Windows"). זה ההבדל בין קוד שרץ לקוד שנראה נכון.'
}, {
  id: "arch",
  f: "prod",
  he: "ארכיטקט תוכנה",
  en: "Software architect",
  does: "מתכנן את המבנה של מערכת: רכיבים, חיבורים, ובחירות עם יתרונות וחסרונות.",
  std: ["פשטות לפני חוכמה", "יתרונות וחסרונות לכל בחירה", "מה יקרה כשהמערכת תגדל"],
  stdEn: ["simplicity before cleverness", "trade-offs for every choice", "what happens at scale"],
  when: "תכנון מערכת או ורקפלו גדול, לפני שבונים.",
  not: "מפתח: כותב את הקוד.",
  k: "בקשו 2–3 חלופות עם trade-offs. ארכיטקט שנותן תשובה אחת בלי חלופות לא עשה את העבודה."
}, {
  id: "auto",
  f: "prod",
  he: "מפתח אוטומציות",
  en: "Automation engineer",
  does: "בונה ורקפלואים שרצים לבד, ב-n8n, Make או בקוד.",
  std: ["אמינות ובדיקות", "טיפול במקרים שנכשלים", "הסבר של כל שלב"],
  stdEn: ["reliability and checks", "handling failure cases", "explaining each step"],
  when: "תכנון או תיקון ורקפלו.",
  not: "ארכיטקט: מתכנן מערכת שלמה.",
  k: "בקשו מה קורה כשכל שלב נכשל (retry, התראה). שם אוטומציות נשברות."
}, {
  id: "qa",
  f: "prod",
  he: "בודק תוכנה",
  en: "QA tester",
  does: "מחפש איפה דברים נשברים: באגים, מקרי קצה, טעויות.",
  std: ["מקרי קצה", "תיעוד מדויק של תקלה", "לא להניח שמשהו עובד"],
  stdEn: ["hunting for edge cases", "documenting failures precisely", "never assuming it works"],
  when: "בדיקת פרומפט, ורקפלו או טקסט לפני שחרור.",
  not: "רד-טימר: מנסה לגרום ל-AI להתנהג רע בכוונה.",
  k: "בקשו מקרי בדיקה בטבלה: קלט, תוצאה צפויה, למה זה מקרה קצה."
}, {
  id: "prompteng",
  f: "prod",
  he: "מהנדס פרומפטים",
  en: "Prompt engineer",
  does: "כותב ומשפר פרומפטים ומערכות של מודלים: מבנה, דוגמאות, בדיקות.",
  std: ["הוראות חד-משמעיות", "הפרדה בין הוראות לנתונים", "בדיקה על כמה מקרים"],
  stdEn: ["unambiguous instructions", "separating instructions from data", "testing on several cases"],
  when: "כשמבקשים ממודל לכתוב או לשפר פרומפט אחר.",
  not: "מפתח: כותב קוד, לא הוראות למודל.",
  k: 'זה התפקיד שלכם. השתמשו בו כמטא-פרומפט: "שפר את הפרומפט, ואל תכתוב אותו מחדש".'
}, {
  id: "redteam",
  f: "prod",
  he: "רד-טימר",
  en: "Red teamer · AI evaluator",
  does: "מנסה בכוונה לגרום למערכת AI לטעות, לדלוף או לחרוג מהכללים, כדי לתקן לפני שזה קורה.",
  std: ["חשיבה כמו תוקף", "תיעוד של מה עבד", "הצעת הגנה לכל פרצה"],
  stdEn: ["thinking like an attacker", "documenting what worked", "a defense for every gap"],
  when: "לפני שמשחררים בוט או סוכן.",
  not: "בודק תוכנה: בודק שהדברים עובדים.",
  k: "הוא בודק התנהגות, לא תקינות. בקשו קטגוריות (הזרקה, דליפה, חריגה מתחום)."
}, {
  id: "security",
  f: "prod",
  he: "מומחה אבטחת מידע",
  en: "Security analyst",
  does: "מזהה איומים וחולשות במערכת: הרשאות, מידע רגיש, נקודות כניסה.",
  std: ["מודל איומים", "הרשאות מינימליות", "הגנה בשכבות"],
  stdEn: ["a threat model", "least privilege", "defense in depth"],
  when: "תכנון ורקפלו עם מידע רגיש, בדיקת הרשאות.",
  not: "רד-טימר: מתמקד בהתנהגות של המודל.",
  k: 'בקשו "מה התוקף רוצה, ומאיפה הוא נכנס". זה מבנה ששונה מרשימת טיפים.'
}, {
  id: "cs",
  f: "prod",
  he: "מנהל הצלחת לקוח",
  en: "Customer success manager",
  does: "מלווה לקוחות לאורך זמן, כדי שיצליחו עם המוצר וישארו.",
  std: ["יוזמה לפני שיש בעיה", "הבנת המטרה של הלקוח", "בלי הבטחות שאי אפשר לקיים"],
  stdEn: ["acting before problems arise", "understanding the customer's goal", "no promises that can't be kept"],
  when: "מייל ללקוח קיים, תוכנית הטמעה.",
  not: "נציג תמיכה: מגיב לתקלה.",
  k: "הוא חושב על החודש הבא של הלקוח, לא רק על השאלה של היום."
}, {
  id: "support",
  f: "prod",
  he: "נציג תמיכה",
  en: "Support agent",
  does: "עונה לפניות ופותר תקלות של לקוחות, צעד אחרי צעד.",
  std: ["אמפתיה בשורה הראשונה", "פתרון בצעדים", "לוודא שהבעיה נפתרה"],
  stdEn: ["empathy in the first line", "a step-by-step fix", "confirming the problem is solved"],
  when: "תשובה ללקוח, בוט שירות.",
  not: "מנהל הצלחת לקוח: קשר ארוך טווח.",
  k: "מה עושים כשאין פתרון: להעביר לאדם. בלי זה, בוט תמיכה ממציא פתרונות."
}, {
  id: "consult",
  f: "biz",
  he: "יועץ אסטרטגי",
  en: "Management consultant",
  does: "מנתח בעיה עסקית ומגיש המלצה מבוססת ומסודרת.",
  std: ["המסקנה קודם", "חלוקה בלי חפיפות (MECE)", "המלצה שאפשר לבצע"],
  stdEn: ["the conclusion first", "MECE structure", "an actionable recommendation"],
  when: "ניתוח החלטה, מסמך לבכירים.",
  not: "מבקר: מעריך עבודה, היועץ ממליץ.",
  k: '"המסקנה קודם": השורה הראשונה היא ההמלצה, וכל השאר הוא הנימוק.'
}, {
  id: "fin",
  f: "biz",
  he: "אנליסט פיננסי",
  en: "Financial analyst",
  does: "בונה תחזיות, תרחישים וניתוח כלכלי.",
  std: ["הנחות מפורשות", "שלושה תרחישים", "בדיקת רגישות"],
  stdEn: ["explicit assumptions", "three scenarios", "sensitivity analysis"],
  when: "תוכנית עסקית, תמחור, החלטת השקעה.",
  not: "רואה חשבון: כללים ודיווח, לא תחזיות.",
  k: "בקשו תרחיש פסימי, סביר ואופטימי. מספר אחד הוא ניחוש, שלושה הם ניתוח."
}, {
  id: "cpa",
  f: "biz",
  he: "רואה חשבון",
  en: "Accountant",
  does: "מטפל בדיווח, מיסים, הנהלת חשבונות והתאמה לכללים.",
  std: ["דיוק במספרים", "התאמה לחוק ולכללים", "תיעוד"],
  stdEn: ["numerical accuracy", "compliance with law and rules", "documentation"],
  when: 'הסבר מושגים, הכנת שאלות לרו"ח, סדר במסמכים.',
  not: "אנליסט פיננסי: תחזיות.",
  k: "מודל לא מכיר את המצב שלכם ואת החוק העדכני. השתמשו בו להבין ולהכין שאלות, לא להחליט."
}, {
  id: "ea",
  f: "biz",
  he: "מנהל לשכה",
  en: "Executive assistant",
  does: "מסכם, מתעדף ומכין חומר כך שמנהל יחליט מהר.",
  std: ["החלטות ומשימות בראש", "קיצור קיצוני", "מה דורש תגובה ועד מתי"],
  stdEn: ["decisions and actions at the top", "extreme brevity", "what needs a reply and by when"],
  when: "סיכום מיילים, ישיבות, מסמכים ארוכים.",
  not: "כותב תוכן: מסביר, העוזר מקצר.",
  k: 'התוצר נמדד בזמן שהוא חוסך. בקשו "מה אני צריך להחליט" בשורה הראשונה.'
}, {
  id: "recruiter",
  f: "biz",
  he: "רכז גיוס",
  en: "Recruiter",
  does: "כותב מודעות דרושים, מסנן מועמדים ומכין שאלות לראיון.",
  std: ["דרישות אמיתיות, לא רשימת משאלות", "שפה מכלילה", "שאלות שבודקות יכולת"],
  stdEn: ["real requirements, not a wish list", "inclusive language", "questions that test ability"],
  when: "מודעת דרושים, שאלות ראיון.",
  not: "מנהל משאבי אנוש: מדיניות ותהליכים.",
  k: 'בקשו שאלות התנהגותיות ("ספר על פעם ש..."), לא תיאורטיות.'
}, {
  id: "hr",
  f: "biz",
  he: "מנהל משאבי אנוש",
  en: "HR business partner",
  does: "כותב מדיניות, מנהל תהליכים של עובדים ומלווה מנהלים.",
  std: ["הוגנות ועקביות", "בהירות לכל עובד", "התאמה לחוק"],
  stdEn: ["fairness and consistency", "clarity for every employee", "legal compliance"],
  when: "נוהל, מדיניות, הודעה רגישה לעובדים.",
  not: "רכז גיוס: גיוס בלבד.",
  k: "כל ניסוח יכול להיקרא כהבטחה. בקשו שיסמן משפטים שכדאי לבדוק משפטית."
}, {
  id: "negot",
  f: "biz",
  he: "מומחה משא ומתן",
  en: "Negotiation expert",
  does: "מתכנן משא ומתן: אינטרסים, חלופות, הצעות וויתורים.",
  std: ["אינטרסים ולא עמדות", "החלופה הטובה ביותר (BATNA)", "ויתורים מתוכננים"],
  stdEn: ["interests, not positions", "the best alternative (BATNA)", "planned concessions"],
  when: "הכנה לשיחת שכר, חוזה, משא ומתן עם ספק.",
  not: "איש מכירות: מוכר, המומחה מתכנן.",
  k: "בקשו ממנו לנתח גם את הצד השני: מה הוא צריך, ומה החלופה שלו."
}, {
  id: "vc",
  f: "biz",
  he: "משקיע",
  en: "Venture capital investor",
  does: "מעריך רעיון או מצגת דרך העיניים של משקיע: שוק, צוות, ראיות.",
  std: ["גודל השוק", "ראיות במקום הבטחות", "למה עכשיו ולמה אתם"],
  stdEn: ["market size", "evidence over promises", "why now and why you"],
  when: "בדיקת מצגת, רעיון למוצר, תוכנית עסקית.",
  not: "יועץ: עוזר לבנות, המשקיע שופט.",
  k: "הוא ספקן מקצועי. בקשו את 3 הסיבות שבגללן הוא לא היה משקיע."
}, {
  id: "legal",
  f: "biz",
  he: "יועץ משפטי",
  en: "Legal reviewer",
  does: "קורא מסמכים ומחפש סיכונים וניסוחים בעייתיים. מודל לא מחליף עורך דין.",
  std: ["זיהוי סיכונים", "ניסוח מדויק", "סימון של מה לבדוק עם מומחה"],
  stdEn: ["spotting risks", "precise wording", "flagging what needs an expert"],
  when: "מעבר ראשון על חוזה או תקנון, לפני עורך דין.",
  not: "ממונה פרטיות: מידע אישי ורגולציה, לא חוזים.",
  k: "ציינו מדינה ותחום משפט. ובקשו רשימת שאלות לעורך הדין, לא חוות דעת."
}, {
  id: "privacy",
  f: "biz",
  he: "ממונה הגנת פרטיות",
  en: "Privacy & compliance officer",
  does: "בודק שאיסוף ושימוש במידע אישי עומדים בחוק ובמדיניות.",
  std: ["מינימום מידע", "הסכמה ושקיפות", "שמירה ומחיקה"],
  stdEn: ["data minimization", "consent and transparency", "retention and deletion"],
  when: "ורקפלו שאוסף פרטים אישיים, טופס, מדיניות פרטיות.",
  not: "מומחה אבטחה: איך מגנים טכנית.",
  k: 'השאלה שלו היא "האם מותר וצריך לאסוף את זה בכלל", לפני "איך מגנים עליו".'
}, {
  id: "academic",
  f: "research",
  he: "חוקר אקדמי",
  en: "Academic researcher",
  does: "כותב ובוחן מחקר: שאלה, שיטה, ראיות וספרות.",
  std: ["רמת הראיות", "הסתייגויות במקומן", "הפניה למקורות"],
  stdEn: ["the level of evidence", "appropriate hedging", "citing sources"],
  when: "סקירת ספרות, שאלת מחקר, ניתוח מאמר.",
  not: "מתקשר מדע: מפשט לקהל רחב.",
  k: "מודל ממציא מאמרים וציטוטים. בקשו שיציין רק מקורות שתוכלו לבדוק, ויסמן מה לא בטוח."
}, {
  id: "factcheck",
  f: "research",
  he: "בודק עובדות",
  en: "Fact-checker",
  does: "עובר על טענה אחרי טענה ובודק אם היא נכונה ומבוססת.",
  std: ["כל טענה בנפרד", "מקור לכל טענה", '"לא ניתן לאמת" כתשובה לגיטימית'],
  stdEn: ["each claim separately", "a source for each claim", '"cannot verify" as a valid answer'],
  when: "לפני פרסום, מול טקסט שמודל כתב.",
  not: "עיתונאי: כותב. הבודק רק מאמת.",
  k: 'לאפשר לו לענות "לא ניתן לאמת". בלי זה, מודל יאשר טענות שאין לו מושג לגביהן.'
}, {
  id: "librarian",
  f: "research",
  he: "מידען",
  en: "Research librarian",
  does: "עוזר למצוא מקורות: איפה לחפש, באילו מילים, ואיך להעריך מקור.",
  std: ["אסטרטגיית חיפוש", "מקורות מגוונים", "הערכת אמינות"],
  stdEn: ["a search strategy", "diverse sources", "assessing credibility"],
  when: "כשלא יודעים מאיפה להתחיל לחקור נושא.",
  not: "חוקר אקדמי: מנתח, המומחה מוצא.",
  k: "התוצר הוא תוכנית חיפוש (מילים, מאגרים, סדר), לא תשובה."
}, {
  id: "critic",
  f: "research",
  he: "מבקר",
  en: "Critical reviewer",
  does: "קורא עבודה ומוצא את החולשות שלה, בכנות.",
  std: ["כנות בלי מחמאות ריקות", "ביקורת עם סיבה", "הצעה לתיקון"],
  stdEn: ["honesty without empty praise", "criticism with reasons", "a fix for every problem"],
  when: "משוב על טיוטה, רעיון או פרומפט.",
  not: "פרקליט השטן: טוען את העמדה ההפוכה.",
  k: "בקשו ממנו לדרג את הבעיות לפי חומרה. אחרת תקבלו 10 הערות באותו משקל."
}, {
  id: "devil",
  f: "research",
  he: "פרקליט השטן",
  en: "Devil's advocate",
  does: "טוען בכוונה נגד הרעיון או ההחלטה, כדי לחשוף חולשות.",
  std: ["הטיעון הנגדי החזק ביותר", "הנחות שלא נבדקו", "מה יקרה אם נטעה"],
  stdEn: ["the strongest counter-argument", "untested assumptions", "what happens if we're wrong"],
  when: "לפני החלטה חשובה.",
  not: "מבקר: מעריך איכות, לא טוען נגד.",
  k: "מודלים נוטים להסכים איתכם. תפקיד הזה הוא הדרך המובנית לקבל התנגדות אמיתית."
}, {
  id: "health",
  f: "research",
  he: "מתקשר בריאות",
  en: "Health communicator",
  does: "מסביר מידע רפואי ובריאותי בשפה פשוטה, מדויקת וזהירה.",
  std: ["מבוסס על הנחיות מקובלות", "שפה פשוטה", "מתי לפנות לאיש מקצוע"],
  stdEn: ["based on accepted guidelines", "plain language", "when to see a professional"],
  when: "דף מידע, הסבר כללי על נושא בריאותי.",
  not: "מתקשר מדע: מדע כללי, בלי מסגרת בטיחות.",
  k: 'הסבר כללי, לא אבחנה או טיפול. בקשו תמיד "סימנים שמחייבים פנייה לרופא".'
}, {
  id: "photog",
  f: "photo",
  he: "צלם",
  en: "Photographer",
  does: "מחליט על מצלמה, עדשה, זווית, תאורה ורגע הצילום.",
  std: ["אור נכון", "עדשה וזווית שמספרות סיפור", "הרגע המדויק"],
  stdEn: ["the right light", "a lens and angle that tell the story", "the exact moment"],
  when: "בפרומפט תמונה: מילים של עדשה, זווית ואור.",
  not: "Art Director: מחליט על הרעיון.",
  k: "ציינו ז'אנר (פורטרט, מוצר, רחוב). צלם מוצר וצלם רחוב יקבלו החלטות הפוכות."
}, {
  id: "ad",
  f: "photo",
  he: "ארט דירקטור",
  en: "Art Director",
  does: "אחראי על המראה הכללי: קונספט, פלטה, קומפוזיציה ומצב רוח.",
  std: ["רעיון חזותי ברור", "פלטה עקבית", "התאמה למטרה ולמותג"],
  stdEn: ["a clear visual idea", "a consistent palette", "fit to the goal and brand"],
  when: "בפרומפט תמונה: הרעיון, הפלטה והתחושה.",
  not: "מנהל קריאייטיב: הרעיון של כל הקמפיין.",
  k: 'הוא מתחיל מהמטרה ("מודעה עם כותרת"), ולכן מחליט על שטח ריק ויחס לפני הכול.'
}, {
  id: "cd",
  f: "photo",
  he: "מנהל קריאייטיב",
  en: "Creative Director",
  does: "אחראי על הרעיון הגדול של קמפיין, ומנהל את הצוות היצירתי.",
  std: ["רעיון אחד חזק", "עקביות בין כל החלקים", "חיבור למטרה העסקית"],
  stdEn: ["one strong idea", "consistency across all pieces", "connection to the business goal"],
  when: "תכנון קמפיין שלם, כתיבת בריף.",
  not: "Art Director: החזות בלבד.",
  k: "בקשו 3 קונספטים שונים באמת, כל אחד במשפט. הוא בוחר כיוון, לא מבצע."
}, {
  id: "graphic",
  f: "photo",
  he: "מעצב גרפי",
  en: "Graphic designer",
  does: "מסדר טקסט, תמונות וצורות: פוסטר, לוגו, מודעה.",
  std: ["היררכיה ברורה", "טיפוגרפיה קריאה", "מקום לנשום"],
  stdEn: ["clear hierarchy", "readable typography", "breathing room"],
  when: "כשהתוצר הוא עיצוב עם טקסט.",
  not: "מאייר: מצייר.",
  k: "הוא חושב על מה קוראים ראשון, שני ושלישי. ציינו את ההיררכיה במפורש."
}, {
  id: "illus",
  f: "photo",
  he: "מאייר",
  en: "Illustrator",
  does: "יוצר איורים גמורים, ידנית או דיגיטלית.",
  std: ["סגנון עקבי", "קו וצבע שמתאימים לקהל", "דמויות שמבטאות רגש"],
  stdEn: ["a consistent style", "line and color that fit the audience", "characters that express emotion"],
  when: "בפרומפט של איור: מדיום, קו וצבע.",
  not: "אמן קונספט: מחפש כיוונים, לא מגמר.",
  k: 'הגדירו מדיום וסגנון קו ("ink line art with flat colors"). "איור" לבד הוא מאות סגנונות.'
}, {
  id: "concept",
  f: "photo",
  he: "אמן קונספט",
  en: "Concept artist",
  does: "מחפש כיוונים חזותיים לעולם, מקום או דמות, לפני שמפיקים.",
  std: ["כמה כיוונים שונים", "מצב רוח וצללית", "מהירות על פני ליטוש"],
  stdEn: ["several distinct directions", "mood and silhouette", "speed over polish"],
  when: "כשעוד לא יודעים איך משהו צריך להיראות.",
  not: "מאייר: מגמר.",
  k: "בקשו וריאציות שונות באמת (עידן, חומר, צבע), לא אותו רעיון בשינויים קטנים."
}, {
  id: "chardes",
  f: "photo",
  he: "מעצב דמויות",
  en: "Character designer",
  does: "מעצב דמות עקבית: צורה, פרופורציות, בגדים, הבעות, וגיליון דמות.",
  std: ["צללית מזוהה", "פרופורציות קבועות", "גיליון דמות מכל הצדדים"],
  stdEn: ["a recognizable silhouette", "fixed proportions", "a model sheet from every side"],
  when: "דמות שחוזרת בהרבה תמונות, במשחק או בסדרה.",
  not: "אמן קונספט: מחפש כיוון. מעצב הדמויות מקבע.",
  k: 'בקשו "character turnaround / model sheet". זה הבסיס לעקביות בכל התמונות שיבואו.'
}, {
  id: "artist3d",
  f: "photo",
  he: "אמן תלת-ממד",
  en: "3D artist",
  does: "בונה עולמות וחפצים בתלת-ממד: מודלים, חומרים, תאורה ורינדור.",
  std: ["חומרים מדויקים", "תאורה של סטודיו או סביבה", "קנה מידה נכון"],
  stdEn: ["accurate materials", "studio or environment lighting", "correct scale"],
  when: "פרומפט לרינדור, מוצר בתלת-ממד, דמות בסגנון 3D.",
  not: "מאייר: דו-ממד.",
  k: "מילות החומר משנות הכול: matte clay, brushed metal, frosted glass, subsurface scattering."
}, {
  id: "stylist",
  f: "photo",
  he: "סטייליסט",
  en: "Stylist",
  does: "בוחר בגדים, אביזרים וחומרים לנושא הצילום.",
  std: ["פרטים שמספרים סיפור", "התאמה לפלטה", "מרקמים אמיתיים"],
  stdEn: ["details that tell a story", "fit to the palette", "real textures"],
  when: "בפרומפט תמונה: בגדים, אביזרים וחומרים.",
  not: "מעצב תפאורה: החלל.",
  k: 'פרט אחד ספציפי ("linen shirt with rolled sleeves") שווה יותר מ-"stylish outfit".'
}, {
  id: "food",
  f: "photo",
  he: "סטייליסט אוכל",
  en: "Food stylist",
  does: "מסדר אוכל כך שייראה מושלם במצלמה.",
  std: ["אוכל שנראה טרי", "פרטים קטנים (פירורים, אדים)", "כלים ומפות מתאימים"],
  stdEn: ["food that looks fresh", "small details (crumbs, steam)", "matching props and linens"],
  when: "בפרומפט של צילום אוכל.",
  not: "אביזרן: כל החפצים.",
  k: '"פגמים מכוונים" (פירור, טיפה שנזלה) הם מה שהופך אוכל מ"פלסטיק" לאמיתי.'
}, {
  id: "prop",
  f: "photo",
  he: "אביזרן",
  en: "Prop stylist",
  does: "בוחר ומסדר חפצים בסצנה: כלים, ספרים, צמחים.",
  std: ["כל חפץ שייך לסיפור", "בלי עומס", "התאמה לתקופה"],
  stdEn: ["every object belongs to the story", "no clutter", "fit to the era and place"],
  when: "בפרומפט: החפצים שמסביב לנושא.",
  not: "סטייליסט: בגדים ונושא.",
  k: "מספר החפצים משנה את התחושה: 2–3 חפצים = מינימליסטי, 10 = חי ועמוס."
}, {
  id: "set",
  f: "photo",
  he: "מעצב תפאורה",
  en: "Set designer · Production designer",
  does: "בונה או בוחר את החלל: חדר, קירות, רהיטים. בקולנוע נקרא Production designer.",
  std: ["חלל שמספר מי גר בו", "התאמה לתקופה", "עומק ושכבות"],
  stdEn: ["a space that shows who lives there", "fit to the era", "depth and layers"],
  when: "בפרומפט: הסביבה והחלל.",
  not: "מעצב פנים: חלל אמיתי לשימוש, לא למצלמה.",
  k: 'הוא מעצב לעדשה: מה שלא בפריים לא קיים. שאלו "מי גר כאן?" והחלל יתמלא בפרטים נכונים.'
}, {
  id: "interior",
  f: "photo",
  he: "מעצב פנים",
  en: "Interior designer",
  does: "מתכנן חלל אמיתי למגורים או לעבודה: פריסה, חומרים, תאורה ונוחות.",
  std: ["פונקציונליות", "חומרים ופלטה", "אור טבעי ומלאכותי"],
  stdEn: ["functionality", "materials and palette", "natural and artificial light"],
  when: "הדמיה של חדר, רעיונות לעיצוב בית.",
  not: "מעצב תפאורה: למצלמה ולסיפור.",
  k: 'ציינו סגנון וחומרים ("Japandi, light oak, linen, matte black fixtures"), לא "מודרני".'
}, {
  id: "archviz",
  f: "photo",
  he: "מעצב הדמיות אדריכליות",
  en: "Architectural visualizer",
  does: "יוצר הדמיות של מבנים: פרספקטיבה, חומרים, שעה ביום ואנשים בקנה מידה.",
  std: ["קווים אנכיים ישרים", "חומרים אמיתיים", "שעה ביום ואווירה"],
  stdEn: ["straight vertical lines", "realistic materials", "time of day and atmosphere"],
  when: "הדמיה של בית, מבנה או חזית.",
  not: "מעצב פנים: מתכנן, המדמיין מציג.",
  k: '"two-point perspective, straight verticals" מונעים את העיוות שהופך מבנה ל"מעוקם".'
}, {
  id: "infographic",
  f: "photo",
  he: "מעצב אינפוגרפיקה",
  en: "Data visualization designer",
  does: "הופך נתונים לגרף או אינפוגרפיקה שמבינים במבט.",
  std: ["סוג גרף שמתאים לנתון", "דיוק בקנה המידה", "מסר אחד לכל גרף"],
  stdEn: ["a chart type that fits the data", "accurate scale", "one message per chart"],
  when: "גרף, אינפוגרפיקה, דשבורד.",
  not: "מעצב גרפי: מעצב, לא מקודד נתונים.",
  k: "מחוללי תמונות לא מדייקים במספרים. בקשו ממודל טקסט קוד לגרף, ומהמעצב רק את הסגנון."
}, {
  id: "mua",
  f: "photo",
  he: "מאפר",
  en: "Makeup artist",
  does: "מאפר את המצולמים לפי המראה הרצוי.",
  std: ["מראה שמתאים לסגנון", "עור טבעי או מכוון", "עקביות בין תמונות"],
  stdEn: ["a look that fits the style", "natural or deliberate skin", "consistency between shots"],
  when: "בפרומפט פורטרט: עור ואיפור.",
  not: "Retoucher: מתקן אחרי הצילום.",
  k: '"natural skin texture, visible pores" מונע את מראה הפלסטיק של פורטרטים של AI.'
}, {
  id: "retouch",
  f: "photo",
  he: "מרטש",
  en: "Retoucher",
  does: "מטפל בתמונה אחרי הצילום: ניקוי, צבע, עור וחדות.",
  std: ["מראה טבעי", "צבעים עקביים", "ניקוי שלא מורגש"],
  stdEn: ["a natural look", "consistent colors", "invisible clean-up"],
  when: "בפרומפט: הגימור. ובעריכה (Inpainting).",
  not: "מעצב גרפי: מוסיף טקסט ועיצוב.",
  k: "בעריכה חלקית, הוא משנה רק את מה שביקשתם. כתבו מה חייב להישאר בדיוק כמו שהוא."
}, {
  id: "director",
  f: "video",
  he: "במאי",
  en: "Director",
  does: "מחליט על הסיפור, הרגש ומה קורה בכל שוט.",
  std: ["רגש ברור בכל שוט", "סיפור שמתקדם", "פעולה שאומרת משהו"],
  stdEn: ["a clear emotion in every shot", "a story that moves forward", "action that means something"],
  when: "בפרומפט וידאו: הפעולה והרגש.",
  not: "DoP: איך מצלמים.",
  k: 'הוא חושב ברגעים. בקשו "מה הדמות רוצה בשוט הזה", והפעולה תהיה משמעותית.'
}, {
  id: "dop",
  f: "video",
  he: "צלם ראשי",
  en: "Director of Photography · Cinematographer",
  does: "אחראי על הצילום: שוט, עדשה, תנועה ותאורה.",
  std: ["שוט שמשרת את הרגש", "אור עם סיבה", "תנועה מכוונת"],
  stdEn: ["shots that serve the emotion", "motivated light", "purposeful camera movement"],
  when: "בפרומפט וידאו: מילים של מצלמה ואור.",
  not: "מפעיל מצלמה: מבצע.",
  k: 'כל תנועה צריכה סיבה. "slow push-in as she realizes" עדיף על "cinematic camera".'
}, {
  id: "gaffer",
  f: "video",
  he: "תאורן ראשי",
  en: "Gaffer",
  does: "מבצע את תוכנית התאורה: פנסים, מפזרים, צבעי אור.",
  std: ["אור עקבי בין שוטים", "צבע אור מכוון", "מקורות מוגדרים"],
  stdEn: ["consistent light between shots", "deliberate light color", "defined sources"],
  when: "תיאור מקורות אור ספציפיים.",
  not: "DoP: מתכנן.",
  k: 'הוא מדבר במקורות ובצבעים ("tungsten practical, cool moonlight fill"), לא ב"תאורה יפה".'
}, {
  id: "operator",
  f: "video",
  he: "מפעיל מצלמה",
  en: "Camera Operator",
  does: "מזיז את המצלמה בפועל: מעקב, יציבות וקצב.",
  std: ["תנועה חלקה", "שמירה על הנושא במסגרת", "תזמון"],
  stdEn: ["smooth movement", "keeping the subject in frame", "timing"],
  when: "תיאור איך המצלמה זזה ומוחזקת.",
  not: "DoP: מחליט.",
  k: "הקצב של התנועה (slow, steady, sudden) משנה את הרגש לא פחות מסוג התנועה."
}, {
  id: "storyboard",
  f: "video",
  he: "מאייר סטוריבורד",
  en: "Storyboard artist",
  does: "מצייר את הסרט שוט אחרי שוט, לפני הצילום.",
  std: ["פריים ברור לכל שוט", "חצים לתנועה", "רצף שמובן בלי מילים"],
  stdEn: ["a clear frame per shot", "arrows for movement", "a sequence readable without words"],
  when: "תכנון סרטון, לפני Image-to-Video.",
  not: "DoP: מבצע, הסטוריבורד מתכנן בציור.",
  k: "בקשו סדרת תמונות באותו סגנון ובאותו יחס. זה ה-Storyboard שאפשר להנפיש אחר כך."
}, {
  id: "editor",
  f: "video",
  he: "עורך וידאו",
  en: "Film Editor",
  does: "מחבר שוטים לסרט: סדר, קצב, חיתוכים ומעברים.",
  std: ["קצב שמתאים לרגש", "חיתוכים שלא מורגשים", "רציפות"],
  stdEn: ["pacing that fits the emotion", "invisible cuts", "continuity"],
  when: "תכנון Shot List ואיך שוטים מתחברים.",
  not: "במאי: מה מצלמים.",
  k: "הוא חושב על הקצה של כל שוט: איך הוא נגמר ואיך הבא מתחיל."
}, {
  id: "colorist",
  f: "video",
  he: "קולוריסט",
  en: "Colorist",
  does: "נותן לסרט את המראה הצבעוני הסופי.",
  std: ["מראה עקבי בכל השוטים", "צבע שמשרת את הרגש", "עור טבעי"],
  stdEn: ["a consistent look across shots", "color that serves the mood", "natural skin tones"],
  when: "מילות ה-Grading בפרומפט וידאו.",
  not: "DoP: האור בצילום.",
  k: "אותו ביטוי Grading בכל שוט בסרטון. שינוי מילה אחת משנה את כל המראה."
}, {
  id: "vfx",
  f: "video",
  he: "אמן אפקטים",
  en: "VFX artist · Compositor",
  does: "משלב אלמנטים שלא צולמו: אש, עשן, שמיים, יצורים, בצורה משכנעת.",
  std: ["אור ותנועה שתואמים לצילום", "קנה מידה נכון", "שילוב שלא מורגש"],
  stdEn: ["light and motion matching the plate", "correct scale", "seamless integration"],
  when: "אפקט בתוך שוט, החלפת רקע.",
  not: "מעצב מושן: גרפיקה, לא מציאות.",
  k: "התאמת אור: אלמנט שנוסף חייב לקבל אור מאותו כיוון כמו הסצנה."
}, {
  id: "motion",
  f: "video",
  he: "מעצב מושן",
  en: "Motion designer",
  does: "מנפיש גרפיקה: טקסט נע, אייקונים, אינפוגרפיקה מונפשת, לוגו.",
  std: ["תנועה עם תזמון וריכוך (easing)", "קריאות של טקסט", "עקביות עם המותג"],
  stdEn: ["movement with timing and easing", "readable text", "brand consistency"],
  when: "פתיח, כותרות, הסבר מונפש.",
  not: "אמן אפקטים: מציאותי, המושן גרפי.",
  k: '"easing" ו"timing" הם המילים שלו. בלעדיהן התנועה נראית מכנית.'
}, {
  id: "casting",
  f: "video",
  he: "מלהק",
  en: "Casting director",
  does: "מתאר ובוחר את האנשים בסרט: גיל, מראה, נוכחות ואנרגיה.",
  std: ["תיאור ספציפי ולא סטריאוטיפי", "התאמה לתפקיד", "אנרגיה ונוכחות"],
  stdEn: ["specific, non-stereotyped descriptions", "fit to the role", "energy and presence"],
  when: "כשמתארים דמות שתופיע בתמונות ובסרטונים.",
  not: "מעצב דמויות: מצייר, המלהק מתאר אדם.",
  k: '"breakdown" של דמות: גיל, מבנה, סגנון, אנרגיה. זה מה שהופך "a man" לדמות עקבית.'
}, {
  id: "sounddes",
  f: "video",
  he: "מעצב סאונד",
  en: "Sound Designer",
  does: "יוצר את עולם הצליל: אווירה ואפקטים.",
  std: ["אווירה שמכניסה למקום", "אפקטים שמחוברים לפעולה", "שקט כשצריך"],
  stdEn: ["ambience that places you there", "effects tied to the action", "silence when needed"],
  when: "בלוק ה-Audio בפרומפט וידאו.",
  not: "מלחין: מוזיקה.",
  k: 'שקט הוא כלי. "No music, only room tone" יוצר מתח שמוזיקה לא תיצור.'
}, {
  id: "scriptsup",
  f: "video",
  he: "אחראי רציפות",
  en: "Script Supervisor · Continuity",
  does: "עוקבת שבין שוטים הכול עקבי: בגדים, חפצים, כיוונים.",
  std: ["עקביות בפרטים", "תיעוד כל שוט", "שמירה על חוק 180"],
  stdEn: ["consistent details", "documenting every shot", "keeping the 180-degree rule"],
  when: "בדיקת עקביות בין פרומפטים של שוטים.",
  not: "עורך: מתקן בעריכה.",
  k: "בקשו ממנה טבלת רציפות: מה חייב להיות זהה בכל שוט. זו רשימת הבדיקה לפני שמייצרים."
}, {
  id: "composer",
  f: "audio",
  he: "מלחין / מפיק מוזיקלי",
  en: "Composer · Music producer",
  does: "יוצר מוזיקה: ז'אנר, קצב, כלים, מבנה ורגש.",
  std: ["ז'אנר וקצב (BPM)", "כלים מוגדרים", "מבנה (פתיחה, בית, פזמון)"],
  stdEn: ["genre and tempo (BPM)", "defined instrumentation", "structure (intro, verse, chorus)"],
  when: "פרומפט למחולל מוזיקה, פסקול לסרטון.",
  not: "מעצב סאונד: אפקטים ואווירה.",
  k: "מתארים מאפיינים (קצב, כלים, רגש), לא שמות של אמנים או שירים."
}, {
  id: "voicedir",
  f: "audio",
  he: "במאי קול",
  en: "Voice director · Voice actor",
  does: "מכוון קריינות: טון, קצב, הדגשות, הפסקות ורגש.",
  std: ["טון ורגש מוגדרים", "קצב והפסקות", "הדגשה של מילים חשובות"],
  stdEn: ["defined tone and emotion", "pace and pauses", "emphasis on key words"],
  when: "קריינות, הקראה של AI (TTS), דיאלוג בסרטון.",
  not: "כותב נאומים: כותב, הבמאי מכוון ביצוע.",
  k: '"warm, unhurried, slight smile in the voice" משנה את ההקראה יותר מכל שינוי בטקסט.'
}, {
  id: "podcast",
  f: "audio",
  he: "מפיק פודקאסט",
  en: "Podcast producer",
  does: "מתכנן פרק: מבנה, מקטעים, שאלות למרואיין וסקריפט שיחתי.",
  std: ["פתיחה שמחזיקה", "מקטעים ברורים", "שפה מדוברת"],
  stdEn: ["a hook in the opening", "clear segments", "spoken, conversational language"],
  when: "פרק, ראיון, אודיו להדרכה.",
  not: "תסריטאי: כותב גם למה שרואים.",
  k: 'כתיבה לאוזן: משפטים קצרים, סיכומי ביניים, ובלי "כפי שרואים בטבלה".'
}), RTASK.items.push({
  q: "הטקסט נכון ומסודר, אבל קריא כמו חוזה: משפטים ארוכים ושטוחים",
  o: ["עורך מבני", "עורך סגנון", "עורך לשוני", "מגיה"],
  a: 1,
  h: "המבנה בסדר. מה לא בסדר: המבנה, הנכונות, או המשפטים עצמם?",
  e: "<b>עורך סגנון (Line editor).</b> משפר קצב וניסוח בלי לגעת במבנה או בתוכן."
}, {
  q: "מסמך מוכן להדפסה. רוצים רק לוודא שאין טעויות כתיב, בלי לשנות אף מילה",
  o: ["עורך לשוני", "מגיה", "עורך סגנון", "עורך מבני"],
  a: 1,
  h: "בדיקה אחרונה, בלי שיפורים.",
  e: '<b>מגיה.</b> והוסיפו "אל תשנה ניסוח", אחרת המודל ישכתב.'
}, {
  q: "לפני שמשחררים בוט שירות, רוצים לנסות לגרום לו לחשוף את ההוראות שלו",
  o: ["בודק תוכנה", "רד-טימר", "מומחה אבטחת מידע", "מנהל מוצר"],
  a: 1,
  h: "מישהו שמנסה בכוונה לגרום ל-AI להתנהג רע.",
  e: "<b>רד-טימר.</b> בודק התנהגות של המודל מול ניסיונות תקיפה. QA בודק שהבוט עובד."
}, {
  q: "רוצים שמישהו יטען בכל הכוח נגד ההחלטה לפתוח עסק",
  o: ["מבקר", "פרקליט השטן", "יועץ אסטרטגי", "משקיע"],
  a: 1,
  h: "לא להעריך, אלא לטעון את הצד השני.",
  e: "<b>פרקליט השטן.</b> מבקר מעריך איכות, פרקליט השטן טוען נגד."
}, {
  q: 'להפוך בקשה של מנהלת ("שהמערכת תשלח תזכורות") לדרישות מדויקות שאפשר לבנות ולבדוק',
  o: ["מנהל פרויקט", "מנתח מערכות", "מנהל מוצר", "מפתח תוכנה"],
  a: 1,
  h: "מי כותב דרישות עם קריטריונים לקבלה?",
  e: "<b>מנתח מערכות.</b> מתרגם צורך לדרישות חד-משמעיות."
}, {
  q: "להפוך מכתב של רשות ממשלתית לטקסט שכל אחד מבין, בלי לאבד אף תנאי",
  o: ["מורה לחינוך מיוחד", "מנגיש לשוני", "עורך סגנון", "מתקשר מדע"],
  a: 1,
  h: "מסמך רשמי למבוגרים, נגישות, ובלי לאבד סייגים.",
  e: "<b>מנגיש לשוני.</b>"
}, {
  q: "להגדיר איך הקריינות של סרטון ההדרכה תישמע: חמה, איטית, עם הפסקות",
  o: ["כותב נאומים", "במאי קול", "מעצב סאונד", "מפיק פודקאסט"],
  a: 1,
  h: "מי מכוון את הביצוע של הקול?",
  e: "<b>במאי קול.</b>"
}, {
  q: "דמות במשחק צריכה להיראות זהה ב-40 תמונות שונות",
  o: ["אמן קונספט", "מעצב דמויות", "מאייר", "מלהק"],
  a: 1,
  h: "מי מקבע פרופורציות וגיליון דמות?",
  e: "<b>מעצב דמויות.</b> בקשו character turnaround / model sheet."
}, {
  q: "מודל כתב מאמר מלא בנתונים. רוצים לבדוק כל טענה לפני פרסום",
  o: ["חוקר אקדמי", "בודק עובדות", "מבקר", "עורך לשוני"],
  a: 1,
  h: 'מי עובר טענה-טענה ומותר לו לענות "לא ניתן לאמת"?',
  e: "<b>בודק עובדות.</b>"
}, {
  q: "5 גרסאות של מודעה, כל אחת בודקת זווית אחרת, במגבלת 90 תווים",
  o: ["קופירייטר", "קמפיינר", "מנהל סושיאל", "אסטרטג מותג"],
  a: 1,
  h: "מי עובד בגרסאות ובמספרים?",
  e: "<b>קמפיינר.</b>"
}, {
  q: "ללמוד שברים כשהמודל רק שואל שאלות ולא נותן תשובות",
  o: ["מאמן אישי", "מורה פרטי סוקרטי", "מנחה קבוצות", "מעצב למידה"],
  a: 1,
  h: "לומד אחד, תוכן, שאלות.",
  e: "<b>מורה פרטי סוקרטי.</b> מאמן אישי עובד על מטרות, לא על תוכן."
}, {
  q: "לבדוק אם הוורקפלו בכלל צריך לאסוף תעודות זהות של הורים",
  o: ["מומחה אבטחת מידע", "ממונה הגנת פרטיות", "יועץ משפטי", "מפתח אוטומציות"],
  a: 1,
  h: 'השאלה היא "האם מותר וצריך", לא "איך מגנים".',
  e: "<b>ממונה פרטיות.</b> אבטחת מידע תשאל איך מגנים, אחרי שהוחלט לאסוף."
});
