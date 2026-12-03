document.addEventListener('DOMContentLoaded', () => {

    const particlesContainer = document.getElementById('floatingParticles');
    if (particlesContainer) {
        const particleCount = window.innerWidth < 760 ? 15 : 30;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDuration = (10 + Math.random() * 20) + 's';
            particle.style.animationDelay = (Math.random() * 15) + 's';
            const size = (2 + Math.random() * 3) + 'px';
            particle.style.width = size;
            particle.style.height = size;
            particlesContainer.appendChild(particle);
        }
    }

    const SoundManager = {
        ctx: null,
        muted: false,
        init() {
            if (!this.ctx) {
                try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
                catch(e) { this.muted = true; }
            }
        },
        play(type) {
            if (this.muted || !this.ctx) return;
            if (this.ctx.state === 'suspended') this.ctx.resume();
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            switch(type) {
                case 'click':
                    osc.frequency.value = 800; osc.type = 'sine';
                    gain.gain.setValueAtTime(0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                    osc.start(now); osc.stop(now + 0.1);
                    break;
                case 'correct':
                    osc.frequency.value = 523; osc.type = 'sine';
                    gain.gain.setValueAtTime(0.2, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                    osc.start(now); osc.stop(now + 0.3);
                    const osc2 = this.ctx.createOscillator();
                    const gain2 = this.ctx.createGain();
                    osc2.connect(gain2); gain2.connect(this.ctx.destination);
                    osc2.frequency.value = 784; osc2.type = 'sine';
                    gain2.gain.setValueAtTime(0.2, now + 0.15);
                    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
                    osc2.start(now + 0.15); osc2.stop(now + 0.45);
                    break;
                case 'wrong':
                    osc.frequency.value = 200; osc.type = 'sawtooth';
                    gain.gain.setValueAtTime(0.2, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                    osc.start(now); osc.stop(now + 0.4);
                    break;
                case 'win':
                    [523, 659, 784, 1047].forEach((freq, i) => {
                        const o = this.ctx.createOscillator();
                        const g = this.ctx.createGain();
                        o.connect(g); g.connect(this.ctx.destination);
                        o.frequency.value = freq; o.type = 'sine';
                        g.gain.setValueAtTime(0.15, now + i * 0.12);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.3);
                        o.start(now + i * 0.12); o.stop(now + i * 0.12 + 0.3);
                    });
                    break;
                case 'tick':
                    osc.frequency.value = 1200; osc.type = 'square';
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                    osc.start(now); osc.stop(now + 0.05);
                    break;
                case 'open':
                    osc.frequency.value = 400; osc.type = 'sine';
                    gain.gain.setValueAtTime(0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                    osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
                    osc.start(now); osc.stop(now + 0.15);
                    break;
            }
        }
    };

    const soundBtn = document.createElement('button');
    soundBtn.className = 'sound-toggle';
    soundBtn.textContent = '🔊';
    soundBtn.title = 'Включить/выключить звук';
    soundBtn.addEventListener('click', () => {
        SoundManager.muted = !SoundManager.muted;
        soundBtn.textContent = SoundManager.muted ? '🔇' : '🔊';
        if (!SoundManager.muted) SoundManager.init();
    });
    document.body.appendChild(soundBtn);
    document.addEventListener('click', () => SoundManager.init(), { once: true });

    const navbar = document.getElementById('navbar');
    const menuBtn = document.getElementById('mobileMenuBtn');
    const menu = document.getElementById('navMenu');

    window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 40));
    menuBtn.addEventListener('click', () => {
        menu.classList.toggle('active');
        menuBtn.textContent = menu.classList.contains('active') ? '✕' : '☰';
        SoundManager.play('click');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('active');
            menuBtn.textContent = '☰';
            SoundManager.play('click');
        });
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                revealObserver.unobserve(e.target);
            }
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    const dictData = [
        { icon: '🎣', term: 'Фишинг', short: 'Поддельные письма и сайты', bg: 'images/phishing.jpg', desc: 'Мошенники присылают письма или ссылки, имитирующие настоящие сервисы.', example: 'Письмо «Ваш аккаунт заблокирован!» с адресом bank-secure.ru вместо bank.ru', tip: 'Не переходи по ссылкам из писем. Заходи на сайт вручную.' },
        { icon: '🎭', term: 'Социальная инженерия', short: 'Манипуляция через доверие', bg: 'images/social-engineering.jpg', desc: 'Атака на человека: страх, срочность или авторитет.', example: 'Звонок «из службы безопасности банка»: «Срочно переведите деньги!»', tip: 'Положи трубку и перезвони по номеру с оборота карты.' },
        { icon: '🔑', term: 'Слабый пароль', short: 'Ключ от всех дверей', bg: 'images/weak-password.jpg', desc: 'Пароль из имени или даты рождения подбирается за секунды.', example: 'Пароль «qwerty» взламывается за 0,0001 секунды.', tip: '12+ символов, разные пароли, менеджер и 2FA.' },
        { icon: '📡', term: 'Сниффинг', short: 'Перехват трафика', bg: 'images/sniffing.jpg', desc: 'В публичной Wi-Fi сети перехватываются незашифрованные данные.', example: 'Поддельная сеть «Free_WiFi_Cafe».', tip: 'В публичном Wi-Fi не вводи данные карт. Используй VPN.' },
        { icon: '💳', term: 'Скимминг', short: 'Кража данных карт', bg: 'images/skimming.jpg', desc: 'На банкомат устанавливают накладку для считывания карты.', example: 'Клавиатура банкомата шатается.', tip: 'Осматривай банкомат, закрывай клавиатуру рукой.' },
        { icon: '📹', term: 'Кейлоггер', short: 'Шпион за клавиатурой', bg: 'images/keylogger.jpg', desc: 'Программа записывает каждое нажатие клавиш.', example: 'Скачал «кряк» — установился кейлоггер.', tip: 'Скачивай только с официальных сайтов. Держи антивирус.' },
        { icon: '🔒', term: 'Ransomware', short: 'Вирус-вымогатель', bg: 'images/ransomware.jpg', desc: 'Шифрует файлы и требует выкуп в криптовалюте.', example: 'Чёрный экран: «Отправьте 0.5 BTC…»', tip: 'Делай резервные копии. Не открывай вложения от неизвестных.' },
        { icon: '🤖', term: 'Дипфейк', short: 'Поддельное видео/голос', bg: 'images/deepfake.jpg', desc: 'Нейросети создают реалистичное видео с лицом знакомого.', example: 'Видеозвонок от «директора»: «Переведи 500 тысяч».', tip: 'Перезвони по обычному номеру и задай личный вопрос.' },
        { icon: '🖥️', term: 'RAT', short: 'Удалённый доступ', bg: 'images/rat.jpg', desc: 'Программа, дающая полный контроль над устройством.', example: '«Сотрудник поддержки» просит установить AnyDesk.', tip: 'Никому не давай удалённый доступ.' },
        { icon: '🌐', term: 'DDoS', short: 'Атака на сервер', bg: 'images/ddos.jpg', desc: 'Тысячи запросов «заваливают» сайт.', example: 'Игровой сервер «лежит» часами.', tip: 'Не участвуй в атаках: скачанные панели заражают твой ПК.' },
        { icon: '📧', term: 'Спам', short: 'Мусорная рассылка', bg: 'images/spam.jpg', desc: 'Массовые сообщения с фишинговыми ссылками.', example: '«Вы выиграли iPhone! Введите данные карты».', tip: 'Не отвечай на спам. Используй фильтры.' },
        { icon: '🔗', term: 'Заражённый USB', short: 'Флешка-ловушка', bg: 'images/usb.jpg', desc: 'Найденная флешка с вирусом.', example: 'На парковке лежит флешка «Зарплаты 2026».', tip: 'Никогда не вставляй чужие носители в свои устройства.' }
    ];

    const dictGrid = document.getElementById('dictGrid');
    const dictLearnedEl = document.getElementById('dictLearned');
    const dictTotalEl = document.getElementById('dictTotal');
    const dictBar = document.getElementById('dictBar');
    const dictResetBtn = document.getElementById('dictReset');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modal = document.getElementById('termModal');
    const mIcon = document.getElementById('modalIcon');
    const mTitle = document.getElementById('modalTitle');
    const mBadge = document.getElementById('modalBadge');
    const mDesc = document.getElementById('modalDesc');
    const mExample = document.getElementById('modalExample');
    const mTip = document.getElementById('modalTip');
    const mLearnedBtn = document.getElementById('modalLearned');
    const mCloseBtns = [document.getElementById('modalClose'), document.getElementById('modalCloseBtn')];

    let learnedTerms = JSON.parse(localStorage.getItem('safeDictLearned') || '[]');
    let currentTermIndex = null;
    dictTotalEl.textContent = dictData.length;

    function escapeHtml(text) { const div = document.createElement('div'); div.textContent = text; return div.innerHTML; }

    function renderDictionary() {
        dictGrid.innerHTML = '';
        dictData.forEach((item, i) => {
            const isLearned = learnedTerms.includes(i);
            const card = document.createElement('div');
            card.className = 'dict-card reveal' + (isLearned ? ' learned' : '');
            card.style.transitionDelay = (i * 0.03) + 's';
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', 'Термин: ' + item.term);
            card.style.backgroundImage = `url(${item.bg})`;

            const icon = document.createElement('div'); icon.className = 'dict-icon'; icon.textContent = item.icon;
            const term = document.createElement('div'); term.className = 'dict-term'; term.textContent = item.term;
            const short = document.createElement('div'); short.className = 'dict-short'; short.textContent = item.short;
            const hint = document.createElement('div'); hint.className = 'dict-hint'; hint.textContent = 'ОТКРЫТЬ →';
            card.append(icon, term, short, hint);

            card.addEventListener('click', () => { SoundManager.play('open'); openModal(i); });
            card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); SoundManager.play('open'); openModal(i); } });
            dictGrid.appendChild(card);
            revealObserver.observe(card);
        });
        updateDictProgress();
    }

    function updateDictProgress() {
        dictLearnedEl.textContent = learnedTerms.length;
        dictBar.style.width = (learnedTerms.length / dictData.length * 100) + '%';
    }

    function openModal(index) {
        currentTermIndex = index;
        const item = dictData[index];
        const isLearned = learnedTerms.includes(index);
        mIcon.textContent = item.icon;
        mTitle.textContent = item.term;
        mBadge.textContent = isLearned ? 'Изучено' : 'Термин';
        mDesc.textContent = item.desc;
        mExample.innerHTML = '<b>Пример</b>' + escapeHtml(item.example);
        mTip.innerHTML = '<b>Как защититься</b>' + escapeHtml(item.tip);
        mLearnedBtn.textContent = isLearned ? 'Уже изучено' : 'Отметить изученным';
        modalBackdrop.classList.remove('hidden');
        modal.classList.remove('hidden');
        requestAnimationFrame(() => modal.classList.add('open'));
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('open');
        setTimeout(() => { modalBackdrop.classList.add('hidden'); modal.classList.add('hidden'); }, 300);
        document.body.style.overflow = '';
        currentTermIndex = null;
    }

    mLearnedBtn.addEventListener('click', () => {
        if (currentTermIndex === null || learnedTerms.includes(currentTermIndex)) return;
        SoundManager.play('correct');
        learnedTerms.push(currentTermIndex);
        localStorage.setItem('safeDictLearned', JSON.stringify(learnedTerms));
        const cards = dictGrid.querySelectorAll('.dict-card');
        if (cards[currentTermIndex]) cards[currentTermIndex].classList.add('learned');
        mBadge.textContent = 'Изучено';
        mLearnedBtn.textContent = 'Уже изучено';
        updateDictProgress();
        if (learnedTerms.length === dictData.length) {
            SoundManager.play('win');
            mTip.innerHTML = '<b>Готово</b> Все термины разобраны. Переходи к симуляторам.';
        }
    });

    mCloseBtns.forEach(btn => btn.addEventListener('click', () => { SoundManager.play('click'); closeModal(); }));
    modalBackdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal(); });
    dictResetBtn.addEventListener('click', () => { SoundManager.play('click'); learnedTerms = []; localStorage.removeItem('safeDictLearned'); renderDictionary(); });
    renderDictionary();

    document.querySelectorAll('.accordion-item').forEach(item => {
        item.querySelector('.accordion-header').addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));
            if (!isActive) { item.classList.add('active'); SoundManager.play('click'); }
        });
    });

    const gamesData = {
        digital: [
            { id: 'detector', icon: '🎯', title: 'Детектор угроз', desc: 'Отличай опасное от безопасного на скорость' },
            { id: 'protect-device', icon: '🛡️', title: 'Защити устройство', desc: 'Собери безопасную конфигурацию смартфона' },
            { id: 'quest', icon: '📖', title: 'Один день', desc: 'Проживи день и сохрани индекс безопасности' }
        ],
        physical: [
            { id: 'escape', icon: '🚪', title: 'Найди выход', desc: 'Выбери безопасный путь при пожаре' },
            { id: 'danger', icon: '⚠️', title: 'Распознай опасность', desc: 'Отметь все рискованные зоны на карте' },
            { id: 'kit', icon: '🎒', title: 'Тревожный набор', desc: 'Собери только необходимые вещи' }
        ],
        privacy: [
            { id: 'leak', icon: '🔍', title: 'Найди утечку', desc: 'Вычисли личные данные в профиле' },
            { id: 'filter', icon: '📧', title: 'Фильтр сообщений', desc: 'Отличи фишинг от нормальных писем' },
            { id: 'settings', icon: '⚙️', title: 'Настрой приватность', desc: 'Выбери безопасные настройки профиля' }
        ]
    };

    let currentCategory = 'digital';
    const gamesGrid = document.getElementById('gamesGrid');
    const gamePanel = document.getElementById('gamePanel');
    const gameContent = document.getElementById('gameContent');
    const closePanel = document.getElementById('closePanel');

    function renderGames(category) {
        gamesGrid.innerHTML = '';
        gamesData[category].forEach(game => {
            const tile = document.createElement('div');
            tile.className = 'game-tile';
            tile.innerHTML = `<div class="tile-icon">${game.icon}</div><h3>${game.title}</h3><p>${game.desc}</p>`;
            tile.addEventListener('click', () => {
                SoundManager.play('open');
                gamePanel.classList.remove('hidden');
                if (game.id === 'detector') renderDetector();
                else if (game.id === 'protect-device') renderProtectDevice();
                else if (game.id === 'quest') renderQuest();
                else if (game.id === 'escape') renderEscapeGame();
                else if (game.id === 'danger') renderDangerGame();
                else if (game.id === 'kit') renderKitGame();
                else if (game.id === 'leak') renderLeakGame();
                else if (game.id === 'filter') renderFilterGame();
                else if (game.id === 'settings') renderSettingsGame();
                gamePanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
            gamesGrid.appendChild(tile);
        });
    }

    document.querySelectorAll('.games-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            SoundManager.play('click');
            document.querySelectorAll('.games-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentCategory = tab.dataset.category;
            renderGames(currentCategory);
        });
    });

    closePanel.addEventListener('click', () => { SoundManager.play('click'); gamePanel.classList.add('hidden'); gameContent.innerHTML = ''; });
    renderGames('digital');

    function renderDetector() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:24px; font-size:26px;">🎯 Детектор угроз</h3>
            <div class="detector-stage">
                <div class="detector-top">
                    <div class="chip"><span>⏱</span><b id="dTimer">30</b></div>
                    <div class="chip"><span>🏆</span><b id="dScore">0</b></div>
                </div>
                <div class="detector-screen">
                    <div class="detector-bg-effects"><div class="effect-line"></div><div class="effect-line"></div><div class="effect-line"></div></div>
                    <div class="detector-intro" id="detectorIntro">
                        <div class="intro-icon">🛡</div>
                        <h3>30 секунд на решения</h3>
                        <p>Появится ситуация. Нажми «Опасно» или «Безопасно». За верный ответ +1, за ошибку −1.</p>
                        <button class="btn btn-primary" id="detectorStart">▶ Начать</button>
                    </div>
                    <div class="detector-card hidden" id="detectorCard">
                        <div class="gc-emoji" id="dcEmoji">📧</div>
                        <div class="gc-text" id="dcText">Загрузка…</div>
                    </div>
                    <div class="detector-actions hidden" id="detectorActions">
                        <button class="verdict danger" id="btnDanger">✕ Опасно</button>
                        <button class="verdict safe" id="btnSafe">✓ Безопасно</button>
                    </div>
                    <div class="detector-over hidden" id="detectorOver">
                        <h3 id="doTitle">Раунд завершён</h3>
                        <div class="detector-stats">
                            <div><b id="doScore">0</b><span>баллов</span></div>
                            <div><b id="doCorrect">0</b><span>верных</span></div>
                            <div><b id="doWrong">0</b><span>ошибок</span></div>
                        </div>
                        <p class="detector-rank" id="doRank">Звание: Новичок</p>
                        <button class="btn btn-primary" id="detectorRestart">↻ Играть снова</button>
                    </div>
                    <div class="detector-flash" id="detectorFlash"></div>
                </div>
            </div>`;

        const gameData = [
            { e: '📧', t: 'Письмо «Ваш счёт заблокирован, введите данные карты»', d: true },
            { e: '🔐', t: 'Включена двухфакторная аутентификация', d: false },
            { e: '📞', t: 'Звонок «из полиции» с требованием перевести деньги', d: true },
            { e: '🌐', t: 'Сайт банка с HTTPS и официальным доменом', d: false },
            { e: '🎁', t: 'Сообщение «вы выиграли iPhone, введите карту»', d: true },
            { e: '🔗', t: 'Ссылка от друга «срочно посмотри фото»', d: true },
            { e: '💳', t: 'Просьба назвать код из СМС для «подтверждения»', d: true },
            { e: '🛡', t: 'Отдельный сложный пароль на каждый сервис', d: false },
            { e: '📸', t: 'Публикация билета со штрих-кодом в соцсети', d: true },
            { e: '🔒', t: 'Менеджер паролей с генерацией сложных ключей', d: false },
            { e: '🎯', t: 'Реклама «заработай 100000₽ за час»', d: true },
            { e: '🚨', t: 'Угроза блокировки аккаунта через 24 часа', d: true },
            { e: '💰', t: '«Инвестиции» с гарантированной доходностью 50%', d: true },
            { e: '🔑', t: 'Резервные коды восстановления аккаунта', d: false },
            { e: '🚶', t: 'Идти домой через тёмный парк поздно вечером', d: true },
            { e: '🏠', t: 'Открыть дверь незнакомцу в форме без проверки', d: true },
            { e: '🔥', t: 'Пользоваться лифтом при запахе дыма в подъезде', d: true },
            { e: '🚌', t: 'Держать сумку на спине в час пик в метро', d: true },
            { e: '📞', t: 'Позвонить 102 при подозрительном преследовании', d: false },
            { e: '🚪', t: 'Проверить документы через УК перед тем как открыть дверь', d: false },
            { e: '📍', t: 'Публиковать фото с геолокацией в реальном времени', d: true },
            { e: '💳', t: 'Хранить данные карты в браузере на чужом компьютере', d: true },
            { e: '🔐', t: 'Использовать виртуальную карту для онлайн-покупок', d: false },
            { e: '📱', t: 'Давать приложению доступ к SMS без необходимости', d: true }
        ];

        let gTimer, gLeft, gScore, gCorrect, gWrong, gActive, gCurrent;

        function startGame() {
            SoundManager.play('open');
            gLeft = 30; gScore = 0; gCorrect = 0; gWrong = 0; gActive = true;
            document.getElementById('dTimer').textContent = gLeft;
            document.getElementById('dScore').textContent = 0;
            document.getElementById('detectorIntro').classList.add('hidden');
            document.getElementById('detectorOver').classList.add('hidden');
            document.getElementById('detectorCard').classList.remove('hidden');
            document.getElementById('detectorActions').classList.remove('hidden');
            nextCard();
            gTimer = setInterval(() => {
                gLeft--;
                document.getElementById('dTimer').textContent = gLeft;
                if (gLeft <= 5 && gLeft > 0) SoundManager.play('tick');
                if (gLeft <= 0) endGame();
            }, 1000);
        }

        function nextCard() {
            if (!gActive) return;
            gCurrent = gameData[Math.floor(Math.random() * gameData.length)];
            document.getElementById('dcEmoji').textContent = gCurrent.e;
            document.getElementById('dcText').textContent = gCurrent.t;
            const card = document.getElementById('detectorCard');
            card.classList.remove('animate');
            void card.offsetWidth;
            card.classList.add('animate');
        }

        function answer(userSaysDanger) {
            if (!gActive) return;
            const correct = userSaysDanger === gCurrent.d;
            const flash = document.getElementById('detectorFlash');
            if (correct) {
                gScore += 1; gCorrect++;
                flash.className = 'detector-flash ok';
                SoundManager.play('correct');
            } else {
                gScore = Math.max(0, gScore - 1); gWrong++;
                flash.className = 'detector-flash bad';
                SoundManager.play('wrong');
            }
            setTimeout(() => { flash.className = 'detector-flash'; }, 450);
            document.getElementById('dScore').textContent = gScore;
            nextCard();
        }

        function endGame() {
            gActive = false;
            clearInterval(gTimer);
            document.getElementById('detectorCard').classList.add('hidden');
            document.getElementById('detectorActions').classList.add('hidden');
            document.getElementById('detectorOver').classList.remove('hidden');
            document.getElementById('doScore').textContent = gScore;
            document.getElementById('doCorrect').textContent = gCorrect;
            document.getElementById('doWrong').textContent = gWrong;
            let rank = 'Новичок';
            if (gScore >= 18) rank = '🏆 Эксперт безопасности';
            else if (gScore >= 14) rank = '🥇 Мастер защиты';
            else if (gScore >= 10) rank = '🥈 Осознанный';
            else if (gScore >= 6) rank = '🥉 Начинающий';
            document.getElementById('doRank').textContent = 'Звание: ' + rank;
            document.getElementById('doTitle').textContent = 'Раунд завершён';
            SoundManager.play('win');
        }

        document.getElementById('detectorStart').addEventListener('click', startGame);
        document.getElementById('detectorRestart').addEventListener('click', startGame);
        document.getElementById('btnDanger').addEventListener('click', () => answer(true));
        document.getElementById('btnSafe').addEventListener('click', () => answer(false));
    }

    function renderProtectDevice() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:24px; font-size:26px;">🛡️ Защити устройство</h3>
            <div class="protect-game">
                <p style="text-align:center; color:var(--text-secondary); margin-bottom:24px;">Выбери настройки, которые действительно усиливают защиту</p>
                <div class="protect-settings">
                    <div class="protect-setting" data-correct="true"><div class="protect-icon">🔐</div><div class="protect-info"><b>Двухфакторная аутентификация</b><span>Дополнительный код при входе в аккаунт</span></div></div>
                    <div class="protect-setting" data-correct="true"><div class="protect-icon">🔒</div><div class="protect-info"><b>Блокировка экрана паролем</b><span>Защита от доступа к устройству</span></div></div>
                    <div class="protect-setting" data-correct="false"><div class="protect-icon">📍</div><div class="protect-info"><b>Постоянная геолокация</b><span>Отслеживание местоположения 24/7</span></div></div>
                    <div class="protect-setting" data-correct="true"><div class="protect-icon">🔄</div><div class="protect-info"><b>Автоматические обновления</b><span>Свежие патчи безопасности</span></div></div>
                    <div class="protect-setting" data-correct="false"><div class="protect-icon">📡</div><div class="protect-info"><b>Автоподключение к Wi-Fi</b><span>Подключение ко всем открытым сетям</span></div></div>
                    <div class="protect-setting" data-correct="true"><div class="protect-icon">🛡️</div><div class="protect-info"><b>Антивирусное ПО</b><span>Защита от вредоносных программ</span></div></div>
                    <div class="protect-setting" data-correct="false"><div class="protect-icon">👁️</div><div class="protect-info"><b>Публичный профиль</b><span>Все видят твою информацию</span></div></div>
                    <div class="protect-setting" data-correct="true"><div class="protect-icon">💾</div><div class="protect-info"><b>Резервное копирование</b><span>Сохранение данных в облаке</span></div></div>
                </div>
                <button class="btn btn-primary" id="checkProtectBtn" style="width:100%;">Проверить</button>
                <div id="protectResult"></div>
            </div>`;

        document.querySelectorAll('.protect-setting').forEach(setting => {
            setting.addEventListener('click', () => { setting.classList.toggle('selected'); SoundManager.play('click'); });
        });

        document.getElementById('checkProtectBtn').addEventListener('click', () => {
            SoundManager.play('click');
            const selected = document.querySelectorAll('.protect-setting.selected');
            let correct = 0, wrong = 0;
            selected.forEach(s => { if (s.dataset.correct === 'true') correct++; else wrong++; });
            const totalCorrect = document.querySelectorAll('.protect-setting[data-correct="true"]').length;
            const result = document.getElementById('protectResult');
            if (correct === totalCorrect && wrong === 0) {
                result.innerHTML = '<div class="quest-feedback good" style="margin-top:20px;">🎉 Идеально! Устройство настроено безопасно.</div>';
                SoundManager.play('win');
            } else if (correct >= totalCorrect * 0.7) {
                result.innerHTML = `<div class="quest-feedback good" style="margin-top:20px;">✅ Хорошо: ${correct} правильных. Убери ${wrong} лишних.</div>`;
                SoundManager.play('correct');
            } else {
                result.innerHTML = `<div class="quest-feedback bad" style="margin-top:20px;">⚠️ Только ${correct} из ${totalCorrect} правильных. Пересмотри разрешения.</div>`;
                SoundManager.play('wrong');
            }
        });
    }

    function renderQuest() {
        gameContent.innerHTML = `<h3 style="text-align:center; margin-bottom:24px; font-size:26px;">📖 Один день</h3><div class="quest-game" id="questGame"></div>`;
        const questData = [
            { scene: 'Утро. Письмо: «Ваш аккаунт взломан! Срочно перейдите по ссылке».', choices: [
                { text: 'Перейти по ссылке и сменить пароль', good: false, feedback: '❌ Фишинг. Проверяй через официальные каналы.', delta: -20 },
                { text: 'Открыть официальное приложение', good: true, feedback: '✅ Верно. Не доверяй письмам с паникой.', delta: 15 } ] },
            { scene: 'Обед в кафе. Открытый Wi-Fi без пароля.', choices: [
                { text: 'Подключиться и оплатить картой', good: false, feedback: '❌ Открытые сети перехватывают данные.', delta: -20 },
                { text: 'Использовать мобильный интернет', good: true, feedback: '✅ Безопаснее.', delta: 15 } ] },
            { scene: 'Вечер. Идёшь домой, кто-то идёт за тобой.', choices: [
                { text: 'Остановиться и спросить', good: false, feedback: '❌ Не вступай в контакт. Иди к людному месту.', delta: -20 },
                { text: 'Ускорить шаг, позвонить близкому', good: true, feedback: '✅ Верно. Громкий разговор — сигнал, что ты не один.', delta: 15 } ] },
            { scene: 'Ночь. Приложение просит доступ к SMS и контактам.', choices: [
                { text: 'Разрешить всё', good: false, feedback: '❌ Лишние разрешения — риск.', delta: -20 },
                { text: 'Отклонить лишние права', good: true, feedback: '✅ Верно. Проверяй, зачем приложению нужны права.', delta: 15 } ] }
        ];
        let currentStep = 0, securityIndex = 100;
        const questGame = document.getElementById('questGame');

        function renderStep() {
            if (currentStep >= questData.length) return renderFinal();
            const step = questData[currentStep];
            questGame.innerHTML = `
                <div class="quest-header">
                    <div class="quest-step">Шаг <b>${currentStep + 1}</b> из <b>${questData.length}</b></div>
                    <div class="quest-index">
                        <span class="quest-index-label">Индекс безопасности</span>
                        <span class="quest-index-value">${securityIndex}</span>
                        <div class="quest-index-bar"><div class="quest-index-fill" style="width:${securityIndex}%"></div></div>
                    </div>
                </div>
                <div class="quest-scene">
                    <h3>Ситуация</h3>
                    <p>${escapeHtml(step.scene)}</p>
                    <div class="quest-choices">${step.choices.map((c, i) => `<button class="quest-choice" data-idx="${i}">${escapeHtml(c.text)}</button>`).join('')}</div>
                    <div id="questFeedback"></div>
                </div>`;
            questGame.querySelectorAll('.quest-choice').forEach(btn => {
                btn.addEventListener('click', () => { SoundManager.play('click'); handleChoice(parseInt(btn.dataset.idx)); });
            });
        }

        function handleChoice(idx) {
            const choice = questData[currentStep].choices[idx];
            securityIndex = Math.max(0, Math.min(100, securityIndex + choice.delta));
            const feedback = document.getElementById('questFeedback');
            feedback.className = 'quest-feedback ' + (choice.good ? 'good' : 'bad');
            feedback.textContent = choice.feedback;
            if (choice.good) SoundManager.play('correct'); else SoundManager.play('wrong');
            questGame.querySelectorAll('.quest-choice').forEach(b => b.disabled = true);
            setTimeout(() => { currentStep++; renderStep(); }, 2200);
        }

        function renderFinal() {
            let verdict;
            if (securityIndex >= 90) verdict = '🏆 Отличный уровень. Решения последовательные и безопасные.';
            else if (securityIndex >= 70) verdict = '🥈 Хороший уровень, но есть зоны роста.';
            else if (securityIndex >= 50) verdict = '🥉 Средний результат. Повтори правила.';
            else verdict = '⚠️ Риск высокий. Вернись к словарю и попробуй ещё раз.';
            questGame.innerHTML = `
                <div class="quest-result">
                    <h3>День завершён</h3>
                    <div class="quest-final-index">${securityIndex}/100</div>
                    <p>${verdict}</p>
                    <button class="btn btn-primary" id="questRestart">↻ Пройти снова</button>
                </div>`;
            document.getElementById('questRestart').addEventListener('click', () => { SoundManager.play('click'); currentStep = 0; securityIndex = 100; renderStep(); });
            SoundManager.play('win');
        }
        renderStep();
    }

     function renderEscapeGame() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:20px; font-size:26px;">🚪 Найди выход</h3>
            <div style="max-width:820px; margin:0 auto;">
                <p style="text-align:center; color:var(--text-secondary); margin-bottom:18px;">Выбери путь к выходу. Ошибки опасны — думай о направлении дыма и лифте.</p>
                <div class="escape-map-responsive">
                    <div class="escape-room-responsive start" data-room="start">Ты здесь</div>
                    <div class="escape-room-responsive danger" data-room="elevator">🛗 Лифт</div>
                    <div class="escape-room-responsive" data-room="hall">Коридор</div>
                    <div class="escape-room-responsive danger" data-room="window">🪟 Окно</div>
                    <div class="escape-room-responsive" data-room="stairs1">Лестница 1</div>
                    <div class="escape-room-responsive" data-room="stairs2">Лестница 2</div>
                    <div class="escape-room-responsive exit" data-room="exit1">🚪 Выход 1</div>
                    <div class="escape-room-responsive exit" data-room="exit2">🚪 Выход 2</div>
                    <div class="escape-room-responsive danger basement" data-room="basement">🔥 Подвал</div>
                </div>
                <div id="escapeFeedback"></div>
            </div>`;

        document.querySelectorAll('.escape-room-responsive').forEach(room => {
            room.addEventListener('click', () => {
                SoundManager.play('click');
                const type = room.dataset.room;
                const feedback = document.getElementById('escapeFeedback');
                if (type === 'start') { feedback.className = 'quest-feedback bad'; feedback.textContent = '❌ Ты уже здесь. Нужно двигаться к выходу.'; SoundManager.play('wrong'); }
                else if (type === 'elevator') { feedback.className = 'quest-feedback bad'; feedback.textContent = '❌ Лифт при пожаре может отключиться. Никогда не пользуйся лифтом!'; SoundManager.play('wrong'); }
                else if (type === 'window') { feedback.className = 'quest-feedback bad'; feedback.textContent = '❌ Прыжок из окна — крайняя мера и риск травм. Ищи лестницу.'; SoundManager.play('wrong'); }
                else if (type === 'hall') { feedback.className = 'quest-feedback bad'; feedback.textContent = '⚠️ Коридор может быть задымлён. Двигайся пригнувшись к лестнице.'; }
                else if (type === 'stairs1' || type === 'stairs2') { feedback.className = 'quest-feedback good'; feedback.textContent = '✅ Верно: лестница — безопасный путь. Закрой нос тканью и двигайся пригнувшись.'; SoundManager.play('correct'); }
                else if (type === 'exit1' || type === 'exit2') { feedback.className = 'quest-feedback good'; feedback.textContent = '🎉 Ты нашёл выход. Запомни: при пожаре — лестница, не лифт.'; SoundManager.play('win'); }
                else if (type === 'basement') { feedback.className = 'quest-feedback bad'; feedback.textContent = '❌ Вниз нельзя: подвал горит. Не спускайся.'; SoundManager.play('wrong'); }
            });
        });
    }

    function renderDangerGame() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:18px; font-size:26px;">⚠️ Распознай опасность</h3>
            <div style="max-width:800px; margin:0 auto;">
                <div class="danger-score">Найдено: <span id="dangerFound">0</span> / 5</div>
                <p class="danger-hint">Кликни на все опасные зоны. Безопасные зоны отмечать не нужно.</p>
                <div class="danger-scene">
                    <div class="danger-zone" style="top:6%; left:3%; width:23%; height:22%;" data-safe="false"><div class="zone-emoji">🌑</div><div class="zone-label">Тёмный переулок</div></div>
                    <div class="danger-zone" style="top:6%; left:31%; width:23%; height:22%;" data-safe="true"><div class="zone-emoji">💡</div><div class="zone-label">Освещённая улица</div></div>
                    <div class="danger-zone" style="top:6%; left:59%; width:23%; height:22%;" data-safe="true"><div class="zone-emoji">🏪</div><div class="zone-label">Людный магазин</div></div>
                    <div class="danger-zone" style="top:35%; left:3%; width:23%; height:22%;" data-safe="false"><div class="zone-emoji">👤</div><div class="zone-label">Подозрительный</div></div>
                    <div class="danger-zone" style="top:35%; left:31%; width:23%; height:22%;" data-safe="true"><div class="zone-emoji">🚓</div><div class="zone-label">Пост охраны</div></div>
                    <div class="danger-zone" style="top:35%; left:59%; width:23%; height:22%;" data-safe="false"><div class="zone-emoji">📱</div><div class="zone-label">Телефон в руке</div></div>
                    <div class="danger-zone" style="top:64%; left:3%; width:23%; height:22%;" data-safe="false"><div class="zone-emoji">🚧</div><div class="zone-label">Тупик</div></div>
                    <div class="danger-zone" style="top:64%; left:31%; width:23%; height:22%;" data-safe="true"><div class="zone-emoji">🚇</div><div class="zone-label">Метро с охраной</div></div>
                    <div class="danger-zone" style="top:64%; left:59%; width:23%; height:22%;" data-safe="false"><div class="zone-emoji">🎧</div><div class="zone-label">Наушники</div></div>
                </div>
                <div id="dangerFeedback"></div>
            </div>`;

        let found = 0;
        const totalDangers = 5;
        document.querySelectorAll('.danger-zone').forEach(zone => {
            zone.addEventListener('click', () => {
                if (zone.classList.contains('found') || zone.classList.contains('safe')) return;
                SoundManager.play('click');
                const feedback = document.getElementById('dangerFeedback');
                const isSafe = zone.dataset.safe === 'true';
                if (isSafe) {
                    zone.classList.add('safe');
                    feedback.className = 'quest-feedback good';
                    feedback.textContent = '✅ Это безопасная зона. Здесь можно получить помощь.';
                } else {
                    zone.classList.add('found');
                    found++;
                    document.getElementById('dangerFound').textContent = found;
                    feedback.className = 'quest-feedback bad';
                    feedback.textContent = '⚠️ Опасная зона. Избегай её или быстро покинь.';
                    SoundManager.play('correct');
                    if (found === totalDangers) {
                        setTimeout(() => {
                            feedback.className = 'quest-feedback good';
                            feedback.innerHTML = '🎉 <b>Все опасные зоны найдены.</b> Освещённые и людные места снижают риск.';
                            SoundManager.play('win');
                        }, 500);
                    }
                }
            });
        });
    }

    function renderKitGame() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:22px; font-size:26px;">🎒 Тревожный набор</h3>
            <div style="max-width:820px; margin:0 auto;">
                <p style="text-align:center; color:var(--text-secondary); margin-bottom:22px;">Выбери только необходимое для экстренной эвакуации.</p>
                <div class="kit-grid">
                    <div class="kit-item" data-item="documents"><div class="kit-item-icon">📄</div><div class="kit-item-name">Документы</div></div>
                    <div class="kit-item" data-item="water"><div class="kit-item-icon">💧</div><div class="kit-item-name">Вода</div></div>
                    <div class="kit-item" data-item="phone"><div class="kit-item-icon">📱</div><div class="kit-item-name">Телефон</div></div>
                    <div class="kit-item" data-item="money"><div class="kit-item-icon">💰</div><div class="kit-item-name">Деньги</div></div>
                    <div class="kit-item" data-item="meds"><div class="kit-item-icon">💊</div><div class="kit-item-name">Лекарства</div></div>
                    <div class="kit-item" data-item="laptop"><div class="kit-item-icon">💻</div><div class="kit-item-name">Ноутбук</div></div>
                    <div class="kit-item" data-item="flashlight"><div class="kit-item-icon">🔦</div><div class="kit-item-name">Фонарик</div></div>
                    <div class="kit-item" data-item="clothes"><div class="kit-item-icon">👕</div><div class="kit-item-name">Одежда</div></div>
                    <div class="kit-item" data-item="tv"><div class="kit-item-icon">📺</div><div class="kit-item-name">Телевизор</div></div>
                    <div class="kit-item" data-item="food"><div class="kit-item-icon">🍫</div><div class="kit-item-name">Еда</div></div>
                    <div class="kit-item" data-item="keys"><div class="kit-item-icon">🔑</div><div class="kit-item-name">Ключи</div></div>
                    <div class="kit-item" data-item="game"><div class="kit-item-icon">🎮</div><div class="kit-item-name">Приставка</div></div>
                </div>
                <button class="btn btn-primary" id="checkKitBtn" style="width:100%;">Проверить набор</button>
                <div id="kitResult"></div>
            </div>`;

        const essential = ['documents', 'water', 'phone', 'money', 'meds', 'flashlight', 'keys', 'food'];
        const selected = new Set();

        document.querySelectorAll('.kit-item').forEach(item => {
            item.addEventListener('click', () => {
                SoundManager.play('click');
                const id = item.dataset.item;
                if (selected.has(id)) { selected.delete(id); item.classList.remove('selected'); }
                else { selected.add(id); item.classList.add('selected'); }
            });
        });

        document.getElementById('checkKitBtn').addEventListener('click', () => {
            SoundManager.play('click');
            document.querySelectorAll('.kit-item').forEach(item => item.classList.remove('wrong'));
            let correct = 0, wrong = 0;
            document.querySelectorAll('.kit-item').forEach(item => {
                const id = item.dataset.item;
                const isEssential = essential.includes(id);
                const isSelected = selected.has(id);
                if (isEssential && isSelected) correct++;
                if (!isEssential && isSelected) { wrong++; item.classList.add('wrong'); }
            });
            const totalEssential = essential.length;
            const result = document.getElementById('kitResult');
            if (correct === totalEssential && wrong === 0) {
                result.innerHTML = '<div class="quest-feedback good" style="margin-top:20px;">🎉 Идеально. Набор собран верно.</div>';
                SoundManager.play('win');
            } else if (correct >= totalEssential * 0.7) {
                result.innerHTML = `<div class="quest-feedback good" style="margin-top:20px;">✅ ${correct} из ${totalEssential} нужных вещей. Убери ${wrong} лишних.</div>`;
                SoundManager.play('correct');
            } else {
                result.innerHTML = `<div class="quest-feedback bad" style="margin-top:20px;">⚠️ Только ${correct} из ${totalEssential}. Минимум: документы, вода, телефон, деньги, лекарства, фонарик, ключи, еда.</div>`;
                SoundManager.play('wrong');
            }
        });
    }

    function renderLeakGame() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:20px; font-size:26px;">🔍 Найди утечку</h3>
            <div style="max-width:720px; margin:0 auto;">
                <p style="text-align:center; color:var(--text-secondary); margin-bottom:18px;">Нажми на посты с личной информацией, которую можно использовать против тебя.</p>
                <div class="leak-profile">
                    <div class="leak-head">
                        <div class="leak-avatar">👤</div>
                        <div><b>Анна Иванова</b><span>@anna_ivanova · Москва</span></div>
                    </div>
                    <div class="leak-post" data-leak="location"><div class="leak-post-text">📍 Только что в кафе «Кофейня на Арбате», ул. Арбат, 15</div><div class="leak-post-meta">2 часа назад · геолокация включена</div></div>
                    <div class="leak-post" data-leak="phone"><div class="leak-post-text">📞 Мой номер: +7 (908) 251-54-54, звоните!</div><div class="leak-post-meta">5 часов назад</div></div>
                    <div class="leak-post" data-leak="ticket"><div class="leak-post-text">🎫 Купила билеты на концерт! [фото билета со штрих-кодом]</div><div class="leak-post-meta">1 день назад</div></div>
                    <div class="leak-post" data-leak="birthday"><div class="leak-post-text">🎂 Сегодня мой день рождения! Мне исполнилось 25!</div><div class="leak-post-meta">2 дня назад</div></div>
                    <div class="leak-post" data-leak="safe"><div class="leak-post-text">🌅 Красивый закат сегодня!</div><div class="leak-post-meta">3 дня назад · без геолокации</div></div>
                </div>
                <div style="text-align:center; font-size:20px; font-weight:900; color:var(--gold); margin-bottom:12px; font-family:var(--font-mono);">Найдено: <span id="leakFound">0</span> / 4</div>
                <div id="leakFeedback"></div>
            </div>`;

        let found = 0;
        const totalLeaks = 4;
        document.querySelectorAll('.leak-post').forEach(post => {
            post.addEventListener('click', () => {
                if (post.classList.contains('found') || post.classList.contains('safe')) return;
                SoundManager.play('click');
                const feedback = document.getElementById('leakFeedback');
                const type = post.dataset.leak;
                if (type === 'safe') {
                    post.classList.add('safe');
                    feedback.className = 'quest-feedback good';
                    feedback.textContent = '✅ Это безопасный пост. Личных данных нет.';
                } else {
                    post.classList.add('found');
                    found++;
                    document.getElementById('leakFound').textContent = found;
                    feedback.className = 'quest-feedback bad';
                    feedback.textContent = '⚠️ Утечка. Эти данные могут использовать мошенники.';
                    SoundManager.play('correct');
                    if (found === totalLeaks) {
                        setTimeout(() => {
                            feedback.className = 'quest-feedback good';
                            feedback.innerHTML = '🎉 <b>Все утечки найдены.</b> Не публикуй геолокацию, телефон, билеты и дату рождения.';
                            SoundManager.play('win');
                        }, 500);
                    }
                }
            });
        });
    }

    function renderFilterGame() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:20px; font-size:26px;">📧 Фильтр сообщений</h3>
            <div style="max-width:620px; margin:0 auto;">
                <div class="filter-stats">
                    <div><b id="filterCorrect">0</b><span>Верно</span></div>
                    <div class="wrong-count"><b id="filterWrong">0</b><span>Ошибок</span></div>
                    <div><b id="filterRemaining">10</b><span>Осталось</span></div>
                </div>
                <div id="filterMessage"></div>
            </div>`;

        const messages = [
            { sender: 'Служба безопасности банка', icon: '🏦', text: 'Ваш счёт заблокирован! Срочно перейдите по ссылке и подтвердите данные карты.', isPhishing: true, explanation: 'Фишинг. Банк не просит переходить по ссылкам из писем.' },
            { sender: 'Мама', icon: '👩', text: 'Привет! Как дела? Когда приедешь в гости?', isPhishing: false, explanation: 'Безопасно. Обычное сообщение от близкого.' },
            { sender: 'Amazon', icon: '📦', text: 'Ваш заказ отправлен! Трек-номер: 1234567890', isPhishing: false, explanation: 'Безопасно. Уведомление о заказе.' },
            { sender: 'Налоговая служба', icon: '🏛️', text: 'Вам положен налоговый вычет! Введите данные карты для получения.', isPhishing: true, explanation: 'Фишинг. Налоговая не просит данные карт по email.' },
            { sender: 'Друг', icon: '👨', text: 'Срочно посмотри это фото! [ссылка]', isPhishing: true, explanation: 'Подозрительно. Аккаунт друга могли взломать. Переспроси.' },
            { sender: 'Почта России', icon: '📮', text: 'Ваша посылка прибыла в отделение. Код получения: 1234', isPhishing: false, explanation: 'Безопасно. Уведомление с кодом.' },
            { sender: 'Apple Support', icon: '🍎', text: 'Обнаружена подозрительная активность. Подтвердите Apple ID по ссылке.', isPhishing: true, explanation: 'Фишинг. Apple не просит подтверждать данные по ссылкам.' },
            { sender: 'Управляющая компания', icon: '🏢', text: 'Завтра отключение воды с 10:00 до 14:00', isPhishing: false, explanation: 'Безопасно. Информационное уведомление.' },
            { sender: 'Ростелеком', icon: '📡', text: 'Ваш интернет будет отключён! Оплатите счёт по ссылке.', isPhishing: true, explanation: 'Фишинг. Провайдеры не присылают ссылки для оплаты.' },
            { sender: 'Сестра', icon: '👧', text: 'Мам, я задержусь на работе. Не жди к ужину.', isPhishing: false, explanation: 'Безопасно. Обычное семейное сообщение.' }
        ];

        let currentIndex = 0, correct = 0, wrong = 0;

        function showMessage() {
            if (currentIndex >= messages.length) return showFinalResult();
            const msg = messages[currentIndex];
            const container = document.getElementById('filterMessage');
            container.innerHTML = `
                <div class="filter-message">
                    <div class="filter-sender">
                        <div class="filter-sender-icon">${msg.icon}</div>
                        <div class="filter-sender-info"><b>${msg.sender}</b><span>только что</span></div>
                    </div>
                    <div class="filter-text">${msg.text}</div>
                    <div class="filter-actions">
                        <button class="filter-btn danger" id="btnPhishing">⚠️ Фишинг</button>
                        <button class="filter-btn safe" id="btnSafe">✅ Безопасно</button>
                    </div>
                </div>`;
            document.getElementById('btnPhishing').addEventListener('click', () => { SoundManager.play('click'); handleAnswer(true); });
            document.getElementById('btnSafe').addEventListener('click', () => { SoundManager.play('click'); handleAnswer(false); });
        }

        function handleAnswer(userSaysPhishing) {
            const msg = messages[currentIndex];
            const isCorrect = userSaysPhishing === msg.isPhishing;
            const container = document.getElementById('filterMessage');
            if (isCorrect) { correct++; document.getElementById('filterCorrect').textContent = correct; SoundManager.play('correct'); }
            else { wrong++; document.getElementById('filterWrong').textContent = wrong; SoundManager.play('wrong'); }
            container.innerHTML = `
                <div class="filter-message">
                    <div class="filter-sender">
                        <div class="filter-sender-icon">${msg.icon}</div>
                        <div class="filter-sender-info"><b>${msg.sender}</b><span>только что</span></div>
                    </div>
                    <div class="filter-text">${msg.text}</div>
                    <div class="quest-feedback ${isCorrect ? 'good' : 'bad'}" style="margin-top:16px;">${msg.explanation}</div>
                </div>`;
            currentIndex++;
            document.getElementById('filterRemaining').textContent = messages.length - currentIndex;
            setTimeout(showMessage, 2200);
        }

        function showFinalResult() {
            const container = document.getElementById('filterMessage');
            let verdict = '';
            if (correct === 10) verdict = '🏆 Идеально. Ты уверенно распознаёшь фишинг.';
            else if (correct >= 8) verdict = '🥈 Отлично. Ошибок мало.';
            else if (correct >= 6) verdict = '🥉 Хорошо, но стоит повторить признаки фишинга.';
            else verdict = '⚠️ Риск высокий. Изучи словарь угроз и попробуй снова.';
            container.innerHTML = `
                <div style="text-align:center; padding:34px 18px; background:var(--bg-elevated); border-radius:18px; border:1px solid var(--border);">
                    <h3 style="font-size:24px; color:var(--gold); margin-bottom:14px;">Игра завершена</h3>
                    <p style="font-size:48px; font-weight:900; color:var(--gold); margin:16px 0; font-family:var(--font-mono); text-shadow:0 0 30px rgba(232,200,114,0.28);">${correct}/10</p>
                    <p style="color:var(--text-secondary); font-size:14px; line-height:1.6; margin-bottom:22px;">${verdict}</p>
                    <button class="btn btn-primary" id="filterRestart">↻ Играть снова</button>
                </div>`;
            document.getElementById('filterRestart').addEventListener('click', () => {
                SoundManager.play('click');
                currentIndex = 0; correct = 0; wrong = 0;
                document.getElementById('filterCorrect').textContent = 0;
                document.getElementById('filterWrong').textContent = 0;
                document.getElementById('filterRemaining').textContent = messages.length;
                showMessage();
            });
            SoundManager.play('win');
        }
        showMessage();
    }

    function renderSettingsGame() {
        gameContent.innerHTML = `
            <h3 style="text-align:center; margin-bottom:22px; font-size:26px;">⚙️ Настрой приватность</h3>
            <div style="max-width:720px; margin:0 auto;">
                <p style="text-align:center; color:var(--text-secondary); margin-bottom:22px;">Выбери настройки, которые уменьшают цифровой след.</p>
                <div id="settingsList">
                    <div class="setting-item" data-correct="true"><div class="setting-icon">🔒</div><div class="setting-info"><b>Закрытый профиль</b><span>Только друзья видят посты</span></div></div>
                    <div class="setting-item" data-correct="true"><div class="setting-icon">📍</div><div class="setting-info"><b>Отключить геолокацию</b><span>Не показывать местоположение</span></div></div>
                    <div class="setting-item" data-correct="false"><div class="setting-icon">👥</div><div class="setting-info"><b>Принимать всех в друзья</b><span>Любой может добавить</span></div></div>
                    <div class="setting-item" data-correct="true"><div class="setting-icon">🔐</div><div class="setting-info"><b>Двухфакторная аутентификация</b><span>Код при входе</span></div></div>
                    <div class="setting-item" data-correct="false"><div class="setting-icon">📸</div><div class="setting-info"><b>Публиковать фото билетов</b><span>Штрих-коды видны всем</span></div></div>
                    <div class="setting-item" data-correct="true"><div class="setting-icon">👤</div><div class="setting-info"><b>Скрыть номер телефона</b><span>Не показывать в профиле</span></div></div>
                    <div class="setting-item" data-correct="false"><div class="setting-icon">🎂</div><div class="setting-info"><b>Публичная дата рождения</b><span>Все видят день рождения</span></div></div>
                    <div class="setting-item" data-correct="true"><div class="setting-icon">🔍</div><div class="setting-info"><b>Ограничить поиск по email</b><span>Не находить по почте</span></div></div>
                </div>
                <button class="btn btn-primary" id="checkSettingsBtn" style="width:100%; margin-top:20px;">Проверить</button>
                <div id="settingsResult"></div>
            </div>`;

        document.querySelectorAll('.setting-item').forEach(item => {
            item.addEventListener('click', () => { item.classList.toggle('selected'); SoundManager.play('click'); });
        });

        document.getElementById('checkSettingsBtn').addEventListener('click', () => {
            SoundManager.play('click');
            const selected = document.querySelectorAll('.setting-item.selected');
            let correct = 0, wrong = 0;
            selected.forEach(s => { if (s.dataset.correct === 'true') correct++; else wrong++; });
            const totalCorrect = document.querySelectorAll('.setting-item[data-correct="true"]').length;
            const result = document.getElementById('settingsResult');
            if (correct === totalCorrect && wrong === 0) {
                result.innerHTML = '<div class="quest-feedback good" style="margin-top:20px;">🎉 Идеально. Профиль настроен безопасно.</div>';
                SoundManager.play('win');
            } else if (correct >= totalCorrect * 0.7) {
                result.innerHTML = `<div class="quest-feedback good" style="margin-top:20px;">✅ ${correct} правильных. Убери ${wrong} лишних.</div>`;
                SoundManager.play('correct');
            } else {
                result.innerHTML = `<div class="quest-feedback bad" style="margin-top:20px;">⚠️ Только ${correct} из ${totalCorrect}. Пересмотри настройки.</div>`;
                SoundManager.play('wrong');
            }
        });
    }

    const quizData = [
        { q: 'Письмо «срочно подтвердите пароль» от банка. Действие?', a: ['Перейти по ссылке', 'Позвонить в банк по номеру с карты', 'Ответить на письмо'], c: 1 },
        { q: 'Что надёжнее всего защищает аккаунт?', a: ['Длинный пароль', 'Двухфакторная аутентификация', 'Смена пароля раз в год'], c: 1 },
        { q: 'Бесплатный Wi-Fi в кафе для оплаты. Лучше?', a: ['Ввести данные карты', 'Использовать мобильный интернет', 'Подключиться и подождать'], c: 1 },
        { q: 'Незнакомец просит код из СМС. Это?', a: ['Легальная проверка', 'Мошенничество', 'Техподдержка'], c: 1 },
        { q: 'Нашёл флешку на улице. Что делать?', a: ['Вставить в компьютер', 'Отдать в полицию', 'Выбросить'], c: 1 },
        { q: 'В подъезде запах дыма. Что делать?', a: ['Попытаться потушить самому', 'Спуститься по лестнице и вызвать 101', 'Пользоваться лифтом'], c: 1 },
        { q: 'Приложение просит доступ к SMS. Твои действия?', a: ['Разрешить всё', 'Отклонить лишние разрешения', 'Удалить приложение'], c: 1 },
        { q: 'Публикуешь фото билетов в соцсети. Что не так?', a: ['Ничего', 'Виден штрих-код — могут украсть билет', 'Слишком яркое фото'], c: 1 }
    ];
    let qIdx = 0, qScore = 0;
    const qArea = document.getElementById('quizArea');
    const qText = document.getElementById('qText');
    const qOptions = document.getElementById('qOptions');
    const qBar = document.getElementById('qBar');
    const qResult = document.getElementById('quizResult');

    function renderQuiz() {
        if (qIdx >= quizData.length) return finishQuiz();
        const item = quizData[qIdx];
        qText.textContent = (qIdx + 1) + '. ' + item.q;
        qOptions.innerHTML = '';
        item.a.forEach((text, i) => {
            const b = document.createElement('button');
            b.className = 'q-opt';
            b.textContent = text;
            b.addEventListener('click', () => {
                SoundManager.play('click');
                if (i === item.c) { qScore++; SoundManager.play('correct'); } else { SoundManager.play('wrong'); }
                qIdx++;
                qBar.style.width = (qIdx / quizData.length * 100) + '%';
                renderQuiz();
            });
            qOptions.appendChild(b);
        });
    }

    function finishQuiz() {
        qArea.classList.add('hidden');
        qResult.classList.remove('hidden');
        document.getElementById('qScore').textContent = qScore;
        const circumference = 2 * Math.PI * 54;
        const offset = circumference - (qScore / quizData.length) * circumference;
        setTimeout(() => { document.getElementById('qCircle').style.strokeDashoffset = offset; }, 100);
        const msg = document.getElementById('qMessage');
        if (qScore === quizData.length) { msg.textContent = '🏆 Безупречно. Ты уверенно действуешь в типовых ситуациях.'; SoundManager.play('win'); }
        else if (qScore >= 6) { msg.textContent = '🥈 Хороший уровень. Повтори слабые места и вернись.'; SoundManager.play('correct'); }
        else { msg.textContent = '🥉 Стоит изучить словарь и сыграть в игры. Начни с цифровой крепости.'; SoundManager.play('wrong'); }
    }

    document.getElementById('quizRestart').addEventListener('click', () => {
        SoundManager.play('click');
        qIdx = 0; qScore = 0;
        qBar.style.width = '0%';
        document.getElementById('qCircle').style.strokeDashoffset = 339.292;
        qResult.classList.add('hidden');
        qArea.classList.remove('hidden');
        renderQuiz();
    });
    renderQuiz();

    const chatLog = document.getElementById('chatLog');
    const chatForm = document.getElementById('chatForm');
    const chatField = document.getElementById('chatField');
    const chatQuick = document.getElementById('chatQuick');

    const botKB = [
        { k: ['парол', 'passwor', 'защитить аккаунт'], r: '🔐 Надёжный пароль: 12+ символов с буквами, цифрами и знаками. Не повторяй его на разных сайтах. Используй менеджер паролей и включи двухфакторную аутентификацию.' },
        { k: ['фишинг', 'письм', 'ссылк', 'подозрительн'], r: '🎣 Фишинг — поддельные письма и сайты для кражи данных. Не переходи по ссылкам, проверяй адрес отправителя.' },
        { k: ['мошенник', 'звон', 'смс', 'код', 'банк звонит', 'из банка'], r: '📞 Никому не сообщай коды из СМС и данные карты. Положи трубку и перезвони сам по номеру с карты.' },
        { k: ['улиц', 'идёт за', 'идут за', 'преслед', 'следит', 'хвост', 'поздно вечером', 'ночью'], r: '🚶 Если кто-то идёт за тобой: иди к людному освещённому месту, позвони близкому и включи громкую связь, не вступай в контакт, при угрозе звони 102 или 112.' },
        { k: ['пожар', 'дым', 'огонь', 'возгоран', 'горя'], r: '🔥 При пожаре: не пользуйся лифтом, спускайся по лестнице пригнувшись, закрой нос мокрой тканью, звони 101 или 112, не возвращайся за вещами.' },
        { k: ['wifi', 'вайфай', 'сеть', 'публичн', 'кафе'], r: '📡 В публичном Wi-Fi не вводи данные карт и пароли. Используй мобильный интернет или VPN.' },
        { k: ['соцсет', 'приватн', 'геолок', 'подписк', 'вконтакт', 'telegram', 'instagram'], r: '🔒 В соцсетях: закрой профиль, отключи геолокацию, не публикуй билеты и документы, скрой номер и дату рождения, включи 2FA.' },
        { k: ['флешк', 'usb', 'носитель', 'нашёл'], r: '🔗 Не вставляй найденные флешки в свои устройства. Это классическая атака «dropped USB».' },
        { k: ['буллинг', 'травл', 'насмешк', 'дразн', 'кибербуллинг'], r: '🛡️ При кибербуллинге: не отвечай агрессией, сделай скриншоты, заблокируй и пожалуйся платформе, расскажи взрослым. Телефон доверия: 8-800-2000-122.' },
        { k: ['помощь', 'экстрен', '112', 'спас', 'телефон'], r: '🚨 Экстренные номера: 112 — единый, 101 — пожарные, 102 — полиция, 103 — скорая, 104 — газовая служба.' },
        { k: ['дом', 'дверь', 'незнакомец', 'впусти', 'газовик', 'сантехник'], r: '🏠 Не открывай дверь незнакомцам без заявки. Попроси удостоверение через глазок, позвони в УК и проверь. Если торопят — это мошенники.' },
        { k: ['транспорт', 'метро', 'автобус', 'сумк', 'карман'], r: '🚌 В транспорте: держи сумку перед собой, кошелёк и телефон во внутренних карманах, стой ближе к водителю или охраннику, не отвлекайся.' },
        { k: ['дипфейк', 'нейросет', 'поддельн видео', 'голос'], r: '🤖 Дипфейк — поддельное видео/аудио. Если «родственник» или «директор» просит денег по видеозвонку — перезвони по обычному номеру и задай вопрос, который знаете только вы.' },
        { k: ['rat', 'anydesk', 'удалённ доступ', 'поддержка просит'], r: '🖥️ Не давай удалённый доступ незнакомцам. «Сотрудник поддержки» с просьбой установить AnyDesk — мошенники.' },
        { k: ['вирус', 'ransomware', 'вымогат', 'шифрует', 'выкуп'], r: '🔒 Вирус-вымогатель шифрует файлы и требует выкуп. Профилактика: резервные копии, не открывать вложения от неизвестных, обновления и антивирус. Выкуп не плати.' },
        { k: ['skim', 'банкомат', 'пин', 'карту украли'], r: '💳 Скимминг — накладка на банкомат. Осматривай аппарат, закрывай клавиатуру рукой. Если клавиатура шатается — уходи и звони в банк.' },
        { k: ['спам', 'рассылк', 'реклам'], r: '📧 Не отвечай на спам. Используй фильтры, не открывай вложения от незнакомцев и не переходи по рекламным ссылкам.' },
        { k: ['привет', 'здравствуй', 'хай', 'hello'], r: '👋 Привет! Я КИБЕР-БОТ от SAFELIFE. Спроси про пароли, фишинг, мошенников, пожар, улицу, дом, транспорт, приватность или экстренные номера.' },
        { k: ['спасибо', 'благодар'], r: '😊 Пожалуйста! Береги себя и свои данные.' },
        { k: ['что ты умеешь', 'помощь', 'команды', 'возможност'], r: 'ℹ️ Я отвечаю на вопросы о паролях, фишинге, мошенниках, звонках из банка, безопасности на улице, пожаре, Wi-Fi, соцсетях, флешках, буллинге, транспорте, экстренных номерах, дипфейках, RAT, вирусах, скимминге и спаме.' }
    ];

    const quickChips = ['Пароли', 'Фишинг', 'Звонок из банка', 'Идут за мной', 'Пожар', 'Wi-Fi в кафе', 'Буллинг', '112'];
    quickChips.forEach(c => {
        const b = document.createElement('button');
        b.className = 'qchip';
        b.textContent = c;
        b.addEventListener('click', () => { SoundManager.play('click'); chatField.value = c; sendMessage(); });
        chatQuick.appendChild(b);
    });

    function addMsg(text, who) {
        const div = document.createElement('div');
        div.className = 'msg ' + who;
        div.textContent = text;
        chatLog.appendChild(div);
        chatLog.scrollTop = chatLog.scrollHeight;
    }

    function showTyping() {
        const div = document.createElement('div');
        div.className = 'typing-indicator';
        div.id = 'typingMsg';
        div.innerHTML = '<span></span><span></span><span></span>';
        chatLog.appendChild(div);
        chatLog.scrollTop = chatLog.scrollHeight;
    }

    function hideTyping() {
        const t = document.getElementById('typingMsg');
        if (t) t.remove();
    }

    function getReply(text) {
        const low = text.toLowerCase();
        let best = null;
        let bestScore = 0;
        for (const item of botKB) {
            let score = 0;
            for (const key of item.k) {
                if (low.includes(key)) score += key.length;
            }
            if (score > bestScore) { bestScore = score; best = item; }
        }
        if (best) return best.r;
        return '🤔 Я не нашёл точного ответа. Спроси про пароли, фишинг, мошенников, звонок из банка, безопасность на улице, пожар, Wi-Fi, соцсети, флешки, буллинг, транспорт, экстренные номера, дипфейки, вирусы или скимминг.';
    }

    function sendMessage() {
        const val = chatField.value.trim();
        if (!val) return;
        addMsg(val, 'user');
        chatField.value = '';
        showTyping();
        setTimeout(() => {
            hideTyping();
            addMsg(getReply(val), 'bot');
        }, 700 + Math.random() * 500);
    }

    chatForm.addEventListener('submit', (e) => { e.preventDefault(); sendMessage(); });
    addMsg('Привет! Я КИБЕР-БОТ 🛡️ от SAFELIFE. Помогу с цифровой, личной безопасностью и защитой данных. Спроси про пароли, фишинг, пожар, улицу, транспорт, приватность или экстренные номера.', 'bot');
});