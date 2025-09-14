// Variables globales
let currentScreen = 'home';
let playerName = '';
let roomCode = '';
let isLeader = false;
let bingoCard = [];
let selectedNumbers = [];
let calledNumbers = [];

// Elementos del DOM
const homeScreen = document.getElementById('home-screen');
const leaderScreen = document.getElementById('leader-screen');
const playerScreen = document.getElementById('player-screen');
const roomCodeDisplay = document.getElementById('room-code-display');
const playerRoomCode = document.getElementById('player-room-code');
const roomCodeInput = document.getElementById('room-code-input');
const createRoomBtn = document.getElementById('create-room-btn');
const joinRoomBtn = document.getElementById('join-room-btn');
const scanQrBtn = document.getElementById('scan-qr-btn');
const backToHomeLeader = document.getElementById('back-to-home-leader');
const backToHomePlayer = document.getElementById('back-to-home-player');
const nextNumberBtn = document.getElementById('next-number-btn');
const currentNumber = document.getElementById('current-number');
const currentNumberPlayer = document.getElementById('current-number-player');
const calledNumbersContainer = document.getElementById('called-numbers');
const playersList = document.getElementById('players-list');
const playersCount = document.getElementById('players-count');
const bingoBtn = document.getElementById('bingo-btn');
const resultModal = new bootstrap.Modal(document.getElementById('result-modal'));
const resultIcon = document.getElementById('result-icon');
const resultMessage = document.getElementById('result-message');
const qrScannerModal = new bootstrap.Modal(document.getElementById('qr-scanner-modal'));

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    // Event listeners
    createRoomBtn.addEventListener('click', createRoom);
    joinRoomBtn.addEventListener('click', joinRoom);
    scanQrBtn.addEventListener('click', showQRScanner);
    backToHomeLeader.addEventListener('click', goBackToHome);
    backToHomePlayer.addEventListener('click', goBackToHome);
    
    // Mostrar pantalla de inicio
    showScreen('home');
});

// Funciones de navegación
function showScreen(screen) {
    homeScreen.classList.remove('active');
    leaderScreen.classList.remove('active');
    playerScreen.classList.remove('active');
    
    homeScreen.classList.add('d-none');
    leaderScreen.classList.add('d-none');
    playerScreen.classList.add('d-none');
    
    currentScreen = screen;
    switch(screen) {
        case 'home':
            homeScreen.classList.remove('d-none');
            homeScreen.classList.add('active');
            break;
        case 'leader':
            leaderScreen.classList.remove('d-none');
            leaderScreen.classList.add('active');
            break;
        case 'player':
            playerScreen.classList.remove('d-none');
            playerScreen.classList.add('active');
            break;
    }
}

function goBackToHome() {
    showScreen('home');
}

// Funciones de sala
function generateRoomCode() {
    return Math.random().toString(36).substring(2, 7).toUpperCase();
}

function createRoom() {
    isLeader = true;
    roomCode = generateRoomCode();
    roomCodeDisplay.textContent = roomCode;
    
    // Generar código QR
    document.getElementById('qrcode').innerHTML = '';
    QRCode.toCanvas(document.getElementById('qrcode'), roomCode, {
        width: 150,
        margin: 1,
        color: {
            dark: '#6a11cb',
            light: '#ffffff00'
        }
    });
    
    showScreen('leader');
    simulatePlayerJoin('Jugador 1'); // Simular un jugador uniéndose
}

function joinRoom() {
    isLeader = false;
    const code = roomCodeInput.value.trim().toUpperCase();
    
    if (code.length !== 5) {
        alert('Por favor, introduce un código de sala válido (5 caracteres)');
        return;
    }
    
    roomCode = code;
    playerRoomCode.textContent = roomCode;
    
    // Pedir nombre al jugador (simplificado)
    playerName = prompt('Introduce tu nombre:', 'Jugador ' + Math.floor(Math.random() * 100));
    if (!playerName) playerName = 'Jugador ' + Math.floor(Math.random() * 100);
    
    // Generar cartón de bingo
    generateBingoCard();
    
    showScreen('player');
}

function showQRScanner() {
    qrScannerModal.show();
    
    // Inicializar escáner QR
    if (!window.qrScanner) {
        const html5Qrcode = new Html5Qrcode("qr-reader");
        
        html5Qrcode.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: 250 },
            (decodedText) => {
                roomCodeInput.value = decodedText;
                qrScannerModal.hide();
                html5Qrcode.stop();
            },
            () => {} // Ignorar errores
        );
        
        window.qrScanner = html5Qrcode;
    }
}

// Simulaciones (en un caso real, esto se haría con WebSockets)
function simulateWebSocketConnection() {
    console.log('Simulando conexión WebSocket...');
}

function simulatePlayerJoin(name) {
    // Simular que un jugador se une a la sala
    setTimeout(() => {
        const playerItem = document.createElement('div');
        playerItem.className = 'player-item';
        playerItem.innerHTML = `
            <div>${name}</div>
            <div class="badge bg-success">Conectado</div>
        `;
        playersList.appendChild(playerItem);
        
        // Actualizar contador
        playersCount.textContent = parseInt(playersCount.textContent) + 1;
    }, 1000);
}