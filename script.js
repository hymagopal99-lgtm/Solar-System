// Game Data: Planets ordered by size (Largest to Smallest)
const PLANETS_DATA = [
    { name: "Jupiter", rank: 1 },
    { name: "Saturn", rank: 2 },
    { name: "Uranus", rank: 3 },
    { name: "Neptune", rank: 4 },
    { name: "Earth", rank: 5 },
    { name: "Venus", rank: 6 },
    { name: "Mars", rank: 7 },
    { name: "Mercury", rank: 8 }
];

// State
let gameState = {
    user: '',
    score: 0,
    startTime: 0,
    timerInterval: null,
    isPaused: false,
    selectedPlanet: null,
    selectedRank: null,
    matchesFound: 0,
    history: []
};

// DOM Elements
const screens = {
    login: document.getElementById('login-screen'),
    game: document.getElementById('game-screen')
};
const modals = {
    pause: document.getElementById('pause-modal'),
    gameOver: document.getElementById('game-over-modal')
};
const inputs = {
    username: document.getElementById('username-input')
};
const displays = {
    playerName: document.getElementById('player-name'),
    score: document.getElementById('score'),
    timer: document.getElementById('timer'),
    finalScore: document.getElementById('final-score'),
    finalTime: document.getElementById('final-time'),
    historyList: document.getElementById('history-list-preview')
};
const lists = {
    planets: document.getElementById('planets-list'),
    ranks: document.getElementById('ranks-list')
};

// Initialization
function init() {
    loadHistory();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('pause-btn').addEventListener('click', togglePause);
    document.getElementById('resume-btn').addEventListener('click', togglePause);
    document.getElementById('restart-btn').addEventListener('click', restartGame);
    document.getElementById('exit-btn').addEventListener('click', exitGame);
    document.getElementById('play-again-btn').addEventListener('click', restartGame);
    document.getElementById('exit-game-btn').addEventListener('click', exitGame);
}

// Game Flow
function startGame() {
    const username = inputs.username.value.trim();
    if (!username) {
        alert('Please enter your name!');
        return;
    }

    gameState.user = username;
    gameState.score = 0;
    gameState.matchesFound = 0;
    gameState.isPaused = false;
    gameState.selectedPlanet = null;
    gameState.selectedRank = null;
    
    displays.playerName.textContent = username;
    displays.score.textContent = '0';
    displays.timer.textContent = '00:00';

    switchScreen('game');
    renderGameItems();
    startTimer();
}

function renderGameItems() {
    lists.planets.innerHTML = '';
    lists.ranks.innerHTML = '';

    // Shuffle planets for display
    const shuffledPlanets = [...PLANETS_DATA].sort(() => Math.random() - 0.5);
    // Ranks are static 1-8
    const ranks = Array.from({ length: 8 }, (_, i) => i + 1);

    shuffledPlanets.forEach(planet => {
        const el = document.createElement('div');
        el.className = 'item';
        el.textContent = planet.name;
        el.dataset.type = 'planet';
        el.dataset.value = planet.name;
        el.dataset.rank = planet.rank; // Store correct answer
        el.onclick = () => handleItemClick(el, 'planet');
        lists.planets.appendChild(el);
    });

    ranks.forEach(rank => {
        const el = document.createElement('div');
        el.className = 'item';
        el.textContent = `#${rank}`;
        el.dataset.type = 'rank';
        el.dataset.value = rank;
        el.onclick = () => handleItemClick(el, 'rank');
        lists.ranks.appendChild(el);
    });
}

function handleItemClick(element, type) {
    if (gameState.isPaused || element.classList.contains('matched')) return;

    // Deselect if clicking same item
    if (element.classList.contains('selected')) {
        element.classList.remove('selected');
        if (type === 'planet') gameState.selectedPlanet = null;
        else gameState.selectedRank = null;
        return;
    }

    // Select new item
    // Clear previous selection of same type
    const currentList = type === 'planet' ? lists.planets : lists.ranks;
    currentList.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    
    element.classList.add('selected');
    if (type === 'planet') gameState.selectedPlanet = element;
    else gameState.selectedRank = element;

    checkMatch();
}

