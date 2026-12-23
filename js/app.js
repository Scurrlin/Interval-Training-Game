// In semitone order. Each recording lists the first MIDI pitch, then each note's loudness in LUFS.
const intervals = [
  { name: "Minor 2nd", path: "Minor_Seconds/Minor2", up: [68, -28.4, -29.6], down: [65, -28.1, -27.8] },
  { name: "Major 2nd", path: "Major_Seconds/Major2", up: [38, -25.9, -25.2], down: [61, -28.4, -29.1] },
  { name: "Minor 3rd", path: "Minor_Thirds/Minor3", up: [60, -27.2, -30.0], down: [70, -28.2, -28.9] },
  { name: "Major 3rd", path: "Major_Thirds/Major3", up: [45, -24.9, -29.8], down: [82, -27.1, -25.0] },
  { name: "Perfect 4th", path: "Perfect_Fourths/Perfect4", up: [72, -27.4, -29.9], down: [81, -28.6, -28.8] },
  { name: "Tritone", path: "Tritones/Tritone", up: [48, -29.5, -28.1], down: [79, -24.3, -32.4] },
  { name: "Perfect 5th", path: "Perfect_Fifths/Perfect5", up: [50, -27.8, -27.7], down: [46, -28.3, -25.1] },
  { name: "Minor 6th", path: "Minor_Sixths/Minor6", up: [36, -25.1, -23.8], down: [84, -30.0, -28.3] },
  { name: "Major 6th", path: "Major_Sixths/Major6", up: [74, -27.7, -26.0], down: [80, -25.1, -29.3] },
  { name: "Minor 7th", path: "Minor_Sevenths/Minor7", up: [42, -30.0, -28.2], down: [66, -31.1, -27.5] },
  { name: "Major 7th", path: "Major_Sevenths/Major7", up: [47, -27.6, -30.8], down: [62, -33.6, -25.1] },
  { name: "Octave", path: "Octaves/Octave", up: [43, -30.1, -30.0], down: [53, -28.5, -28.3] },
];
const lowestNote = 36; // C2
const highestNote = 84; // C6
const noteLength = 1.5;
// Two notes, one beat of silence, then the same two notes again.
const noteTimes = [0, 1, 3, 4].map((beat) => beat * noteLength);
const questionCount = 10;
const castleGoal = 6;
const targetLoudness = -20;
const shortScreen = matchMedia("(max-height: 499px)");

const element = (id) => document.getElementById(id);

let questions = [];
let questionIndex = 0;
let correctAnswers = 0;
let answerTime = 0;
let questionStart = 0;

// ---------- Sound ----------

let audio;
let playing;
let playId = 0;
const sounds = new Map();
const samples = new Map();

const addRecording = (file, [pitch, first, second], change) => {
  const url = `Intervals/${file}.mp3`;
  samples.set(pitch, { url, offset: 0, loudness: first });
  samples.set(pitch + change, { url, offset: noteLength, loudness: second });
};

for (const [index, { path, up, down }] of intervals.entries()) {
  addRecording(path + "Up", up, index + 1);
  addRecording(path + "Down", down, -(index + 1));
}

// Only C♯2 and E♭5 are missing. Pitching down keeps the full 1.5 seconds of each note.
for (const pitch of [37, 75]) {
  samples.set(pitch, { ...samples.get(pitch + 1), rate: 2 ** (-1 / 12) });
}

const load = (url) => {
  if (!sounds.has(url)) {
    const sound = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response.arrayBuffer();
    }).then((data) => audio.decodeAudioData(data));
    // Forget a failed download, so Replay can try it again.
    sound.catch(() => sounds.delete(url));
    sounds.set(url, sound);
  }
  return sounds.get(url);
};

const loadNotes = (notes) => Promise.all(notes.map(({ url }) => load(url)));

const stopSound = () => {
  playId++;
  if (!playing) return;
  scene.soundStopped();
  // A very short fade, because cutting a note off dead makes a click.
  playing.volume.gain.setTargetAtTime(0, audio.currentTime, 0.015);
  for (const source of playing.sources) source.stop(audio.currentTime + 0.1);
  playing = undefined;
};

const playNote = ({ offset, loudness, rate = 1 }, buffer, when, volume) => {
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const level = audio.createGain();
  const gain = 10 ** ((targetLoudness - loudness) / 20);
  // Fade the edges of each slice so the cut between recordings is inaudible.
  level.gain.setValueAtTime(0, when);
  level.gain.linearRampToValueAtTime(gain, when + 0.02);
  level.gain.setValueAtTime(gain, when + noteLength - 0.25);
  level.gain.linearRampToValueAtTime(0, when + noteLength);
  source.connect(level).connect(volume);
  source.start(when, offset, noteLength);
  return source;
};

// Always plays from the beginning. Returns false if something else was played while this was loading.
const playSound = async ({ notes }) => {
  stopSound();
  const id = playId;
  audio.resume();
  const buffers = await loadNotes(notes);
  if (id !== playId) return false;

  const volume = audio.createGain();
  volume.connect(audio.destination);
  const start = audio.currentTime;
  const sources = noteTimes.map((time, i) => {
    const index = i % notes.length;
    return playNote(notes[index], buffers[index], start + time, volume);
  });
  scene.soundStarted(noteTimes);
  playing = { sources, volume };
  return true;
};

// ---------- Game ----------

// Keep interval sizes equally likely, then choose a pair that fits in C2–C6.
const newQuestions = () => Array.from({ length: questionCount }, () => {
  const size = 1 + Math.floor(Math.random() * intervals.length);
  const low = lowestNote + Math.floor(Math.random() * (highestNote - lowestNote - size + 1));
  const up = Math.random() < 0.5;
  const notes = [samples.get(low), samples.get(low + size)];
  return {
    interval: intervals[size - 1],
    change: up ? size : -size,
    notes: up ? notes : notes.reverse(),
  };
});

