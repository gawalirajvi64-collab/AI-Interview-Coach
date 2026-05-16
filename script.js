// ================================
//   AI INTERVIEW COACH — SCRIPT.JS
// ================================

// ============================================================
//   API KEY
// ============================================================
const API_KEY = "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";

// -- Roles --
const ROLES = [
  "Software Engineer",
  "Data Scientist",
  "Product Manager",
  "UI/UX Designer",
  "Marketing Manager",
  "Business Analyst",
  "DevOps Engineer",
  "Full Stack Developer"
];

// -- Interview types --
const INTERVIEW_TYPES = [
  {
    id: "hr",
    label: "HR Round",
    icon: "👥",
    desc: "Behavioural & personality"
  },
  {
    id: "technical",
    label: "Technical",
    icon: "💻",
    desc: "Skills & problem solving"
  },
  {
    id: "managerial",
    label: "Managerial",
    icon: "📊",
    desc: "Leadership & decisions"
  },
];

// -- Experience --
const LEVELS = [
  "Fresher",
  "Mid-Level (2-5 yrs)",
  "Senior (5+ yrs)"
];

// ================================
// STATE
// ================================
let state = {
  screen: "setup",
  role: "",
  customRole: "",
  interviewType: "hr",
  level: "Fresher",
  question: "",
  questionNum: 0,
  answer: "",
  feedbacks: [],
  finalReport: "",
  timer: 0,
  timerActive: false,
  timerInterval: null,
  tabSwitchCount: 0,
  pasteCount: 0,
  totalQuestions: 5,
  MAX_TIME: 120,
};

// ================================
// CLAUDE API
// ================================
async function callClaude(messages, systemPrompt) {

  const prompt =
    systemPrompt +
    "\n\n" +
    messages.map(m => m.content).join("\n");

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer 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"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7
      })
    }
  );

  const data = await response.json();

  console.log(data);

  return (
    data?.choices?.[0]?.message?.content ||
    data?.error?.message ||
    "No response"
  );
}

// ================================
// TIMER
// ================================
function startTimer() {

  clearInterval(state.timerInterval);

  state.timer = 0;

  state.timerInterval = setInterval(() => {

    state.timer++;

    updateTimerDisplay();

    if (state.timer >= state.MAX_TIME) {

      stopTimer();

      showWarning("⏰ Time's up!");

      setTimeout(() => {
        submitAnswer();
      }, 1000);
    }

  }, 1000);
}

function stopTimer() {
  clearInterval(state.timerInterval);
}

function formatTime(seconds) {

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");

  const secs = String(seconds % 60).padStart(2, "0");

  return `${mins}:${secs}`;
}

function updateTimerDisplay() {

  const el = document.getElementById("timer");

  if (!el) return;

  el.textContent =
    `⏱ ${formatTime(state.timer)} / ${formatTime(state.MAX_TIME)}`;
}

