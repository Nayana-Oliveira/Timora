const timerDisplay = document.getElementById('timer-display');
const statusLabel = document.getElementById('status-label');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const cycleCounter = document.getElementById('cycle-counter');

const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const settingsForm = document.getElementById('settings-form');
const cancelSettingsBtn = document.getElementById('cancel-settings-btn');

const focusDurationInput = document.getElementById('focus-duration');
const shortBreakDurationInput = document.getElementById('short-break-duration');
const longBreakDurationInput = document.getElementById('long-break-duration');
const cyclesUntilLongBreakInput = document.getElementById('cycles-until-long-break');

const alertSound = document.getElementById('alert-sound');

const progressCircle = document.getElementById('progress-circle');
const circleRadius = progressCircle.r.baseVal.value;
const circleCircumference = 2 * Math.PI * circleRadius;
progressCircle.style.strokeDasharray = `${circleCircumference} ${circleCircumference}`;
progressCircle.style.strokeDashoffset = circleCircumference;

let timer;
let timeLeft;
let totalTime;
let isPaused = true;
let currentCycle = 0;
let onBreak = false;

let settings = {
    focusDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    cyclesUntilLongBreak: 4,
};

function startTimer() {
    if (isPaused) {
        isPaused = false;
        startBtn.textContent = '▶ Iniciar'; 
        timer = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            if (timeLeft < 0) {
                clearInterval(timer);
                alertSound.play();
                switchState();
            }
        }, 1000);
    }
}

function pauseTimer() {
    isPaused = true;
    clearInterval(timer);
}

function resetTimer() {
    isPaused = true;
    clearInterval(timer);
    onBreak = false;
    currentCycle = 0;
    statusLabel.textContent = 'Foco';
    resetToFocus();
    updateCycleDisplay();
}

function switchState() {
    if (!onBreak) {
        onBreak = true;
        currentCycle++;
        updateCycleDisplay();
        if (currentCycle % settings.cyclesUntilLongBreak === 0) {
            statusLabel.textContent = 'Descanso Longo';
            timeLeft = settings.longBreakDuration * 60;
            totalTime = timeLeft;
            document.body.className = 'long-break-mode'; 
        } else {
            statusLabel.textContent = 'Descanso Curto';
            timeLeft = settings.shortBreakDuration * 60;
            totalTime = timeLeft;
            document.body.className = 'short-break-mode'; 
        }
    } else {
        onBreak = false;
        statusLabel.textContent = 'Foco';
        resetToFocus();
    }
    updateTimerDisplay();
    startTimer(); 
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const displayMinutes = String(minutes).padStart(2, '0');
    const displaySeconds = String(seconds).padStart(2, '0');
    
    timerDisplay.textContent = `${displayMinutes}:${displaySeconds}`;

    updateProgressCircle();
}

function updateProgressCircle() {
    const offset = circleCircumference - (timeLeft / totalTime) * circleCircumference;
    progressCircle.style.strokeDashoffset = offset;
}

function resetToFocus() {
    timeLeft = settings.focusDuration * 60;
    totalTime = timeLeft;
    document.body.className = 'focus-mode'; 
    updateTimerDisplay();
}

function updateCycleDisplay() {
    cycleCounter.innerHTML = ''; 
    for (let i = 0; i < settings.cyclesUntilLongBreak; i++) {
        const cycleDiv = document.createElement('div');
        cycleDiv.classList.add('cycle');
        if (i < currentCycle) {
            cycleDiv.classList.add('completed');
        }
        cycleCounter.appendChild(cycleDiv);
    }
}


function applySettings() {
    settings.focusDuration = parseInt(focusDurationInput.value);
    settings.shortBreakDuration = parseInt(shortBreakDurationInput.value);
    settings.longBreakDuration = parseInt(longBreakDurationInput.value);
    settings.cyclesUntilLongBreak = parseInt(cyclesUntilLongBreakInput.value);
    resetTimer(); 
}

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

settingsBtn.addEventListener('click', () => settingsModal.showModal());
cancelSettingsBtn.addEventListener('click', () => settingsModal.close());

settingsForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    applySettings();
    settingsModal.close();
});

resetToFocus();
updateCycleDisplay();