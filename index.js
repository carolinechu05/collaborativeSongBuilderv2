import express from 'express'
import { Low } from 'lowdb'
import { JSONFile } from 'lowdb/node'

const app = express();

//DB - 1 - connect to the DB
const defaultData = {songNotes:[]};
const adapter = new JSONFile("db.json");
const db = new Low(adapter, defaultData);

// to parse JSON
app.use(express.json());

//add route to get all notes
app.get('/getNotes', (req,res)=> {
    //DB - 3 - fetch from the DB
    db.read()
    .then(() => {
        let obj = {data: db.data.songNotes}
        res.json(obj);
    })
})

app.post('/addNote', (req,res)=>{
    console.log(req.body);
    let currentDate = Date();
    let obj = {
        date: currentDate,
        note: req.body.note
    }

    //DB - 2 - add value to the DB
    db.data.songNotes.push(obj);
    db.write()
    .then(() => {
        res.json({task:"success"});
    })
})

// Static files
app.use('/', express.static('public'));

app.listen(3000,()=>{
    console.log('listening at localhost:3000');
})