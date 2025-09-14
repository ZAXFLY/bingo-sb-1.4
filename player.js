// player.js - Lógica específica para el jugador

// Event listeners específicos del jugador
document.addEventListener('DOMContentLoaded', function() {
    // Solo agregar estos event listeners si estamos en la vista del jugador
    if (document.getElementById('bingo-btn')) {
        document.getElementById('bingo-btn').addEventListener('click', claimBingo);
    }
});

function generateBingoCard() {
    // Limpiar cartón existente
    const bingoCardContainer = document.querySelector('.bingo-card');
    bingoCardContainer.innerHTML = '';
    bingoCard = [];
    selectedNumbers = [];
    
    // Generar números para cada columna (B-I-N-G-O)
    const ranges = [
        { min: 1, max: 15 },   // B
        { min: 16, max: 30 },  // I
        { min: 31, max: 45 },  // N
        { min: 46, max: 60 },  // G
        { min: 61, max: 75 }   // O
    ];
    
    // Crear matriz de números para el cartón
    for (let col = 0; col < 5; col++) {
        const column = [];
        const usedNumbers = new Set();
        
        for (let row = 0; row < 5; row++) {
            // El centro es espacio libre
            if (col === 2 && row === 2) {
                column.push('FREE');
                continue;
            }
            
            let num;
            do {
                num = Math.floor(Math.random() * (ranges[col].max - ranges[col].min + 1)) + ranges[col].min;
            } while (usedNumbers.has(num));
            
            usedNumbers.add(num);
            column.push(num);
        }
        
        bingoCard.push(column);
    }
    
    // Renderizar cartón
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            const cell = document.createElement('div');
            cell.className = 'bingo-cell';
            if (row === 2 && col === 2) {
                cell.classList.add('free');
                cell.textContent = 'FREE';
            } else {
                cell.textContent = bingoCard[col][row];
            }
            
            cell.addEventListener('click', () => {
                if (!cell.classList.contains('free')) {
                    cell.classList.toggle('selected');
                    const number = parseInt(cell.textContent);
                    
                    if (selectedNumbers.includes(number)) {
                        selectedNumbers = selectedNumbers.filter(n => n !== number);
                    } else {
                        selectedNumbers.push(number);
                    }
                }
            });
            
            bingoCardContainer.appendChild(cell);
        }
    }
}

function updatePlayerNumber(number) {
    // Actualizar el número actual en la vista del jugador
    document.getElementById('current-number-player').textContent = number;
    
    // Marcar automáticamente el número en el cartón si existe
    const cells = document.querySelectorAll('.bingo-cell');
    cells.forEach(cell => {
        if (parseInt(cell.textContent) === number) {
            cell.classList.add('selected');
            if (!selectedNumbers.includes(number)) {
                selectedNumbers.push(number);
            }
        }
    });
}

function claimBingo() {
    // Verificar si el bingo es válido
    const isValid = verifyBingo();
    
    // Mostrar resultado
    const resultIcon = document.getElementById('result-icon');
    const resultMessage = document.getElementById('result-message');
    
    if (isValid) {
        resultIcon.className = 'fas fa-check-circle fa-5x text-success mb-3';
        resultMessage.textContent = '¡Bingo válido! ¡Felicidades!';
    } else {
        resultIcon.className = 'fas fa-times-circle fa-5x text-danger mb-3';
        resultMessage.textContent = 'Bingo no válido. Revisa tu cartón.';
    }
    
    // Mostrar modal
    const resultModal = new bootstrap.Modal(document.getElementById('result-modal'));
    resultModal.show();
    
    // Simular envío al líder
    if (typeof simulateBingoClaim === 'function') {
        simulateBingoClaim(playerName, isValid);
    }
}

function verifyBingo() {
    // Verificación simplificada: comprobar si todos los números seleccionados han sido llamados
    for (const num of selectedNumbers) {
        if (!calledNumbers.includes(num) && num !== 'FREE') {
            return false;
        }
    }
    
    // Comprobar que tiene al menos 5 números (para modo línea)
    return selectedNumbers.length >= 5;
}