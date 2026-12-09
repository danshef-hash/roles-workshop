var STAGES = {
    plan: {
      n: "מתכנן",
      i: "🧭",
      c: "purple",
      d: "מחליט מה ולמה, לפני שמתחילים"
    },
    create: {
      n: "יוצר",
      i: "✍️",
      c: "blue",
      d: "מייצר את התוצר עצמו"
    },
    refine: {
      n: "משפר",
      i: "✨",
      c: "amber",
      d: "לוקח משהו קיים ומשפר או מתאים"
    },
    check: {
      n: "בודק",
      i: "🔍",
      c: "red",
      d: "בודק אם זה נכון, עובד ובטוח"
    },
    guide: {
      n: "מלווה",
      i: "🗨️",
      c: "teal",
      d: "עובד מול אנשים, בזמן אמת"
    }
  },
  STAGE_ORDER = ["plan", "create", "refine", "check", "guide"],
  ROLEMETA = {
    copy: ["🎯", "create"],
    content: ["📝", "create"],
    ceditor: ["🧱", "refine"],
    lineed: ["🎼", "refine"],
    copyed: ["📏", "refine"],
    proof: ["🔎", "check"],
    ux: ["🔘", "create"],
    tech: ["🛠️", "create"],
    journo: ["📰", "create"],
    script: ["📜", "create"],
    speech: ["🎤", "create"],
    ghost: ["👻", "create"],
    translator: ["🔁", "refine"],
    loc: ["🌍", "refine"],
    fiction: ["📖", "create"],
    kids: ["🧸", "create"],
    plain: ["🪶", "refine"],
    scicomm: ["🔭", "create"],
    grant: ["🏛️", "create"],
    brand: ["💎", "plan"],
    pmm: ["🧩", "plan"],
    cstrat: ["🗓️", "plan"],
    social: ["📱", "create"],
    creator: ["🤳", "create"],
    community: ["💬", "guide"],
    seo: ["🧲", "create"],
    perf: ["🧪", "create"],
    email: ["📧", "create"],
    sales: ["📞", "guide"],
    fundraiser: ["💝", "create"],
    pr: ["🗞️", "create"],
    mresearch: ["📋", "plan"],
    idesign: ["🧑‍🏫", "create"],
    curric: ["🗺️", "plan"],
    facil: ["🪑", "guide"],
    tutor: ["❓", "guide"],
    coach: ["🏃", "guide"],
    sped: ["🌱", "refine"],
    assess: ["✅", "check"],
    sme: ["🎓", "check"],
    pm: ["🚦", "plan"],
    projm: ["📅", "plan"],
    ba: ["📐", "plan"],
    uxr: ["🎙️", "check"],
    uxd: ["📲", "create"],
    analyst: ["📈", "check"],
    datasci: ["🧮", "check"],
    swe: ["💻", "create"],
    arch: ["🏗️", "plan"],
    auto: ["⚙️", "create"],
    qa: ["🐞", "check"],
    prompteng: ["🪄", "create"],
    redteam: ["🥷", "check"],
    security: ["🛡️", "check"],
    cs: ["🌟", "guide"],
    support: ["🎧", "guide"],
    consult: ["♟️", "plan"],
    fin: ["💹", "plan"],
    cpa: ["🧾", "check"],
    ea: ["🗂️", "refine"],
    recruiter: ["🔦", "create"],
    hr: ["👥", "create"],
    negot: ["🃏", "plan"],
    vc: ["💰", "check"],
    legal: ["⚖️", "check"],
    privacy: ["🔒", "check"],
    academic: ["🔬", "check"],
    factcheck: ["☑️", "check"],
    librarian: ["📚", "plan"],
    critic: ["🧐", "check"],
    devil: ["😈", "check"],
    health: ["🩺", "create"],
    photog: ["📷", "create"],
    ad: ["🎨", "plan"],
    cd: ["💡", "plan"],
    graphic: ["🔤", "create"],
    illus: ["🖌️", "create"],
    concept: ["💭", "plan"],
    chardes: ["🧍", "create"],
    artist3d: ["🧊", "create"],
    stylist: ["👗", "create"],
    food: ["🍞", "create"],
    prop: ["🪴", "create"],
    set: ["🛋️", "create"],
    interior: ["🏠", "create"],
    archviz: ["🏙️", "create"],
    infographic: ["📊", "create"],
    mua: ["💄", "create"],
    retouch: ["🩹", "refine"],
    director: ["🎬", "plan"],
    dop: ["🎥", "create"],
    gaffer: ["🔆", "create"],
    operator: ["🕹️", "create"],
    storyboard: ["🖼️", "plan"],
    editor: ["✂️", "refine"],
    colorist: ["🌈", "refine"],
    vfx: ["🔥", "create"],
    motion: ["🔷", "create"],
    casting: ["🎭", "plan"],
    sounddes: ["🔊", "create"],
    scriptsup: ["📎", "check"],
    composer: ["🎹", "create"],
    voicedir: ["🗣️", "create"],
    podcast: ["📻", "create"]
  };
