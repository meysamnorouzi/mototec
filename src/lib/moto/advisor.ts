import { models, type MotoModel } from "./models";

/**
 * The buying advisor: a bank of questions whose options either rule bikes out (filter)
 * or rank them (score). After every answer the engine asks the question that best splits
 * the bikes still in the running, skips questions that can no longer change anything,
 * and stops as soon as a confident shortlist is left.
 */

export type Answers = Record<string, string>;

export type Option = {
  id: string;
  label: string;
  hint?: string;
  /** Bikes that do not pass are out. */
  filter?: (m: MotoModel) => boolean;
  /** 0–1: how well a bike fits this answer. */
  score?: (m: MotoModel) => number;
  weight?: number;
  /** Shown under "why this bike" when the score is high. */
  reason?: string;
  /** Shown as a trade-off when the score is low. */
  against?: string;
  /** For near misses: what to change so the bike fits. */
  relax?: string;
};

export type Question = {
  id: string;
  /** Short name for summaries. */
  short: string;
  title: string;
  subtitle?: string;
  options: Option[];
  /** Asked first, in this order, regardless of information gain. */
  order?: number;
  /** Bias for questions that only rank (they never shrink the list). */
  base?: number;
  when?: (answers: Answers) => boolean;
};

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const economy = (m: MotoModel) => (m.segment === "electric" ? 1 : clamp(1 - (m.fuelL100 - 2) / 3));

const budgets = [
  { id: "b1", label: "تا ۳۰۰ میلیون", min: 0, max: 300 },
  { id: "b2", label: "۳۰۰ تا ۶۰۰ میلیون", min: 300, max: 600 },
  { id: "b3", label: "۶۰۰ میلیون تا ۱٫۲ میلیارد", min: 600, max: 1250 },
  { id: "b4", label: "۱٫۲ تا ۲ میلیارد", min: 1200, max: 2000 },
  { id: "b5", label: "۲ تا ۴ میلیارد", min: 2000, max: 4000 },
  { id: "b6", label: "بیشتر از ۴ میلیارد", min: 4000, max: Infinity },
];

