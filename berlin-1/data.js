// תוכן הטיול – מתוך מסמך התכנון של יעל
window.TRIP = {
  start: "2026-12-02T12:05:00+02:00",
  hotel: { name: "Dorint Kurfürstendamm", address: "Augsburger Str. 41, Berlin" },
  maps: [
    { label: "המפה הכללית", url: "https://maps.app.goo.gl/wwiqPrzfR1BvZ9H99", icon: "🗺️" },
    { label: "מפת חג המולד", url: "https://maps.app.goo.gl/cYkxga89CEkDdjvY9", icon: "🎄" },
    { label: "מפת ההחלקות", url: "https://maps.app.goo.gl/D88Gh1F2RjTbVpYa7", icon: "⛸️" }
  ],
  tickets: {
    flightOut: { title: "טיסה הלוך 6H255 – יעל", icon: "✈️", flight: "out", note: "כרטיס עלייה למטוס של יעל · 9B · עלייה 11:15" },
    flightOutNoam: { title: "טיסה הלוך 6H255 – נועם", icon: "✈️", flight: "out", note: "כרטיס עלייה למטוס של נועם · 9A" },
    garden: { title: "Christmas Garden", icon: "✨", note: "הכרטיס של נועם · יעל נכנסת חינם כמלווה" },
    show: { title: "Blinded by Delight", icon: "🎭", note: "2 כרטיסים בקובץ אחד" },
    graffiti: { title: "סדנת גרפיטי", icon: "🖌️", note: "אין כרטיס – האישור במייל. המדריך: דוד (+49 152 0800 7769). שאלות מראש: Sylvain (+49 177 6277221)", whatsapp: "4915208007769", waName: "דוד" },
    train: { title: "רכבת לפארק המים – Brandenburg-Berlin-Ticket", icon: "🚆", note: "כרטיס אחד לשניכם · 8.12 מ-9:00 עד 3:00 בלילה · להראות יחד עם הדרכון של יעל" },
    flightBack: { title: "טיסה חזור BZ271", icon: "✈️", flight: "back", note: "כרטיס לכל אחד מכם" }
  },
  flights: {
    out: { code: "6H255", airline: "ישראייר", date: "2026-12-02", dep: "12:05", arr: "15:30",
           from: "נתב\"ג · טרמינל 3", to: "ברלין BER", ticket: "flightOut", ticket2: "flightOutNoam", dir: "D", bags: "מזוודה 23 ק\"ג + תיק אישי מתחת למושב (40×30×20, עד 3 ק\"ג) לכל אחד · אין טרולי", seats: "יעל 9B · נועם 9A (חלון, צד שמאל – צד השמש)",
           boarding: "11:15",
           counters: "201–208",
           checkin: "✅ בוצע ב-1.12 – כרטיסי העלייה למטוס שמורים כאן למטה. בשדה: תג למזוודה בקיוסק של ישראייר ומסירה בדלפק המהיר" },
    back: { code: "BZ271", airline: "Blue Bird", date: "2026-12-09", dep: "14:50", arr: "20:10",
            from: "ברלין BER · טרמינל 1", to: "נתב\"ג", ticket: "flightBack", dir: "A", bags: "מזוודה 20 ק\"ג + תיק אישי מתחת למושב (40×30×20) לכל אחד · אין טרולי", seats: "יעל 11A (חלון) · נועם 11B",
            checkin: "אין צ'ק־אין אונליין – בדלפק Blue Bird בשדה עם הדרכונים, להגיע 3 שעות לפני ההמראה (עד 11:50)",
            emergency: { tel: "0553321695", label: "Max Travel – קו חירום", hours: "רק ביום הטיסה, בין 1:00 ל-6:00 בבוקר (שעון ישראל)" } }
  },
  // הסבר קצר לכל מקום שעשינו – מוצג בימים שעברו מעל התמונה
  recap: {
    "d1-flight": "טסנו מתל אביב לברלין – תחילת הטיול פגשנו את דורית וליבת שיצאו גם לטיול באיטליה.",
    "d1-hotel": "אחלה מלון, הבית שלנו לשבוע. עשינו המון אמבטיות חמות.",
    "d1-super": "קניות בסופר לימים הראשונים. סגרנו יפה את הפינה של ארוחות בוקר וערב במלון.",
    "d2-market": "שוק חג המולד הראשון שלנו, ממש ליד המלון",
    "d3-pride": "שוק חג המולד הלהט\"בי בשונברג – צבעוני ושמח",
    "d3-books": "חנות הספרים הלהט\"בית הוותיקה בברלין, נועם רכש שם כמה ספרים מעניינים.",
    "d1-gate": "שער ברנדנבורג – הסמל המפורסם של ברלין. ראינו שמתקינים את החנוכיה.",
    "d1-alex": "שוק חג המולד הגדול באלכסנדרפלאץ, מתחת למגדל הטלוויזיה",
    "d2-garden": "מסלול אורות חג המולד בגן הבוטני בערב",
    "d2-aquarium": "האקווריום של ברלין – דגים, זוחלים ונחשים. נחשו למה נועם הכי התחבר?",
    "d2-anime": "חנויות האנימה בקניון ביקיני",
    "x-onstore": "אחרי יום הליכה אינטנסיבי עם הנעליים הלא נכונות, החלטנו שהכי נכון לקנות נעלי On, זה הציל לנו את הרגליים בטיול",
    "x-blockhouse": "היה כל כך טעים שחזרנו לשם שוב בהמשך הטיול.",
    "d3-esg": "החלק הארוך ביותר שנשאר מחומת ברלין, מכוסה ציורי קיר. היה יפה אך עם ערפל כבד אז זה היה קצר.",
    "d3-dark": "מוזיאון אור וצללים אינטראקטיבי, האמת ציפינו ליותר, 6 חדרים ולא מאד מרשימים... אחרי היינו במתחם החלקה על הקרח עם מופע אורות מרהיב ומוסיקה שסחפה אותנו.",
    "d3-maclarens": "הפאב בהשראת How I Met Your Mother",
    "x-frisushi": "אחד מהסושים הכי טובים שאכלנו!! מסעדה משפחתית וחמודה.",
    "x-memorial": "אנדרטת השואה – שדה של אלפי עמודי בטון.",
    "x-gemalde": "היינו בתערוכת ציורי פורטרטים מכל התקופות.",
    "x-upper": "אכלנו צלעות וסטייק, היה מעולה ממש",
    "x-schwarzenberg": "סמטה מלאת גראפיטי, מדהים.",
    "x-illuseum": "היה ממש חמוד וכיפי",
    "d2-train": "נועם פגש ילדה חצי בריטית חצי גרמניה מתוקה וחכמה בטירוף, הם דיברו במשך כל הנסיעה.",
    "d2-galeria": "בכלבו GALERIA מצאנו את אמא של באנבאן!",
    "d3-darkstore": "החנות הגותית Darkstore בפרידריכסהיין. נועם קנה לעצמו קצת בגדים ותיק ממש שווה.",
    "d3-oldphoto": "צלמת מהממת שפתחה שם סטודיו עם אקססוריז של פעם. זו היתה חוויה ממש כיפית.",
    "d5-spree": "צעדנו לתיאטרון, ובדרך ראינו שהברלינאים לא מתרגשים מהמינוס מעלה שבחוץ, ומבלים עם הילדים שלהם בגינה. אז עצרנו גם לשחק קצת.",
    "d6-market": "קפצנו לאכול את הצ'ורוס המושלם שלהם.",
    "d5-museum": "ראינו שלדים של דינוזאורים ענקיים, ראינו פוחלצים וחדר עצום מלא בצנצנות של חיות ים.",
    "d5-show": "מופע הענק בפרידריכשטאדט-פאלאסט. היה מעולה!",
    "d6-graffiti": "סדנת גרפיטי פרטית - נועם ריסס את שם הבמה שלו, ואני ריססתי את הלוגו שלי. היתה חוייה ממש כיפית.",
    "d6-sushi": "חזרנו למסעדה הזו חחח",
    "x-computer": "מוזיאון משחקי המחשב – מהארקייד ועד היום היו מלא משחקים ישנים וחדרים שמעוצבים לפי תקופה.",
    "x-ice-horstdohm": "החלקה בערב במגרש הענק עם מסלול 400 מ'. היה ממש כיף, התאמצנו לסיים 5 סיבובים.",
    "m-alex": "עלינו על הגלגל הענק, והתחממנו עם שוקו ותה.",
    "m-raw": "שוק בסגנון ימי הביניים. ירינו בחץ וקשת, התחממנו ליד האש, והצטלמנו."
  },
  // מצב עריכת טקסטים בימים שעברו – פתוח זמנית לבקשת יעל
  // סדר ידני של מקומות ביום (לפי אינדקס יום) – מה שלא ברשימה בא אחרי
  dayOrder: {
    1: ["d1-super", "d2-aquarium", "d2-anime", "d1-gate", "x-blockhouse", "d2-garden", "d2-train", "d2-galeria", "d1-alex"],
    2: ["x-onstore", "d3-dark", "d3-esg", "x-frisushi", "x-yamamoto", "d3-maclarens", "d3-darkstore", "m-raw", "d3-oldphoto"],
    4: ["d5-museum", "d5-spree", "d5-cowei", "d5-show"],
    5: ["d6-graffiti", "d6-sushi", "x-computer", "d6-market", "x-ice-horstdohm"]
  },
  // ימים שסגרנו ידנית לעריכה (עד האינדקס הזה כולל) – 5 = שני 7.12
  closedThrough: 7,
  days: [
    {
      date: "2026-12-02", name: "יום רביעי", title: "טסים לברלין!", art: "plane", transport: "ABC",
      transportNote: "Berlin WelcomeCard ABC ל-6 ימים – קונים היום",
      items: [
        { id: "d1-flight", title: "טיסת הלוך בצהריים", time: "12:05", hard: true, icon: "✈️",
          notes: ["ישראייר, טרמינל 3", "🛄 דלפקים 201–208", "🚪 עלייה למטוס 11:15", "נחיתה 15:30", "♿ תעודת הנכה של נועם (פטור מתור) – להציג במסלול המהיר, בבידוק ובדלפק", "🧳 אחרי צ'ק־אין באתר: תג למזוודה בקיוסק של ישראייר ומסירה בדלפק המהיר (G West)"], flight: "out", ticket: "flightOut" },
        { id: "d1-hotel", title: "צ'ק-אין במלון Dorint בקודאם", icon: "🏨", maps: "Dorint Kurfürstendamm Berlin Augsburger Str. 41" },
        { id: "d1-alex", title: "שוק חג המולד באלכסנדרפלאץ", icon: "🎄", slot: "אחה\"צ",
          notes: ["25 דק' מהמלון", "🎅 סנטה עף במזחלת בשמיים כל יום ב-16:30, 18:30 ו-20:30 – מעל השוק הצמוד של העירייה האדומה (5 דק' הליכה)"], maps: "Weihnachtsmarkt Alexanderplatz Berlin" }
      ]
    },
    {
      date: "2026-12-03", name: "יום חמישי", title: "אקווריום, אנימה ופסטיבל האורות", art: "penguin", transport: "AB",
      tips: ["מומלץ לבוקר שמשי"],
      items: [
        { id: "d1-super", title: "סופרמארקט HIT Supermarkt", icon: "🛒", slot: "בוקר",
          notes: ["ראשון בבוקר, לפני האקווריום", "פירות, ירקות, יוגורטים, גרנולה, חלב וקורנפלקס"], maps: "Supermarkt near Augsburger Str. 41 Berlin" },
        { id: "d2-aquarium", title: "האקווריום של ברלין", time: "9:00", icon: "🦈",
          notes: ["7 דק' הליכה מהמלון", "פתוח 9:00–18:00 (כניסה אחרונה 17:00)", "🐍 קומת הזוחלים – נחשים, תנינים וצבים", "כרטיס לאקווריום בלבד – כדאי לקנות באינטרנט"],
          maps: "Aquarium Berlin Budapester Straße 32", book: "https://www.aquarium-berlin.de", bookLabel: "🎟️ לקנות כרטיס" },
        { id: "d2-anime", title: "חנויות אנימה ב-Bikini Berlin", icon: "🎌",
          notes: ["Kyun-Labo – מרצ'נדייז אנימה", "Figuya x Konsolenkost – אנימה, מנגה, פיגורות וגיימינג", "צמוד לאקווריום", "נפתח ב-10:00"], maps: "Bikini Berlin Budapester Straße 38" },
        { id: "d1-gate", title: "שער ברנדנבורג", icon: "🏛️", notes: ["כ-15 דק' ברכבת מהאקווריום/ביקיני (S-Bahn עד Brandenburger Tor)"], maps: "Brandenburger Tor Berlin" },
        { id: "x-katzen", title: "Katzentempel – קפה חתולים", icon: "🐈", notes: ["כ-10 דק' הליכה משער ברנדנבורג", "כדאי להזמין מקום מראש"], maps: "Katzentempel Berlin Mitte Friedrichstraße 153" },
        { id: "x-blockhouse", title: "ארוחת סטייקים ב-Block House", icon: "🥩", slot: "צהריים", notes: ["Friedrichstraße 100 – ליד קפה החתולים"], maps: "Block House Friedrichstraße 100 Berlin" },
        { id: "d2-train", title: "נסיעה ברכבת לאלכסנדרפלאץ", icon: "🚆" },
        { id: "d2-galeria", title: "חנות הכלבו GALERIA באלכסנדרפלאץ", icon: "🛍️", maps: "GALERIA Berlin Alexanderplatz" },
        { id: "d2-garden", title: "Christmas Garden – הגן הבוטני", time: "16:20", hard: true, icon: "✨",
          notes: ["כניסה בין 16:20 ל-16:40", "40 דק' נסיעה – לצאת ב-15:40", "יש כרטיס לנועם · יעל נכנסת חינם כמלווה"],
          maps: "Botanischer Garten Berlin Königin-Luise-Straße 6-8", ticket: "garden" },
        { id: "d2-market", title: "שוק חג המולד Weihnachtsmarkt an der Gedächtniskirche", icon: "🎄", slot: "ערב",
          notes: ["Breitscheidplatz – כמה דקות מהמלון"], maps: "Weihnachtsmarkt Breitscheidplatz Berlin" }
      ]
    },
    {
      date: "2026-12-04", name: "יום שישי", title: "החלקה על הקרח, MacLaren's וצילומים מדליקים", art: "spray", transport: "AB",
      items: [
        { id: "x-onstore", title: "On Store", time: "11:00", icon: "👟",
          notes: ["נפתח ב-11:00", "Neue Schönhauser Str. 19 (ליד Hackescher Markt)", "בנעלי לייפסטייל – חצי מידה פחות מהרגיל", "משם ל-East Side Gallery כ-20 דק' (S-Bahn מ-Hackescher Markt ל-Warschauer Straße)"],
          maps: "On Store Berlin Mitte Neue Schönhauser Str. 19" },
        { id: "d3-esg", title: "East Side Gallery", icon: "🎨", maps: "East Side Gallery Berlin" },
        { id: "d3-dark", title: "מוזיאון Dark Matter", time: "13:00", icon: "🌌",
          notes: ["כ-20 דק' מ-East Side Gallery", "בשישי פתוח מ-12:00", "⛸️ החלקה על הקרח ב-Winterlights – יער של 600 עצי אשוח תלויים הפוך", "לקנות כרטיס משולב: התערוכה + Winterlights + החלקה", "יש השכרת מחליקיים"],
          maps: "Dark Matter Köpenicker Chaussee 46 Berlin", book: "https://www.darkmatter.berlin", bookLabel: "🎟️ לקנות כרטיס" },
        { id: "x-frisushi", title: "סושי ב-HASUMI", icon: "🍣", slot: "אחרי ההחלקה",
          notes: ["Schlesische Str. 18 – ליד החומה"],
          maps: "HASUMI Sushi Schlesische Str. 18 Berlin" },
        { id: "x-yamamoto", title: "תערוכת אנימה: Nizo Yamamoto", time: "16:15", icon: "🖌️",
          notes: ["ציורי רקע מקוריים מ'הטירה בשמיים', 'קבר הגחליליות' ו'הנסיכה מונונוקי'", "נפתח רק ב-14:00", "כ-30 דק' מאזור Ostkreuz · משם ל-MacLaren's כ-30 דק' – לצאת עד 17:30", "📵 אסור לצלם בתוך התערוכה", "כרטיס בכניסה – 6 €"],
          maps: "Museum für Architekturzeichnung Tchoban Foundation Christinenstraße 18a Berlin", book: "http://www.tchoban-foundation.de/", bookLabel: "🌐 אתר המוזיאון" },
        { id: "d3-maclarens", title: "MacLaren's Pub – הפאב של HIMYM", time: "18:00", hard: true, icon: "🍻",
          notes: ["✅ שולחן שמור ל-2 אנשים, 18:00–21:00 (ההזמנה מחייבת – אישור יגיע במייל/SMS)", "פתוח מ-18:00, סגור בשני", "כ-20 דק' נסיעה מ-Dark Matter (ליד Ostkreuz)"], maps: "MacLaren's Pub Boxhagener Straße 16 Berlin",
          book: "https://www.maclarens.de" },
        { id: "d3-darkstore", title: "חנות גותית: Darkstore", icon: "🖤", notes: ["Boxhagener Str. 23"], maps: "Darkstore Boxhagener Str. 23 Berlin" },
        { id: "d3-oldphoto", title: "צילומים בסגנון של פעם", icon: "📸" },
        { id: "d3-pride", title: "שוק חג המולד הלהט\"בי Regenbogen", icon: "🏳️‍🌈",
          notes: ["כ-35 דק' נסיעה מהפאב", "בנולנדורפפלאץ, מתחת לרכבת העילית (Christmas Avenue)"], maps: "Christmas Avenue Nollendorfplatz Berlin" },
        { id: "d3-books", title: "חנות הספרים Prinz Eisenherz", icon: "📚", notes: ["פתוחה עד 20:00", "ליד השוק"], maps: "Prinz Eisenherz Buchladen Berlin" },
        { id: "d3-cafe", title: "בית הקפה רומיאו ורומיאו", icon: "☕", notes: ["פתוח עד 20:00", "ליד השוק"], maps: "Romeo und Romeo Café Berlin" },
        { id: "x-boardroom", title: "Boardroom – קפה משחקי קופסה", icon: "🎲", slot: "ערב", notes: ["כמה דק' הליכה מהשוק", "אפשר להזמין שולחן מראש באינטרנט"], maps: "Boardroom Brettspielcafé Hohenstaufenstraße 69 Berlin" }
      ]
    },
    {
      date: "2026-12-05", name: "שבת", title: "זיכרון, אמנות וגלגל ענק", art: "palace", transport: "AB",
      tips: ["⚠️ חנוכה: אירוע גדול בשער ברנדנבורג ב-20:00 (ושיירת רכבים מהאולימפיאשטדיון מ-19:00) – לא להתקרב לאזור השער ו-Unter den Linden בערב", "מומלץ ליום שמש"],
      items: [
        { id: "x-xmastrain", title: "לנסות להשיג כרטיסים לרכבת חג המולד ההיסטורית", time: "10:30", icon: "🚂",
          notes: ["פוטסדאמר פלאץ, רציף 13", "הנסיעה יוצאת ב-11:15 לאורנינבורג וחוזרת לפוטסדאמר פלאץ ב-13:05", "אזל באינטרנט – מעט כרטיסים אחרונים נמכרים על הרציף לפני היציאה", "נועם 8 € · מבוגר 25 € (מחלקה 3) · אין הנחת נכות", "ה-WelcomeCard לא תקף ברכבת הזו · אין שירותים ברכבת", "אם לא מצליחים: ניסיון נוסף ב-13:45 (להניגסדורף), אותו רציף"],
          maps: "S-Bahnhof Potsdamer Platz Berlin" },
        { id: "x-memorial", title: "אנדרטת השואה", icon: "🕯️", slot: "בוקר",
          notes: ["משם לגמלדגלרי כ-15 דק' הליכה", "שדה האבנים פתוח תמיד · מרכז המידע מתחת לאנדרטה: ג׳–א׳ מ-10:00, כניסה חינם"],
          maps: "Denkmal für die ermordeten Juden Europas Berlin" },
        { id: "x-gemalde", title: "Gemäldegalerie – ציורי המאסטרים", icon: "🖼️", notes: ["אולם רמברנדט (16 ציורים), ורמיר, קאראווג'ו, דירר, ברויגל", "נועם נכנס חינם (עד גיל 18)", "סגור בשני"], maps: "Gemäldegalerie Matthäikirchplatz Berlin", book: "https://www.smb.museum/museen-einrichtungen/gemaeldegalerie/", bookLabel: "🎟️ אתר וכרטיסים" },
        { id: "x-upper", title: "צהריים: Upper Grill & Bar", icon: "🥩", slot: "צהריים",
          notes: ["מהגמלדגלרי: הליכה לפוטסדאמר פלאץ ואז S1/S2/S25 עד Oranienburger Straße (3 תחנות), ועוד כ-7 דק' הליכה", "מה מזמינים: הצלעות (המפורסמות), אנטריקוט, ומרק צ'דר", "פתוח מ-12:00 · משם ל-Illuseum כ-10 דק' הליכה"],
          maps: "Upper Grill & Bar Oranienburger Str. 4 Berlin" },
        { id: "x-schwarzenberg", title: "חצר הגרפיטי Haus Schwarzenberg", icon: "🎨",
          notes: ["מעבר מקושת מכוסה אמנות רחוב, וחצר מלאה גרפיטי, סטנסילים ופסלי מתכת – חינם", "Rosenthaler Str. 39 – אותה חצר של ה-Monsterkabinett", "ממש ליד: Hackesche Höfe – חצרות יפות עם חנויות קטנות"],
          maps: "Haus Schwarzenberg Rosenthaler Str. 39 Berlin" },
        { id: "x-illuseum", title: "Illuseum – מוזיאון האשליות", icon: "🌀",
          notes: ["מחצר הגרפיטי: כ-10 דק' הליכה", "שבת 10:00–20:00 · ביקור 60–90 דק'", "עם WelcomeCard כ-25% הנחה", "לקחת טלפון – ההסברים לתצוגות דיגיטליים"],
          maps: "Illuseum Berlin Karl-Liebknecht-Straße 9" },
        { id: "x-monster", title: "Monsterkabinett", icon: "👾", time: "16:00",
          notes: ["מפלצות־רובוטים מכניות שרוקדות ושרות במרתף – סיור מודרך עם מופע", "בשבת 16:00–22:00 (נפתח רק ב-16:00!) · כ-12 € לאדם", "Rosenthaler Str. 39 – בחצר האחורית משמאל, יורדים במדרגות למרתף (Haus Schwarzenberg, מעבר עם גרפיטי)", "כ-5 דק' הליכה מ-Upper Grill"],
          maps: "Monsterkabinett Rosenthaler Str. 39 Berlin" },
        { id: "x-cookie", title: "Cookie Couture", icon: "🍪",
          notes: ["עוגיות חמות מהתנור שמקשטים מול העיניים", "Neue Schönhauser Str. 3-5 – כ-3 דק' הליכה מה-Monsterkabinett", "שבת 11:00–21:00 · כ-6 € לעוגייה"],
          maps: "Cookie Couture Neue Schönhauser Str. 3-5 Berlin" },
      ]
    },
    {
      date: "2026-12-06", name: "יום ראשון", title: "מוזיאון הטבע ומופע קברט", art: "dino", transport: "AB",
      tips: ["🕘 הלו״ז: 11:10 יוצאים מהמלון · 11:40–13:10 מוזיאון הטבע · 13:30–14:40 צהריים ב-Cowei · 15:00 מגיעים לפאלאסט (מלתחה) · 15:30 ההצגה · ~18:00 סיום", "🛍️ ראשון פתוח לקניות! היום (6.12) החנויות, הקניונים והסופרים בברלין פתוחים – רובם 13:00–18:00 (חנויות קטנות – לבדוק)", "המוזיאון והמופע 15 דק' הליכה זה מזה"],
      items: [
        { id: "d5-museum", title: "מוזיאון הטבע Museum für Naturkunde", time: "11:40", hard: true, icon: "🦕",
          notes: ["לצאת מהמלון ב-9:45 (חצי שעה נסיעה)", "נכנסים רק עם כרטיס לחלון זמן – להזמין באתר לפני (הנחה עם WelcomeCard)", "פתוח מ-10:00 · בפתיחה פחות עמוס", "לצאת מהמוזיאון ב-13:10 – לכו ישר לאולם הדינוזאורים"], maps: "Museum für Naturkunde Berlin" },
        { id: "d5-spree", title: "הליכה על גדות נהר השפרה (Spree)", icon: "🌊" },
        { id: "d5-cowei", title: "מסעדת Cowei – אוכל יפני", time: "13:30", hard: true, icon: "🍜",
          notes: ["✅ שולחן שמור ל-13:15 – מגיעים ~13:30, כדאי להתקשר להודיע", "מהמוזיאון כ-20 דק' (הליכה או טראם – לפי גוגל מפות)", "ליד Hackescher Markt · פתוח 12:00–22:00", "לצאת מהמסעדה עד 14:40"], maps: "Cowei James-Simon-Park 152 Berlin",
          book: "https://www.cowei-berlin.de", call: "+493060051647" },
        { id: "d5-show", title: "Blinded by Delight – Friedrichstadt-Palast", time: "15:30", hard: true, icon: "🎭",
          notes: ["להגיע ב-15:00 – יש תור למלתחה למעילים", "מ-Cowei כ-15 דק' הליכה", "שולם מראש – 2 כרטיסים", "המופע נגמר בערך ב-18:00"], maps: "Friedrichstadt-Palast Berlin", ticket: "show" }
      ]
    },
    {
      date: "2026-12-07", name: "יום שני", title: "מרססים גרפיטי!", art: "wall", transport: "AB",
      tips: ["⚠️ חנוכה: הדלקה מרכזית בשער ברנדנבורג ב-18:00 עם הקנצלר – אבטחה כבדה, סגירות ושיבושים בתחבורה סביב Pariser Platz ו-Unter den Linden (גם בקו U5). להתרחק מהאזור אחה\"צ וערב", "רוב המוזיאונים סגורים היום"],
      items: [
        { id: "d6-graffiti", video: "../media/noam-graffiti.mp4", poster: "../media/noam-graffiti.jpg", title: "סדנת גרפיטי פרטית", time: "10:00", hard: true, icon: "🖌️",
          notes: ["⚠️ נקודת מפגש חדשה (שיפוצים): מגרש הכדורסל ב-Caroline-Michaelis-Straße 15", "ברכבת: U6 עד Schwartzkopffstraße. אם הולכים לפי כתובת – Schwartzkopffstraße 11, ומשם לפי הניווט", "להשאיר זמן לדרך כדי להגיע בזמן", "המדריך: דוד – לכתוב לו בוואטסאפ או להתקשר כשמגיעים (+49 152 0800 7769)", "שאלות מראש: Sylvain ‏(+49 177 6277221)"],
          mapsUrl: "https://maps.google.com/?q=Basketball+Court,+Caroline-Michaelis-Stra%C3%9Fe+15,+10115+Berlin", whatsapp: "4915208007769", waName: "דוד", call: "+4915208007769", ticket: "graffiti" },
        { id: "d6-sushi", title: "ארוחת צהריים ב-Block House", icon: "🥩", slot: "אחרי הסדנה",
          maps: "Block House Berlin" },
        { id: "x-computer", title: "מוזיאון משחקי המחשב", icon: "🕹️", slot: "אחרי האוכל",
          notes: ["Karl-Marx-Allee 93a · פתוח היום עד 20:00", "תחנה: U5 Weberwiese", "⚠️ מ-18:00 שיבושים ב-U5 בגלל הדלקת החנוכה בשער ברנדנבורג"],
          maps: "Computerspielemuseum Berlin" },
        { id: "d6-market", title: "שוק חג המולד ליד המלון", icon: "🎄", maps: "Weihnachtsmarkt Gedächtniskirche Berlin" },
        { id: "x-ice-horstdohm", title: "החלקה על הקרח: Horst-Dohm-Eisstadion", icon: "⛸️", time: "19:00",
          notes: ["היום (שני) פתוח רק בערב: 19:00–22:00 (לפי גוגל מפות)", "Fritz-Wildung-Str. 9, וילמרסדורף · רחבה ענקית + טבעת החלקה של 400 מ'", "🏨 מהמלון: כ-20 דק' – U3 מתחנת Augsburger Straße (ליד המלון) ישירות עד Heidelberger Platz (5 תחנות, כ-8 דק'), ומשם כ-10 דק' הליכה · במונית כ-10 דק'", "מאזור החנויות (Warschauer Str.): רכבת טבעת S41/S42 עד Heidelberger Platz + הליכה, כ-45 דק'", "כניסה כ-4 € / מוזל 2 € + השכרת מחליקיים · כדאי להביא מזומן", "לבוא קצת לפני 19:00 – לפעמים יש תור בקופה"],
          maps: "Horst-Dohm-Eisstadion Fritz-Wildung-Straße 9 Berlin" },
        { id: "x-ice-neukolln", title: "החלקה על הקרח: Eisstadion Neukölln", icon: "⛸️", slot: "אחרי החנויות",
          notes: ["היום (לפי גוגל מפות): 15:00–18:00 ו-19:00–21:30 · סגור בין 18:00 ל-19:00", "מ-Darkstore: מ-Warschauer Str. ברכבת S41/S42 (טבעת) עד Hermannstraße ומשם הליכה, כ-30 דק'", "מגיעים קצת לפני 15:00 – יש תור להשכרת מחליקיים", "Oderstraße 182, נויקלן · כניסה 4 € / מוזל 2 €", "אין לוקרים – לבוא עם תיק קטן ולהתלבש חם"],
          maps: "Eisstadion Neukölln Oderstraße 182 Berlin" },
        { id: "d6-neotokyo", title: "חנות Neo Tokyo", icon: "🎌", notes: ["19 דק' ברכבת"], maps: "Neo Tokyo Berlin" },
        { id: "d6-modulor", title: "Modulor – חנות ענקית לחומרי ציור ויצירה", icon: "✏️",
          notes: ["2 קומות של חומרי יצירה", "במוריצפלאץ, קרויצברג (U8)", "לבדוק שעות פתיחה לפני – במקורות יש שעות שונות"], maps: "Modulor Prinzenstraße 85 Berlin" },
        { id: "d6-schwarzenberg", title: "רחוב הגרפיטי Haus Schwarzenberg", icon: "🎨",
          notes: ["14 דק' נסיעה או הליכה", "יש שם בית קפה באווירת גרפיטי"], maps: "Haus Schwarzenberg Berlin" },
        { id: "d6-avocado", title: "אוכל: Avocado Club", icon: "🥑", notes: ["ממש ליד יש מסעדת סטייקים שווה!"], maps: "Avocado Club Berlin" }
      ]
    },
    {
      date: "2026-12-08", name: "יום שלישי", title: "פארק מים טרופי", art: "palm", transport: "RE2",
      transportNote: "✅ Brandenburg-Berlin-Ticket קנוי – לשניכם, הלוך-חזור, כולל S-Bahn · תקף מ-9:00 עד 3:00 בלילה",
      tips: ["אסור להכניס אוכל מבחוץ – להכין כריך לרכבת", "לא לשכוח בגדי ים!"],
      items: [
        { id: "d7-train", title: "רכבת לפארק המים", time: "9:11", hard: true, icon: "🚆",
          notes: ["✅ כרטיס קנוי: Brandenburg-Berlin-Ticket, מחלקה 2 – יעל + נועם · 36.50 €", "9:11 – S7 מ-Zoologischer Garten (S) → החלפה ל-RE2 → 10:17 Brand Tropical Islands", "משם שאטל חינם לכניסה (פעם בשעה)", "הכרטיס תקף מ-9:00 עד 3:00 בלילה – חוזרים מתי שרוצים, בכל רכבת אזורית/S-Bahn", "⚠️ בביקורת: הכרטיס + הדרכון של יעל (על שמה)", "הכרטיס המקורי נמצא ב-DB Navigator ← Journeys"],
          maps: "Berlin Zoologischer Garten", ticket: "train" },
        { id: "d7-park", title: "Tropical Islands", icon: "🌴",
          notes: ["פתוח 8:00–23:30", "לקנות באתר כרטיס Reduce – מלווה חינם", "יש צמיד פטור מתור", "השכרת מגבות במקום"],
          maps: "Tropical Islands Krausnick", book: "https://www.tropical-islands.de", bookLabel: "🎟️ לקנות כרטיס" },
        { id: "d7-lunch", title: "ארוחת צהריים במסעדה בפארק", icon: "🍽️", notes: ["🥩 Palm Beach – הכי מומלצת: סטייקים, בשר ודגים, נוף על הים הפנימי", "🍔 Mondial Food Court – מהיר: בורגר, פיצה, סושי (11:30–22:00, ~10–20 €)", "🍜 Sawadee – בופה (בערב ~30 € לאדם) · Aroi Dee – אסייתי", "לאכול לפני 12:00 או אחרי 14:00 – פחות תורים"] }
      ]
    },
    {
      date: "2026-12-09", name: "יום רביעי", title: "חוזרים הביתה", art: "suitcase", transport: "AB",
      transportNote: "🚕 מונית מוזמנת לשדה – לא צריך כרטיס רכבת",
      items: [
        { id: "d8-breakfast", title: "ארוחת בוקר לפני הטיסה", time: "9:15", icon: "🥐",
          notes: ["בופה במלון – בערך 32 € לאדם (לבדוק בקבלה)", "או בזול: מאפייה/קפה ליד המלון", "לסיים עד 10:30"] },
        { id: "d8-checkout", title: "צ'ק-אאוט מהמלון", time: "10:30", icon: "🧳", notes: ["צ'ק-אאוט עד 12:00 – אין לחץ", "ב-10:50 למטה עם המזוודות"] },
        { id: "d8-train", title: "🚕 מונית לשדה התעופה (Booking.com)", time: "11:00", hard: true, icon: "🚕",
          notes: ["איסוף מהכניסה למלון Dorint ב-11:00 – להיות למטה עם המזוודות כמה דקות לפני", "כשעתיים לפני (בערך 9:00) יגיעו ב-SMS ובמייל פרטי הנהג/החברה", "שולם מראש: 173.82 ₪ · מספר ההזמנה במייל מ-Booking.com", "שירות לקוחות Booking.com Taxi: ‎+44 191 743 1903"],
          call: "+441917431903" },
        { id: "d8-airport", title: "מגיעים לשדה", time: "11:45", hard: true, icon: "🛫", maps: "BER Airport Terminal 1" },
        { id: "d8-flight", title: "טיסה חזור BZ271", time: "14:50", hard: true, icon: "✈️",
          notes: ["טרמינל 1", "נחיתה בנתב\"ג 20:10", "🆘 קו חירום של Max Travel: ⁦055-3321695⁩ – רק ביום הטיסה בין 1:00 ל-6:00 בבוקר (שעון ישראל)"], call: "+972553321695", flight: "back", ticket: "flightBack" }
      ]
    }
  ],
  // "מקומות ששווה לראות" – מתחילים כאן
  extras: [
        { id: "d4-bio", title: "Biosphäre Potsdam", icon: "🦋", notes: ["שעה נסיעה מהמלון"], maps: "Biosphäre Potsdam" },
        { id: "d4-dutch", title: "הרובע ההולנדי והמדרחוב", icon: "🧱", slot: "13:00–15:30",
          notes: ["רבע שעה מהביוספרה", "חלונות ראווה של בוטיקים וגלריות"], maps: "Holländisches Viertel Potsdam" },
        { id: "d4-sanssouci", title: "ארמון סנסוסי והגנים", icon: "🏰",
          notes: ["20 דק' הליכה מהרובע", "לראות באור יום"], maps: "Schloss Sanssouci Potsdam" },
        { id: "d4-blue", title: "שוק \"הזוהר הכחול\" – היום Potsdamer Weihnachtszauber", icon: "💙", slot: "מ-16:00",
          notes: ["במדרחוב Brandenburger Straße", "יש משטח החלקה וגלגל ענק!", "פתוח בשבת עד 22:00"], maps: "Potsdamer Weihnachtszauber Brandenburger Straße Potsdam" },
        { id: "d4-dutchmarket", title: "שוק חג המולד ברובע ההולנדי", icon: "🎄",
          notes: ["⚠️ שוק סינטרקלאס מתקיים השנה רק ב-12–13.12, אחרי הטיול"], maps: "Holländisches Viertel Potsdam" },
        { id: "d2-zoo", title: "גן החיות של ברלין", icon: "🐧", notes: ["7 דק' הליכה מהמלון", "בחורף פתוח 9:00–16:30"], maps: "Zoologischer Garten Berlin", book: "https://www.zoo-berlin.de", bookLabel: "🎟️ לקנות כרטיס" },
    { id: "x-spy", title: "מוזיאון הריגול", icon: "🕵️", notes: ["10 דק' הליכה מאנדרטת השואה"], maps: "Deutsches Spionagemuseum Berlin" },
    { id: "x-kadewe", title: "KaDeWe", icon: "🛍️", notes: ["12 דק' הליכה מהמלון"], maps: "KaDeWe Berlin" },
    { id: "x-icebar", title: "Ice Bar", icon: "🧊", notes: ["🔗 לשלב ביום אחד (הכל על קו U5): מוזיאון האשליות → Ice Bar (פתוח מ-15:00) → מוזיאון משחקי המחשב (פתוח עד 20:00)", "6 דק' הליכה מ-Haus Schwarzenberg"], maps: "Icebar Berlin" },
    { id: "x-illusions", title: "מוזיאון האשליות", icon: "🌀", notes: ["🔗 לשלב ביום אחד (הכל על קו U5): מוזיאון האשליות → Ice Bar (פתוח מ-15:00) → מוזיאון משחקי המחשב (פתוח עד 20:00)", "ליד Haus Schwarzenberg"], maps: "Museum of Illusions Berlin" },
    { id: "x-urbannation", title: "מוזיאון Urban Nation – אמנות רחוב", icon: "🎨", notes: ["כניסה חינם", "ה׳–א׳ 12:00–20:00 · ג׳–ד׳ 10:00–18:00 · סגור בשני", "ליד נולנדורפפלאץ והשוק הלהט\"בי", "גם הבניינים ברחוב מצוירים"], maps: "Urban Nation Museum Bülowstraße 7 Berlin" },
    { id: "x-lego", title: "חנות LEGO", icon: "🧱", notes: ["כ-7 דק' הליכה מהמלון", "ב׳–שבת 10:00–20:00 · סגור בראשון", "2–3.12 בין 15:00 ל-17:00: בונים קופסת מתנה מלגו בחנות"], maps: "LEGO Store Berlin Tauentzienstraße 8" },
    { id: "x-kpop", title: "Seoulstation – חנות קיי-פופ", icon: "💜", notes: ["ב׳–שבת 13:00–19:00 · סגור בראשון", "כ-15 דק' מהמלון באוטובוס M49 / X34", "באותו רחוב: J-Store – אנימה, מנגה וממתקים מיפן"], maps: "Seoulstation Berlin Kantstraße 103" },
    { id: "x-technik", title: "מוזיאון הטכנולוגיה", icon: "✈️", notes: ["סגור בשני", "עד גיל 18 – חינם", "כ-20 דק' מהמלון ב-U1 / U3"], maps: "Deutsches Technikmuseum Trebbiner Straße 9 Berlin" },
    { id: "x-2d", title: "2D Cafe Always Together – קפה קומיקס", icon: "✏️", notes: ["כ-5 דק' הליכה מהמלון"], maps: "2D Cafe Always Together Marburger Str. 17 Berlin" },
    { id: "x-elbenwald", title: "Elbenwald – מרצ'נדייז של פנטזיה ומשחקים", icon: "🧙", notes: ["🎁 לקנות מתנה לכפיר!", "בקניון Alexa, ליד שוק חג המולד באלכסנדרפלאץ"], maps: "Elbenwald ALEXA Grunerstraße 20 Berlin" },
    { id: "x-teufelsberg", title: "Teufelsberg – תחנת ריגול נטושה עם גרפיטי", icon: "📡", notes: ["כ-45 דק' מהמלון (S-Bahn עד Heerstraße + הליכה ביער)", "בחורף נסגר ב-16:30 – להגיע מוקדם", "פתוח גם בשני"], maps: "Teufelsberg Teufelsseechaussee 10 Berlin" },
    { id: "x-sushi", title: "Secret Garden – סושי טבעוני", icon: "🍣", notes: ["10 דק' הליכה מחומת ברלין (איסט סייד גלרי)", "ליד שוק ימי הביניים ב-RAW"], maps: "Secret Garden Vegan Sushi Warschauer Straße 33 Berlin" }
  ],
  suitcase: [
    { g: "חשמל", items: ["מטענים", "מתאם חשמל"] },
    { g: "פארק המים", items: ["בגד ים", "2 מגבות מיקרופייבר"] },
    { g: "אוכל", items: ["קופסאות אוכל לכל השבוע", "סכין", "קרש חיתוך", "ערכת תה"] },
    { g: "חורף", items: ["כובע צמר", "צעיף", "כפפות", "5 חולצות גוף מחממות", "5 מכנסי גוף מחממים", "מעיל"] },
    { g: "בגדים", items: ["4 מכנסיים", "5 חולצות", "3 סוודרים", "7 גרביים", "7 תחתונים", "שקית לבגדים מלוכלכים"] },
    { g: "רחצה", items: ["מסרק", "מברשת שיניים", "משחת שיניים"] }
  ],
  backpack: [
    { g: "אסור לשכוח", items: ["דרכון", "כרטיס ביטוח לאומי", "תרופות וויטמינים", "כסף"] },
    { g: "בדרך", items: ["בקבוקי מים נינג'ה", "אוזניות", "מטען נייד + כבל", "כרטיס סים", "תכנון טיול מודפס"] }
  ]
};
