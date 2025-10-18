window.addEventListener('load',() => {
    // Audio context for playing sounds
    // https://developer.mozilla.org/en-US/docs/Web/API/AudioContext
    const audioContext = new (window.AudioContext)();
    
    // Note frequencies
    const noteFrequencies = {
        'C': 261.63,
        'C#': 277.18,
        'D': 293.66,
        'D#': 311.13,
        'E': 329.63,
        'F': 349.23,
        'F#': 369.99,
        'G': 392.00,
        'G#': 415.30,
        'A': 440.00,
        'A#': 466.16,
        'B': 493.88
    };

    // Function to play a note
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

    // Load the current song when page loads
    loadSong();

    // Auto-refresh every 3 seconds to see others' contributions
    setInterval(() => {
        loadSong();
    }, 3000);

    // Add click listeners to all piano keys
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        key.addEventListener('click', () => {
            const note = key.getAttribute('data-note');
            playNote(note);
            addNoteToSong(note);
        });
    });

    function addNoteToSong(note) {
        //creating the object
        let obj = {"note": note};

        //stringify the object
        let jsonData = JSON.stringify(obj);

        //fetch to route addNote
        fetch('/addNote', {
            method: 'POST',
            headers: {
                "Content-type": "application/json"
            },
            body: jsonData
        })
        .then(response => response.json())
        .then(data => {
            console.log(data);
            loadSong();
        });
    }

    document.getElementById("play-song").addEventListener('click', () =>{
        fetch("/getNotes")
        .then(res=>res.json())
        .then(data=> {
            let notes = data.data;
            let delay = 0;
            for (let i=0; i<notes.length; i++){
                setTimeout(() => {
                    playNote(notes[i].note);
                }, delay);
                delay += 500;
            }
        });
    });

    function loadSong() {
        //get info on ALL the notes
        fetch("/getNotes")
        .then(res=>res.json())
        .then(data=> {
            document.getElementById("current-song").innerHTML = "";
            console.log(data.data);
            
            let songString = "";
            for (let i=0; i<data.data.length; i++){
                songString += data.data[i].note + " ";
            }

            document.getElementById("current-song").innerHTML = songString;

            // Show all notes with dates
            document.getElementById("all-notes").innerHTML = "";
            for (let i=0; i<data.data.length; i++){
                let noteDiv = document.createElement('div');
                noteDiv.innerHTML = (i+1) + ". " + data.data[i].note + " <small>(" + data.data[i].date + ")</small>";
                document.getElementById("all-notes").appendChild(noteDiv);
            }
        });
    }
});