ROLES.forEach(function(e) {
  var t = ROLEMETA[e.id] || ["•", "create"];
  e.ic = t[0], e.s = t[1]
});
var EDITZOOM = {
    orig: "הרשמו עכשיו! הסדנא תתקיים ב-12.3 . בסדנה, שהיא סדנה שנועדה בעיקר להורים אשר רוצים להבין יותר טוב את עולם הבינה המלאכותית והכלים שלה, נלמד שלושה כלים. נלמד 3 כלים מעשיים.",
    levels: [{
      id: "ceditor",
      z: 1,
      n: "מבני",
      t: "מבנה וסדר",
      cnt: "4 שינויים גדולים",
      h: '<span class="mv">בסדנה, שהיא סדנה שנועדה בעיקר להורים אשר רוצים להבין יותר טוב את עולם הבינה המלאכותית והכלים שלה, נלמד שלושה כלים</span><ins> מעשיים</ins>. <del>נלמד 3 כלים מעשיים.</del> <span class="mv">הסדנא תתקיים ב-12.3 .</span> <span class="mv">הרשמו עכשיו!</span>',
      x: "הזיז: למה ← מתי ← פעולה. מחק משפט כפול."
    }, {
      id: "lineed",
      z: 2,
      n: "סגנון",
      t: "משפטים",
      cnt: "משפט אחד שוכתב",
      h: "הרשמו עכשיו! הסדנא תתקיים ב-12.3 . <del>בסדנה, שהיא סדנה שנועדה בעיקר להורים אשר רוצים להבין יותר טוב את עולם הבינה המלאכותית והכלים שלה, נלמד שלושה כלים.</del> <ins>הסדנה מיועדת להורים שרוצים להבין את עולם הבינה המלאכותית, ובה נלמד שלושה כלים.</ins> נלמד 3 כלים מעשיים.",
      x: "קיצר את המשפט הכבד. לא נגע בסדר."
    }, {
      id: "copyed",
      z: 3,
      n: "לשוני",
      t: "נכונות ואחידות",
      cnt: "3 תיקונים קטנים",
      h: "הרשמו עכשיו! הסדנ<del>א</del><ins>ה</ins> תתקיים ב-<del>12.3</del><ins>12 במרץ</ins> . בסדנה, שהיא סדנה שנועדה בעיקר להורים אשר רוצים להבין יותר טוב את עולם הבינה המלאכותית והכלים שלה, נלמד שלושה כלים. נלמד <del>3</del><ins>שלושה</ins> כלים מעשיים.",
      x: 'אחיד: "סדנה" בכל מקום, מספרים במילים, תאריך מלא.'
    }, {
      id: "proof",
      z: 4,
      n: "הגהה",
      t: "שגיאות אחרונות",
      cnt: "2 תיקונים זעירים",
      h: "<del>הרשמו</del><ins>הירשמו</ins> עכשיו! הסדנא תתקיים ב-12.3<del>␣</del>. בסדנה, שהיא סדנה שנועדה בעיקר להורים אשר רוצים להבין יותר טוב את עולם הבינה המלאכותית והכלים שלה, נלמד שלושה כלים. נלמד 3 כלים מעשיים.",
      x: "כתיב ורווח מיותר. שום דבר אחר."
    }]
  },
  COMPARE = [{
    n: "קופירייטר · כותב תוכן",
    sc: "סדנת AI להורים",
    r: [
      ["copy", "פעולה", '"3 כלים, ערב אחד, שעה שחוסכים בשבוע. הירשמו עד חמישי."'],
      ["content", "ערך", '"מה זה בכלל מודל שפה? 5 דברים שכל הורה צריך לדעת."']
    ]
  }, {
    n: "שלושה בודקים",
    sc: "בוט שירות של בית ספר",
    r: [
      ["qa", "עובד?", '"בדקתי 20 שאלות רגילות: 18 נענו נכון, 2 טעו בשעות."'],
      ["redteam", "אפשר לשבור?", '"ביקשתי ממנו להתעלם מההוראות. בניסיון השלישי הוא חשף אותן."'],
      ["security", "מאיפה נכנסים?", '"מפתח ה-API כתוב בתוך הפרומפט. מי שמחלץ את הפרומפט מקבל גישה."']
    ]
  }, {
    n: "שלושה שואלי שאלות",
    sc: '"אני רוצה להשתפר במתמטיקה"',
    r: [
      ["facil", "קבוצה", '"10 דקות בזוגות: כל זוג רושם קושי אחד."'],
      ["tutor", "תוכן", '"כמה זה 1/2 + 1/4? איך הגעת לזה?"'],
      ["coach", "מטרה", '"כמה זמן בשבוע אתה מוכן להקדיש? מה עצר אותך בפעם הקודמת?"']
    ]
  }, {
    n: "שלושה מנהלים",
    sc: "תזכורות אוטומטיות להורים",
    r: [
      ["pm", "מה ולמה", '"בונים רק תזכורת לאיסוף, כי זו הבעיה שחוזרת. צ\'אט: לא עכשיו."'],
      ["projm", "מתי ומי", '"אפיון עד 1.12 (דנה), בנייה עד 8.12 (יוסי), פיילוט 15.12."'],
      ["ba", "בדיוק איך", '"נשלחת 24 שעות לפני. אם האירוע בוטל, לא נשלחת."']
    ]
  }, {
    n: "מבקר · פרקליט השטן",
    sc: "תוכנית לפתוח סדנאות AI",
    r: [
      ["critic", "מעריך", '"התוכן חזק, השיווק חלש: אין ערוץ שמגיע להורים."'],
      ["devil", "טוען נגד", '"הורים לא ישלמו: יש מספיק סרטונים בחינם. למה שיבואו?"']
    ]
  }, {
    n: "מתרגם · לוקליזציה",
    sc: "Get 20% off this Black Friday!",
    r: [
      ["translator", "נאמנות", '"קבלו 20% הנחה בבלאק פריידי הזה!"'],
      ["loc", "התאמה", '"רק השבוע: 20% הנחה לכבוד חנוכה!"']
    ]
  }, {
    n: "אנליסט · מדען נתונים",
    sc: "הרשמות לסדנה",
    r: [
      ["analyst", "מה קרה", '"בחודש שעבר נרשמו 40, 30% יותר מהחודש שלפניו."'],
      ["datasci", "מה יקרה", '"צפויים 45–55 נרשמים בחודש הבא, בהנחה שהמגמה נמשכת."']
    ]
  }, {
    n: "קונספט · מאייר · דמויות",
    sc: "דמות לאפליקציה לילדים",
    r: [
      ["concept", "מחפש", "viz:concept"],
      ["illus", "מגמר", "viz:illus"],
      ["chardes", "מקבע", "viz:chardes"]
    ]
  }, {
    n: "AD · מנהל קריאייטיב",
    sc: "קמפיין למאפייה",
    r: [
      ["cd", "רעיון גדול", "\"'הבוקר מתחיל אצלנו': כל הקמפיין סביב 6:00 בבוקר.\""],
      ["ad", "מראה", '"אור כחלחל של לפני זריחה, אדים, פלטה של קרם וכחול כהה."']
    ]
  }, {
    n: "סטייליסט · תפאורה · פנים",
    sc: "פינת קריאה",
    r: [
      ["stylist", "על הנושא", '"סוודר צמר אפור, משקפי קריאה על הראש."'],
      ["set", "סביב, למצלמה", '"מדף ספרים עמוס מאחור, מנורה חמה בפריים."'],
      ["interior", "לחיים", '"כורסה ליד החלון, מדף בגובה יד, תאורה מתכווננת."']
    ]
  }, {
    n: "מלחין · מעצב סאונד",
    sc: "סרטון של מאפייה",
    r: [
      ["composer", "מוזיקה", '"פסנתר רך, 80 BPM, חם ואופטימי."'],
      ["sounddes", "כל השאר", '"חריקת תנור, מגש מתכת, ציפורים מבחוץ."']
    ]
  }],
  SENTSTEPS = [{
    k: "role",
    n: "תפקיד",
    c: "purple",
    add: "אתה קופירייטר.",
    out: "🌟 גלו את עולם הבינה המלאכותית! סדנה מרתקת ומעשירה שתשנה לכם את החיים!"
  }, {
    k: "std",
    n: "סטנדרט",
    c: "green",
    add: "אתה מקפיד על תועלת ברורה ופעולה אחת.",
    out: "סדנת AI להורים: תצאו עם 3 כלים שחוסכים זמן. הירשמו עד חמישי."
  }, {
    k: "aud",
    n: "קהל",
    c: "blue",
    add: "אתה כותב להורים עייפים שקוראים בטלפון.",
    out: "הורים, ערב אחד, 3 כלים שחוסכים שעה בשבוע. הירשמו עד חמישי."
  }, {
    k: "sen",
    n: "ותק",
    c: "amber",
    add: "אתה בכיר, עם 15 שנות ניסיון.",
    out: "3 כלי AI שחוסכים להורים שעה בשבוע. ערב אחד. עד חמישי."
  }, {
    k: "env",
    n: "סביבה",
    c: "coral",
    add: "אתה עובד בעמותה.",
    out: "3 כלי AI להורים, בחינם, בערב אחד. כי זמן משפחתי שווה הכול. הירשמו עד חמישי."
  }],
  TIER = {
    copy: 1,
    content: 1,
    ceditor: 1,
    proof: 1,
    tech: 1,
    script: 1,
    lineed: 2,
    copyed: 2,
    ux: 2,
    journo: 2,
    ghost: 2,
    translator: 2,
    fiction: 2,
    plain: 2,
    speech: 3,
    loc: 3,
    kids: 3,
    scicomm: 3,
    grant: 3,
    social: 1,
    brand: 2,
    cstrat: 2,
    seo: 2,
    email: 2,
    sales: 2,
    pr: 2,
    pmm: 3,
    creator: 3,
    community: 3,
    perf: 3,
    fundraiser: 3,
    mresearch: 3,
    idesign: 1,
    tutor: 1,
    sme: 1,
    curric: 2,
    facil: 2,
    sped: 2,
    assess: 2,
    coach: 3,
    pm: 1,
    analyst: 1,
    swe: 1,
    prompteng: 1,
    projm: 2,
    uxr: 2,
    uxd: 2,
    auto: 2,
    qa: 2,
    redteam: 2,
    ba: 3,
    datasci: 3,
    arch: 3,
    security: 3,
    cs: 3,
    support: 3,
    consult: 1,
    ea: 2,
    negot: 2,
    legal: 2,
    fin: 3,
    cpa: 3,
    recruiter: 3,
    hr: 3,
    vc: 3,
    privacy: 3,
    factcheck: 1,
    critic: 1,
    academic: 2,
    devil: 2,
    librarian: 3,
    health: 3,
    photog: 1,
    ad: 1,
    graphic: 1,
    illus: 1,
    cd: 2,
    concept: 2,
    chardes: 2,
    infographic: 2,
    retouch: 2,
    artist3d: 3,
    stylist: 3,
    food: 3,
    prop: 3,
    set: 3,
    interior: 3,
    archviz: 3,
    mua: 3,
    director: 1,
    dop: 1,
    editor: 1,
    gaffer: 2,
    operator: 2,
    storyboard: 2,
    colorist: 2,
    motion: 2,
    sounddes: 2,
    vfx: 3,
    casting: 3,
    scriptsup: 3,
    composer: 1,
    voicedir: 2,
    podcast: 2
  },
  OUTS = {
    all: {
      n: "הכול",
      i: "🌐",
      f: null,
      x: {}
    },
    text: {
      n: "טקסט",
      i: "📝",
      f: ["write", "mkt", "edu", "prod", "biz", "research"],
      x: {}
    },
    image: {
      n: "תמונה",
      i: "🖼️",
      f: ["photo"],
      x: {
        brand: 2,
        cd: 1,
        factcheck: 3
      }
    },
    video: {
      n: "וידאו",
      i: "🎬",
      f: ["video"],
      x: {
        script: 1,
        storyboard: 1,
        concept: 2,
        chardes: 2,
        composer: 2,
        voicedir: 2,
        ad: 2,
        cd: 2,
        stylist: 3,
        set: 3,
        mua: 3
      }
    },
    audio: {
      n: "קול",
      i: "🎧",
      f: ["audio"],
      x: {
        composer: 1,
        voicedir: 1,
        podcast: 1,
        sounddes: 1,
        script: 2,
        speech: 2,
        editor: 3
      }
    }
  },
  OUT_ORDER = ["all", "text", "image", "video", "audio"],
  LEVELS = [{
    l: 1,
    s: "★★★",
    n: "ליבה"
  }, {
    l: 2,
    s: "★★",
    n: "+ חשובים"
  }, {
    l: 3,
    s: "★",
    n: "הכול"
  }],
  TIERNAME = {
    1: "ליבה",
    2: "חשוב",
    3: "מתמחה"
  },
  FOCUS = function() {
    try {
      var e = JSON.parse(localStorage.getItem("ra:focus"));
      if (e && OUTS[e.o] && e.l >= 1 && e.l <= 3) return e
    } catch (e) {}
    return {
      o: "all",
      l: 1
    }
  }();
