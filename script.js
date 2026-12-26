// ===== База фраз (загружается из файла) =====
let phrases = [];
let queue = [];       // карточки текущей тренировки
let total = 0;
let repeatCount = 0;
const STORAGE_KEY = 'aviation-english-learned';

function loadLearned() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch (e) { return []; }
}

function saveLearned(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
  catch (e) { /* хранилище недоступно: работаем без сохранения */ }
}

// ===== Главное меню и экран тренажёра =====
const mainScreen = document.querySelector('main');
const trainerScreen = document.getElementById('trainer');
const backButton = document.getElementById('back-btn');
const flipCard = document.getElementById('flip-card');
const ruText = document.getElementById('ru-text');
const enText = document.getElementById('en-text');
const knowBtn = document.getElementById('know-btn');
const repeatBtn = document.getElementById('repeat-btn');
const progressText = document.getElementById('progress-text');
const resultBox = document.getElementById('result');

// ===== Кнопки разделов =====
document.querySelectorAll('.card button').forEach(function (button) {
  button.addEventListener('click', function () {
    const cardTitle = button.closest('.card').querySelector('h2').textContent;

    if (cardTitle === 'Phraseology') openPhraseology();
    else if (cardTitle === 'Vocabulary') openDeck(VOCAB);
    else openPractice(cardTitle);
  });
});

// ===== Открыть тренажёр фраз =====
let deck = [];

async function openPhraseology() {
  if (phrases.length === 0) {
    try {
      const response = await fetch('data/phraseology.json');
      if (!response.ok) throw new Error(response.status);
      phrases = await response.json();
    } catch (e) {
      alert('Не удалось загрузить фразы. Проверьте интернет и попробуйте ещё раз.');
      return;
    }
  }
  openDeck(phrases);
}

function openDeck(cards) {
  deck = cards;
  const learned = loadLearned();
  queue = deck.filter(p => !learned.includes(p.en))
                 .sort(() => Math.random() - 0.5);
  total = queue.length;
  repeatCount = 0;
  mainScreen.style.display = 'none';
  trainerScreen.style.display = 'block';
  if (queue.length === 0) showResult();
  else showCard();
}

// ===== Показать или спрятать карточку и кнопки =====
function setCardVisible(visible) {
  const value = visible ? '' : 'none';
  flipCard.style.display = value;
  knowBtn.style.display = value;
  repeatBtn.style.display = value;
}

// ===== Показать текущую карточку =====
function showCard() {
  setCardVisible(true);
  resultBox.style.display = 'none';
  // переворачиваем назад без анимации, чтобы не мелькал следующий ответ
  const inner = flipCard.querySelector('.flip-card-inner');
  inner.style.transition = 'none';
  flipCard.classList.remove('flipped');
  ruText.textContent = queue[0].ru;
  enText.textContent = queue[0].en;
  void inner.offsetWidth;
  inner.style.transition = '';
  progressText.textContent = 'Выучено ' + (total - queue.length) + ' из ' + total;
}

// ===== Переворот карточки по тапу =====
flipCard.addEventListener('click', function () {
  flipCard.classList.toggle('flipped');
});

// ===== Кнопка «Знаю»: запоминаем карточку =====
knowBtn.addEventListener('click', function () {
  const card = queue.shift();
  saveLearned(loadLearned().concat(card.en));
  if (queue.length === 0) showResult();
  else showCard();
});

// ===== Кнопка «Повторить»: карточка вернётся через несколько других =====
repeatBtn.addEventListener('click', function () {
  repeatCount++;
  const card = queue.shift();
  queue.splice(Math.min(3, queue.length), 0, card);
  showCard();
});

// ===== Итог тренировки =====
function showResult() {
  setCardVisible(false);
  progressText.textContent = '';
  resultBox.style.display = 'block';
  resultBox.innerHTML =
    '<h3>Все карточки выучены 🎉</h3>' +
    '<p>Повторений в этой тренировке: ' + repeatCount + '</p>' +
    '<button id="restart-btn">Начать заново</button>';

  document.getElementById('restart-btn').addEventListener('click', function () {
    saveLearned(loadLearned().filter(en => !deck.some(p => p.en === en)));
    openDeck(deck);
  });
}

// ===== Кнопка «Назад» =====
backButton.addEventListener('click', function () {
  trainerScreen.style.display = 'none';
  mainScreen.style.display = 'grid';
});
