// leader.js - Lógica específica para el líder de la sala

// Event listeners específicos del líder
document.addEventListener('DOMContentLoaded', function() {
    // Solo agregar estos event listeners si estamos en la vista del líder
    if (document.getElementById('next-number-btn')) {
        document.getElementById('next-number-btn').addEventListener('click', callNextNumber);
    }
});

function callNextNumber() {
    // Generar número aleatorio que no haya sido llamado
    let number;
    do {
        number = Math.floor(Math.random() * 75) + 1;
    } while (calledNumbers.includes(number));
    
    calledNumbers.push(number);
    
    // Actualizar UI
    document.getElementById('current-number').textContent = number;
    document.getElementById('current-number-player').textContent = number;
    
    // Añadir a la lista de números llamados
    const numberElement = document.createElement('div');
    numberElement.className = 'number-ball';
    numberElement.textContent = number;
    document.getElementById('called-numbers').appendChild(numberElement);
    
    // Simular envío a jugadores
    simulateNumberCall(number);
}

function simulateNumberCall(number) {
    // En una aplicación real, aquí enviaríamos el número a todos los jugadores
    console.log(`Número llamado: ${number}`);
    
    // Simular recepción de número llamado (para jugadores)
    if (typeof updatePlayerNumber === 'function') {
        updatePlayerNumber(number);
    }
}

// Función para simular la recepción de un bingo reclamado
function simulateBingoClaim(name, isValid) {
    alert(`El jugador ${name} ha cantado Bingo. Es ${isValid ? 'válido' : 'inválido'}`);
}

// Configuración de modos de juego
document.addEventListener('DOMContentLoaded', function() {
    const modeButtons = document.querySelectorAll('.mode-btn');
    
    modeButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remover clase active de todos los botones
            modeButtons.forEach(btn => btn.classList.remove('active'));
            
            // Agregar clase active al botón clickeado
            this.classList.add('active');
            
            // Aquí podrías cambiar la lógica de verificación según el modo seleccionado
            const mode = this.textContent.trim();
            console.log(`Modo de juego cambiado a: ${mode}`);
        });
    });
});