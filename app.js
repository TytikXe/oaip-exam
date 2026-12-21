let currentQuizMode = 'quiz';
let currentQuizQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let incorrectQuestions = [];
let cardIndex = 0;
let cardFlipped = false;
let activeTestCard;

const practiceBlockByTopic = new Map(examBlocks.flatMap(block =>
    block.practiceTopics.map(topic => [topic, block.title])
));
const practiceTopic = topic => practiceBlockByTopic.get(topic) ?? topic;
const quizBank = [
    ...examQuestions.map(q => ({
        topic: q.topic, question: q.prompt, options: q.options, correct: 0, explanation: q.answer
    })),
    ...quizQuestions.map(q => ({ ...q, topic: practiceTopic(q.topic) }))
];
const cardBank = [
    ...examQuestions.map(q => ({ topic: q.topic, term: q.title, definition: q.answer })),
    ...flashcardQuestions.map(card => ({ ...card, topic: practiceTopic(card.topic) }))
];

function escapeHtml(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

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
    const blocks = examBlocks.map(block => ({
        title: block.title,
        topics: examQuestions.filter(q => q.topic === block.title).map(q => ({
            title: `${q.number}. ${q.title}`,
            content: `<h3>${q.number}. ${escapeHtml(q.title)}</h3><p>${escapeHtml(q.answer)}</p>`
        }))
    }));
    blocks.push({ title: 'Дополнительные материалы', topics: theoryTopics });

    blocks.forEach((block, index) => {
        const group = document.createElement('details');
        group.className = 'theory-group';
        group.open = index === 0;
        const heading = document.createElement('summary');
        heading.textContent = block.title;
        group.append(heading);

        block.topics.forEach(topic => {
            const btn = document.createElement('button');
            btn.className = 'topic-btn';
            btn.textContent = topic.title;
            btn.onclick = () => {
                showTopic(topic, btn);
                const content = document.getElementById('topicContent');
                if (content.getBoundingClientRect().top >= window.innerHeight) {
                    content.scrollIntoView({ block: 'start' });
                }
            };
            group.append(btn);
        });
        topicsList.append(group);
    });
    showTopic(blocks[0].topics[0], topicsList.querySelector('.topic-btn'));
}

function showTopic(topic, btn) {
    document.querySelectorAll('.topic-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const content = document.getElementById('topicContent');
    content.innerHTML = topic.content;
    content.scrollTop = 0;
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
        const topicGroups = [...new Set(quizBank.map(q => q.topic))];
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
        const cardTopics = [...new Set(cardBank.map(c => c.topic))];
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
    let questions = quizBank.filter(q => checkedTopics.includes(q.topic));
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
            <div class="question-text">${escapeHtml(q.question)}</div>
            <div class="quiz-options" id="quizOptions">
                ${shuffled.map(({ opt, orig }) => `
                    <button class="quiz-option" onclick="selectAnswer(${orig})" data-orig="${orig}">${escapeHtml(opt)}</button>
                `).join('')}
            </div>
            <div class="explanation" id="explanation">
                <strong>💡 Объяснение:</strong> ${escapeHtml(q.explanation)}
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
                            <span style="color:var(--dark)">${escapeHtml(currentQuizQuestions[qi].question)}</span><br>
                            <span style="color:var(--success)">✓ Правильно: ${escapeHtml(currentQuizQuestions[qi].options[currentQuizQuestions[qi].correct])}</span>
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
    const filtered = cardBank.filter(card => checkedTopics.includes(card.topic));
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
                        ${escapeHtml(cardFlipped ? card.definition : card.term)}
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
    renderTestCards('ticketsGrid', examTickets, ticket => ({
        title: `Билет ${ticket.num}`,
        subtitle: '2 вопроса и задача',
        open: () => showExamTicket(ticket)
    }));
    renderTestCards('testsGrid', testVariants, variant => ({
        title: `Вариант ${variant.num}`,
        subtitle: `Заданий: ${variant.questions.length}`,
        open: () => showTestVariant(variant)
    }));
}

function renderTestCards(gridId, items, describe) {
    const grid = document.getElementById(gridId);
    items.forEach(item => {
        const { title, subtitle, open } = describe(item);
        const card = document.createElement('button');
        card.className = 'test-card';
        card.innerHTML = `
            <span aria-hidden="true">📋</span>
            <span>${title}</span>
            <span>${subtitle}</span>
        `;
        card.onclick = () => {
            activeTestCard = card;
            open();
        };
        grid.appendChild(card);
    });
}

function formatCode(raw) {
    // Убираем лишние пробелы в начале/конце
    const lines = raw.split('\n');
    const lineNums = lines.map((_, i) => String(i + 1).padStart(2, ' ')).join('\n');
    const escaped = escapeHtml(raw);
    return `<div class="answer-box"><div class="answer-box-lines">${lineNums}</div><div class="answer-box-code">${escaped}</div></div>`;
}

function showTestVariant(variant) {
    showTestView(`Вариант ${variant.num}`, variant.questions.map((q, index) => ({
        label: `Задание ${index + 1}`,
        question: q.question,
        buttonLabel: 'Показать решение',
        answer: `${formatCode(q.answer)}<div class="explanation-box">${escapeHtml(q.explanation)}</div>`
    })));
}

function showExamTicket(ticket) {
    const questions = ticket.questions.map((q, index) => ({
        label: `Вопрос ${index + 1}`,
        question: q.title,
        buttonLabel: 'Показать ответ',
        answer: `<div class="explanation-box">${escapeHtml(q.answer)}</div>`
    }));
    questions.push({
        label: 'Практическая задача',
        question: ticket.task.question,
        code: ticket.task.code,
        buttonLabel: 'Показать решение',
        answer: `<div class="explanation-box">${escapeHtml(ticket.task.answer)}</div>`
    });
    showTestView(`Билет ${ticket.num}`, questions);
}

function showTestView(title, questions) {
    document.getElementById('testsCatalog').hidden = true;
    const container = document.getElementById('testViewContainer');
    container.innerHTML = `
        <div class="test-view">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:30px;flex-wrap:wrap;gap:15px">
                <h2 style="color:var(--primary)">📋 ${title}</h2>
                <button onclick="backToTests()" style="background:var(--primary);color:white;padding:10px 20px;border:none;border-radius:10px;cursor:pointer;font-weight:600;transition:all 0.3s">← Все варианты</button>
            </div>
            <div class="test-questions-container">
                ${questions.map((q, i) => `
                    <div class="test-question-item">
                        <div class="test-question-num">${q.label}</div>
                        <div class="test-question-text">${escapeHtml(q.question)}</div>
                        ${q.code ? formatCode(q.code) : ''}
                        <button class="show-answer-btn" data-label="${q.buttonLabel}" aria-controls="answer_${i}" aria-expanded="false" onclick="toggleAnswer(this)">
                            ${q.buttonLabel}
                        </button>
                        <div id="answer_${i}" class="test-answer" hidden>${q.answer}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    container.querySelector('button').focus();
    container.scrollIntoView({ block: 'start' });
}

function toggleAnswer(btn) {
    const answer = document.getElementById(btn.getAttribute('aria-controls'));
    answer.hidden = !answer.hidden;
    btn.setAttribute('aria-expanded', String(!answer.hidden));
    btn.textContent = answer.hidden ? btn.dataset.label : btn.dataset.label.replace('Показать', 'Скрыть');
}

function backToTests() {
    document.getElementById('testsCatalog').hidden = false;
    document.getElementById('testViewContainer').innerHTML = '';
    activeTestCard?.focus();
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
