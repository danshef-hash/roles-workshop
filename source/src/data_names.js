var ALT = {
  ceditor: "בעברית אין שם קבוע: בספרים זה חלק מ'עריכה ספרותית', ובאתרים קוראים לזה לפעמים 'עורך תוכן'.",
  lineed: "בעברית אין שם קבוע: בספרים זה חלק מ'עריכה ספרותית'.",
  ux: "בישראל אומרים גם 'UX Writer' או 'כותב מיקרוקופי'.",
  ghost: "גם: גוסטרייטר.",
  plain: "בישראל התחום נקרא 'הנגשה לשונית' או כתיבה ב'שפה פשוטה'.",
  grant: "בעמותות אומרים 'כותב קולות קוראים'.",
  scicomm: "גם: כתב מדע.",
  social: "גם: מנהל מדיה חברתית.",
  seo: "גם: מקדם אתרים.",
  perf: "גם: מנהל קמפיינים ממומנים, PPC.",
  email: "גם: Email marketing.",
  fundraiser: "בעמותות התחום נקרא 'גיוס משאבים'.",
  idesign: "בארגונים: 'מפתח הדרכה'. באקדמיה: 'מעצב הוראה'.",
  tutor: "'סוקרטי' = מלמד דרך שאלות ולא נותן תשובות. בעברית אין שם תפקיד קבוע; באנגלית Socratic tutor.",
  assess: "התחום בישראל נקרא 'מדידה והערכה'.",
  sme: "גם: מומחה תחום, SME.",
  ba: "השם הישראלי הוותיק. גם: אנליסט עסקי, BA.",
  datasci: "גם: דאטה סיינטיסט.",
  auto: "גם: מיישם אוטומציות.",
  qa: "גם: QA, בודק איכות.",
  redteam: "מ'צוות אדום': מי שתוקף בכוונה כדי למצוא חולשות.",
  cs: "גם: CSM.",
  support: "גם: נציג שירות.",
  ea: 'גם: עוזר אישי בכיר, עוזר מנכ"ל.',
  recruiter: "גם: מגייס.",
  hr: "בחברות גדולות: HRBP (שותף עסקי משאבי אנוש).",
  legal: "בדרך כלל עורך דין.",
  privacy: "גם: DPO.",
  librarian: "גם: ספרן, מומחה מידע.",
  health: "התחום נקרא 'תקשורת בריאות'. 'כותב רפואי' הוא תפקיד אחר: מסמכים לחברות תרופות.",
  devil: "ביטוי עברי מקובל. קרוב לו: 'איפכא מסתברא'.",
  ad: "גם: מנהל אמנותי.",
  cd: "גם: קריאייטיב דירקטור.",
  prop: "מונח מעולם הקולנוע. גם: סטייליסט אביזרים.",
  set: "גם: תפאורן.",
  archviz: "גם: מעצב הדמיות תלת-ממד.",
  infographic: "גם: מעצב ויזואליזציית נתונים.",
  retouch: "העבודה נקראת ריטוש. גם: ריטאצ'ר.",
  artist3d: "גם: מעצב תלת-ממד.",
  dop: "גם: מנהל צילום.",
  gaffer: "גם: גאפר.",
  operator: "על הסט אומרים פשוט 'צלם'.",
  storyboard: "גם: אמן סטוריבורד.",
  colorist: "העבודה נקראת תיקון צבע (Color grading).",
  motion: "גם: מושן דיזיינר.",
  scriptsup: "בתעשייה בישראל: 'סקריפטית'.",
  voicedir: "באנימציה ובסרטים: 'במאי דיבוב'."
};
ROLES.forEach(function(e) {
  ALT[e.id] && (e.alt = ALT[e.id])
});
var ABBR = {
  seo: ["SEO", "Search Engine Optimization"],
  pmm: ["PMM"],
  social: ["SMM", "Social Media Manager"],
  sales: ["SDR", "מי שסוגר את העסקה נקרא AE (Account Executive)"],
  loc: ["L10N", "10 = מספר האותיות בין L ל-N במילה Localization"],
  idesign: ["ID", "בתחום ההדרכה אומרים גם IDer"],
  sped: ["SPED", "Special Education"],
  sme: ["SME"],
  pm: ["PM"],
  projm: ["PM", "אותו קיצור כמו מנהל מוצר. כדי להבדיל כותבים לפעמים PjM"],
  ba: ["BA"],
  uxr: ["UXR"],
  uxd: ["UX/UI", "ככה זה מופיע ברוב המודעות בישראל"],
  datasci: ["DS"],
  swe: ["SWE"],
  qa: ["QA", "Quality Assurance"],
  cs: ["CSM"],
  cpa: ["CPA", "Certified Public Accountant"],
  ea: ["EA"],
  hr: ["HRBP", "HR Business Partner"],
  vc: ["VC", "Venture Capital"],
  privacy: ["DPO", "Data Protection Officer"],
  ad: ["AD"],
  cd: ["CD"],
  set: ["PD", "Production Designer"],
  dop: ["DoP", "גם: DP"],
  vfx: ["VFX", "Visual Effects"]
};

function abTag(e) {
  return e.ab ? '<span class="abtag" dir="ltr" title="' + String(e.abx || "").replace(/"/g, "&quot;") + '">' + e.ab + "</span>" : ""
}
ROLES.forEach(function(e) {
  var t = ABBR[e.id];
  t && (e.ab = t[0], e.abx = t[1] || "")
});
