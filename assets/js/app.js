'use strict'
const jsmediatags = window.jsmediatags;

const audio = document.getElementById('audio');
const playPause = document.getElementById('play-pause-label');
const checkbox = document.getElementById('play-pause');
const prev = document.querySelector('.back');
const next = document.querySelector('.forward');
const songInput = document.getElementById('select')
const coverDisplay = document.querySelector('.cover');
const nameDisplay = document.querySelector('.song-name');
const artistDisplay = document.querySelector('.artist-name');
const volumeControl = document.getElementById('volume');
const progress = document.getElementById('progress');
const currentDisplay = document.querySelector('.current');
const durationDisplay = document.querySelector('.duration');

let currentSong = null;
const songList = [];
let songName = "";

// Without this the ontimeupdate will go to war with the onchange and thats just a pain
let progressClick = false;

songInput.addEventListener('change', (event) => {
    currentSong = event.target.files[0];

    if (currentSong) {
        jsmediatags.read(currentSong, {
            onSuccess: function(tag) {
                
                const data = tag.tags.picture.data;
                const format = tag.tags.picture.format;
                let base64String = "";

                for (let i = 0; i < data.length; i++)
                    base64String += String.fromCharCode(data[i]);

                coverDisplay.style.backgroundImage = `url(data:${format};base64,${window.btoa(base64String)})`;
                nameDisplay.textContent = tag.tags.title;
                artistDisplay.textContent = tag.tags.artist;
            }
        });

        const fileUrl = URL.createObjectURL(currentSong);
        audio.src = fileUrl;
        audio.volume = volumeControl.value / 100;
        // nameDisplay.innerText = currentSong.name;
        progress.value = 0;

        audio.addEventListener('loadedmetadata', () => {
            durationDisplay.innerHTML = formatTime(audio.duration);
        });

    }
});

audio.ontimeupdate = function() {
    if (!progressClick) {
        progress.value = (audio.currentTime / audio.duration) * 100;
        currentDisplay.innerHTML = formatTime(audio.currentTime);
    }
}

progress.addEventListener('pointerdown', () => {
    progressClick = true;
});

progress.addEventListener('pointerup', () => {
    progressClick = false;
});

progress.onchange = function() {
    if (currentSong) {
        audio.currentTime = (progress.value / 100) * audio.duration;
    }
    progressClick = false;
}

volumeControl.oninput = function() {
    if (currentSong) {
        audio.volume = volumeControl.value / 100;
    }
}

playPause.onclick = function() {
    if (currentSong) {
        if (checkbox.checked) {
            playPause.innerHTML = '<i class="fa-solid fa-circle-play"></i>';
            audio.pause();
        } else {
            playPause.innerHTML = '<i class="fa-solid fa-circle-pause"></i>';
            audio.play();
        }
    }
}

function formatTime(num) {
    let minutes = String(Math.floor(num / 60).toFixed(0));
    let seconds = String(Math.floor(num % 60).toFixed(0)).padStart(2, '0');
    return `${minutes}:${seconds}`;
}