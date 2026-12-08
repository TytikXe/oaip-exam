let currentQuizMode = 'quiz';
let currentTopicIndex = 0;
let currentQuizQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let incorrectQuestions = [];
let cardIndex = 0;
let cardFlipped = false;

// ===================== TABS =====================

function switchTab(index) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-' + index).classList.add('active');
    document.querySelectorAll('.nav-tab')[index].classList.add('active');
}

// ===================== ТЕОРИЯ =====================

function initTheory() {
    const topicsList = document.getElementById('topicsList');
    theoryTopics.forEach((topic, index) => {
        const btn = document.createElement('button');
        btn.className = 'topic-btn' + (index === 0 ? ' active' : '');
        btn.textContent = topic.title;
        btn.onclick = () => showTopic(index, btn);
        topicsList.appendChild(btn);
    });
    showTopic(0, topicsList.firstChild);
}

function showTopic(index, btn) {
    document.querySelectorAll('.topic-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const content = document.getElementById('topicContent');
    content.innerHTML = theoryTopics[index].content;
    content.scrollTop = 0;
    currentTopicIndex = index;
}

// ===================== КВИЗ =====================

function initQuiz() {
    const modesContainer = document.getElementById('quizModes');
    const modes = [
        { id: 'quiz', icon: '❓', label: 'Обычный Квиз', desc: 'Вопросы с вариантами ответов — всегда в случайном порядке' },
        { id: 'cards', icon: '🃏', label: 'Карточки', desc: 'Нажми на карточку — увидишь определение' }
    ];

    modes.forEach(mode => {
        const btn = document.createElement('button');
        btn.className = 'mode-btn' + (mode.id === currentQuizMode ? ' active' : '');
        btn.innerHTML = `<div>${mode.icon}</div><div>${mode.label}</div><div>${mode.desc}</div>`;
        btn.onclick = () => selectMode(mode.id, btn);
        modesContainer.appendChild(btn);
    });

    renderQuizSetup();
}

function selectMode(mode, btnElement) {
    currentQuizMode = mode;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
    const qc = document.getElementById('quizContainer');
    qc.innerHTML = '';
    renderQuizSetup();
    document.getElementById('quizSetup').style.display = 'block';
}

function renderQuizSetup() {
    const container = document.getElementById('quizSetup');

    if (currentQuizMode === 'quiz') {
        const topicGroups = [...new Set(quizQuestions.map(q => q.topic))];
        container.innerHTML = `
            <h3 style="margin-bottom:15px;color:var(--primary);font-size:1.3em">Выберите темы для квиза:</h3>
            <div style="display:flex;gap:10px;margin-bottom:15px;flex-wrap:wrap">
                <button onclick="toggleAllTopics(true)" style="padding:8px 18px;border-radius:10px;border:2px solid var(--primary);background:var(--primary);color:white;cursor:pointer;font-weight:600;transition:all 0.3s">Выбрать все</button>
                <button onclick="toggleAllTopics(false)" style="padding:8px 18px;border-radius:10px;border:2px solid var(--primary);background:white;color:var(--primary);cursor:pointer;font-weight:600;transition:all 0.3s">Снять все</button>
            </div>
            <div class="topics-checklist" id="topicsChecklist" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:20px">
                ${topicGroups.map(t => `
                    <label style="display:flex;align-items:center;gap:10px;background:white;padding:12px 16px;border-radius:10px;cursor:pointer;border:2px solid transparent;transition:all 0.3s" onmouseenter="this.style.borderColor='var(--primary)'" onmouseleave="this.style.borderColor='transparent'">
                        <input type="checkbox" id="topic_${t}" value="${t}" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer">
                        <span style="font-weight:500">${t}</span>
                    </label>
                `).join('')}
            </div>
            <button class="start-quiz-btn" onclick="startQuiz()">▶ Начать квиз (случайный порядок)</button>
        `;
    } else if (currentQuizMode === 'cards') {
        const cardTopics = [...new Set(flashcardQuestions.map(c => c.topic || 'Общие'))];
        container.innerHTML = `
            <h3 style="margin-bottom:15px;color:var(--primary);font-size:1.3em">Выберите темы для карточек:</h3>
            <div style="display:flex;gap:10px;margin-bottom:15px;flex-wrap:wrap">
                <button onclick="toggleAllCardTopics(true)" style="padding:8px 18px;border-radius:10px;border:2px solid var(--primary);background:var(--primary);color:white;cursor:pointer;font-weight:600;transition:all 0.3s">Выбрать все</button>
                <button onclick="toggleAllCardTopics(false)" style="padding:8px 18px;border-radius:10px;border:2px solid var(--primary);background:white;color:var(--primary);cursor:pointer;font-weight:600;transition:all 0.3s">Снять все</button>
            </div>
            <div class="topics-checklist" id="cardTopicsChecklist" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:20px">
                ${cardTopics.map(t => `
                    <label style="display:flex;align-items:center;gap:10px;background:white;padding:12px 16px;border-radius:10px;cursor:pointer;border:2px solid transparent;transition:all 0.3s" onmouseenter="this.style.borderColor='var(--primary)'" onmouseleave="this.style.borderColor='transparent'">
                        <input type="checkbox" class="card-topic-check" value="${t}" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer">
                        <span style="font-weight:500">${t}</span>
                    </label>
                `).join('')}
            </div>
            <button class="start-quiz-btn" onclick="startCards()">▶ Начать карточки</button>
        `;
    }
}

function toggleAllTopics(state) {
    document.querySelectorAll('#topicsChecklist input[type=checkbox]').forEach(cb => cb.checked = state);
}

function startQuiz() {
    const checkedTopics = Array.from(document.querySelectorAll('#topicsChecklist input:checked')).map(i => i.value);
    if (checkedTopics.length === 0) {
        alert('Выберите хотя бы одну тему!');
        return;
    }

    // Всегда случайный порядок
    let questions = quizQuestions.filter(q => checkedTopics.includes(q.topic));
    questions = [...questions].sort(() => Math.random() - 0.5);

    currentQuizQuestions = questions;
    currentQuestionIndex = 0;
    userAnswers = [];
    incorrectQuestions = [];

    document.getElementById('quizSetup').style.display = 'none';
    document.getElementById('quizModes').style.display = 'none';
    renderQuestion();
}

function renderQuestion() {
    const q = currentQuizQuestions[currentQuestionIndex];
    const container = document.getElementById('quizContainer');
    const totalCorrect = userAnswers.filter((a, i) => a === currentQuizQuestions[i]?.correct).length;
    const progress = Math.round(((currentQuestionIndex) / currentQuizQuestions.length) * 100);

    // Перемешать варианты ответов
    const shuffled = q.options.map((opt, i) => ({ opt, orig: i })).sort(() => Math.random() - 0.5);

    container.innerHTML = `
        <div class="quiz-header">
            <div class="quiz-progress-bar">
                <div class="quiz-progress-fill" style="width:${progress}%"></div>
            </div>
            <div class="quiz-stats">
                <div class="stat-item"><span style="color:var(--primary)">📊 Вопрос</span> ${currentQuestionIndex + 1} / ${currentQuizQuestions.length}</div>
                <div class="stat-item"><span style="color:var(--secondary)">🏷️</span> ${q.topic}</div>
                <div class="stat-item" style="color:var(--success)">✓ ${totalCorrect} правильно</div>
            </div>
        </div>
        <div class="quiz-question">
            <div class="question-number">Вопрос ${currentQuestionIndex + 1}</div>
            <div class="question-text">${q.question}</div>
            <div class="quiz-options" id="quizOptions">
                ${shuffled.map(({ opt, orig }) => `
                    <button class="quiz-option" onclick="selectAnswer(${orig})" data-orig="${orig}">${opt}</button>
                `).join('')}
            </div>
            <div class="explanation" id="explanation">
                <strong>💡 Объяснение:</strong> ${q.explanation}
            </div>
        </div>
        <div class="quiz-buttons" id="quizButtons">
            <button class="quiz-btn btn-next" id="nextBtn" onclick="nextQuestion()" disabled style="opacity:0.5;cursor:not-allowed">
                ${currentQuestionIndex + 1 < currentQuizQuestions.length ? 'Следующий →' : 'Завершить 🏁'}
            </button>
        </div>
    `;
}

function selectAnswer(origIndex) {
    const q = currentQuizQuestions[currentQuestionIndex];
    const options = document.querySelectorAll('.quiz-option');

    options.forEach(opt => {
        opt.disabled = true;
        const orig = parseInt(opt.dataset.orig);
        if (orig === q.correct) {
            opt.classList.add('correct');
            opt.style.transform = 'translateX(10px)';
        } else if (orig === origIndex && orig !== q.correct) {
            opt.classList.add('incorrect');
        }
    });

    if (origIndex !== q.correct) {
        incorrectQuestions.push(currentQuestionIndex);
    }

    userAnswers.push(origIndex);
    document.getElementById('explanation').classList.add('show');

    const nextBtn = document.getElementById('nextBtn');
    nextBtn.disabled = false;
    nextBtn.style.opacity = '1';
    nextBtn.style.animation = 'pulse 0.6s ease';
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex >= currentQuizQuestions.length) {
        showResults();
    } else {
        renderQuestion();
    }
}

