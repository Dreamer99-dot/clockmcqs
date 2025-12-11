const imageFolder = "ClockImages/"; // Actual folder name in this project

// Full set of available filenames; adjust if you add/remove images.
const images = [
  "01:00.jpg", "01:15.jpg", "01:30.jpg", "01:45.jpg",
  "02:00.jpg", "02:15.jpg", "02:30.jpg", "02:45.jpg",
  "03:00.jpg", "03:15.jpg", "03:30.jpg", "03:45.jpg",
  "04:00.jpg", "04:15.jpg", "04:30.jpg", "04:45.jpg",
  "05:00.jpg", "05:15.jpg", "05:30.jpg", "05:45.jpg",
  "06:00.jpg", "06:15.jpg", "06:30.jpg", "06:45.jpg",
  "07:00.jpg", "07:15.jpg", "07:30.jpg", "07:45.jpg",
  "08:00.jpg", "08:15.jpg", "08:30.jpg", "08:45.jpg",
  "09:00.jpg", "09:15.jpg", "09:30.jpg", "09:45.jpg",
  "10:00.jpg", "10:15.jpg", "10:30.jpg", "10:45.jpg",
  "11:00.jpg", "11:15.jpg", "11:30.jpg", "11:45.jpg",
  "12:00.jpg", "12:15.jpg", "12:30.jpg", "12:45.jpg"
];

const questionRegion = document.getElementById("questionRegion");
const questionList = document.getElementById("questionList");
const scoreValue = document.getElementById("scoreValue");
let currentIndex = 0;
let score = 0;

const questions = images.map((filename, index) => {
  const correctTime = parseTimeFromFilename(filename);
  return {
    id: `question-${index + 1}`,
    number: index + 1,
    filename,
    correctTime,
    options: createOptions(correctTime),
    answered: false,
    result: null
  };
});

renderNavigation();
renderQuestion(currentIndex);
updateScoreDisplay();

function parseTimeFromFilename(filename) {
  const base = filename.split("/").pop();
  const nameWithoutExt = base.replace(/\.[^.]+$/, "");
  const normalized = nameWithoutExt.replace(/[-_.]/g, ":");
  const parts = normalized.split(":");
  if (parts.length !== 2) {
    console.warn(`Could not parse time from "${filename}"`);
    return "??:??";
  }
  const hour = String(parseInt(parts[0], 10));
  const minute = String(parseInt(parts[1], 10)).padStart(2, "0");
  return `${hour}:${minute}`;
}

function createOptions(correct) {
  const options = new Set([correct]);
  while (options.size < 4) {
    options.add(generateRandomTime());
  }
  return shuffle(Array.from(options));
}

function generateRandomTime() {
  const hour = Math.floor(Math.random() * 12) + 1; // 1-12
  const minute = Math.floor(Math.random() * 12) * 5; // 0,5,...55
  return `${hour}:${minute.toString().padStart(2, "0")}`;
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function renderNavigation() {
  questionList.innerHTML = "";
  questions.forEach((q, idx) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = q.number;
    button.classList.toggle("answered", q.answered);
    button.classList.toggle("active", idx === currentIndex);
    button.addEventListener("click", () => {
      currentIndex = idx;
      renderNavigation();
      renderQuestion(currentIndex);
      button.blur();
    });
    li.appendChild(button);
    questionList.appendChild(li);
  });
}

function renderQuestion(index) {
  const q = questions[index];
  questionRegion.innerHTML = "";

  const card = document.createElement("article");
  card.className = "card";
  card.id = q.id;

  const header = document.createElement("header");
  const title = document.createElement("h3");
  title.textContent = `Question ${q.number}`;
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = "Select the matching time";
  header.appendChild(title);
  header.appendChild(tag);
  card.appendChild(header);

  const imageWrapper = document.createElement("div");
  imageWrapper.className = "image-wrapper";
  const img = document.createElement("img");
  img.src = `${imageFolder}${q.filename}`;
  img.alt = `Clock showing time for question ${q.number}`;
  imageWrapper.appendChild(img);
  card.appendChild(imageWrapper);

  const optionsGrid = document.createElement("div");
  optionsGrid.className = "options";

  q.options.forEach((optionText) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = optionText;
    btn.addEventListener("click", () => handleAnswer(q, optionText, optionsGrid));
    optionsGrid.appendChild(btn);
  });

  card.appendChild(optionsGrid);
  questionRegion.appendChild(card);
}

function handleAnswer(question, selected, optionsGrid) {
  const isCorrect = selected === question.correctTime;

  const buttons = Array.from(optionsGrid.querySelectorAll(".option"));
  buttons.forEach((btn) => {
    btn.disabled = true;
    btn.classList.remove("selected", "correct", "incorrect");
  });

  const correctButton = buttons.find((btn) => btn.textContent === question.correctTime);
  if (correctButton) {
    correctButton.classList.add("correct");
  }

  const selectedButton = buttons.find((btn) => btn.textContent === selected);
  if (selectedButton && selected !== question.correctTime) {
    selectedButton.classList.add("incorrect");
  } else if (selectedButton) {
    selectedButton.classList.add("selected");
  }

  if (!question.answered) {
    question.answered = true;
    question.result = isCorrect ? "correct" : "incorrect";
    if (isCorrect) {
      score += 1;
    }
    updateScoreDisplay();
  }
  renderNavigation();

  const message = isCorrect
    ? `Correct. The time is ${question.correctTime}.`
    : `Incorrect. The correct time is ${question.correctTime}.`;

  speak(message, () => moveToNextQuestion());
}

function moveToNextQuestion() {
  currentIndex = (currentIndex + 1) % questions.length;
  renderNavigation();
  renderQuestion(currentIndex);
  scrollToTop();
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateScoreDisplay() {
  scoreValue.textContent = `${score} / ${questions.length}`;
}

function speak(text, onEnd) {
  if (!("speechSynthesis" in window)) {
    if (typeof onEnd === "function") onEnd();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  let finished = false;

  const cleanup = () => {
    if (finished) return;
    finished = true;
    if (typeof onEnd === "function") onEnd();
  };

  utterance.onend = cleanup;
  utterance.onerror = cleanup;

  // Chrome occasionally needs a resume after cancel; harmless elsewhere.
  if (speechSynthesis.paused) {
    speechSynthesis.resume();
  }
  speechSynthesis.speak(utterance);

  // Failsafe: ensure we still progress if speech is blocked.
  setTimeout(cleanup, 5000);
}
