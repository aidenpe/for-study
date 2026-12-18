import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  getPlayerLevel,
  getBondLevel,
  applyAnswerResult,
  evaluateTeaRecipe,
  applyCheatCode,
  buyOrEquipSkin,
  isLessonUnlocked,
  shouldUseDarkSpriteSheet,
  getCurriculum,
} from './engine';
import { resolveSpriteForMode, getSpriteBackgroundStyle } from '../data/sprites';

test('sprite sheet slicing returns exact 4x2 background percentages and preserves tea poses', () => {
  const idle = getSpriteBackgroundStyle('TEA_IDLE');
  assert.equal(idle.backgroundSize, '400% 200%');
  assert.equal(idle.backgroundPosition, '0% 0%');

  const spill = getSpriteBackgroundStyle('TEA_SPILL');
  assert.equal(spill.backgroundPosition, '100% 100%');

  const smug = getSpriteBackgroundStyle('EXP_SMUG');
  assert.equal(smug.backgroundPosition, `${(1 / 3) * 100}% 0%`);

  // Mode resolution swaps Light <-> Dark while keeping Tea intact
  assert.equal(resolveSpriteForMode('EXP_EXCITED', true), 'DARK_EXCITED');
  assert.equal(resolveSpriteForMode('DARK_JOY', false), 'EXP_JOY');
  assert.equal(resolveSpriteForMode('TEA_BLISS', true), 'TEA_BLISS');
});

test('correct answer grants XP, speed bonus, combo, and enters fever at combo >= 3', () => {
  let state = createInitialState();
  const res1 = applyAnswerResult(state, true, 1500, 0);
  assert.ok(res1.xpGained > 15);
  assert.equal(res1.nextState.combo, 1);
  assert.equal(res1.sprite, 'EXP_SMUG');

  state = applyAnswerResult(res1.nextState, true, 4000, 0).nextState;
  const res3 = applyAnswerResult(state, true, 4000, 0);
  assert.equal(res3.nextState.combo, 3);
  assert.equal(shouldUseDarkSpriteSheet(res3.nextState, false), true);
  assert.equal(res3.sprite, 'DARK_EXCITED');
});

test('wrong answer reduces heart, breaks combo, and respects IMMORTAL cheat', () => {
  const state = { ...createInitialState(), combo: 4 };
  const wrong = applyAnswerResult(state, false, 3000, 1);
  assert.equal(wrong.nextState.hearts, 4);
  assert.equal(wrong.nextState.combo, 0);
  assert.equal(wrong.sprite, 'TEA_SPILL');

  const immortalState = applyCheatCode(createInitialState(), 'IMMORTAL').nextState;
  const wrongImmortal = applyAnswerResult(immortalState, false, 3000, 2);
  assert.equal(wrongImmortal.nextState.hearts, immortalState.maxHearts);
});

test('tea party recipe evaluator distinguishes perfect, chaos, and warm cups', () => {
  const state = createInitialState();
  const perfect = evaluateTeaRecipe(state, ['tea', 'honey', 'lemon']);
  assert.ok(perfect);
  assert.equal(perfect.quality, 'perfect');
  assert.equal(perfect.finalSprite, 'TEA_BLISS');
  assert.equal(perfect.nextState.xpMultiplier, 2);
  assert.equal(perfect.nextState.xp, 50);

  const chaos = evaluateTeaRecipe(state, ['tea', 'mysterySpice']);
  assert.ok(chaos);
  assert.equal(chaos.quality, 'chaos');
  assert.equal(chaos.finalSprite, 'TEA_CHAOS');

  const warm = evaluateTeaRecipe(state, ['tea']);
  assert.ok(warm);
  assert.equal(warm.quality, 'warm');
  assert.equal(warm.finalSprite, 'TEA_SIP');
});

test('all 11 secret cheat codes work accurately and CLEARALL resets cleanly', () => {
  const base = createInitialState();

  const tp = applyCheatCode(base, 'teaparty');
  assert.equal(tp.valid, true);
  assert.equal(tp.nextState.xp, 5000);
  assert.equal(tp.nextState.gems, 120);
  assert.equal(tp.nextState.usedCheat, true);

  const fm = applyCheatCode(base, 'FIREMODE');
  assert.equal(fm.nextState.cheats.fireMode, true);
  assert.equal(fm.nextState.combo, 7);

  const sb = applyCheatCode(base, 'SKIPBOSS');
  assert.ok(sb.nextState.defeatedBosses.length >= 4);
  assert.equal(isLessonUnlocked(sb.nextState, getCurriculum(sb.nextState), 'b4'), true);

  const sc = applyCheatCode(base, 'SMARTCAT');
  assert.equal(sc.nextState.cheats.smartCat, true);

  const fz = applyCheatCode(base, 'FREEZE');
  assert.equal(fz.nextState.cheats.freezeTimer, true);

  const bt = applyCheatCode(base, 'BLACKTEA');
  assert.equal(bt.nextState.cheats.blackTeaTheme, true);

  const sp = applyCheatCode(base, 'SPILLIT');
  assert.equal(sp.sprite, 'TEA_SPILL');

  const mb = applyCheatCode(base, 'MAXBOND');
  assert.equal(getBondLevel(mb.nextState.bondXp), 10);

  const ua = applyCheatCode(base, 'UNLOCKALL');
  assert.equal(ua.nextState.unlockedSkins.length, 4);

  const ca = applyCheatCode(tp.nextState, 'CLEARALL');
  assert.equal(ca.nextState.xp, 0);
  assert.equal(ca.nextState.usedCheat, false);

  const bad = applyCheatCode(base, 'NOTACODE');
  assert.equal(bad.valid, false);
});

test('shop skin purchase enforces gems and level progression computes cleanly', () => {
  const poor = { ...createInitialState(), gems: 10 };
  const denied = buyOrEquipSkin(poor, 'sakura');
  assert.equal(denied.ok, false);

  const rich = { ...createInitialState(), gems: 100 };
  const bought = buyOrEquipSkin(rich, 'sakura');
  assert.equal(bought.ok, true);
  assert.equal(bought.nextState.gems, 60);
  assert.equal(bought.nextState.activeSkin, 'sakura');

  assert.equal(getPlayerLevel(0), 1);
  assert.equal(getPlayerLevel(240), 3);
});