// ================================
// WARNING
// ================================
function showWarning(msg) {

  const toast = document.getElementById("warningToast");

  if (!toast) return;

  toast.textContent = msg;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ================================
// SETUP SCREEN
// ================================
function renderSetup() {

  const root = document.getElementById("root");

  root.innerHTML = `

  <div class="container">

    <div class="header">

      <div class="status-badge">
        ● SYSTEM ONLINE
      </div>

      <h1 class="main-title">
        AI Interview Coach
      </h1>

      <p class="subtitle">
        Practice interviews with AI
      </p>

    </div>

    <!-- ROLE -->
    <div class="card">

      <div class="card-title">
        SELECT ROLE
      </div>

      <div class="btn-group">

        ${ROLES.map(role => `
          <button
            class="select-btn ${state.role === role ? "active" : ""}"
            onclick="selectRole('${role}')"
          >
            ${role}
          </button>
        `).join("")}

      </div>

    </div>

    <!-- TYPE -->
    <div class="card">

      <div class="card-title">
        INTERVIEW TYPE
      </div>

      <div class="type-grid">

        ${INTERVIEW_TYPES.map(type => `
          <button
            class="type-btn ${state.interviewType === type.id ? "active" : ""}"
            onclick="selectType('${type.id}')"
          >

            <div class="type-icon">
              ${type.icon}
            </div>

            <div class="type-label">
              ${type.label}
            </div>

            <div class="type-desc">
              ${type.desc}
            </div>

          </button>
        `).join("")}

      </div>

    </div>

    <!-- LEVEL -->
    <div class="card">

      <div class="card-title">
        EXPERIENCE LEVEL
      </div>

      <div class="btn-group">

        ${LEVELS.map(level => `
          <button
            class="select-btn ${state.level === level ? "active" : ""}"
            onclick="selectLevel('${level}')"
          >
            ${level}
          </button>
        `).join("")}

      </div>

    </div>

    <button
      class="start-btn"
      onclick="startInterview()"
      ${!state.role ? "disabled" : ""}
    >
      START INTERVIEW →
    </button>

  </div>
  `;
}

// ================================
// INTERVIEW SCREEN
// ================================
function renderInterview() {

  const root = document.getElementById("root");

  root.innerHTML = `

  <div id="warningToast" class="warning-toast"></div>

  <div class="container">

    <div class="header">

      <div class="status-badge">
        ● LIVE INTERVIEW
      </div>

      <h1 class="main-title">
        AI Interview Coach
      </h1>

    </div>

    <div class="progress-row">

      <div>
        Question ${state.questionNum}/${state.totalQuestions}
      </div>

      <div class="timer" id="timer">
        00:00
      </div>

    </div>

    <div class="question-box">

      ${
        state.question
          ? `<div class="question-text">${state.question}</div>`
          : `<div class="loading">Generating question...</div>`
      }

    </div>

    <label class="answer-label">
      YOUR ANSWER
    </label>

    <textarea
      class="answer-textarea"
      id="answerBox"
      placeholder="Type your answer..."
      onpaste="blockPaste(event)"
    >${state.answer}</textarea>

    <button
      class="submit-btn"
      onclick="submitAnswer()"
      id="submitBtn"
    >
      SUBMIT ANSWER →
    </button>

  </div>
  `;

  updateTimerDisplay();
}

// ================================
// RESULT SCREEN
// ================================
function renderResult() {

  const root = document.getElementById("root");

  root.innerHTML = `

  <div class="container">

    <div class="header">

      <div class="status-badge">
        ● COMPLETE
      </div>

      <h1 class="main-title">
        Interview Finished
      </h1>

    </div>

    <div class="result-header">

      <div class="big-score">
        ${calcAvgScore()}/10
      </div>

      <div class="score-meta">
        Overall Performance
      </div>

    </div>

    ${state.feedbacks.map((f, i) => `
      <div class="feedback-card">

        <div class="feedback-header">
          Question ${i + 1}
        </div>

        <div class="feedback-body">

          <div class="feedback-text">
            ${f.feedback.replace(/\n/g, "<br>")}
          </div>

        </div>

      </div>
    `).join("")}

    <button
      class="restart-btn"
      onclick="resetAll()"
    >
      PRACTICE AGAIN
    </button>

  </div>
  `;
}

// ================================
// SELECT FUNCTIONS
// ================================
function selectRole(role) {
  state.role = role;
  renderSetup();
}

function selectType(type) {
  state.interviewType = type;
  renderSetup();
}

function selectLevel(level) {
  state.level = level;
  renderSetup();
}

// ================================
// START INTERVIEW
// ================================
async function startInterview() {

  state.screen = "interview";

  state.questionNum = 1;

  renderInterview();

  startTimer();

  const question = await callClaude(
    [
      {
        role: "user",
        content: "Ask first interview question"
      }
    ],
    `You are an interviewer for ${state.role}.`
  );

  state.question = question;

  renderInterview();

  startTimer();
}

// ================================
// SUBMIT ANSWER
// ================================
async function submitAnswer() {

  const answerBox = document.getElementById("answerBox");

  const answer = answerBox.value.trim();

  if (!answer) return;

  stopTimer();

  const submitBtn = document.getElementById("submitBtn");

  submitBtn.disabled = true;

  submitBtn.textContent = "ANALYZING...";

  const feedback = await callClaude(
    [
      {
        role: "user",
        content:
          `Question: ${state.question}\nAnswer: ${answer}`
      }
    ],
    `
    You are an interview coach.

    Give:
    SCORE: X/10
    STRENGTHS:
    IMPROVEMENTS:
    `
  );

  state.feedbacks.push({
    question: state.question,
    answer: answer,
    feedback: feedback
  });

  // LAST QUESTION
  if (state.questionNum >= state.totalQuestions) {

    state.screen = "result";

    renderResult();

    return;
  }

  // NEXT QUESTION
  state.questionNum++;

  state.question = "";

  renderInterview();

  startTimer();

  const nextQuestion = await callClaude(
    [
      {
        role: "user",
        content: "Ask next interview question"
      }
    ],
    `You are interviewing for ${state.role}.`
  );

  state.question = nextQuestion;

  renderInterview();

  startTimer();
}

// ================================
// PASTE BLOCK
// ================================
function blockPaste(e) {

  e.preventDefault();

  state.pasteCount++;

  showWarning("🚫 Paste blocked!");
}

// ================================
// RESET
// ================================
function resetAll() {

  stopTimer();

  state = {
    screen: "setup",
    role: "",
    customRole: "",
    interviewType: "hr",
    level: "Fresher",
    question: "",
    questionNum: 0,
    answer: "",
    feedbacks: [],
    finalReport: "",
    timer: 0,
    timerActive: false,
    timerInterval: null,
    tabSwitchCount: 0,
    pasteCount: 0,
    totalQuestions: 5,
    MAX_TIME: 120,
  };

  renderSetup();
}

// ================================
// SCORE
// ================================
function calcAvgScore() {

  let total = 0;

  state.feedbacks.forEach(f => {

    const match = f.feedback.match(/SCORE:\s*(\d+)/i);

    if (match) {
      total += parseInt(match[1]);
    }

  });

  return Math.round(total / state.feedbacks.length);
}

// ================================
// START APP
// ================================
renderSetup();