function showResults() {
    const correct = userAnswers.filter((a, i) => a === currentQuizQuestions[i].correct).length;
    const total = currentQuizQuestions.length;
    const percentage = Math.round(correct / total * 100);

    let emoji = '😐';
    let message = '';
    if (percentage >= 90) { emoji = '🏆'; message = 'Отлично! Вы великолепно знаете материал!'; }
    else if (percentage >= 70) { emoji = '👍'; message = 'Хорошо! Есть небольшие пробелы.'; }
    else if (percentage >= 50) { emoji = '📚'; message = 'Неплохо, но нужно повторить материал.'; }
    else { emoji = '💪'; message = 'Нужно больше практики. Не сдавайся!'; }

    const container = document.getElementById('quizContainer');
    container.innerHTML = `
        <div class="quiz-result">
            <div style="font-size:4em">${emoji}</div>
            <div class="result-score">${correct} / ${total}</div>
            <div class="result-message">${message}</div>
            <div style="display:flex;justify-content:center;gap:30px;margin:20px 0;flex-wrap:wrap">
                <div style="background:rgba(16,185,129,0.1);border-radius:12px;padding:20px 30px;text-align:center">
                    <div style="font-size:2em;font-weight:800;color:var(--success)">${correct}</div>
                    <div style="color:rgba(0,0,0,0.6)">Правильно</div>
                </div>
                <div style="background:rgba(239,68,68,0.1);border-radius:12px;padding:20px 30px;text-align:center">
                    <div style="font-size:2em;font-weight:800;color:var(--danger)">${total - correct}</div>
                    <div style="color:rgba(0,0,0,0.6)">Ошибок</div>
                </div>
                <div style="background:rgba(102,126,234,0.1);border-radius:12px;padding:20px 30px;text-align:center">
                    <div style="font-size:2em;font-weight:800;color:var(--primary)">${percentage}%</div>
                    <div style="color:rgba(0,0,0,0.6)">Результат</div>
                </div>
            </div>

            ${incorrectQuestions.length > 0 ? `
                <div class="result-details">
                    <h4 style="color:var(--danger);margin-bottom:15px;font-size:1.1em">❌ Вопросы с ошибками:</h4>
                    ${incorrectQuestions.map(qi => `
                        <div class="result-item incorrect">
                            <strong style="color:var(--secondary)">${currentQuizQuestions[qi].topic}</strong><br>
                            <span style="color:var(--dark)">${currentQuizQuestions[qi].question}</span><br>
                            <span style="color:var(--success)">✓ Правильно: ${currentQuizQuestions[qi].options[currentQuizQuestions[qi].correct]}</span>
                        </div>
                    `).join('')}
                </div>
            ` : '<div style="color:var(--success);font-size:1.3em;margin:20px 0">🎉 Все ответы правильные!</div>'}

            <div class="result-buttons">
                ${incorrectQuestions.length > 0 ? `
                    <button class="quiz-btn btn-retry" onclick="retryIncorrect()">🔄 Повторить ошибки (${incorrectQuestions.length})</button>
                ` : ''}
                <button class="quiz-btn btn-next" onclick="restartQuiz()" style="max-width:200px">🔁 Снова</button>
                <button class="quiz-btn btn-home" onclick="backToSetup()">🏠 В меню</button>
            </div>
        </div>
    `;
}

