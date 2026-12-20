// The game's enchant table has its cautions in Korean only. A caution line is
// either a fact about the enchant or a heading that names the items it applies
// to, which the window already shows.
const HANGUL = /[가-힣]/;

const FACTS = [
  [/^(?:일반 |기본 )?(?:인챈트 )?성공확률:? *(\d+)%$/, (m) => `Success rate: ${m[1]}%`],
  [/^(?:인챈트 )?초기화 확률:? *(\d+)% 실패시 파괴안됨$/, (m) => `Reset success rate: ${m[1]}% (item kept on failure)`],
  [/^(?:인챈트 )?초기화 확률:? *(\d+)%$/, (m) => `Reset success rate: ${m[1]}%`],
  [/^(?:인챈트 )?초기화 불가$/, () => "Cannot be reset"],
  [/^(?:인챈트 )?초기화 가능$/, () => "Can be reset"],
];

const HEADING = /인챈트(?: 부여)?(?: 가능)?\.?(?:\(.*\))?$/;
const GREETING = /주년을 축하합니다/;

function headingFacts(line) {
  const facts = [];
  const refine = line.match(/(\d+)제련/);
  if (refine) facts.push(`Requires +${refine[1]} refine`);
  if (line.includes("확정 인챈트")) facts.push("Guaranteed enchant");
  if (line.includes("제련도에 따른 추가옵션이 적용되지 않습니다")) facts.push("No extra bonus from refine level");
  return facts;
}

/** English text for a caution. A line of an unknown shape stays as it is. */
export function translateCaution(text) {
  if (!HANGUL.test(text)) return text;
  return text
    .split("\n")
    .flatMap((raw) => {
      const line = raw.trim();
      for (const [pattern, say] of FACTS) {
        const match = line.match(pattern);
        if (match) return [say(match)];
      }
      if (GREETING.test(line)) return [];
      if (HEADING.test(line)) return headingFacts(line);
      return line ? [line] : [];
    })
    .join("\n");
}
