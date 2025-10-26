import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';

const app = express();

// 1) SERVER-SIDE SETUP EXPRESS & SOCKET.IO
const httpServer = createServer(app);
const io = new Server(httpServer);

// DB setup
const defaultData = { songNotes: [] };
const adapter = new JSONFile("db.json");
const db = new Low(adapter, defaultData);

app.use(express.json());

// 2) SERVER-SIDE SOCKET CONNECTION
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // 5) SERVER-SIDE "ON" EVENT - Listen for 'noteAdded' from client
    socket.on('noteAdded', (data) => {
        console.log('Received note from client:', data.note);
        
        // 6) SERVER-SIDE "EMIT" EVENT - Send to all other clients
        socket.broadcast.emit('newNote', {
            note: data.note
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// Regular routes
app.get('/getNotes', (req, res) => {
    db.read()
        .then(() => {
            res.json({ data: db.data.songNotes });
        });
});

app.post('/addNote', (req, res) => {
    let obj = {
        date: Date(),
        note: req.body.note
    };
    db.data.songNotes.push(obj);
    db.write()
        .then(() => {
            res.json({ task: "success" });
        });
});

app.use('/', express.static('public'));

httpServer.listen(3000, () => {
    console.log('Server listening at localhost:3000');
});