const startGame = async () => {
  if (!audio) {
    // Lets the game be heard on an iPhone with the silent switch on.
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    audio = new AudioContext();
  }
  sounds.clear();
  questions = newQuestions();
  questionIndex = 0;
  correctAnswers = 0;
  answerTime = 0;
  audio.resume();
  element("startArea").hidden = true;
  element("questionArea").hidden = false;
  resetAnswers();
  await scene.begin();
  showQuestion();
};

const showStep = () => {
  element("message").textContent = `Step ${questionIndex + 1} of ${questionCount}`;
};

const canEnterCastle = () => correctAnswers >= castleGoal;

const resetAnswers = () => {
  questionStart = 0;
  showStep();
  element("nextButton").disabled = true;
  for (const button of element("answers").children) {
    button.className = "";
    button.disabled = true;
  }
};

const showQuestion = () => {
  resetAnswers();
  scene.walkTo(questionIndex);
  element("replayButton").focus();
  playQuestion();
};

const playQuestion = async () => {
  if (shortScreen.matches) return;
  const index = questionIndex;
  try {
    if (!await playSound(questions[index])) return;
  } catch {
    if (index === questionIndex) element("message").textContent = "The sound didn't load. Replay to try again";
    return;
  }
  // The first time a question is heard, the clock starts and the answers unlock.
  if (!questionStart) {
    questionStart = performance.now();
    showStep();
    for (const button of element("answers").children) button.disabled = false;
  }
  if (questions[index + 1]) loadNotes(questions[index + 1].notes).catch(() => {});
};

// Keep the same question and exclude time spent on the rotate prompt from the score.
shortScreen.addEventListener("change", () => {
  if (element("questionArea").hidden) return;
  const unanswered = element("nextButton").disabled;
  if (shortScreen.matches) {
    stopSound();
    if (unanswered && questionStart) {
      answerTime += performance.now() - questionStart;
      resetAnswers();
    }
  } else if (unanswered) {
    element("replayButton").focus();
    playQuestion();
  } else {
    element("nextButton").focus();
  }
});

const answer = (choice) => {
  const { interval, change } = questions[questionIndex];
  const correct = choice === interval;
  answerTime += performance.now() - questionStart;
  if (correct) correctAnswers++;

  const buttons = element("answers").children;
  for (const button of buttons) button.disabled = true;
  buttons[intervals.indexOf(choice)].className = "wrong";
  buttons[intervals.indexOf(interval)].className = "right";

  scene.buildStep(correct);
  const size = Math.abs(change);
  const distance = `${change > 0 ? "up" : "down"} ${size} semitone${size === 1 ? "" : "s"}`;
  element("message").textContent = `${correct ? "Huzzah!" : "Nay! The answer was"} ${interval.name}, ${distance}`;
  const last = questionIndex === questionCount - 1;
  element("nextButton").textContent = !last ? "Next Step" : canEnterCastle() ? "Enter the Castle" : "Approach the Gate";
  element("nextButton").disabled = false;
  element("nextButton").focus();
};

const nextStep = () => {
  questionIndex++;
  if (questionIndex < questionCount) showQuestion();
  else finishGame();
};

const finishGame = () => {
  stopSound();
  const seconds = Math.floor(answerTime / 1000);
  const newBest = saveBest(seconds);
  const entered = canEnterCastle();
  const heading = !entered ? "Gate Closed" : correctAnswers === questionCount ? "Perfect Score" : "Journey Complete";
  const accuracy = Math.round(correctAnswers / questionCount * 100);
  scene.walkTo(entered ? questionCount + 1 : questionCount);
  scene.showResult({ heading, score: correctAnswers, accuracy, time: formatTime(seconds) });

  // Announce the result drawn in the sky to screen readers too.
  const summary = document.createElement("span");
  summary.className = "visually-hidden";
  summary.textContent = `${heading}. ${correctAnswers} of ${questionCount} correct. ${accuracy}% accuracy in ${seconds} seconds. `;
  if (!entered) summary.textContent += `${element("goal").textContent} `;
  const record = newBest && entered ? "New high score!" : bestText();
  summary.textContent += record;
  element("message").replaceChildren(summary);
  element("best").textContent = record;
  element("questionArea").hidden = true;
  element("startArea").hidden = false;
  element("goal").hidden = entered;
  element("startButton").textContent = entered ? "Play Again" : "Try Again";
  element("startButton").focus();
};

// ---------- High score ----------

const saveBest = (seconds) => {
  const score = Number(localStorage.getItem("score"));
  const time = Number(localStorage.getItem("time"));
  const newBest = correctAnswers > score || (correctAnswers > 0 && correctAnswers === score && seconds < time);
  if (newBest) {
    localStorage.setItem("score", correctAnswers);
    localStorage.setItem("time", seconds);
  }
  return newBest;
};

const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const bestText = () => {
  const score = Number(localStorage.getItem("score"));
  const time = Number(localStorage.getItem("time"));
  return score ? `Your best: ${score} out of ${questionCount} in ${formatTime(time)}` : "";
};

// ---------- Setup ----------

for (const [index, interval] of intervals.entries()) {
  const button = document.createElement("button");
  button.textContent = interval.name;
  button.style.setProperty("--semitones", index + 1);
  button.addEventListener("click", () => answer(interval));
  element("answers").append(button);
}
element("startButton").addEventListener("click", startGame);
element("replayButton").addEventListener("click", playQuestion);
element("nextButton").addEventListener("click", nextStep);
element("goal").textContent = `Get ${castleGoal} of ${questionCount} right to enter the castle`;
element("best").textContent = bestText();
element("startArea").hidden = false;
scene.open();

