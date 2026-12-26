// ===== Словарь =====
const VOCAB = `engine failure|отказ двигателя
engine flameout|самовыключение двигателя
bird strike|столкновение с птицей
smoke in the cockpit|дым в кабине
forced landing|вынужденная посадка
off-field landing|посадка вне аэродрома
icing|обледенение
windshear|сдвиг ветра
thunderstorm|гроза
crosswind|боковой ветер
visibility|видимость
cloud base|нижняя граница облаков
runway excursion|выкатывание с полосы
rejected take-off|прерванный взлёт
go-around|уход на второй круг
holding pattern|зона ожидания
alternate aerodrome|запасной аэродром
fuel remaining|остаток топлива
landing gear|шасси
flaps|закрылки
windshield crack|трещина лобового стекла
tyre burst|разрыв пневматика
tow bar|буксировочное водило
depressurization|разгерметизация
emergency descent|экстренное снижение
medical assistance|медицинская помощь
unruly passenger|буйный пассажир
priority landing|внеочередная посадка
readback|повтор указания пилотом
stuck microphone|залипшая тангента`.split('\n').map(l => { const [en, ru] = l.split('|'); return { en, ru }; });

// ===== Аудирование: что услышали? =====
const LISTENING = [
  'Runway two four, line up and wait.',
  'Hold short of runway one six, traffic on short final.',
  'Descend to flight level one two zero, expect holding over the beacon.',
  'Turn left heading two seven zero, vectoring for traffic.',
  'Wind two one zero degrees, one eight knots, gusting two seven.',
  'Go around, I say again, go around, vehicle on the runway.',
  'Caution, windshear reported on final by the preceding aircraft.',
  'Be advised, we saw pieces of rubber on the runway after your departure.',
  'Due to thunderstorms, expect a delay of about four zero minutes.',
  'Say again your intentions and number of persons on board.'
];

// ===== Интервью и нештатные ситуации: вопрос | образец ответа =====
const QUESTIONS = [
  ['Could you tell me a little about yourself?', 'My name is Otabek. I am a general aviation pilot. At the moment I am working towards becoming a captain on the Antonov An-2.'],
  ['What do you like most about flying?', 'What I like most is that every flight is different. You have to plan carefully and still be ready to change your plan.'],
  ['What would you do in case of engine failure after take-off?', 'First, I would keep flying the aircraft and maintain a safe speed. At low height I would land more or less straight ahead. I would declare Mayday if time permitted.'],
  ['How does icing affect an aircraft?', 'Ice increases weight and drag and reduces lift. As a result, the stall speed goes up. I would leave icing conditions as soon as possible.'],
  ['A passenger feels seriously ill. What do you do?', 'I would declare an urgency, ask for a priority landing at the nearest suitable aerodrome and request medical assistance on arrival.'],
  ['Why is a readback important?', 'A readback lets the controller check that the pilot understood the clearance correctly. It helps to prevent runway incursions and level busts.'],
  ['Describe a situation when weather changed your plans.', 'Once the visibility was getting worse on my route. I decided to turn back early, because waiting longer would have reduced my options.'],
  ['What are the dangers of bird strikes?', 'Birds can damage the windshield, the wings or the engine. The risk is highest at low altitude, especially during take-off and landing.']
];

// ===== Экран Listening и Situations =====
const practice = document.createElement('section');
practice.id = 'practice';
practice.style.cssText = 'display:none;max-width:600px;margin:0 auto;padding:16px;text-align:center;font-size:1.1rem';
document.body.insertBefore(practice, document.querySelector('footer'));
let timer;

function speak(text) {
  if (!window.speechSynthesis) return alert('Этот браузер не умеет озвучивать текст.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

function closePractice() {
  clearInterval(timer);
  if (window.speechSynthesis) speechSynthesis.cancel();
  practice.style.display = 'none';
  document.querySelector('main').style.display = 'grid';
}

function openPractice(title, i = 0) {
  clearInterval(timer);
  const listen = title === 'Listening';
  const list = listen ? LISTENING : QUESTIONS;
  const text = listen ? list[i] : list[i][0];
  const answer = listen ? list[i] : list[i][1];
  document.querySelector('main').style.display = 'none';
  practice.style.display = 'block';
  practice.innerHTML =
    '<p>' + (i + 1) + ' из ' + list.length + '</p>' +
    (listen ? '<p>Послушай и повтори вслух или запиши.</p><textarea rows="3" style="width:100%;font-size:16px"></textarea>'
            : '<h3>' + text + '</h3><p>Ответь вслух. <b id="time"></b></p>') +
    '<p><button id="play">🔊 Слушать</button> ' +
    (listen ? '' : '<button id="start">⏱ 60 секунд</button> ') +
    '<button id="show">Показать ' + (listen ? 'текст' : 'образец') + '</button></p>' +
    '<p id="answer" hidden>' + answer + '</p>' +
    '<p><button id="next">Дальше</button> <button id="exit">Назад</button></p>';
  const $ = id => practice.querySelector('#' + id);
  $('play').onclick = () => speak(text);
  $('show').onclick = () => { $('answer').hidden = false; };
  $('next').onclick = () => openPractice(title, (i + 1) % list.length);
  $('exit').onclick = closePractice;
  if (!listen) $('start').onclick = () => {
    clearInterval(timer);
    let left = 60;
    $('time').textContent = left;
    timer = setInterval(() => {
      $('time').textContent = --left || 'Время!';
      if (!left) clearInterval(timer);
    }, 1000);
  };
}

const practiceStyle = document.createElement('style');
practiceStyle.textContent = '#practice button{background:#2d7dd2;color:#fff;border:0;border-radius:10px;padding:12px 18px;margin:4px;font-size:1rem}#practice p,#practice h3{margin:12px 0}';
document.head.appendChild(practiceStyle);
