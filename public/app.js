window.addEventListener('load', () => {

    // 3) CLIENT-SIDE SOCKET CONNECTION
    let socket = io();
    
    socket.on('connect', function() {
        console.log("Connected to server!");
    });

    // 7) CLIENT-SIDE "ON" EVENT - Listen for 'newNote' from server
    socket.on('newNote', (data) => {
        console.log('New note from another user:', data.note);
        
        // Play the note and update display
        playNote(data.note);
        loadSong();
        
        // // Show notification
        // alert('Someone added: ' + data.note);
    });

    // Audio setup
    const audioContext = new (window.AudioContext)();
    
    const noteFrequencies = {
        'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
        'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
        'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88
    };

    function playNote(note) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = noteFrequencies[note];
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    loadSong();

    // Piano key click listeners
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        key.addEventListener('click', () => {
            const note = key.getAttribute('data-note');
            playNote(note);
            addNoteToSong(note);
        });
    });

    function addNoteToSong(note) {
        let obj = { "note": note };
        let jsonData = JSON.stringify(obj);

        // Save to database
        fetch('/addNote', {
            method: 'POST',
            headers: { "Content-type": "application/json" },
            body: jsonData
        })
        .then(response => response.json())
        .then(data => {
            console.log(data);
            loadSong();
            
            // 4) CLIENT-SIDE "EMIT" EVENT - Send to server
            socket.emit('noteAdded', { note: note });
        });
    }

    document.getElementById("play-song").addEventListener('click', () => {
        fetch("/getNotes")
        .then(res => res.json())
        .then(data => {
            let notes = data.data;
            let delay = 0;
            for (let i = 0; i < notes.length; i++) {
                setTimeout(() => {
                    playNote(notes[i].note);
                }, delay);
                delay += 500;
            }
        });
    });

    function loadSong() {
        fetch("/getNotes")
        .then(res => res.json())
        .then(data => {
            document.getElementById("current-song").innerHTML = "";
            
            let songString = "";
            for (let i = 0; i < data.data.length; i++) {
                songString += data.data[i].note + " ";
            }
            document.getElementById("current-song").innerHTML = songString;

            document.getElementById("all-notes").innerHTML = "";
            for (let i = 0; i < data.data.length; i++) {
                let noteDiv = document.createElement('div');
                noteDiv.innerHTML = (i + 1) + ". " + data.data[i].note + " <small>(" + data.data[i].date + ")</small>";
                document.getElementById("all-notes").appendChild(noteDiv);
            }
        });
    }
});