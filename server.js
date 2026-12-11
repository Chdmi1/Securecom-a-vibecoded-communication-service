// ============================================================
// SecureCom - Serveur
// Il fait passer les messages chiffrés, il ne peut pas les lire.
// ============================================================

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// Utilisateurs connectés : { socketId: pseudo }
const utilisateurs = {};

io.on("connection", (socket) => {
  console.log("Un navigateur s'est connecté :", socket.id);

  // Rejoindre le salon avec un pseudo
  socket.on("rejoindre", (pseudo) => {
    utilisateurs[socket.id] = pseudo;
    io.emit("liste-utilisateurs", Object.values(utilisateurs));
    socket.broadcast.emit("message-systeme", pseudo + " a rejoint le salon 🔐");
  });

  // Message DÉJÀ CHIFFRÉ par le navigateur : on redistribue tel quel
  socket.on("message-chiffre", (donnees) => {
    io.emit("message-chiffre", donnees);
    // donnees = { de: pseudo, texteChiffre: "....", iv: "...." }
  });

  socket.on("disconnect", () => {
    const pseudo = utilisateurs[socket.id];
    delete utilisateurs[socket.id];
    io.emit("liste-utilisateurs", Object.values(utilisateurs));
    if (pseudo) socket.broadcast.emit("message-systeme", pseudo + " est parti.");
  });
});

// Sert la page web du dossier "public"
app.use(express.static("public"));

// IMPORTANT pour Render : le port vient de l'environnement
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("✅ Serveur lancé sur le port " + PORT);
});