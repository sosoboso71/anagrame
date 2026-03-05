 // ----------------------------
// CONECTARE LA INDOFINITY
// ----------------------------
const socket = new WebSocket("ws://localhost:62024");

socket.onopen = () => {
    console.log("Conectat la IndoFinity WebSocket!");
};

socket.onmessage = (event) => {
    const packet = JSON.parse(event.data);

    if (packet.event === "chat") {

        const user =
            packet.data.nickname ||
            packet.data.uniqueId ||
            packet.data.displayName ||
            packet.data.username ||
            "necunoscut";

        const message = packet.data.comment || "";

        handleChat(user, message);
    }
};

// ----------------------------
// ELEMENTE DIN HTML
// ----------------------------
const lettersContainer = document.getElementById("letters-container");
const timerEl = document.getElementById("timer");
const infoPanel = document.getElementById("info-panel");

// ----------------------------
// LOGICA JOCULUI SCRAMBLE
// ----------------------------
let currentWord = "";
let timeLeft = 90;
let roundActive = false;

let scores = {};
let combo = {};

let words = []; // ← LISTA VA FI ÎNCĂRCATĂ DIN words.json

// ----------------------------
// ÎNCĂRCARE DICȚIONAR FINAL
// ----------------------------
fetch("words.json")
    .then(r => r.json())
    .then(data => {
        words = data;
        console.log("Dicționar încărcat:", words.length, "cuvinte");
        startRound();
    });

// ----------------------------
// CULORI NEON
// ----------------------------
const neonColors = [
    "#00eaff", "#ff00f7", "#00ff6a",
    "#ff006e", "#7b2ff7",
    "#00f5d4", "#ff5400", "#9d4edd",
    "#ff1493", "#39ff14", "#1e90ff",
    "#ff4500", "#9400d3", "#00ffff",
    "#ff2e00"
];

function randomNeonColor() {
    return neonColors[Math.floor(Math.random() * neonColors.length)];
}

function scramble(word) {
    return word.split("").sort(() => Math.random() - 0.5).join("");
}

function renderScrambledWord(scrambled) {
    lettersContainer.innerHTML = "";

    scrambled.split("").forEach(letter => {
        const box = document.createElement("div");
        box.classList.add("letter-box");

        const color = randomNeonColor();
        box.style.background = color;
        box.style.boxShadow = `0 0 20px ${color}, 0 0 40px ${color}`;

        box.textContent = letter.toUpperCase();
        lettersContainer.appendChild(box);
    });
}

// ----------------------------
// PANOU MIC SUB CASETE
// ----------------------------
function showInfo(text) {
    infoPanel.textContent = text;
    infoPanel.style.opacity = 1;

    setTimeout(() => {
        infoPanel.style.opacity = 0;
    }, 5000); // 5 secunde
}

// ----------------------------
// REPLICI FUNNY RANDOM
// ----------------------------
const funnyLines = [
    "🔥 {user} a spart codul! +{points}p",
    "⚡ {user} a dat cuvântul de pământ! +{points}p",
    "😎 {user} a venit cu dicționarul! +{points}p",
    "🚀 {user} a zburat direct la răspuns! +{points}p",
    "💥 {user} a detonat cuvântul! +{points}p",
    "🧠 {user} are creier turbo! +{points}p",
    "👑 {user} e rege la Scramble! +{points}p"
];

// ----------------------------
// PORNIRE RUNDĂ
// ----------------------------
function startRound() {
    currentWord = words[Math.floor(Math.random() * words.length)];
    const scrambled = scramble(currentWord);
    timeLeft = 90;
    roundActive = true;

    renderScrambledWord(scrambled);

    timerEl.textContent = "⏳ " + timeLeft + "s";

    console.log("Rundă nouă – cuvânt:", currentWord);

    let timer = setInterval(() => {
        if (!roundActive) {
            clearInterval(timer);
            return;
        }

        timeLeft--;
        timerEl.textContent = "⏳ " + timeLeft + "s";

        if (timeLeft <= 0) {
            roundActive = false;
            clearInterval(timer);

            showInfo("⏳ Timp expirat!");

            setTimeout(startRound, 2000);
        }
    }, 1000);
}

// ----------------------------
// CHAT HANDLER
// ----------------------------
function handleChat(user, msg) {
    msg = msg.toLowerCase();
    // COMENZI
if (msg === "top") {
    const top = Object.entries(scores)
        .sort((a,b) => b[1] - a[1])
        .slice(0, 5)
        .map(([u,s]) => `${u}: ${s}p`)
        .join(" | ");

    showInfo("Top Zilnic: " + (top || "nimeni"));
    return;
}

if (msg === "global") {
    const global = Object.entries(scores)
        .sort((a,b) => b[1] - a[1])
        .slice(0, 5)
        .map(([u,s]) => `${u}: ${s}p`)
        .join(" | ");

    showInfo("Top Global: " + (global || "nimeni"));
    return;
}

if (msg === "score") {
    const userScore = scores[user] || 0;
    showInfo(`${user}: ${userScore} puncte`);
    return;
}
     
    // RĂSPUNS LA CUVÂNT
if (!roundActive) return;

// Curățăm mesajul de orice nu e literă (emoji, spații, semne)
const cleanMsg = msg
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zăâîșț]/g, "");

const cleanWord = currentWord
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zăâîșț]/g, "");

// Verificăm răspunsul
if (cleanMsg === cleanWord) {

    if (!scores[user]) scores[user] = 0;
    if (!combo[user]) combo[user] = 0;

    combo[user]++;

    let bonus = 0;
    if (combo[user] >= 3) bonus = 5;
    if (combo[user] >= 5) bonus = 10;
    if (combo[user] >= 10) bonus = 25;

    let total = 10 + bonus;
    scores[user] += total;

    console.log(`Corect: ${user} | cuvânt: ${currentWord} | combo: ${combo[user]} | +${total}p`);

    const line = funnyLines[Math.floor(Math.random() * funnyLines.length)]
        .replace("{user}", user)
        .replace("{points}", total);

    showInfo(line);

    roundActive = false;
    setTimeout(startRound, 2000);
}

// ← AICI SE ÎNCHIDE FUNCȚIA handleChat()
} 
