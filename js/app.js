// In order of size. "up" and "down" are each recording's measured loudness in LUFS, used to play them all at the same volume.
const intervals = [
  { name: "Minor 2nd", path: "Minor_Seconds/Minor2", up: -29.3, down: -28.1 },
  { name: "Major 2nd", path: "Major_Seconds/Major2", up: -27.2, down: -30.3 },
  { name: "Minor 3rd", path: "Minor_Thirds/Minor3", up: -28.3, down: -28.1 },
  { name: "Major 3rd", path: "Major_Thirds/Major3", up: -27.5, down: -25.0 },
  { name: "Perfect 4th", path: "Perfect_Fourths/Perfect4", up: -27.7, down: -26.8 },
  { name: "Tritone", path: "Tritones/Tritone", up: -29.6, down: -26.5 },
  { name: "Perfect 5th", path: "Perfect_Fifths/Perfect5", up: -29.3, down: -28.0 },
  { name: "Minor 6th", path: "Minor_Sixths/Minor6", up: -26.2, down: -26.0 },
  { name: "Major 6th", path: "Major_Sixths/Major6", up: -24.9, down: -27.2 },
  { name: "Minor 7th", path: "Minor_Sevenths/Minor7", up: -28.6, down: -30.4 },
  { name: "Major 7th", path: "Major_Sevenths/Major7", up: -28.5, down: -28.4 },
  { name: "Octave", path: "Octaves/Octave", up: -29.7, down: -29.1 },
];
const questionCount = 10;
const targetLoudness = -20;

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
let sounds = new Map();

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

const stopSound = () => {
  playId++;
  if (!playing) return;
  scene.soundStopped();
  // A very short fade, because cutting a note off dead makes a click.
  playing.volume.gain.setTargetAtTime(0, audio.currentTime, 0.015);
  playing.source.stop(audio.currentTime + 0.1);
  playing = undefined;
};

// Always plays from the beginning. Returns false if something else was played while this was loading.
const playSound = async ({ url, loudness }) => {
  stopSound();
  const id = playId;
  audio.resume();
  const buffer = await load(url);
  if (id !== playId) return false;

  const source = audio.createBufferSource();
  const volume = audio.createGain();
  source.buffer = buffer;
  volume.gain.value = 10 ** ((targetLoudness - loudness) / 20);
  source.connect(volume).connect(audio.destination);
  source.start();
  scene.soundStarted();
  playing = { source, volume };
  return true;
};

// ---------- Game ----------

const semitones = ({ interval }) => intervals.indexOf(interval) + 1;

const drawIntervals = () => Array.from({ length: questionCount }, () => ({
  interval: intervals[Math.floor(Math.random() * intervals.length)],
}));

// Picks which intervals go up and which go down, so the road stays in view and ends uphill at the castle.
// Tries every combination of the ten directions, with some chance mixed in so the roads vary.
const chooseDirections = (questions) => {
  let best;
  for (let combination = 0; combination < 2 ** questionCount; combination++) {
    let height = 0, highest = 0, lowest = 0;
    const road = questions.map((question, i) => {
      const change = combination & (1 << i) ? semitones(question) : -semitones(question);
      height += change;
      highest = Math.max(highest, height);
      lowest = Math.min(lowest, height);
      return change;
    });
    const cost = Math.abs(height - 6) * 2 + highest - lowest * 2 + Math.random() * 12;
    if (!best || cost < best.cost) best = { cost, road };
  }
  return best.road;
};

const newQuestions = () => {
  const questions = drawIntervals();
  return chooseDirections(questions).map((change, i) => {
    const { interval } = questions[i];
    const direction = change > 0 ? "Up" : "Down";
    return {
      interval,
      change,
      url: `Intervals/${interval.path}${direction}.mp3`,
      loudness: interval[direction.toLowerCase()],
    };
  });
};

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
  await scene.begin(questions.map(({ change }) => change));
  showQuestion();
};

const showStep = () => {
  element("message").textContent = `Step ${questionIndex + 1} of ${questionCount}`;
};

const resetAnswers = () => {
  questionStart = 0;
  showStep();
  element("nextButton").disabled = true;
  element("nextButton").textContent = questionIndex === questionCount - 1 ? "Enter the Castle" : "Next Step";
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
  const index = questionIndex;
  try {
    if (!await playSound(questions[index])) return;
  } catch {
    if (index === questionIndex) element("message").textContent = "The sound didn't load. Replay to try again.";
    return;
  }
  // The first time a question is heard, the clock starts and the answers unlock.
  if (!questionStart) {
    questionStart = performance.now();
    showStep();
    for (const button of element("answers").children) button.disabled = false;
  }
  if (questions[index + 1]) load(questions[index + 1].url).catch(() => {});
};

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
  element("message").textContent = `${correct ? "Huzzah!" : "Nay! The answer was"} ${interval.name}, ${distance}.`;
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
  scene.walkTo(questionCount + 1);
  scene.showBanner(`${correctAnswers} of ${questionCount}`);
  // The score is written in the sky, so only screen readers need it here.
  element("message").innerHTML = `<span class="visually-hidden">${correctAnswers} of ${questionCount} correct. </span>Finished in ${seconds} seconds.${newBest ? " New high score!" : ""}`;
  element("questionArea").hidden = true;
  element("startArea").hidden = false;
  element("startButton").textContent = "Play Again";
  element("startButton").focus();
  showBest();
  element("best").hidden = newBest;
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

const showBest = () => {
  const score = localStorage.getItem("score");
  element("best").textContent = score ? `Your best: ${score} out of ${questionCount} in ${localStorage.getItem("time")} seconds` : "";
};

// ---------- Setup ----------

for (const interval of intervals) {
  const button = document.createElement("button");
  button.textContent = interval.name;
  button.style.setProperty("--semitones", semitones({ interval }));
  button.addEventListener("click", () => answer(interval));
  element("answers").append(button);
}
element("startButton").addEventListener("click", startGame);
element("replayButton").addEventListener("click", playQuestion);
element("nextButton").addEventListener("click", nextStep);
showBest();
scene.open();