function retryIncorrect() {
    const wrongOnes = incorrectQuestions.map(i => currentQuizQuestions[i]);
    currentQuizQuestions = wrongOnes.sort(() => Math.random() - 0.5);
    currentQuestionIndex = 0;
    userAnswers = [];
    incorrectQuestions = [];
    renderQuestion();
}

function restartQuiz() {
    currentQuizQuestions = [...currentQuizQuestions].sort(() => Math.random() - 0.5);
    currentQuestionIndex = 0;
    userAnswers = [];
    incorrectQuestions = [];
    renderQuestion();
}

function backToSetup() {
    document.getElementById('quizSetup').style.display = 'block';
    document.getElementById('quizModes').style.display = 'grid';
    document.getElementById('quizContainer').innerHTML = '';
}

// ===================== КАРТОЧКИ =====================

function toggleAllCardTopics(state) {
    document.querySelectorAll('.card-topic-check').forEach(cb => cb.checked = state);
}

function startCards() {
    const checkedTopics = Array.from(document.querySelectorAll('.card-topic-check:checked')).map(i => i.value);
    if (checkedTopics.length === 0) { alert('Выберите хотя бы одну тему!'); return; }
    const filtered = flashcardQuestions.filter(c => {
        const topic = c.topic || 'Общие';
        return checkedTopics.includes(topic);
    });
    window._currentCards = [...filtered].sort(() => Math.random() - 0.5);
    cardIndex = 0;
    cardFlipped = false;
    document.getElementById('quizSetup').style.display = 'none';
    document.getElementById('quizModes').style.display = 'none';
    renderCard();
}

