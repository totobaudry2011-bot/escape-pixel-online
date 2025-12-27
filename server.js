const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let players = {}; // Objet pour stocker tous les joueurs

app.use(express.static(__dirname));

io.on('connection', (socket) => {
    // Créer un nouveau joueur à chaque connexion
    players[socket.id] = {
        x: Math.random() * 600,
        y: Math.random() * 400,
        id: socket.id
    };

    // Envoyer la liste des joueurs existants au nouveau
    socket.emit('currentPlayers', players);
    
    // Prévenir les autres qu'un nouveau Bros arrive
    socket.broadcast.emit('newPlayer', players[socket.id]);

    // Mettre à jour la position quand un joueur bouge
    socket.on('playerMovement', (movementData) => {
        if (players[socket.id]) {
            players[socket.id].x = movementData.x;
            players[socket.id].y = movementData.y;
            // Diffuser le mouvement aux autres
            socket.broadcast.emit('playerMoved', players[socket.id]);
        }
    });

    // Gérer les déconnexions
    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('disconnectPlayer', socket.id);
    });
});

server.listen(3000, () => {
    console.log('Le jeu est lancé sur http://localhost:3000');
});