export const questions: Question[] = [
  {
    id: "use",
    short: "کاربری",
    title: "موتور را بیشتر برای چه می‌خواهی؟",
    subtitle: "بقیه سؤال‌ها از همین‌جا شکل می‌گیرند.",
    order: 0,
    options: [
      {
        id: "city",
        label: "رفت‌وآمد شهری",
        hint: "محل کار، دانشگاه، خرید",
        score: (m) =>
          ({ scooter: 1, electric: 0.95, commuter: 0.85, naked: 0.6, cruiser: 0.35, adventure: 0.4, sport: 0.3 })[m.segment],
        weight: 2,
        reason: "برای ترافیک و رفت‌وآمد روزانه ساخته شده",
        against: "برای ترافیک شهری بهترین انتخاب نیست",
      },
      {
        id: "work",
        label: "کار و پیک",
        hint: "روزی چند ساعت روی موتور",
        score: (m) =>
          ({ commuter: 1, scooter: 0.8, electric: 0.65, naked: 0.45, adventure: 0.4, cruiser: 0.15, sport: 0.1 })[m.segment] * 0.55 +
          ((m.parts + m.reliability) / 10) * 0.45,
        weight: 2,
        reason: "قطعه ارزان و دوام برای کار هرروزه",
        against: "هزینه نگهداری برای کار روزانه بالاست",
      },
      {
        id: "touring",
        label: "سفر و جاده",
        hint: "بین‌شهری، آخر هفته‌ها",
        filter: (m) => m.segment !== "electric" && m.cc >= 150,
        score: (m) =>
          clamp(
            ({ adventure: 1, cruiser: 0.8, naked: 0.65, sport: 0.55, scooter: 0.5, commuter: 0.3, electric: 0 })[m.segment] * 0.6 +
              clamp(m.tankL / 16) * 0.2 +
              clamp(m.hp / 30) * 0.2,
          ),
        weight: 2,
        reason: "باک و قدرت کافی برای جاده",
        relax: "اگر سفر فقط گاه‌به‌گاه است، این هم جواب می‌دهد",
      },
      {
        id: "thrill",
        label: "هیجان و سرعت",
        hint: "شتاب، پیچ، لذت رانندگی",
        filter: (m) => m.segment !== "electric" && m.cc >= 150,
        score: (m) => clamp(m.hp / 40) * 0.6 + (m.segment === "sport" || m.segment === "naked" ? 0.4 : 0.1),
        weight: 2,
        reason: "شتاب و هندلینگ هیجان‌انگیز",
        against: "برای هیجان کم‌قدرت است",
        relax: "اگر هیجان اولویت اول نیست",
      },
      {
        id: "offroad",
        label: "خاکی و طبیعت",
        hint: "روستا، کوه، جاده خاکی",
        filter: (m) => m.segment === "adventure",
        score: () => 1,
        weight: 1,
        reason: "تعلیق بلند و لاستیک مناسب خاکی",
        relax: "اگر خاکی فقط گاه‌به‌گاه است",
      },
      {
        id: "style",
        label: "استایل و دیده‌شدن",
        hint: "ظاهر برایم مهم است",
        score: (m) => m.style / 5,
        weight: 2,
        reason: "طراحی‌اش در خیابان دیده می‌شود",
        against: "ظاهرش معمولی است",
      },
    ],
  },
  {
    id: "budget",
    short: "بودجه",
    title: "بودجه‌ات حدوداً چقدر است؟",
    subtitle: `قیمت‌ها تقریبی و از گزارش‌های بازار هستند.`,
    order: 1,
    options: budgets.map((band) => ({
      id: band.id,
      label: band.label,
      filter: (m: MotoModel) => m.priceMin <= band.max,
      // A bike far below the budget still fits, but one that uses the budget well fits better.
      score: (m: MotoModel) => (band.min === 0 || m.priceMin >= band.min * 0.7 ? 1 : 0.6),
      weight: 1,
      relax: "کمی بودجه را بالاتر ببر",
    })),
  },
  {
    id: "experience",
    short: "تجربه",
    title: "چقدر موتورسواری کرده‌ای؟",
    base: 0.05,
    options: [
      {
        id: "first",
        label: "اولین موتورم است",
        filter: (m) => m.hp <= 30,
        score: (m) => m.beginner / 5,
        weight: 1.5,
        reason: "رام و بخشنده برای شروع",
        against: "برای شروع کمی سخت‌گیر است",
        relax: "اگر کمی تجربه داری، این هم گزینه است",
      },
      {
        id: "some",
        label: "کمی تجربه دارم",
        filter: (m) => m.hp <= 46,
        score: (m) => (m.beginner >= 3 ? 1 : 0.6),
      },
      {
        id: "pro",
        label: "سال‌هاست موتورسوارم",
        score: (m) => 0.5 + clamp(m.hp / 35) * 0.5,
        reason: "قدرت کافی برای موتورسوار باتجربه",
      },
    ],
  },
  {
    id: "power",
    short: "سوخت",
    title: "بنزینی یا برقی؟",
    subtitle: "موتور برقی هم پلاک و گواهینامه موتور می‌خواهد.",
    base: 0.1,
    when: (a) => a.use === "city" || a.use === "work" || a.use === "style",
    options: [
      { id: "fuel", label: "بنزینی", filter: (m) => m.segment !== "electric", relax: "برقی را هم در نظر بگیر" },
      {
        id: "electric",
        label: "برقی",
        hint: "بی‌صدا، بدون روغن و بنزین",
        filter: (m) => m.segment === "electric",
        reason: "بدون بنزین و روغن؛ هزینه هر کیلومتر تقریباً صفر",
        score: () => 1,
        relax: "بنزینی را هم در نظر بگیر",
      },
      { id: "any", label: "فرقی نمی‌کند" },
    ],
  },
  {
    id: "transmission",
    short: "گیربکس",
    title: "دنده‌ای یا اتومات؟",
    when: (a) => a.use !== "offroad",
    options: [
      { id: "manual", label: "دنده‌ای", hint: "کنترل بیشتر", filter: (m) => m.transmission === "manual", relax: "اتومات را هم ببین" },
      {
        id: "auto",
        label: "اتومات",
        hint: "بدون کلاچ و دنده",
        filter: (m) => m.transmission === "auto",
        reason: "اتومات؛ بدون کلاچ در ترافیک",
        score: () => 1,
        relax: "دنده‌ای را هم ببین",
      },
      { id: "any", label: "فرقی نمی‌کند" },
    ],
  },
  {
    id: "distance",
    short: "مسافت روزانه",
    title: "روزی چند کیلومتر می‌رانی؟",
    when: (a) => a.use !== "touring" && a.use !== "offroad",
    options: [
      { id: "short", label: "کمتر از ۲۰ کیلومتر", score: (m) => (m.segment === "electric" ? 1 : 0.8) },
      {
        id: "mid",
        label: "۲۰ تا ۶۰ کیلومتر",
        filter: (m) => m.segment !== "electric" || (m.rangeKm ?? 0) >= 70,
        score: economy,
        reason: "کم‌مصرف برای رفت‌وآمد روزانه",
        relax: "مسافت روزانه را کمتر بگیر",
      },
      {
        id: "long",
        label: "بیشتر از ۶۰ کیلومتر",
        filter: (m) => m.segment !== "electric",
        score: (m) => economy(m) * 0.4 + (m.comfort2up / 5) * 0.3 + clamp(m.tankL / 14) * 0.3,
        weight: 1.5,
        reason: "باک و مصرف مناسب برای مسافت زیاد",
        relax: "برای مسافت زیاد، برقی جواب نمی‌دهد",
      },
    ],
  },
  {
    id: "road",
    short: "مسیر",
    title: "مسیرت بیشتر کجاست؟",
    when: (a) => a.use !== "touring" && a.use !== "offroad",
    options: [
      {
        id: "city",
        label: "فقط داخل شهر",
        score: (m) => clamp(1 - (m.weightKg - 90) / 110),
        reason: "سبک و چابک لای ترافیک",
        against: "در ترافیک سنگین است",
      },
      {
        id: "mixed",
        label: "شهر و گاهی بزرگراه",
        filter: (m) => m.topSpeed >= 90,
        score: (m) => clamp(m.topSpeed / 120),
        relax: "بزرگراه را از مسیرت حذف کن",
      },
      {
        id: "highway",
        label: "زیاد بزرگراه و جاده",
        filter: (m) => m.topSpeed >= 110 && m.cc >= 150,
        score: (m) => clamp(m.hp / 25),
        weight: 1.5,
        reason: "در بزرگراه نفس کم نمی‌آورد",
        relax: "بزرگراه کمتر",
      },
    ],
  },
  {
    id: "passenger",
    short: "ترک‌نشین",
    title: "معمولاً با کسی سوار می‌شوی یا بار داری؟",
    options: [
      { id: "solo", label: "بیشتر تنها" },
      {
        id: "duo",
        label: "زیاد با ترک‌نشین",
        filter: (m) => m.comfort2up >= 3 && m.cc >= 100,
        score: (m) => m.comfort2up / 5,
        weight: 1.5,
        reason: "ترک‌نشین هم راحت است",
        against: "ترک‌نشین راحت نیست",
        relax: "ترک‌نشین کمتر",
      },
      {
        id: "cargo",
        label: "بار و جعبه",
        score: (m) => (m.segment === "commuter" || m.segment === "scooter" ? 1 : 0.4),
        reason: "جای بار و باکس پشت دارد",
        against: "برای بار ساخته نشده",
      },
    ],
  },
  {
    id: "height",
    short: "قد",
    title: "قدت حدوداً چقدر است؟",
    subtitle: "برای اینکه پا راحت به زمین برسد.",
    base: 0.04,
    options: [
      {
        id: "short",
        label: "کمتر از ۱۶۵",
        filter: (m) => m.seatMm <= 805,
        score: (m) => clamp(1 - (m.seatMm - 690) / 140),
        reason: "زین پایین؛ پا راحت به زمین می‌رسد",
        against: "زین برای قد شما کمی بلند است",
        relax: "زین بلندتر را با کفی یا پایین‌آوردن تعلیق می‌شود حل کرد",
      },
      { id: "mid", label: "۱۶۵ تا ۱۸۰", score: (m) => (m.seatMm <= 830 ? 1 : 0.6) },
      {
        id: "tall",
        label: "بیشتر از ۱۸۰",
        score: (m) => (m.cc >= 150 ? 1 : 0.45),
        against: "برای قد بلند کوچک است",
      },
    ],
  },
  {
    id: "abs",
    short: "ABS",
    title: "ترمز ABS برایت ضروری است؟",
    subtitle: "در ترمز ناگهانی و جاده خیس، چرخ قفل نمی‌کند.",
    options: [
      { id: "must", label: "حتماً", filter: (m) => m.abs, reason: "ترمز ABS دارد", score: () => 1, relax: "بدون ABS هم ببین" },
      { id: "nice", label: "باشد بهتر است", score: (m) => (m.abs ? 1 : 0.5), reason: "ترمز ABS دارد" },
      { id: "no", label: "مهم نیست" },
    ],
  },
  {
    id: "priority",
    short: "اولویت",
    title: "از همه مهم‌تر برایت کدام است؟",
    subtitle: "رتبه‌بندی آخر بر همین اساس است.",
    base: 0.22,
    options: [
      {
        id: "cheap",
        label: "هزینه نگهداری کم",
        score: (m) => ((m.parts + m.service) / 10) * 0.7 + economy(m) * 0.3,
        weight: 2,
        reason: "قطعه ارزان و همه‌جا پیدا می‌شود",
        against: "قطعاتش گران یا دیریاب است",
      },
      {
        id: "resale",
        label: "فروش دوباره راحت",
        score: (m) => m.resale / 5,
        weight: 2,
        reason: "در بازار دست‌دوم خریدار دارد",
        against: "در بازار دست‌دوم افت قیمت دارد",
      },
      {
        id: "reliable",
        label: "کم‌دردسر بودن",
        score: (m) => m.reliability / 5,
        weight: 2,
        reason: "کیفیت ساخت و دوام بالا",
        against: "دوامش متوسط است",
      },
      {
        id: "performance",
        label: "قدرت و شتاب",
        score: (m) => clamp(m.hp / 35),
        weight: 2,
        reason: "قدرت بیشتر از هم‌قیمت‌ها",
        against: "قدرتش متوسط است",
      },
      {
        id: "looks",
        label: "ظاهر",
        score: (m) => m.style / 5,
        weight: 2,
        reason: "ظاهرش چشم‌گیر است",
      },
    ],
  },
];

