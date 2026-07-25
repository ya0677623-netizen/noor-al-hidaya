// يحافظ هذا الملف على طريقة الاختبار واحتساب الدرجة، ويهتم بعرض الواجهة والتنقل فقط.
let currentQuestion = 0;
let userAnswers = new Array(quizQuestions.length).fill(null);

const levelNames = { easy: "المستوى السهل", medium: "المستوى المتوسط", advanced: "المستوى الصعب" };
const arabicNumbers = new Intl.NumberFormat("ar-EG");

const elements = {
  welcome: document.getElementById("welcome-screen"), quiz: document.getElementById("quiz-screen"), results: document.getElementById("result-screen"),
  start: document.getElementById("start-btn"), levelBadge: document.getElementById("level-badge"), questionCounter: document.getElementById("question-counter"),
  progressPercent: document.getElementById("progress-percent"), progressTrack: document.querySelector(".progress-track"), progressBar: document.getElementById("progress-bar"),
  questionCard: document.getElementById("question-card"), questionNumber: document.getElementById("question-number"), questionText: document.getElementById("question-text"), answers: document.getElementById("answers"),
  previous: document.getElementById("previous-btn"), next: document.getElementById("next-btn"), scoreText: document.getElementById("score-text"), encouragement: document.getElementById("encouragement"),
  reviewList: document.getElementById("review-list"), restart: document.getElementById("restart-btn")
};

function renderQuestion() {
  const question = quizQuestions[currentQuestion];
  const selectedAnswer = userAnswers[currentQuestion];
  const position = currentQuestion + 1;
  const percent = Math.round((position / quizQuestions.length) * 100);

  elements.questionCard.classList.remove("question-enter");
  void elements.questionCard.offsetWidth;
  elements.questionCard.classList.add("question-enter");
  elements.levelBadge.textContent = levelNames[question.level];
  elements.levelBadge.dataset.level = question.level;
  elements.questionCounter.textContent = `السؤال ${arabicNumbers.format(position)} من ${arabicNumbers.format(quizQuestions.length)}`;
  elements.progressPercent.textContent = `${arabicNumbers.format(percent)}٪`;
  elements.progressBar.style.width = `${percent}%`;
  elements.progressTrack.setAttribute("aria-valuenow", position);
  elements.questionNumber.textContent = `السؤال ${arabicNumbers.format(position)}`;
  elements.questionText.textContent = question.question;
  elements.answers.innerHTML = "";

  question.options.forEach((option, index) => {
    const choice = document.createElement("label");
    choice.className = `answer-option${selectedAnswer === index ? " selected" : ""}`;
    choice.innerHTML = `<input type="radio" name="answer" value="${index}" ${selectedAnswer === index ? "checked" : ""}><span class="choice-letter">${arabicNumbers.format(index + 1)}</span><span class="choice-text"></span><span class="check-icon">✓</span>`;
    choice.querySelector(".choice-text").textContent = option;
    choice.querySelector("input").addEventListener("change", () => {
      userAnswers[currentQuestion] = index;
      renderQuestion();
    });
    elements.answers.appendChild(choice);
  });

  elements.previous.disabled = currentQuestion === 0;
  elements.next.innerHTML = currentQuestion === quizQuestions.length - 1
    ? "إنهاء الاختبار <span>←</span>"
    : "التالي <span>←</span>";
}

function moveToQuestion(nextIndex) {
  currentQuestion = nextIndex;
  renderQuestion();
}

function getEncouragement(score) {
  const ratio = score / quizQuestions.length;

  if (ratio === 1) return "ما شاء الله! إجابات كاملة، زادك الله علماً ونوراً.";
  if (ratio >= 0.7) return "أحسنت جداً! لديك معرفة جميلة، وواصل التعلّم لتبلغ التميز.";
  if (ratio >= 0.4) return "بداية موفقة! راجع الإجابات وستزداد معرفةً بإذن الله.";

  return "كل سؤال فرصة للتعلّم. راجع الشرح وحاول مرة أخرى بكل ثقة.";
}

function showResults() {
  const score = userAnswers.reduce(
    (total, answer, index) => total + (answer === quizQuestions[index].correctAnswer ? 1 : 0),
    0
  );

  elements.scoreText.textContent = `${arabicNumbers.format(score)} / ${arabicNumbers.format(quizQuestions.length)}`;
  elements.encouragement.textContent = getEncouragement(score);
  elements.reviewList.innerHTML = "";

  quizQuestions.forEach((question, index) => {
    const answer = userAnswers[index];
    const correct = answer === question.correctAnswer;
    const item = document.createElement("article");

    item.className = `review-item ${correct ? "correct" : "incorrect"}`;
    item.innerHTML = `
      <div class="review-topline">
        <span class="review-status">${correct ? "✓ إجابة صحيحة" : "✕ تحتاج مراجعة"}</span>
        <span>السؤال ${arabicNumbers.format(index + 1)}</span>
      </div>
      <h4></h4>
      <div class="review-answer"><strong>إجابتك</strong><span></span></div>
      <div class="review-answer right-answer"><strong>الإجابة الصحيحة</strong><span></span></div>
      <p class="explanation"><strong>التوضيح</strong><span></span></p>
    `;

    item.querySelector("h4").textContent = question.question;
    item.querySelector(".review-answer span").textContent = answer === null
      ? "لم تُجب عن هذا السؤال"
      : question.options[answer];
    item.querySelector(".right-answer span").textContent = question.options[question.correctAnswer];
    item.querySelector(".explanation span").textContent = question.explanation;

    elements.reviewList.appendChild(item);
  });

  elements.quiz.classList.add("hidden");
  elements.results.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

elements.start.addEventListener("click", () => {
  elements.welcome.classList.add("hidden");
  elements.quiz.classList.remove("hidden");
  renderQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

elements.previous.addEventListener("click", () => {
  if (currentQuestion > 0) moveToQuestion(currentQuestion - 1);
});

elements.next.addEventListener("click", () => {
  if (currentQuestion === quizQuestions.length - 1) showResults();
  else moveToQuestion(currentQuestion + 1);
});

elements.restart.addEventListener("click", () => {
  currentQuestion = 0;
  userAnswers = new Array(quizQuestions.length).fill(null);
  elements.results.classList.add("hidden");
  elements.welcome.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// مشاركة رابط الاختبار عبر تطبيقات الهاتف المتاحة، مثل واتساب وفيسبوك وتيليجرام.
document.getElementById("share-btn").addEventListener("click", async () => {
  const shareData = {
    title: "نور الهداية | اختبار شرعي",
    text: "شاركها مع رفاقك كي نتشارك الأجر.",
    url: "https://ya0677623-netizen.github.io/noor-al-hidaya/"
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareData.url);
      alert("تم نسخ رابط الاختبار. يمكنك مشاركته مع رفاقك.");
    } else {
      prompt("انسخ رابط الاختبار وشاركه مع رفاقك:", shareData.url);
    }
  } catch (error) {
    // إذا أغلق المستخدم نافذة المشاركة فلا نعرض أي رسالة خطأ.
  }
});
