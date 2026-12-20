import test from "node:test";
import assert from "node:assert/strict";
import { translateCaution } from "../client/enchant-caution.js";

test("drops the item heading and keeps the reset rule", () => {
  assert.equal(translateCaution("글레이시아 무기 인챈트 부여\n인챈트 초기화 불가"), "Cannot be reset");
});

test("translates rates and the refine requirement", () => {
  assert.equal(
    translateCaution("7제련 바르문트 얼음 셋트에 인챈트 부여 가능\n인챈트 성공확률: 100%\n인챈트 초기화 확률: 70%"),
    "Requires +7 refine\nSuccess rate: 100%\nReset success rate: 70%",
  );
});

test("keeps the notes a heading carries", () => {
  assert.equal(
    translateCaution(
      "그레이 울프 링, 네클리스에 인챈트 부여 가능(제련도에 따른 추가옵션이 적용되지 않습니다.)\n일반 인챈트 성공확률: 100%",
    ),
    "No extra bonus from refine level\nSuccess rate: 100%",
  );
  assert.equal(
    translateCaution("일루시온 레그 A타입(귀속), 일루시온 레그 B타입(귀속)에 확정 인챈트 부여 가능."),
    "Guaranteed enchant",
  );
});

test("translates the event item cautions", () => {
  assert.equal(
    translateCaution("2022 봄꽃 이벤트 아이템 인챈트\n기본 성공확률 100%\n초기화 확률 100% 실패시 파괴안됨"),
    "Success rate: 100%\nReset success rate: 100% (item kept on failure)",
  );
});

test("leaves English and unknown lines alone", () => {
  assert.equal(translateCaution("Cannot be reset"), "Cannot be reset");
  assert.equal(translateCaution("알 수 없는 문장"), "알 수 없는 문장");
});