const byId = new Map(questions.map((question) => [question.id, question]));

export function getQuestion(id: string) {
  return byId.get(id) ?? null;
}

function chosen(answers: Answers) {
  return Object.entries(answers)
    .map(([questionId, optionId]) => {
      const question = byId.get(questionId);
      const option = question?.options.find((item) => item.id === optionId);
      return question && option ? { question, option } : null;
    })
    .filter((item): item is { question: Question; option: Option } => item !== null);
}

export function candidates(answers: Answers, pool: MotoModel[] = models) {
  const picks = chosen(answers);
  return pool.filter((model) => picks.every(({ option }) => !option.filter || option.filter(model)));
}

/** How many bikes would be left if this option were picked now. */
export function optionCount(question: Question, option: Option, answers: Answers) {
  const rest = { ...answers };
  delete rest[question.id];
  const pool = candidates(rest);
  return option.filter ? pool.filter(option.filter).length : pool.length;
}

function softScore(model: MotoModel, answers: Answers) {
  let total = 0;
  let weights = 0;
  for (const { option } of chosen(answers)) {
    if (!option.score) continue;
    const weight = option.weight ?? 1;
    total += option.score(model) * weight;
    weights += weight;
  }
  const quality = (model.reliability + model.parts + model.resale) / 15;
  return weights === 0 ? quality : (total / weights) * 0.88 + quality * 0.12;
}