function renderCard() {
    const cards = window._currentCards;
    const card = cards[cardIndex];
    const container = document.getElementById('quizContainer');

    container.innerHTML = `
        <div style="margin-bottom:25px">
            <div style="display:flex;justify-content:space-between;align-items:center;background:var(--gray);padding:15px 20px;border-radius:12px;border:1px solid #e5e5e5">
                <div style="font-weight:700;color:var(--primary)">Карточка ${cardIndex + 1} / ${cards.length}</div>
                <div style="font-size:0.9em;color:#888">${cardFlipped ? '📖 Определение' : '🃏 Нажмите для определения'}</div>
            </div>
        </div>
        <div class="card-container">
            <div class="card" id="flashCard" onclick="flipCard()" style="
                background: ${cardFlipped ? 'linear-gradient(135deg,#059669,#10b981)' : 'linear-gradient(135deg,var(--primary),var(--primary-light))'};
                min-height: 320px; height: auto; display: flex; align-items: center; justify-content: center; padding: 50px 40px; cursor: pointer; position: relative;
            ">
                <div style="text-align:center;color:white;width:100%;z-index:2;position:relative">
                    <div style="font-size:0.75em;font-weight:700;text-transform:uppercase;letter-spacing:2.5px;opacity:0.75;margin-bottom:25px">
                        ${cardFlipped ? '📖 ОПРЕДЕЛЕНИЕ' : '🃏 ТЕРМИН'}
                    </div>
                    <div style="font-size:${cardFlipped ? '1.15em' : '1.6em'};font-weight:${cardFlipped ? '500' : '700'};line-height:1.7;word-break:break-word">
                        ${cardFlipped ? card.definition : card.term}
                    </div>
                    <div style="margin-top:35px;font-size:0.85em;opacity:0.65;transition:all 0.3s">
                        ${cardFlipped ? '👈 Нажмите для термина' : '👉 Нажмите для определения'}
                    </div>
                </div>
            </div>
        </div>
        <div class="quiz-buttons" style="justify-content:center">
            <button class="quiz-btn" onclick="prevCard()" ${cardIndex === 0 ? 'disabled style="opacity:0.4"' : ''}>← Назад</button>
            ${cardIndex < cards.length - 1
                ? `<button class="quiz-btn btn-next" onclick="nextCard()">Следующая →</button>`
                : `<button class="quiz-btn btn-retry" onclick="shuffleAndRestart()">🔀 Перемешать</button>
                   <button class="quiz-btn btn-home" onclick="backToSetup()">🏠 В меню</button>`}
        </div>
    `;
}

