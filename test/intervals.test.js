const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");

test("all 1,020 pairs play the nearest samples and score the correct interval", () => {
  const root = resolve(__dirname, "..");
  const control = { addEventListener() {}, append() {}, style: { setProperty() {} } };
  const math = Object.create(Math);
  const app = readFileSync(resolve(root, "js/app.js"), "utf8");
  const { samples, intervals, newQuestions } = runInNewContext(app + "\n({ samples, intervals, newQuestions })", {
    Math: math,
    matchMedia: () => control,
    document: { getElementById: () => control, createElement: () => control },
    localStorage: { getItem: () => null },
    scene: { open() {} },
  });

  const pitches = new Map();
  for (const [pitch, note] of samples) {
    assert.ok(existsSync(resolve(root, note.url)), note.url);
    if (pitch === 37 || pitch === 75) {
      assert.equal(note.url, samples.get(pitch + 1).url);
      assert.equal(note.offset, samples.get(pitch + 1).offset);
      assert.equal(note.rate, 2 ** (-1 / 12));
    } else {
      assert.equal(note.rate ?? 1, 1);
    }
    pitches.set(note, pitch);
  }

  // Drive the three random choices through every size, starting position and direction.
  const pairs = new Set();
  for (let size = 1; size <= 12; size++) {
    for (let low = 36; low + size <= 84; low++) {
      for (const direction of [0.25, 0.75]) {
        const rolls = [(size - 0.5) / 12, (low - 36 + 0.5) / (49 - size), direction];
        let i = 0;
        math.random = () => rolls[i++ % rolls.length];
        const [question] = newQuestions();
        const [a, b] = question.notes.map(note => pitches.get(note));
        assert.equal(Math.min(a, b), low);
        assert.equal(Math.abs(a - b), size);
        assert.equal(question.change, b - a);
        assert.equal(question.interval, intervals[size - 1]);
        pairs.add(`${a},${b}`);
      }
    }
  }
  assert.equal(pairs.size, 1020);
});