function spread(values: number[]) {
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
}

/** How useful a question is right now: how much it would shrink or reorder the list. */
export function questionGain(question: Question, answers: Answers) {
  const pool = candidates(answers);
  if (pool.length === 0) return 0;

  const sizes = question.options
    .map((option) => (option.filter ? pool.filter(option.filter).length : pool.length))
    .filter((size) => size > 0);
  const filterGain = sizes.length === 0 ? 0 : 1 - sizes.reduce((sum, size) => sum + size, 0) / sizes.length / pool.length;

  const scored = question.options.filter((option) => option.score);
  const scoreGain =
    scored.length === 0 ? 0 : scored.reduce((sum, option) => sum + spread(pool.map((m) => option.score!(m))), 0) / scored.length;

  return filterGain + scoreGain * 0.8 + (question.base ?? 0);
}

const MAX_QUESTIONS = 10;

export function nextQuestion(answers: Answers): Question | null {
  const answered = Object.keys(answers).length;
  const pool = candidates(answers);

  const ordered = questions
    .filter((question) => question.order !== undefined && !(question.id in answers))
    .sort((a, b) => a.order! - b.order!);
  if (ordered[0]) return ordered[0];

  if (pool.length === 0 || answered >= MAX_QUESTIONS) return null;
  if (pool.length <= 1 && answered >= 3) return null;
  if (pool.length <= 3 && answered >= 4 && "priority" in answers) return null;

  let best: Question | null = null;
  let bestGain = 0.08;
  for (const question of questions) {
    if (question.id in answers) continue;
    if (question.when && !question.when(answers)) continue;
    const gain = questionGain(question, answers);
    if (gain > bestGain) {
      best = question;
      bestGain = gain;
    }
  }
  return best;
}

