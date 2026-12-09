const startBtn = document.querySelector("#startbtn");
const stopBtn = document.querySelector("#pausebtn");
const resetBtn = document.querySelector("#resetbtn");
const progressbar = document.querySelector(".progressbar");
const progressbarNumber = document.querySelector(".progressbar .progressbar-number");
const pomodoroBtn = document.getElementById("pomodorobtn");
const shortbrkBtn = document.getElementById("shortbrkbtn");
const longbrkBtn = document.getElementById("longbrkbtn");
const pomCount = document.querySelector(".pomdoro-count");
const customMinutes = document.getElementById("customMinutes");
const setCustomTimerBtn = document.getElementById("setCustomTimer");

let pomdoroCount = 0;
const pomodorountilLongbrk = 4;
const pomodorotimer = 1500; /* 25 minutes*/
const shortbreaktimer = 300; /* 5 minutes*/
const longbreaktimer = 1200; /* 20 minutes*/
let timerValue = pomodorotimer;
let multipliervalue = 360 / timerValue;
let progressInterval;
let pomodoroType = "POMODORO";

startBtn.addEventListener("click", () => {startTimer();});
stopBtn.addEventListener("click", () => {pauseTimer();});
pomodoroBtn.addEventListener("click", () => {setTimeType("POMODORO");});
shortbrkBtn.addEventListener("click", () => {setTimeType("SHORTBREAK");});
longbrkBtn.addEventListener("click", () => {setTimeType("LONGBREAK");});
resetBtn.addEventListener("click", () => {resetTimer();});
setCustomTimerBtn.addEventListener("click", () => {const minutes = Number(customMinutes.value);
    if (minutes < 1 || minutes > 180 || !Number.isInteger(minutes)) {
        alert("Geef een aantal minuten tussen 1 en 180 in.");
        return;
    }
    pomodoroType = "CUSTOM"; timerValue = minutes * 60; multipliervalue = 360 / timerValue;
    clearInterval(progressInterval); 
    setProgressInfo();
});

function startTimer() {
    progressInterval = setInterval(() => {
        timerValue--;
        console.log(timerValue);
        setProgressInfo();
        if (timerValue === 0) {
            clearInterval(progressInterval);
            pomdoroCount++;
            pomCount.style.display = "block";
            pomCount.style.color = "white";
            pomCount.style.fontSize = "30px";
            pomCount.textContent = `Pomodoro Count ${pomdoroCount}`;
            setTimeType(pomodoroType);
        }
    }, 1000);
}

function setProgressInfo() {
    progressbarNumber.textContent = NumbertoString(timerValue);
    progressbar.style.background = `conic-gradient(
    var(--secondary) ${timerValue * multipliervalue}deg,
    #ccc 0deg
)`;
}

function NumbertoString(number) {
    const minutes = Math.trunc(number / 60).toString().padStart(2, "0");
    const seconds = Math.trunc(number % 60).toString().padStart(2, "0");

    return `${minutes}:${seconds}`;
}

function pauseTimer() {
    clearInterval(progressInterval);
}

function setTimeType(type) {
    pomodoroType = type;
    if (type === "POMODORO") {
        pomodoroBtn.classList.add("active");
        shortbrkBtn.classList.remove("active");
        longbrkBtn.classList.remove("active");
    } else if (type === "SHORTBREAK") {
        pomodoroBtn.classList.remove("active");
        shortbrkBtn.classList.add("active");
        longbrkBtn.classList.remove("active");
    } else {
        pomodoroBtn.classList.remove("active");
        shortbrkBtn.classList.remove("active");
        longbrkBtn.classList.add("active");
    }
    resetTimer();
}

function resetTimer() {
    clearInterval(progressInterval);
    if (pomodoroType === "CUSTOM") {return;}
    timerValue =
    pomodoroType === "POMODORO"
    ? pomodorotimer
    : pomodoroType === "SHORTBREAK"
    ? shortbreaktimer
    : longbreaktimer;
    multipliervalue = 360 / timerValue;
    setProgressInfo();
}

