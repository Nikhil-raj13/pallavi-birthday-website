document.addEventListener('DOMContentLoaded', () => {
    const introOverlay = document.getElementById('intro-overlay');
    const openBtn = document.getElementById('open-btn');
    const audioToggle = document.getElementById('audio-toggle');
    const themeToggle = document.getElementById('theme-toggle');

    let audioCtx = null;
    let isPlaying = false;
    let stopPlayback = false;

    // Frequencies for Happy Birthday
    const happyBirthdayNotes = [
        { f: 261.63, d: 0.5 }, { f: 261.63, d: 0.5 }, { f: 293.66, d: 1 }, { f: 261.63, d: 1 }, { f: 349.23, d: 1 }, { f: 329.63, d: 2 },
        { f: 261.63, d: 0.5 }, { f: 261.63, d: 0.5 }, { f: 293.66, d: 1 }, { f: 261.63, d: 1 }, { f: 392.00, d: 1 }, { f: 349.23, d: 2 },
        { f: 261.63, d: 0.5 }, { f: 261.63, d: 0.5 }, { f: 523.25, d: 1 }, { f: 440.00, d: 1 }, { f: 349.23, d: 1 }, { f: 329.63, d: 1 }, { f: 293.66, d: 1 },
        { f: 466.16, d: 0.5 }, { f: 466.16, d: 0.5 }, { f: 440.00, d: 1 }, { f: 349.23, d: 1 }, { f: 392.00, d: 1 }, { f: 349.23, d: 2 }
    ];

    async function playMusicBox() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            await audioCtx.resume();
        }
        
        stopPlayback = false;
        isPlaying = true;
        audioToggle.innerText = '🔊';

        const tempo = 400; // milliseconds per beat

        while (isPlaying && !stopPlayback) {
            for (let i = 0; i < happyBirthdayNotes.length; i++) {
                if (stopPlayback) break;
                
                const note = happyBirthdayNotes[i];
                const osc = audioCtx.createOscillator();
                const gainNode = audioCtx.createGain();
                
                osc.type = 'sine'; // Sine wave for a soft, music-box-like sound
                osc.frequency.setValueAtTime(note.f, audioCtx.currentTime);
                
                gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.05);
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + note.d * (tempo / 1000));

                osc.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                
                osc.start();
                osc.stop(audioCtx.currentTime + note.d * (tempo / 1000));
                
                await new Promise(resolve => setTimeout(resolve, note.d * tempo));
            }
            if (!stopPlayback) {
                await new Promise(resolve => setTimeout(resolve, 1000)); // Pause before looping
            }
        }
    }

    function stopMusicBox() {
        stopPlayback = true;
        isPlaying = false;
        audioToggle.innerText = '🔇';
    }

    function toggleAudio() {
        if (isPlaying) {
            stopMusicBox();
        } else {
            playMusicBox();
        }
    }

    audioToggle.addEventListener('click', toggleAudio);

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        if (document.body.classList.contains('light-mode')) {
            themeToggle.innerText = '🌙';
        } else {
            themeToggle.innerText = '☀️';
        }
    });

    // Confetti settings
    const duration = 5 * 1000;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    function fireConfetti() {
        const animationEnd = Date.now() + duration;
        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            
            confetti(Object.assign({}, defaults, { 
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ['#fca311', '#ffb5a7', '#ffffff']
            }));
            confetti(Object.assign({}, defaults, { 
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ['#fca311', '#ffb5a7', '#ffffff']
            }));
        }, 250);
    }

    openBtn.addEventListener('click', () => {
        // Hide the overlay
        introOverlay.classList.add('hidden');
        
        // Play the custom music box
        playMusicBox();
        
        // Wait a small moment for the transition to start, then fire confetti
        setTimeout(() => {
            fireConfetti();
        }, 500);
    });

    // Add interactivity to photo bubbles
    const cards = document.querySelectorAll('.bubble');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: {
                    x: (card.getBoundingClientRect().left + card.offsetWidth/2) / window.innerWidth,
                    y: (card.getBoundingClientRect().top + card.offsetHeight/2) / window.innerHeight
                },
                colors: ['#fca311', '#ffb5a7', '#ffffff']
            });
        });
    });

    // Quiz Logic
    const quizData = [
        { q: "How is Pallavi looking?", options: ["Fat / Moti", "Slim", "Tall", "Short"], a: 0 },
        { q: "What is Pallavi's favourite food?", options: ["Pizza", "Dhosa", "Burger", "Pasta"], a: 1 },
        { q: "What is Pallavi's favourite color?", options: ["Blue", "Black", "Pink", "Red"], a: 2 },
        { q: "What is Pallavi's favourite dress?", options: ["Jeans", "Saree", "Skirt", "Suit"], a: 3 },
        { q: "What does Pallavi like to do in her free time?", options: ["Sleeping", "Watching TV", "Jogging & Exercise", "Painting"], a: 2 },
        { q: "What is Pallavi's favourite game?", options: ["Chess", "Cricket", "Carrom", "Ludo"], a: 2 },
        { q: "What is Pallavi's ultimate aim?", options: ["Doctor", "IPS Officer", "Engineer", "Teacher"], a: 1 }
    ];

    let playerName = '';
    let currentQuestionIndex = 0;
    let score = 0;
    const introQuiz = document.getElementById('intro-quiz');
    const playerNameInput = document.getElementById('player-name');
    const startQuizBtn = document.getElementById('start-quiz-btn');
    const quizContainer = document.getElementById('quiz-container');
    const quizResult = document.getElementById('quiz-result');
    const scoreText = document.getElementById('score-text');
    const progressBar = document.getElementById('progress-bar');
    const feedbackText = document.getElementById('feedback-text');
    const restartBtn = document.getElementById('restart-quiz');
    const leaderboardList = document.getElementById('leaderboard-list');

    if (startQuizBtn) {
        startQuizBtn.addEventListener('click', () => {
            const name = playerNameInput.value.trim();
            if (name === '') {
                alert('Please enter your name first!');
                return;
            }
            playerName = name;
            introQuiz.classList.add('hidden');
            quizContainer.classList.remove('hidden');
            loadQuestion();
        });
    }

    function loadQuestion() {
        quizContainer.innerHTML = '';
        if (currentQuestionIndex >= quizData.length) {
            showResult();
            return;
        }

        const qData = quizData[currentQuestionIndex];
        const qBlock = document.createElement('div');
        qBlock.className = 'question-block';
        
        qBlock.innerHTML = `
            <div class="question-text">${currentQuestionIndex + 1}. ${qData.q}</div>
            <div class="options-grid">
                ${qData.options.map((opt, i) => `<button class="option-btn" onclick="checkAnswer(${i}, ${qData.a})">${opt}</button>`).join('')}
            </div>
        `;
        quizContainer.appendChild(qBlock);
    }

    window.checkAnswer = function(selected, correct) {
        const btns = document.querySelectorAll('.option-btn');
        btns.forEach(btn => btn.disabled = true);
        
        if (selected === correct) {
            btns[selected].classList.add('correct');
            score++;
            confetti({ particleCount: 30, spread: 40, origin: { y: 0.8 }, colors: ['#28a745'] });
        } else {
            btns[selected].classList.add('wrong');
            btns[correct].classList.add('correct');
        }

        setTimeout(() => {
            currentQuestionIndex++;
            loadQuestion();
        }, 1500);
    }

    function renderLeaderboard() {
        if (!leaderboardList) return;
        const existingScores = JSON.parse(localStorage.getItem('quizScores') || '[]');
        existingScores.sort((a, b) => b.score - a.score); // Sort highest to lowest
        
        leaderboardList.innerHTML = existingScores.map(s => `
            <li>
                <span><strong>${s.name}</strong></span>
                <span style="color: var(--primary-color); font-weight: bold;">${s.score}%</span>
            </li>
        `).join('');
    }

    function showResult() {
        quizContainer.classList.add('hidden');
        quizResult.classList.remove('hidden');
        
        const percentage = Math.round((score / quizData.length) * 100);
        scoreText.innerText = `You scored ${percentage}%!`;
        
        // Save to localStorage
        if (playerName) {
            const existingScores = JSON.parse(localStorage.getItem('quizScores') || '[]');
            existingScores.push({ name: playerName, score: percentage });
            localStorage.setItem('quizScores', JSON.stringify(existingScores));
        }
        
        renderLeaderboard();

        setTimeout(() => {
            progressBar.style.width = percentage + '%';
        }, 100);

        if (percentage === 100) {
            feedbackText.innerText = "Wow! You know Pallavi perfectly! You will get a special birthday treat from Pallavi! 🍕🍰❤️";
            fireConfetti();
        } else if (percentage > 70) {
            feedbackText.innerText = "Great job! You will get a birthday treat from Pallavi! 🎁✨";
        } else if (percentage >= 50) {
            feedbackText.innerText = "Not bad! But you'll need to know her better for a treat! 😉";
        } else {
            feedbackText.innerText = "You might need to spend more time with her! 😉";
        }
    }

    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            currentQuestionIndex = 0;
            score = 0;
            playerName = '';
            playerNameInput.value = '';
            progressBar.style.width = '0%';
            quizResult.classList.add('hidden');
            introQuiz.classList.remove('hidden');
        });
    }

});
