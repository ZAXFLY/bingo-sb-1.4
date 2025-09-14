const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Servir archivos estáticos
app.use(express.static(path.join(__dirname)));

// Almacenamiento en memoria (en producción usarías una base de datos)
const rooms = new Map();
const players = new Map();

io.on('connection', (socket) => {
  console.log('Usuario conectado:', socket.id);

  // Unirse a una sala como líder
  socket.on('create-room', (data) => {
    const roomCode = generateRoomCode();
    rooms.set(roomCode, {
      code: roomCode,
      numbers: [],
      currentNumber: null,
      players: [],
      leader: socket.id,
      gameMode: 'full'
    });
    
    socket.join(roomCode);
    socket.room = roomCode;
    socket.isLeader = true;
    
    socket.emit('room-created', { roomCode });
    console.log(`Sala creada: ${roomCode}`);
  });

  // Unirse a una sala como jugador
  socket.on('join-room', (data) => {
    const { roomCode, playerName } = data;
    
    if (!rooms.has(roomCode)) {
      socket.emit('error', { message: 'La sala no existe' });
      return;
    }
    
    const room = rooms.get(roomCode);
    const player = {
      id: socket.id,
      name: playerName,
      room: roomCode
    };
    
    room.players.push(player);
    players.set(socket.id, player);
    
    socket.join(roomCode);
    socket.room = roomCode;
    socket.isLeader = false;
    
    // Notificar a todos en la sala
    io.to(roomCode).emit('player-joined', { 
      players: room.players,
      playerName 
    });
    
    // Enviar estado actual al nuevo jugador
    socket.emit('room-joined', { 
      roomCode,
      numbers: room.numbers,
      currentNumber: room.currentNumber,
      gameMode: room.gameMode
    });
    
    console.log(`Jugador ${playerName} se unió a la sala: ${roomCode}`);
  });

  // Llamar siguiente número
  socket.on('call-number', (data) => {
    const roomCode = socket.room;
    if (!roomCode || !rooms.has(roomCode)) return;
    
    const room = rooms.get(roomCode);
    if (room.leader !== socket.id) return; // Solo el líder puede llamar números
    
    // Generar número aleatorio que no haya sido llamado
    let number;
    do {
      number = Math.floor(Math.random() * 75) + 1;
    } while (room.numbers.includes(number));
    
    room.numbers.push(number);
    room.currentNumber = number;
    
    // Notificar a todos en la sala
    io.to(roomCode).emit('number-called', { 
      number,
      numbers: room.numbers 
    });
    
    console.log(`Número llamado en ${roomCode}: ${number}`);
  });

  // Cambiar modo de juego
  socket.on('change-mode', (data) => {
    const roomCode = socket.room;
    if (!roomCode || !rooms.has(roomCode)) return;
    
    const room = rooms.get(roomCode);
    if (room.leader !== socket.id) return;
    
    room.gameMode = data.mode;
    io.to(roomCode).emit('mode-changed', { mode: data.mode });
  });

  // Reclamar Bingo
  socket.on('claim-bingo', (data) => {
    const roomCode = socket.room;
    if (!roomCode || !rooms.has(roomCode)) return;
    
    const room = rooms.get(roomCode);
    const player = players.get(socket.id);
    
    // Verificar bingo (implementar lógica real según el modo de juego)
    const isValid = verifyBingo(data.selectedNumbers, room.numbers, room.gameMode);
    
    // Notificar a todos
    io.to(roomCode).emit('bingo-claimed', {
      player: player.name,
      valid: isValid,
      message: isValid ? '¡Bingo válido!' : 'Bingo no válido'
    });
    
    console.log(`Bingo reclamado por ${player.name} en ${roomCode}: ${isValid ? 'VÁLIDO' : 'INVÁLIDO'}`);
  });

  // Desconexión
  socket.on('disconnect', () => {
    console.log('Usuario desconectado:', socket.id);
    
    const player = players.get(socket.id);
    if (player) {
      const roomCode = player.room;
      if (roomCode && rooms.has(roomCode)) {
        const room = rooms.get(roomCode);
        
        // Eliminar jugador de la sala
        room.players = room.players.filter(p => p.id !== socket.id);
        players.delete(socket.id);
        
        // Notificar a los demás
        io.to(roomCode).emit('player-left', { 
          players: room.players,
          playerName: player.name 
        });
        
        // Si era el líder, asignar nuevo líder o eliminar sala
        if (room.leader === socket.id && room.players.length > 0) {
          room.leader = room.players[0].id;
          io.to(room.players[0].id).emit('you-are-now-leader');
          io.to(roomCode).emit('new-leader', { leaderName: room.players[0].name });
        } else if (room.players.length === 0) {
          // Eliminar sala si no hay jugadores
          rooms.delete(roomCode);
        }
      }
    }
  });
});

function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function verifyBingo(selectedNumbers, calledNumbers, gameMode) {
  // Implementar lógica real de verificación según el modo de juego
  // Esta es una verificación básica
  for (const num of selectedNumbers) {
    if (num !== 'FREE' && !calledNumbers.includes(num)) {
      return false;
    }
  }
  return selectedNumbers.length >= 5;
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor ejecutándose en puerto ${PORT}`);
});