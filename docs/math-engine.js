/**
 * TalLeg Math Engine (0. klasse -> progressively harder 1.-3. klasse+)
 * Pure deterministic/randomized Danish math problem generator with visual scaffolding.
 */
(function (globalScope) {
  "use strict";

  const COUNT_ITEMS = [
    { emoji: "🍎", plural: "æbler" },
    { emoji: "⚽️", plural: "fodbolde" },
    { emoji: "🚗", plural: "biler" },
    { emoji: "🐶", plural: "hunde" },
    { emoji: "🐱", plural: "katte" },
    { emoji: "⭐️", plural: "stjerner" },
    { emoji: "🍦", plural: "is" },
    { emoji: "🎁", plural: "gaver" },
    { emoji: "🎈", plural: "balloner" },
    { emoji: "🧱", plural: "klodser" },
    { emoji: "🍌", plural: "bananer" },
    { emoji: "🦆", plural: "ænder" },
    { emoji: "🐸", plural: "frøer" },
    { emoji: "🌻", plural: "blomster" }
  ];

  const LEVEL_INFO = [
    { level: 1,  title: "Niveau 1",  grade: "0. klasse", desc: "Tæl 1–5 med billeder" },
    { level: 2,  title: "Niveau 2",  grade: "0. klasse", desc: "Tæl 6–10 & lille plus op til 5" },
    { level: 3,  title: "Niveau 3",  grade: "0. klasse", desc: "Plus op til 10 med prikker" },
    { level: 4,  title: "Niveau 4",  grade: "0.–1. kl.", desc: "Minus op til 10 & 10'er-venner" },
    { level: 5,  title: "Niveau 5",  grade: "1. klasse", desc: "Plus & minus op til 10 (hovedregning)" },
    { level: 6,  title: "Niveau 6",  grade: "1. klasse", desc: "Plus & minus op til 20 (uden overgang)" },
    { level: 7,  title: "Niveau 7",  grade: "1.–2. kl.", desc: "Plus & minus over 10 (ti'er-overgang)" },
    { level: 8,  title: "Niveau 8",  grade: "2. klasse", desc: "Manglende tal & hele tiere" },
    { level: 9,  title: "Niveau 9",  grade: "2. klasse", desc: "2-, 5- og 10-tabellen" },
    { level: 10, title: "Niveau 10+", grade: "2.–3. kl.", desc: "Flere tabeller & regning op til 100" }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /**
   * Builds plausible, distinct, non-negative distractors around the right answer.
   */
  function buildChoices(answer, count, options = {}) {
    const { minVal = 1, maxVal = 99, step = 1, preferred = [] } = options;
    const set = new Set([answer]);

    for (const cand of preferred) {
      if (set.size >= count) break;
      if (Number.isInteger(cand) && cand >= minVal && cand <= maxVal && cand !== answer) {
        set.add(cand);
      }
    }

    const deltas = step === 10
      ? [-10, 10, -20, 20, -30, 30, 40, -40]
      : [-1, 1, -2, 2, -3, 3, 4, -4, 5, -5, 10, -10];

    for (const d of shuffle(deltas)) {
      if (set.size >= count) break;
      const cand = answer + d;
      if (cand >= minVal && cand <= maxVal) {
        set.add(cand);
      }
    }

    // Fallback scan if still short (e.g. near boundaries)
    let offset = step;
    while (set.size < count) {
      if (answer + offset <= maxVal) set.add(answer + offset);
      if (set.size < count && answer - offset >= minVal) set.add(answer - offset);
      offset += step;
      if (offset > 200) break;
    }

    return shuffle(Array.from(set)).map((value, idx) => ({
      id: `c_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      value,
      isCorrect: value === answer,
      eliminated: false
    }));
  }

  // ---- Individual Level Generators ----

  function genLevel1() {
    // 0. klasse: Count 1-5 familiar objects
    const n = randInt(1, 5);
    const item = pick(COUNT_ITEMS);
    return {
      key: `count5:${n}:${item.emoji}`,
      kind: "count",
      level: 1,
      answer: n,
      equationParts: null,
      visual: { type: "count-emoji", count: n, emoji: item.emoji, showAlways: true },
      hintVisual: { type: "count-emoji", count: n, emoji: item.emoji, numbered: true },
      spokenText: `Hvor mange ${item.plural} er der?`,
      choices: shuffle([1, 2, 3, 4, 5]).map((value, idx) => ({
        id: `c1_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        value,
        isCorrect: value === n,
        eliminated: false
      }))
    };
  }

  function genLevel2() {
    // 0. klasse: 50% count 6-10 in a 5+5 ten-frame, 50% visual addition up to 5
    if (Math.random() < 0.5) {
      const n = randInt(6, 10);
      const item = pick(COUNT_ITEMS);
      return {
        key: `count10:${n}:${item.emoji}`,
        kind: "count",
        level: 2,
        answer: n,
        equationParts: null,
        visual: { type: "count-emoji", count: n, emoji: item.emoji, tenFrame: true, showAlways: true },
        hintVisual: { type: "count-emoji", count: n, emoji: item.emoji, tenFrame: true, numbered: true },
        spokenText: `Hvor mange ${item.plural} er der?`,
        choices: buildChoices(n, 6, { minVal: 4, maxVal: 10 })
      };
    }

    const pairs = [
      [1, 1], [1, 2], [2, 1], [2, 2], [3, 1],
      [1, 3], [3, 2], [2, 3], [4, 1], [1, 4]
    ];
    const [a, b] = pick(pairs);
    const ans = a + b;
    const item = pick(COUNT_ITEMS);
    return {
      key: `add5:${a}+${b}`,
      kind: "add",
      level: 2,
      answer: ans,
      equationParts: [String(a), "+", String(b), "=", "?"],
      visual: { type: "add-emoji", a, b, emoji: item.emoji, showAlways: true },
      hintVisual: { type: "add-emoji", a, b, emoji: item.emoji, numbered: true },
      spokenText: `Hvad er ${a} plus ${b}?`,
      choices: buildChoices(ans, 6, { minVal: 1, maxVal: 7 })
    };
  }

  function genLevel3() {
    // 0. klasse: Addition up to 10 with colored visual dots
    const a = randInt(2, 8);
    const b = randInt(1, Math.min(8, 10 - a));
    const ans = a + b;
    return {
      key: `add10v:${a}+${b}`,
      kind: "add",
      level: 3,
      answer: ans,
      equationParts: [String(a), "+", String(b), "=", "?"],
      visual: { type: "add-dots", a, b, showAlways: true },
      hintVisual: { type: "add-dots", a, b, numbered: true },
      spokenText: `Hvad er ${a} plus ${b}?`,
      choices: buildChoices(ans, 6, { minVal: 2, maxVal: 11 })
    };
  }

  function genLevel4() {
    // 0.-1. kl.: 65% visual subtraction within 10, 35% 10'er-venner (a + ? = 10)
    if (Math.random() < 0.65) {
      const a = randInt(4, 10);
      const b = randInt(1, a - 1);
      const ans = a - b;
      return {
        key: `sub10v:${a}-${b}`,
        kind: "sub",
        level: 4,
        answer: ans,
        equationParts: [String(a), "−", String(b), "=", "?"],
        visual: { type: "sub-dots", total: a, remove: b, showAlways: true },
        hintVisual: { type: "sub-dots", total: a, remove: b, numbered: true },
        spokenText: `Hvad er ${a} minus ${b}?`,
        choices: buildChoices(ans, 6, { minVal: 1, maxVal: 10 })
      };
    }

    const a = randInt(1, 9);
    const ans = 10 - a;
    return {
      key: `tenfriend:${a}`,
      kind: "missing",
      level: 4,
      answer: ans,
      equationParts: [String(a), "+", "?", "=", "10"],
      visual: { type: "ten-frame-missing", filled: a, target: 10, showAlways: true },
      hintVisual: { type: "ten-frame-missing", filled: a, target: 10, numbered: true },
      spokenText: `${a} plus hvad giver 10?`,
      choices: buildChoices(ans, 6, { minVal: 1, maxVal: 9 })
    };
  }

  function genLevel5() {
    // 1. klasse: Mental + and - up to 10 (no dots unless Hint is tapped)
    if (Math.random() < 0.5) {
      const a = randInt(2, 8);
      const b = randInt(2, 10 - a);
      const ans = a + b;
      return {
        key: `add10m:${a}+${b}`,
        kind: "add",
        level: 5,
        answer: ans,
        equationParts: [String(a), "+", String(b), "=", "?"],
        visual: null,
        hintVisual: { type: "add-dots", a, b, numbered: true },
        spokenText: `Hvad er ${a} plus ${b}?`,
        choices: buildChoices(ans, 8, { minVal: 2, maxVal: 12 })
      };
    }

    const a = randInt(4, 10);
    const b = randInt(1, a - 1);
    const ans = a - b;
    return {
      key: `sub10m:${a}-${b}`,
      kind: "sub",
      level: 5,
      answer: ans,
      equationParts: [String(a), "−", String(b), "=", "?"],
      visual: null,
      hintVisual: { type: "sub-dots", total: a, remove: b, numbered: true },
      spokenText: `Hvad er ${a} minus ${b}?`,
      choices: buildChoices(ans, 8, { minVal: 1, maxVal: 10 })
    };
  }

  function genLevel6() {
    // 1. klasse: Plus & minus up to 20 WITHOUT crossing 10 (e.g. 12 + 5, 18 - 4)
    if (Math.random() < 0.5) {
      const onesA = randInt(1, 7);
      const a = 10 + onesA;
      const b = randInt(1, 9 - onesA);
      const ans = a + b;
      return {
        key: `add20nc:${a}+${b}`,
        kind: "add",
        level: 6,
        answer: ans,
        equationParts: [String(a), "+", String(b), "=", "?"],
        visual: null,
        hintVisual: { type: "tens-ones-add", a, b },
        spokenText: `Hvad er ${a} plus ${b}?`,
        choices: buildChoices(ans, 8, { minVal: 11, maxVal: 20, preferred: [ans - 1, ans + 1, ans - 2, ans + 2, ans - 10] })
      };
    }

    const onesA = randInt(3, 9);
    const a = 10 + onesA;
    const b = randInt(1, onesA - 1);
    const ans = a - b;
    return {
      key: `sub20nc:${a}-${b}`,
      kind: "sub",
      level: 6,
      answer: ans,
      equationParts: [String(a), "−", String(b), "=", "?"],
      visual: null,
      hintVisual: { type: "tens-ones-sub", a, b },
      spokenText: `Hvad er ${a} minus ${b}?`,
      choices: buildChoices(ans, 8, { minVal: 10, maxVal: 19, preferred: [ans - 1, ans + 1, ans - 2, ans + 2] })
    };
  }

  function genLevel7() {
    // 1.-2. kl.: Crossing 10 (ti'er-overgang: e.g. 8 + 5, 14 - 6)
    if (Math.random() < 0.5) {
      const a = randInt(5, 9);
      const minB = 11 - a;
      const b = randInt(minB, 9);
      const ans = a + b;
      return {
        key: `add20c:${a}+${b}`,
        kind: "add",
        level: 7,
        answer: ans,
        equationParts: [String(a), "+", String(b), "=", "?"],
        visual: null,
        hintVisual: { type: "bridge10-add", a, b },
        spokenText: `Hvad er ${a} plus ${b}?`,
        choices: buildChoices(ans, 8, { minVal: 10, maxVal: 20, preferred: [ans - 1, ans + 1, ans - 2, ans + 2] })
      };
    }

    const a = randInt(11, 18);
    const minB = a - 9;
    const maxB = Math.min(9, a - 2);
    const b = randInt(minB, maxB);
    const ans = a - b;
    return {
      key: `sub20c:${a}-${b}`,
      kind: "sub",
      level: 7,
      answer: ans,
      equationParts: [String(a), "−", String(b), "=", "?"],
      visual: null,
      hintVisual: { type: "bridge10-sub", a, b },
      spokenText: `Hvad er ${a} minus ${b}?`,
      choices: buildChoices(ans, 8, { minVal: 2, maxVal: 14, preferred: [ans - 1, ans + 1, ans - 2, ans + 2] })
    };
  }

  function genLevel8() {
    // 2. klasse: Missing number (? + b = c / a - ? = c) & whole tens (20 + 30)
    const roll = Math.random();
    if (roll < 0.45) {
      const ans = randInt(3, 9);
      const b = randInt(3, 9);
      const sum = ans + b;
      return {
        key: `missAdd:${ans}+${b}=${sum}`,
        kind: "missing",
        level: 8,
        answer: ans,
        equationParts: ["?", "+", String(b), "=", String(sum)],
        visual: null,
        hintVisual: { type: "text-hint", text: `Tænk: ${sum} − ${b}` },
        spokenText: `Hvad plus ${b} giver ${sum}?`,
        choices: buildChoices(ans, 8, { minVal: 1, maxVal: 15 })
      };
    } else if (roll < 0.72) {
      const a = randInt(11, 18);
      const ans = randInt(3, 9);
      const res = a - ans;
      return {
        key: `missSub:${a}-${ans}=${res}`,
        kind: "missing",
        level: 8,
        answer: ans,
        equationParts: [String(a), "−", "?", "=", String(res)],
        visual: null,
        hintVisual: { type: "text-hint", text: `Tænk: ${a} − ${res}` },
        spokenText: `${a} minus hvad giver ${res}?`,
        choices: buildChoices(ans, 8, { minVal: 1, maxVal: 15 })
      };
    } else {
      const isAdd = Math.random() < 0.55;
      if (isAdd) {
        const a = randInt(1, 6) * 10;
        const b = randInt(1, Math.min(6, (90 - a) / 10)) * 10;
        const ans = a + b;
        return {
          key: `tensAdd:${a}+${b}`,
          kind: "add",
          level: 8,
          answer: ans,
          equationParts: [String(a), "+", String(b), "=", "?"],
          visual: null,
          hintVisual: { type: "text-hint", text: `${a / 10} tiere + ${b / 10} tiere` },
          spokenText: `Hvad er ${a} plus ${b}?`,
          choices: buildChoices(ans, 8, { minVal: 10, maxVal: 100, step: 10 })
        };
      } else {
        const a = randInt(4, 9) * 10;
        const b = randInt(1, (a / 10) - 1) * 10;
        const ans = a - b;
        return {
          key: `tensSub:${a}-${b}`,
          kind: "sub",
          level: 8,
          answer: ans,
          equationParts: [String(a), "−", String(b), "=", "?"],
          visual: null,
          hintVisual: { type: "text-hint", text: `${a / 10} tiere − ${b / 10} tiere` },
          spokenText: `Hvad er ${a} minus ${b}?`,
          choices: buildChoices(ans, 8, { minVal: 10, maxVal: 90, step: 10 })
        };
      }
    }
  }

  function genLevel9() {
    // 2. klasse: 2-, 5- and 10-multiplication tables
    const table = pick([2, 5, 10]);
    const mult = randInt(2, 9);
    const ans = table * mult;
    return {
      key: `mul9:${mult}x${table}`,
      kind: "mul",
      level: 9,
      answer: ans,
      equationParts: [String(mult), "×", String(table), "=", "?"],
      visual: null,
      hintVisual: { type: "mul-groups", groups: mult, perGroup: table },
      spokenText: `Hvad er ${mult} gange ${table}?`,
      choices: buildChoices(ans, 8, {
        minVal: 2,
        maxVal: 100,
        preferred: [ans - table, ans + table, ans - 2, ans + 2, mult + table]
      })
    };
  }

  function genLevel10Plus(level) {
    // 2.-3. klasse+: Escalating multiplication tables & 2-digit mental math up to 100
    const roll = Math.random();
    if (roll < 0.52) {
      const tables = level === 10
        ? [3, 4, 5]
        : (level === 11 ? [3, 4, 6, 7] : [3, 4, 6, 7, 8, 9]);
      const table = pick(tables);
      const mult = randInt(2, 9);
      const ans = mult * table;
      return {
        key: `mulH:${mult}x${table}`,
        kind: "mul",
        level,
        answer: ans,
        equationParts: [String(mult), "×", String(table), "=", "?"],
        visual: null,
        hintVisual: { type: "mul-groups", groups: Math.min(mult, table), perGroup: Math.max(mult, table) },
        spokenText: `Hvad er ${mult} gange ${table}?`,
        choices: buildChoices(ans, 8, {
          minVal: 4,
          maxVal: 100,
          preferred: [ans - table, ans + table, ans - mult, ans + mult, ans - 1, ans + 1]
        })
      };
    }

    // Two-digit addition or subtraction up to 99
    if (Math.random() < 0.5) {
      const a = randInt(14, 58);
      let b = randInt(11, Math.min(39, 98 - a));
      if (b % 10 === 0) b += 1;
      const ans = a + b;
      const tensPart = Math.floor(b / 10) * 10;
      const onesPart = b % 10;
      const hintTxt = onesPart === 0
        ? `Læg ${b / 10} tiere til ${a}`
        : `${a} + ${tensPart} = ${a + tensPart}, + ${onesPart}`;
      return {
        key: `add100:${a}+${b}`,
        kind: "add",
        level,
        answer: ans,
        equationParts: [String(a), "+", String(b), "=", "?"],
        visual: null,
        hintVisual: { type: "text-hint", text: hintTxt },
        spokenText: `Hvad er ${a} plus ${b}?`,
        choices: buildChoices(ans, 8, {
          minVal: 20,
          maxVal: 99,
          preferred: [ans - 1, ans + 1, ans - 10, ans + 10, ans - 2, ans + 2]
        })
      };
    } else {
      const a = randInt(32, 95);
      let b = randInt(11, Math.min(45, a - 12));
      if (b % 10 === 0) b += 1;
      const ans = a - b;
      const tensPart = Math.floor(b / 10) * 10;
      const onesPart = b % 10;
      const hintTxt = onesPart === 0
        ? `Træk ${b / 10} tiere fra ${a}`
        : `${a} − ${tensPart} = ${a - tensPart}, − ${onesPart}`;
      return {
        key: `sub100:${a}-${b}`,
        kind: "sub",
        level,
        answer: ans,
        equationParts: [String(a), "−", String(b), "=", "?"],
        visual: null,
        hintVisual: { type: "text-hint", text: hintTxt },
        spokenText: `Hvad er ${a} minus ${b}?`,
        choices: buildChoices(ans, 8, {
          minVal: 5,
          maxVal: 95,
          preferred: [ans - 1, ans + 1, ans - 10, ans + 10, ans - 2, ans + 2]
        })
      };
    }
  }

  function generateTask(level, recentKeys) {
    const lvl = Math.max(1, level);
    const makeOne = () => {
      switch (lvl) {
        case 1: return genLevel1();
        case 2: return genLevel2();
        case 3: return genLevel3();
        case 4: return genLevel4();
        case 5: return genLevel5();
        case 6: return genLevel6();
        case 7: return genLevel7();
        case 8: return genLevel8();
        case 9: return genLevel9();
        default: return genLevel10Plus(lvl);
      }
    };

    let task = makeOne();
    if (recentKeys && recentKeys.size > 0) {
      for (let tries = 0; tries < 14; tries++) {
        if (!recentKeys.has(task.key)) break;
        task = makeOne();
      }
    }
    return task;
  }

  globalScope.TalLegMath = {
    LEVEL_INFO,
    COUNT_ITEMS,
    generateTask
  };
})(typeof window !== "undefined" ? window : globalThis);
