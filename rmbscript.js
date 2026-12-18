/* ============================================
   MusicTheory Interactive Features
   Author: Reuben Madjie Bonney (KNUST)
   ============================================ */

// ---------- 1. Web Audio API Synthesizer ----------
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function setAudioStatus(message) {
  const status = document.getElementById("audio-status");
  if (status) status.textContent = message;
}

function playNote(frequency, label = "", duration = 0.6) {
  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = "triangle"; // Warm, piano-like tone
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

  gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);

  if (label) {
    setAudioStatus(`Now playing: ${label} — ${frequency.toFixed(2)} Hz`);
  }
}

function playChord(frequencies, label = "Chord") {
  frequencies.forEach((freq) => playNote(freq, "", 1.1));
  setAudioStatus(`Now playing: ${label}`);
}

function playScale() {
  const cMajorScale = [
    { f: 261.63, n: "C4 (Do)" },
    { f: 293.66, n: "D4 (Re)" },
    { f: 329.63, n: "E4 (Mi)" },
    { f: 349.23, n: "F4 (Fa)" },
    { f: 392.00, n: "G4 (So)" },
    { f: 440.00, n: "A4 (La)" },
    { f: 493.88, n: "B4 (Ti)" },
    { f: 523.25, n: "C5 (Do')" }
  ];

  cMajorScale.forEach((note, index) => {
    setTimeout(() => playNote(note.f, note.n, 0.45), index * 380);
  });
}

function playRandomNote() {
  const notes = [
    { f: 261.63, n: "C4 (Do)" },
    { f: 293.66, n: "D4 (Re)" },
    { f: 329.63, n: "E4 (Mi)" },
    { f: 349.23, n: "F4 (Fa)" },
    { f: 392.00, n: "G4 (So)" },
    { f: 440.00, n: "A4 (La)" },
    { f: 493.88, n: "B4 (Ti)" }
  ];
  const pick = notes[Math.floor(Math.random() * notes.length)];
  playNote(pick.f, "Mystery Note (try to guess it!)", 0.9);
}

// ---------- 2. Multi-Question Quiz ----------
const quizData = [
  {
    question: "Which solfa represents E in the C major scale?",
    options: ["Do", "Mi", "So", "La"],
    answer: "Mi",
    freq: 329.63
  },
  {
    question: "What is the standard frequency of the note A4?",
    options: ["261.63 Hz", "392.00 Hz", "440.00 Hz", "493.88 Hz"],
    answer: "440.00 Hz",
    freq: 440.00
  },
  {
    question: "Which note corresponds to 'So' (the 5th degree) in C major?",
    options: ["D", "F", "G", "B"],
    answer: "G",
    freq: 392.00
  },
  {
    question: "Which interval is formed from C4 to F4?",
    options: ["Major 3rd", "Perfect 4th", "Perfect 5th", "Major 6th"],
    answer: "Perfect 4th",
    freq: 349.23
  },
  {
    question: "Which solfa syllable is the 7th degree (leading tone)?",
    options: ["Re", "Fa", "La", "Ti"],
    answer: "Ti",
    freq: 493.88
  }
];

let currentQuestion = 0;
let score = 0;
let answered = false;

function loadQuestion() {
  const q = quizData[currentQuestion];
  answered = false;

  document.getElementById("question-counter").textContent =
    `Question ${currentQuestion + 1} of ${quizData.length}`;
  document.getElementById("score-display").textContent = `Score: ${score}`;
  document.getElementById("progress-bar").style.width =
    `${((currentQuestion + 1) / quizData.length) * 100}%`;

  document.getElementById("question").textContent = q.question;
  document.getElementById("result").textContent = "";
  document.getElementById("next-btn").style.display = "none";
  document.getElementById("restart-btn").style.display = "none";

  const container = document.getElementById("options-container");
  container.innerHTML = "";

  q.options.forEach((option) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = option;
    btn.onclick = () => checkAnswer(option, btn);
    container.appendChild(btn);
  });
}

function checkAnswer(selected, clickedBtn) {
  if (answered) return;
  answered = true;

  const q = quizData[currentQuestion];
  const result = document.getElementById("result");
  const allButtons = document.querySelectorAll(".option-btn");

  allButtons.forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === q.answer) {
      btn.classList.add("correct");
    }
  });

  if (selected === q.answer) {
    score++;
    result.textContent = "Correct! Well done.";
    result.style.color = "var(--success)";
    playNote(q.freq, "", 0.4);
  } else {
    clickedBtn.classList.add("incorrect");
    result.textContent = `Incorrect. The correct answer is ${q.answer}.`;
    result.style.color = "var(--error)";
  }

  document.getElementById("score-display").textContent = `Score: ${score}`;

  if (currentQuestion < quizData.length - 1) {
    document.getElementById("next-btn").style.display = "inline-block";
  } else {
    result.textContent += ` Final Score: ${score}/${quizData.length}!`;
    document.getElementById("restart-btn").style.display = "inline-block";
  }
}

function nextQuestion() {
  currentQuestion++;
  loadQuestion();
}

function restartQuiz() {
  currentQuestion = 0;
  score = 0;
  loadQuestion();
}

// ---------- 3. Theme Toggle, Mobile Menu & Active Nav ----------
document.addEventListener("DOMContentLoaded", () => {
  loadQuestion();

  // Dark Mode Toggle
  const themeBtn = document.getElementById("theme-toggle");
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    themeBtn.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
  });

  // Mobile Menu Toggle
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // Close mobile menu when a link is clicked
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => navLinks.classList.remove("open"));
  });

  // Active nav highlight on scroll
  const sections = document.querySelectorAll("section");
  const links = document.querySelectorAll("nav a");
  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) current = sec.getAttribute("id");
    });
    links.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active");
      }
    });
  });
});