function checkMatch() {
    if (gameState.selectedPlanet && gameState.selectedRank) {
        const planetRank = parseInt(gameState.selectedPlanet.dataset.rank);
        const selectedRankVal = parseInt(gameState.selectedRank.dataset.value);

        if (planetRank === selectedRankVal) {
            // Match
            handleMatchSuccess();
        } else {
            // No Match
            handleMatchFailure();
        }
    }
}

function handleMatchSuccess() {
    const p = gameState.selectedPlanet;
    const r = gameState.selectedRank;

    p.classList.remove('selected');
    r.classList.remove('selected');
    p.classList.add('matched');
    r.classList.add('matched');

    gameState.score += 10;
    gameState.matchesFound++;
    updateScoreDisplay();

    gameState.selectedPlanet = null;
    gameState.selectedRank = null;

    if (gameState.matchesFound === PLANETS_DATA.length) {
        endGame();
    }
}

function handleMatchFailure() {
    const p = gameState.selectedPlanet;
    const r = gameState.selectedRank;

    p.classList.add('wrong');
    r.classList.add('wrong');

    gameState.score = Math.max(0, gameState.score - 2); // Penalty
    updateScoreDisplay();

    setTimeout(() => {
        p.classList.remove('wrong', 'selected');
        r.classList.remove('wrong', 'selected');
        gameState.selectedPlanet = null;
        gameState.selectedRank = null;
    }, 500);
}

function updateScoreDisplay() {
    displays.score.textContent = gameState.score;
}

// Timer & Controls
function startTimer() {
    gameState.startTime = Date.now();
    gameState.timerInterval = setInterval(() => {
        if (!gameState.isPaused) {
            const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
            const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const secs = (elapsed % 60).toString().padStart(2, '0');
            displays.timer.textContent = `${mins}:${secs}`;
        } else {
            // Adjust start time to account for pause
            gameState.startTime += 1000;
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(gameState.timerInterval);
}

function togglePause() {
    gameState.isPaused = !gameState.isPaused;
    if (gameState.isPaused) {
        modals.pause.classList.remove('hidden');
    } else {
        modals.pause.classList.add('hidden');
    }
}

function restartGame() {
    stopTimer();
    modals.gameOver.classList.add('hidden');
    modals.pause.classList.add('hidden');
    startGame();
}

function exitGame() {
    stopTimer();
    saveHistory(false); // Save incomplete attempt
    switchScreen('login');
    modals.gameOver.classList.add('hidden');
    modals.pause.classList.add('hidden');
    inputs.username.value = '';
    loadHistory();
}

function endGame() {
    stopTimer();
    saveHistory(true);
    displays.finalScore.textContent = gameState.score;
    displays.finalTime.textContent = displays.timer.textContent;
    modals.gameOver.classList.remove('hidden');
}

// History Management
function saveHistory(completed) {
    const historyItem = {
        user: gameState.user,
        score: gameState.score,
        time: displays.timer.textContent,
        date: new Date().toLocaleDateString(),
        completed: completed
    };

    let history = JSON.parse(localStorage.getItem('solarSystemGameHistory') || '[]');
    history.unshift(historyItem); // Add to top
    localStorage.setItem('solarSystemGameHistory', JSON.stringify(history));
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('solarSystemGameHistory') || '[]');
    displays.historyList.innerHTML = '';

    if (history.length === 0) {
        displays.historyList.innerHTML = '<li>No games played yet</li>';
        return;
    }

    history.slice(0, 10).forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.user}</span>
            <span>${item.score} pts (${item.completed ? 'Won' : 'Exit'})</span>
        `;
        displays.historyList.appendChild(li);
    });
}

function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    
    screens[screenName].classList.remove('hidden');
    setTimeout(() => screens[screenName].classList.add('active'), 10);
}

// Start
init();
