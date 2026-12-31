import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Users,
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  Pencil,
  Sun,
  CalendarCheck,
  Clock,
  Coins,
  Download,
  X,
  Headphones,
  FileText,
  RotateCcw,
  GraduationCap,
  Settings,
  Home,
  ChevronDown,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/source-serif-4/index.css";
import "@fontsource-variable/noto-sans-arabic/index.css";
import photo from "./classroom.webp";
import "./style.css";
type Course = {
  id: string;
  min: number;
  max: number;
  day: number;
  time: number;
  cap: number;
  teacher: string;
};
type Kid = { name: string; group: string; wait: boolean; other?: boolean };
type Lesson = {
  title: string;
  summary: string;
  work: string;
  file?: string;
  filename?: string;
};
type Store = {
  courses: Course[];
  kids: Kid[];
  marks: Record<string, string>;
  lessons: Record<string, Lesson>;
  drafts: Record<string, Lesson>;
};
const initial: Store = {
  courses: ["A", "B", "C"].map((id, i) => ({
    id,
    min: 6 + i * 3,
    max: [8, 11, 17][i],
    day: i === 2 ? 1 : 0,
    time: [9, 11, 10][i],
    cap: [10, 8, 2][i],
    teacher: ["Salma", "Amal", "Nour"][i],
  })),
  kids: ["Lina", "Youssef", "Sara", "Adam", "Maya", "Omar"].map((name, i) => ({
    name,
    group: "ABABCC"[i],
    other: i > 1,
    wait: false,
  })),
  marks: { A0Lina: "0", A1Lina: "2", B0Youssef: "0", B1Youssef: "0" },
  lessons: {},
  drafts: {},
};
const key = "crowns-review-1";
function read(): Store {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || initial;
  } catch {
    return initial;
  }
}
function Logo() {
  return (
    <a className="logo" href="#home">
      <svg
        viewBox="0 0 90 65"
        width="76"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden="true"
      >
        <path d="M25 31 18 10 35 21 45 5 55 21 72 10 65 31M45 56Q30 37 8 41L3 56Q23 51 40 60H50Q67 51 87 56L82 41Q60 37 45 56ZM45 55Q40 30 15 33L12 41M45 55Q50 30 75 33L78 41" />
        {[
          [18, 10],
          [45, 5],
          [72, 10],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />
        ))}
      </svg>
      <span>
        Teejan Al Nour<small>MONTRÉAL</small>
      </span>
    </a>
  );
}
function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  let el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    el.current?.showModal();
  }, []);
  return (
    <dialog ref={el} onCancel={close} aria-labelledby="dialog-title">
      <button
        className="icon close"
        aria-label="Fermer / Close / إغلاق"
        onClick={close}
      >
        <X />
      </button>
      {children}
    </dialog>
  );
}
function App() {
  const [db, set] = useState(read),
    [lang, L] = useState(0),
    [page, P] = useState(location.hash.slice(1) || "home"),
    [modal, M] = useState(""),
    [child, C] = useState("Lina"),
    [tab, T] = useState(0),
    [group, G] = useState("A"),
    [week, W] = useState(0),
    [age, A] = useState(0),
    [day, D] = useState(-1),
    [note, N] = useState(""),
    [choice, Q] = useState(""),
    [editing, E] = useState<Lesson>(),
    [mode, B] = useState(0);
  const t = (fr: string, en: string, ar: string) => [fr, en, ar][lang],
    { courses, kids, marks, lessons, drafts } = db;
  const family = kids.filter((k) => !k.other),
    kid = family.find((k) => k.name === child) || family[0],
    parent = page === "family",
    staff = page === "teacher",
    admin = page === "admin",
    home = !parent && !staff && !admin;
  const course =
      courses.find((c) => c.id === (parent ? kid.group : group)) || courses[0],
    roster = (c: Course) => kids.filter((k) => k.group === c.id && !k.wait),
    full = (c: Course) => roster(c).length >= c.cap;
  const groupLabel = (c: Course) => t("Groupe ", "Group ", "المجموعة ") + c.id,
    days = [t("Samedi", "Saturday", "السبت"), t("Dimanche", "Sunday", "الأحد")],
    time = (c: Course) => days[c.day] + " · " + c.time + t(" h", ":00", ":00"),
    ages = (c: Course) => c.min + "–" + c.max + t(" ans", " years", " سنة");
  const date = (i: number) =>
    new Intl.DateTimeFormat(["fr-CA", "en-CA", "ar"][lang], {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(2027, 0, 16 + course.day - i * 7));
  const title = t("Espace famille", "Family portal", "مساحة العائلة"),
    reg = t("S’inscrire", "Register", "التسجيل"),
    wait = t("Liste d’attente", "Waitlist", "قائمة الانتظار"),
    enrolled = t("Inscription confirmée", "Enrollment confirmed", "تم التسجيل"),
    save = t("Enregistrer", "Save", "حفظ"),
    demo = t(
      "Démo · données fictives",
      "Demo · fictional data",
      "عرض تجريبي · بيانات وهمية",
    ),
    groupName = groupLabel(course);
  const tabs = [
      t("Leçons", "Lessons", "الدروس"),
      t("Présences", "Attendance", "الحضور"),
      t("Horaire", "Schedule", "الجدول"),
      t("Paiements", "Payments", "المدفوعات"),
    ],
    status = [
      t("Présent", "Present", "حاضر"),
      t("Absent", "Absent", "غائب"),
      t("En retard", "Late", "متأخر"),
      t("Excusé", "Excused", "بعذر"),
    ],
    routes = ["home", "family", "teacher", "admin"],
    nav = [
      t("Accueil", "Home", "الرئيسية"),
      title,
      t("Enseignant", "Teacher", "المعلم"),
      t("Administration", "Admin", "الإدارة"),
    ];
  const id = course.id + week,
    base = (week + (groupName.endsWith("A") ? 0 : 1)) % 2 === 0;
  const story = base
    ? t(
        "Le vent emporte une graine. Elle tombe dans un jardin. Après la pluie, une petite fleur apparaît.",
        "The wind carries a seed. It falls in a garden. After the rain, a little flower appears.",
        "حملت الريح بذرة. سقطت في حديقة. بعد المطر ظهرت زهرة صغيرة.",
      )
    : t(
        "La lune se lève. Une chouette quitte son arbre. Elle traverse la forêt en silence.",
        "The moon rises. An owl leaves its tree. It crosses the forest in silence.",
        "طلع القمر. غادرت بومة شجرتها وعبرت الغابة بصمت.",
      );
  const task = t(
    "Dessine les trois étapes de l’histoire. Écris une phrase sous chaque dessin.",
    "Draw three scenes in order. Write a sentence beneath each one.",
    "ارسم مراحل القصة الثلاث واكتب جملة تحت كل رسم.",
  );
  const sample = {
    title: base
      ? t("Lecture et compréhension", "Reading comprehension", "القراءة والفهم")
      : t("Les mots de la nuit", "Words of the night", "كلمات الليل"),
    summary: base
      ? t(
          "Nous avons lu une histoire et remis les événements dans l’ordre.",
          "We read a story and put the events in order.",
          "قرأنا قصة ورتّبنا الأحداث.",
        )
      : t(
          "Nous avons identifié les noms et les verbes du récit.",
          "We found the nouns and verbs in the story.",
          "حددنا الأسماء والأفعال في القصة.",
        ),
    work: t(
      "Relire l’histoire et compléter la fiche d’exercices.",
      "Read the story again and complete the worksheet.",
      "أعد قراءة القصة وأكمل ورقة العمل.",
    ),
  };
  const lesson: Lesson = lessons[id] || sample;
  const update = (data: Partial<Store>, msg = save) => {
    const next = { ...db, ...data };
    try {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      N(msg);
      return true;
    } catch {
      N(
        t(
          "Stockage plein ou indisponible.",
          "Storage full or unavailable.",
          "التخزين غير متاح.",
        ),
      );
      return false;
    }
  };
  useEffect(() => {
    let change = () => {
      P(location.hash.slice(1) || "home");
      W(0);
      T(0);
      M("");
      E(undefined);
      window.speechSynthesis?.cancel();
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.documentElement.lang = ["fr", "en", "ar"][lang];
    document.documentElement.dir = lang === 2 ? "rtl" : "ltr";
  }, [lang]);
  useEffect(() => {
    let timer = setTimeout(() => N(""), 3200);
    return () => clearTimeout(timer);
  }, [note]);
  const seen = courses.filter(
    (c) =>
      (!age || (age >= c.min && age <= c.max)) && (day < 0 || day === c.day),
  );
  const switchKid = (name: string) => {
    C(name);
    W(0);
    window.speechSynthesis?.cancel();
  };
  const icon = [BookOpen, Pencil, Sun],
    history = (
      <select
        aria-label={t("Historique", "History", "السجل")}
        value={week}
        onChange={(e) => {
          W(+e.target.value);
          E(undefined);
          window.speechSynthesis?.cancel();
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <option key={i} value={i}>
            {date(i)}
          </option>
        ))}
      </select>
    );
  const pickGroup = (
    <select
      aria-label={t("Classe", "Class", "الصف")}
      value={group}
      onChange={(e) => {
        G(e.target.value);
        E(undefined);
        W(0);
      }}
    >
      {courses.map((c) => (
        <option key={c.id} value={c.id}>
          {groupLabel(c)} · {c.teacher}
        </option>
      ))}
    </select>
  );
  const enroll = (c: Course) => {
    G(c.id);
    Q("");
    M("join");
  };
  return (
    <>
      <div className="preview">
        <span>{demo}</span>
        <nav>
          {routes.map((r, i) => {
            let Icon = [Home, Users, GraduationCap, Settings][i];
            return (
              <a key={r} className={page === r ? "active" : ""} href={"#" + r}>
                <Icon size={15} />
                {nav[i]}
              </a>
            );
          })}
          <button
            className="icon"
            aria-label={t("Effacer les essais", "Reset demo", "إعادة ضبط")}
            onClick={() => M("reset")}
          >
            <RotateCcw size={16} />
          </button>
        </nav>
      </div>
      <div className="wrap">
        <header>
          <Logo />
          {home ? (
            <nav>
              <button
                className="text"
                onClick={() =>
                  document.querySelector("#courses")?.scrollIntoView()
                }
              >
                {t("Cours", "Classes", "الدروس")}
                <ChevronDown size={16} />
              </button>
              <button className="text" onClick={() => M("about")}>
                {t("À propos", "About", "من نحن")}
              </button>
            </nav>
          ) : (
            <strong>{nav[routes.indexOf(page)]}</strong>
          )}
          <div className="controls">
            <div className="langs">
              {["FR", "EN", "عربي"].map((l, i) => (
                <button
                  key={l}
                  className={i === lang ? "chosen text" : "text"}
                  onClick={() => L(i)}
                >
                  {l}
                </button>
              ))}
            </div>
            <a className="btn outline" href={home ? "#family" : "#home"}>
              {home ? <Users /> : <Home />}
              {home ? title : nav[0]}
            </a>
          </div>
        </header>
        {home ? (
          <main>
            <section className="hero">
              <div>
                <h1>
                  {t(
                    "Apprendre ensemble à Montréal",
                    "Learning together in Montréal",
                    "نتعلم معاً في مونتريال",
                  )}
                </h1>
                <i />
                <p>
                  {t(
                    "Trouvez un cours qui convient à l’âge de votre enfant et à votre horaire.",
                    "Find a class that fits your child’s age and your schedule.",
                    "اختر درساً يناسب عمر طفلك وجدولك.",
                  )}
                </p>
                <button
                  onClick={() =>
                    document.querySelector("#courses")?.scrollIntoView()
                  }
                >
                  {t("Voir les cours", "View classes", "عرض الدروس")}{" "}
                  <ArrowDown />
                </button>
              </div>
              <div className="photo">
                <svg viewBox="0 0 120 120">
                  {Array.from({ length: 18 }, (_, i) => (
                    <path
                      key={i}
                      d="M60 1V23"
                      stroke="currentColor"
                      transform={"rotate(" + i * 20 + " 60 60)"}
                    />
                  ))}
                </svg>
                <img src={photo} alt="" />
              </div>
            </section>
            <section id="courses">
              <div className="bar">
                <div>
                  <h2>
                    {t("Horaire des cours", "Class schedule", "جدول الدروس")}
                  </h2>
                  {t("Hiver 2027", "Winter 2027", "شتاء ٢٠٢٧")} · Montréal
                </div>
                <div className="filters">
                  <select
                    aria-label={t("Âge", "Age", "العمر")}
                    value={age}
                    onChange={(e) => A(+e.target.value)}
                  >
                    <option value="0">
                      {t("Tous les âges", "All ages", "كل الأعمار")}
                    </option>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i} value={6 + i}>
                        {6 + i} {t("ans", "years", "سنة")}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("Jour", "Day", "اليوم")}
                    value={day}
                    onChange={(e) => D(+e.target.value)}
                  >
                    <option value="-1">
                      {t("Tous les jours", "All days", "كل الأيام")}
                    </option>
                    {days.map((d, i) => (
                      <option key={i} value={i}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <button
                    className="link"
                    onClick={() => {
                      A(0);
                      D(-1);
                    }}
                  >
                    {t("Réinitialiser", "Reset", "مسح")}
                  </button>
                </div>
              </div>
              {!seen.length && (
                <p role="status">
                  {t(
                    "Aucun cours. Essayez un autre jour.",
                    "No matches. Try a different day.",
                    "لا توجد نتائج. اختر يوماً آخر.",
                  )}
                </p>
              )}
              {seen.map((c, i) => {
                let Icon = icon[courses.indexOf(c) % 3];
                return (
                  <div className="row course" key={c.id}>
                    <strong>
                      <b className="seal">
                        <Icon />
                      </b>
                      {groupLabel(c)}
                    </strong>
                    <span>{ages(c)}</span>
                    <span>{time(c)}</span>
                    <small>
                      •{" "}
                      {full(c)
                        ? t("Complet", "Full", "مكتمل")
                        : t("Places disponibles", "Available", "متاح")}
                    </small>
                    <button
                      className={full(c) ? "outline" : ""}
                      onClick={() => enroll(c)}
                    >
                      {full(c) ? (
                        wait
                      ) : (
                        <>
                          {reg} <ArrowRight size={18} />
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </section>
          </main>
        ) : parent ? (
          <main className="portal">
            <aside>
              <h2>{t("Mes enfants", "My children", "أطفالي")}</h2>
              <div className="kids">
                {family.map((k) => (
                  <button
                    key={k.name}
                    className={kid === k ? "" : "outline"}
                    onClick={() => switchKid(k.name)}
                    aria-pressed={kid === k}
                  >
                    <b className="seal">{k.name[0]}</b>
                    <span>
                      {k.name}
                      <small>
                        {k.wait
                          ? wait
                          : groupLabel(courses.find((c) => c.id === k.group)!)}
                      </small>
                    </span>
                    {kid === k ? <Check /> : <ChevronRight />}
                  </button>
                ))}
              </div>
              <div className="tabs">
                {tabs.map((x, i) => {
                  let Icon = [BookOpen, CalendarCheck, Clock, Coins][i];
                  return (
                    <button
                      key={i}
                      className={tab === i ? "selected text" : "text"}
                      onClick={() => {
                        T(i);
                        window.speechSynthesis?.cancel();
                      }}
                    >
                      <Icon />
                      {x}
                    </button>
                  );
                })}
              </div>
            </aside>
            <article>
              <div className="bar">
                <h2>
                  {tab === 0
                    ? t(
                        /^[AEIOU]/.test(kid.name)
                          ? "Les leçons d’"
                          : "Les leçons de ",
                        "Lessons for ",
                        "دروس ",
                      )
                    : tabs[tab] + " · "}
                  {kid.name}
                </h2>
                {!tab && !kid.wait && history}
              </div>
              {kid.wait ? (
                <p>
                  {wait} · {groupName} · {time(course)}
                </p>
              ) : tab === 0 ? (
                <>
                  <p>
                    {groupName} · {course.teacher}
                  </p>
                  <h3>{lesson.title}</h3>
                  <p>{lesson.summary}</p>
                  <h3>
                    {t("Matériel du cours", "Lesson materials", "مواد الدرس")}
                  </h3>
                  {lessons[id] ? (
                    lesson.file ? (
                      <a
                        className="btn outline"
                        download={lesson.filename}
                        href={lesson.file}
                      >
                        <Download />
                        {lesson.filename}
                      </a>
                    ) : (
                      <p>
                        {t(
                          "Aucun fichier joint.",
                          "No attachments.",
                          "لا توجد مرفقات.",
                        )}
                      </p>
                    )
                  ) : (
                    [
                      t("Histoire à lire", "Short story", "القصة"),
                      t("Fiche d’exercices", "Worksheet", "ورقة العمل"),
                      t("Lecture audio", "Read aloud", "قراءة صوتية"),
                    ].map((s, i) => {
                      let Icon = [BookOpen, Pencil, Headphones][i];
                      return (
                        <div className="row material" key={i}>
                          <strong>
                            <b className="seal">
                              <Icon />
                            </b>
                            {s}
                          </strong>
                          <button onClick={() => M("read" + i)}>
                            {i === 2
                              ? t("Écouter", "Listen", "استمع")
                              : t("Ouvrir", "Open", "فتح")}{" "}
                            <ArrowRight size={16} />
                          </button>
                          {i !== 2 && (
                            <a
                              className="icon"
                              aria-label={"Download " + s}
                              download={s + ".txt"}
                              href={
                                "data:text/plain;charset=utf-8," +
                                encodeURIComponent(i ? task : story)
                              }
                            >
                              <Download />
                            </a>
                          )}
                        </div>
                      );
                    })
                  )}
                  {lesson.work && (
                    <section className="sage">
                      <b>
                        {t(
                          "À faire à la maison",
                          "Home practice",
                          "الواجب المنزلي",
                        )}{" "}
                        · {date(week - 1)}
                      </b>
                      <p>{lesson.work}</p>
                    </section>
                  )}
                </>
              ) : tab === 1 ? (
                [0, 1, 2, 3].map((i) => (
                  <div className="row" key={i}>
                    {date(i)}
                    <b>
                      {status[Number(marks[course.id + i + kid.name])] || "—"}
                    </b>
                  </div>
                ))
              ) : tab === 2 ? (
                <p>
                  {groupName} · {time(course)} · {course.teacher}
                </p>
              ) : (
                <p>
                  {t(
                    "Aucun paiement réel dans cette démo.",
                    "Payments are disabled in this demo.",
                    "المدفوعات غير مفعلة في العرض.",
                  )}
                </p>
              )}
            </article>
          </main>
        ) : (
          <main className="staff">
            <div className="bar">
              <h2>{staff ? nav[2] : nav[3]}</h2>
              <div className="filters">
                {pickGroup}
                {staff && history}
              </div>
            </div>
            {staff ? (
              <>
                <div className="filters">
                  {[tabs[1], tabs[0]].map((v, i) => (
                    <button
                      key={i}
                      className={mode === i ? "" : "outline"}
                      onClick={() => B(i)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                {!mode ? (
                  <>
                    <h3>
                      {groupName} · {time(course)}
                    </h3>
                    <p>
                      {
                        roster(course).filter(
                          (k) => marks[id + k.name] !== undefined,
                        ).length
                      }{" "}
                      / {roster(course).length}{" "}
                      {t("élèves marqués", "marked", "تم تسجيلهم")}
                    </p>
                    {roster(course).map((k) => (
                      <label className="row" key={k.name}>
                        <strong>{k.name}</strong>
                        <select
                          aria-label={k.name}
                          value={marks[id + k.name] ?? ""}
                          onChange={(e) =>
                            update(
                              {
                                marks: {
                                  ...marks,
                                  [id + k.name]: e.target.value,
                                },
                              },
                              t(
                                "Présence enregistrée",
                                "Attendance saved",
                                "تم الحفظ",
                              ),
                            )
                          }
                        >
                          <option value="" disabled>
                            —
                          </option>
                          {status.map((s, i) => (
                            <option key={i} value={i}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </>
                ) : (
                  <form
                    key={id}
                    onSubmit={(e) => {
                      e.preventDefault();
                      let l = editing || drafts[id] || lesson;
                      if (
                        update(
                          {
                            lessons: { ...lessons, [id]: l },
                            drafts: { ...drafts, [id]: undefined } as Record<
                              string,
                              Lesson
                            >,
                          },
                          t("Leçon publiée", "Lesson published", "تم النشر"),
                        )
                      )
                        E(undefined);
                    }}
                  >
                    <h3>
                      {groupName} · {date(week)}
                    </h3>
                    <p>
                      {drafts[id]
                        ? t("Brouillon", "Draft", "مسودة")
                        : t("Publié", "Published", "منشور")}
                    </p>
                    {(["title", "summary", "work"] as const).map((field, i) => (
                      <label key={field}>
                        {
                          [
                            t("Titre", "Title", "العنوان"),
                            t("Résumé", "Summary", "الملخص"),
                            t("Devoirs", "Home practice", "الواجب"),
                          ][i]
                        }
                        <textarea
                          rows={i ? 3 : 1}
                          required={i < 2}
                          maxLength={600}
                          value={(editing || drafts[id] || lesson)[field]}
                          onChange={(e) =>
                            E({
                              ...(editing || drafts[id] || lesson),
                              [field]: e.target.value,
                            })
                          }
                        />
                      </label>
                    ))}
                    <label>
                      {t(
                        "Fichier fictif uniquement",
                        "Sample file only",
                        "ملف تجريبي فقط",
                      )}{" "}
                      · PDF / MP3 / TXT · 1 MB
                      <input
                        type="file"
                        accept=".pdf,.mp3,.txt"
                        onChange={async (e) => {
                          let file = e.target.files?.[0];
                          if (!file) return;
                          if (
                            file.size > 1000000 ||
                            ![
                              "application/pdf",
                              "audio/mpeg",
                              "text/plain",
                            ].includes(file.type)
                          ) {
                            e.target.value = "";
                            N(
                              t(
                                "Vérifiez le format et la taille.",
                                "Check format and size.",
                                "تحقق من الحجم والنوع",
                              ),
                            );
                            return;
                          }
                          let reader = new FileReader();
                          reader.onload = () =>
                            E((old) => ({
                              ...(old || drafts[id] || lesson),
                              file: String(reader.result),
                              filename: file.name,
                            }));
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                    {(editing || drafts[id] || lesson).filename && (
                      <button
                        type="button"
                        className="link"
                        onClick={() =>
                          E({
                            ...(editing || drafts[id] || lesson),
                            file: undefined,
                            filename: undefined,
                          })
                        }
                      >
                        {(editing || drafts[id] || lesson).filename} <X />
                      </button>
                    )}
                    <div className="filters">
                      <button
                        type="button"
                        className="outline"
                        onClick={() =>
                          update(
                            {
                              drafts: {
                                ...drafts,
                                [id]: editing || drafts[id] || lesson,
                              },
                            },
                            t(
                              "Brouillon enregistré",
                              "Draft saved",
                              "تم حفظ المسودة",
                            ),
                          )
                        }
                      >
                        {t("Garder en brouillon", "Save draft", "حفظ المسودة")}
                      </button>
                      <button>
                        {t("Publier pour ", "Publish to ", "نشر إلى ")}
                        {groupName}
                      </button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <>
                <div className="bar">
                  <h3>
                    {groupName} · {roster(course).length} / {course.cap}
                  </h3>
                  <button
                    disabled={courses.length >= 26}
                    onClick={() => M("new")}
                  >
                    + {t("Créer un groupe", "New group", "مجموعة جديدة")}
                  </button>
                </div>
                <form
                  key={course.id}
                  className="filters"
                  onSubmit={(e) => {
                    e.preventDefault();
                    let data = new FormData(e.currentTarget);
                    update(
                      {
                        courses: courses.map((c) =>
                          c !== course
                            ? c
                            : {
                                ...c,
                                cap: Number(data.get("cap")),
                                teacher: String(data.get("teacher")),
                                day: Number(data.get("day")),
                                time: Number(data.get("time")),
                              },
                        ),
                      },
                      t("Groupe enregistré", "Group saved", "تم الحفظ"),
                    );
                  }}
                >
                  <label>
                    {nav[2]}
                    <select name="teacher" defaultValue={course.teacher}>
                      {["Salma", "Amal", "Nour"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Places", "Capacity", "السعة")}
                    <input
                      required
                      name="cap"
                      type="number"
                      min={Math.max(1, roster(course).length)}
                      max="40"
                      defaultValue={course.cap}
                    />
                  </label>
                  <label>
                    {tabs[2]}
                    <select name="day" defaultValue={course.day}>
                      {days.map((d, i) => (
                        <option value={i} key={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Heure", "Hour", "الوقت")}
                    <input
                      name="time"
                      required
                      type="number"
                      min="8"
                      max="18"
                      defaultValue={course.time}
                    />
                  </label>
                  <button>{save}</button>
                </form>
                <h3>{t("Inscriptions", "Registrations", "التسجيلات")}</h3>
                {kids
                  .filter((k) => k.group === course.id)
                  .map((k) => (
                    <div key={k.name} className="row">
                      <strong>{k.name}</strong>
                      {k.wait ? wait : enrolled}
                      {k.wait && !full(course) && (
                        <button
                          onClick={() =>
                            update(
                              {
                                kids: kids.map((v) =>
                                  v === k ? { ...v, wait: false } : v,
                                ),
                              },
                              enrolled,
                            )
                          }
                        >
                          {t("Admettre", "Admit", "قبول")}
                        </button>
                      )}
                    </div>
                  ))}
                {!kids.some((k) => k.group === course.id) && <p>0</p>}
              </>
            )}
          </main>
        )}
        <footer>
          Teejan Al Nour · Montréal <span>{demo}</span>
        </footer>
      </div>
      {modal && (
        <Modal
          close={() => {
            M("");
            window.speechSynthesis?.cancel();
          }}
        >
          {modal === "join" ? (
            <>
              <h3 id="dialog-title">
                {groupName} · {full(course) ? wait : reg}
              </h3>
              <p>
                {time(course)} · {ages(course)}
              </p>
              <p>
                {t(
                  "Choisissez un profil fictif. Aucun paiement.",
                  "Choose a fictional profile. No payment.",
                  "اختر ملفاً تجريبياً. لا يوجد دفع.",
                )}
              </p>
              {[
                "Aya",
                "Noah",
                "Malik",
                "Rose",
                "Ali",
                "Rami",
                "Léa",
                "Sofia",
                ...Array.from(
                  { length: 3 },
                  (_, i) => "Demo " + (kids.length + i),
                ),
              ]
                .filter((n) => !kids.some((k) => k.name === n))
                .slice(0, 3)
                .map((n) => (
                  <button
                    className={"profile " + (choice === n ? "" : "outline")}
                    key={n}
                    onClick={() => Q(n)}
                  >
                    {n} · {course.min} {t("ans", "years", "سنوات")}{" "}
                    {choice === n && <Check />}
                  </button>
                ))}
              <button
                disabled={!choice}
                onClick={() => {
                  if (
                    update(
                      {
                        kids: [
                          ...kids,
                          {
                            group: course.id,
                            name: choice,
                            wait: full(course),
                          },
                        ],
                      },
                      "",
                    )
                  ) {
                    C(choice);
                    M("done");
                  }
                }}
              >
                {full(course)
                  ? t("Rejoindre la liste", "Join waitlist", "انضم للقائمة")
                  : t(
                      "Confirmer l’inscription",
                      "Confirm registration",
                      "تأكيد التسجيل",
                    )}
              </button>
            </>
          ) : modal === "done" ? (
            <>
              <h3 id="dialog-title">{kid.wait ? wait : enrolled}</h3>
              <p>
                {child} · {groupName} · {time(course)}
              </p>
              <a className="btn" href="#family">
                {title}
                <ArrowRight />
              </a>
            </>
          ) : modal === "reset" ? (
            <>
              <h3 id="dialog-title">
                {t(
                  "Réinitialiser cette démo ?",
                  "Reset this demo?",
                  "إعادة ضبط العرض؟",
                )}
              </h3>
              <p>
                {t(
                  "Les changements locaux seront supprimés.",
                  "Local changes will be removed.",
                  "سيتم حذف التغييرات المحلية.",
                )}
              </p>
              <button
                onClick={() => {
                  localStorage.removeItem(key);
                  location.reload();
                }}
              >
                {t("Réinitialiser", "Reset", "إعادة الضبط")}
              </button>
            </>
          ) : modal === "new" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                let model =
                    courses[Number(new FormData(e.currentTarget).get("model"))],
                  letter = String.fromCharCode(65 + courses.length);
                if (
                  update(
                    { courses: [...courses, { ...model, id: letter }] },
                    groupLabel({ ...model, id: letter }),
                  )
                ) {
                  G(letter);
                  M("");
                }
              }}
            >
              <h3 id="dialog-title">
                {t("Nouveau groupe", "New group", "مجموعة جديدة")}
              </h3>
              <label>
                {t(
                  "Copier les paramètres de",
                  "Copy settings from",
                  "نسخ الإعدادات من",
                )}
                <select name="model">
                  {courses.map((c, i) => (
                    <option key={i} value={i}>
                      {groupLabel(c)} · {ages(c)}
                    </option>
                  ))}
                </select>
              </label>
              <button>{save}</button>
            </form>
          ) : modal === "about" ? (
            <>
              <h3 id="dialog-title">Teejan Al Nour</h3>
              <p>
                {t(
                  "À Montréal, retrouvez les cours de vos enfants, les leçons et les activités à faire en famille.",
                  "Explore children’s classes in Montréal, lesson materials and activities for home.",
                  "اكتشف دروس الأطفال في مونتريال والأنشطة المنزلية.",
                )}
              </p>
              <p>{demo}</p>
            </>
          ) : (
            <>
              <h3 id="dialog-title">{lesson.title}</h3>
              <p>{modal === "read1" ? task : story}</p>
              {modal === "read2" && (
                <button
                  onClick={() => {
                    if (!window.speechSynthesis) return N("Audio unavailable");
                    speechSynthesis.cancel();
                    let u = new SpeechSynthesisUtterance(story);
                    u.lang = ["fr-CA", "en-CA", "ar"][lang];
                    u.onerror = () => N("Audio unavailable");
                    speechSynthesis.speak(u);
                  }}
                >
                  <Headphones />
                  {t("Lire à voix haute", "Read aloud", "اقرأ بصوت عال")}
                </button>
              )}
            </>
          )}
          {note && <small role="status">{note}</small>}
        </Modal>
      )}
      {note && !modal && (
        <div role="status" className="toast">
          {note}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