function flipCard() {
    cardFlipped = !cardFlipped;
    renderCard();
}

function nextCard() {
    cardIndex++;
    cardFlipped = false;
    renderCard();
}

function prevCard() {
    cardIndex--;
    cardFlipped = false;
    renderCard();
}

function shuffleAndRestart() {
    window._currentCards = [...window._currentCards].sort(() => Math.random() - 0.5);
    cardIndex = 0;
    cardFlipped = false;
    renderCard();
}

// ===================== ТЕСТЫ =====================

function initTests() {
    const grid = document.getElementById('testsGrid');
    testVariants.forEach(variant => {
        const card = document.createElement('div');
        card.className = 'test-card';
        card.innerHTML = `
            <div>📋</div>
            <div>Вариант ${variant.num}</div>
            <div>${variant.questions.length} заданий</div>
        `;
        card.onclick = () => showTestVariant(variant);
        grid.appendChild(card);
    });
}

function formatCode(raw) {
    // Убираем лишние пробелы в начале/конце
    const lines = raw.split('\n');
    const lineNums = lines.map((_, i) => String(i + 1).padStart(2, ' ')).join('\n');
    const escaped = raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return `<div class="answer-box"><div class="answer-box-lines">${lineNums}</div><div class="answer-box-code">${escaped}</div></div>`;
}

function showTestVariant(variant) {
    document.getElementById('testsGrid').style.display = 'none';

    const container = document.getElementById('testViewContainer');
    container.innerHTML = `
        <div class="test-view">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:30px;flex-wrap:wrap;gap:15px">
                <h2 style="color:var(--primary)">📋 Вариант ${variant.num}</h2>
                <button onclick="backToTests()" style="background:var(--primary);color:white;padding:10px 20px;border:none;border-radius:10px;cursor:pointer;font-weight:600;transition:all 0.3s">← Все варианты</button>
            </div>
            <div class="test-questions-container">
                ${variant.questions.map((q, i) => `
                    <div class="test-question-item">
                        <div class="test-question-num">📝 Задание ${i + 1}</div>
                        <div class="test-question-text">${q.question}</div>
                        <button class="show-answer-btn" id="btn_${variant.num}_${i}" onclick="toggleAnswer(${variant.num}, ${i})">
                            👁 Показать решение
                        </button>
                        <div id="answer_${variant.num}_${i}" style="display:none">
                            ${formatCode(q.answer)}
                            <div class="explanation-box">
                                <strong style="color:var(--primary)">💡 Объяснение:</strong><br>
                                ${q.explanation}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function toggleAnswer(varNum, idx) {
    const answerDiv = document.getElementById(`answer_${varNum}_${idx}`);
    const btn = document.getElementById(`btn_${varNum}_${idx}`);
    const isHidden = answerDiv.style.display === 'none';
    if (isHidden) {
        answerDiv.style.display = 'block';
        answerDiv.style.animation = 'slideUp 0.4s ease';
        btn.textContent = '🙈 Скрыть решение';
        btn.style.background = 'linear-gradient(135deg,#6c757d,#495057)';
    } else {
        answerDiv.style.display = 'none';
        btn.textContent = '👁 Показать решение';
        btn.style.background = 'linear-gradient(135deg,var(--primary),var(--secondary))';
    }
}

function backToTests() {
    document.getElementById('testsGrid').style.display = 'grid';
    document.getElementById('testViewContainer').innerHTML = '';
}

// ===================== INIT =====================

function createParticles() {
    const bg = document.getElementById('bgAnimated');
    if (!bg) return;
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 20 + 5;
        p.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${Math.random() * 100}%;
            animation-duration: ${Math.random() * 20 + 15}s;
            animation-delay: ${Math.random() * 10}s;
            opacity: ${Math.random() * 0.4 + 0.1};
            background: rgba(255,255,255,${Math.random() * 0.15 + 0.05});
        `;
        bg.appendChild(p);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    createParticles();
    initTheory();
    initQuiz();
    initTests();
});