/** Questions still worth asking, for the progress arc. */
export function remainingEstimate(answers: Answers) {
  let count = 0;
  let trial = { ...answers };
  for (let i = 0; i < MAX_QUESTIONS; i += 1) {
    const question = nextQuestion(trial);
    if (!question) break;
    count += 1;
    // Assume the answer that keeps the most bikes, so the estimate never runs short.
    const widest = [...question.options].sort(
      (a, b) => optionCount(question, b, trial) - optionCount(question, a, trial),
    )[0]!;
    trial = { ...trial, [question.id]: widest.id };
  }
  return count;
}

export type Ranked = {
  model: MotoModel;
  match: number;
  reasons: string[];
  tradeoffs: string[];
};

export type NearMiss = {
  model: MotoModel;
  relax: string;
  question: string;
};

export function rank(answers: Answers, pool: MotoModel[] = candidates(answers)): Ranked[] {
  const picks = chosen(answers);
  return pool
    .map((model) => {
      const score = softScore(model, answers);
      const reasons: string[] = [];
      const tradeoffs: string[] = [];
      for (const { option } of picks) {
        if (!option.score) continue;
        const value = option.score(model);
        if (value >= 0.75 && option.reason) reasons.push(option.reason);
        if (value <= 0.4 && option.against) tradeoffs.push(option.against);
      }
      return {
        model,
        match: Math.round(52 + score * 47),
        reasons: unique([...reasons, ...model.highlights]).slice(0, 4),
        tradeoffs: unique([...tradeoffs, ...model.drawbacks]).slice(0, 3),
      };
    })
    .sort((a, b) => b.match - a.match || b.model.reliability - a.model.reliability);
}

/** Bikes that fail exactly one answer: show them with what would let them in. */
export function nearMisses(answers: Answers, limit = 3): NearMiss[] {
  const picks = chosen(answers);
  const misses: { model: MotoModel; relax: string; question: string; score: number }[] = [];
  for (const model of models) {
    const failed = picks.filter(({ option }) => option.filter && !option.filter(model));
    if (failed.length !== 1) continue;
    const { question, option } = failed[0]!;
    misses.push({
      model,
      relax: option.relax ?? `«${question.short}» را آزادتر بگیر`,
      question: question.short,
      score: softScore(model, answers),
    });
  }
  return misses
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ model, relax, question }) => ({ model, relax, question }));
}

export function summary(answers: Answers) {
  return chosen(answers).map(({ question, option }) => ({ question: question.short, answer: option.label, id: question.id }));
}

export function encodeAnswers(answers: Answers) {
  return Object.entries(answers)
    .map(([key, value]) => `${key}:${value}`)
    .join(",");
}

export function decodeAnswers(value: string | null): Answers {
  if (!value) return {};
  const answers: Answers = {};
  for (const pair of value.split(",")) {
    const [key, option] = pair.split(":");
    const question = key ? byId.get(key) : undefined;
    if (question && option && question.options.some((item) => item.id === option)) answers[key!] = option;
  }
  return answers;
}

function unique(items: string[]) {
  return [...new Set(items)];
}
