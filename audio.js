import * as DOM from './dom.js';

let audioContext;
let audioSource;
let audioBuffer;
let isArticlePlaying = false;
let isMusicPlaying = false;

export async function setupArticleAudio(textToSpeak, language) {
    const playPauseBtn = document.getElementById('play-pause-btn');
    if (!playPauseBtn) return;

    // Reset audio state for new article
    stopArticleAudio();

    try {
        const result = await websim.textToSpeech({
            text: textToSpeak,
            voice: `${language}-${language === 'pt' ? 'male' : 'female'}`,
        });
        
        const audioUrl = result.url;
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const response = await fetch(audioUrl);
        const arrayBuffer = await response.arrayBuffer();
        audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        
        playPauseBtn.disabled = false;
    } catch (error) {
        console.error("Failed to set up audio:", error);
        playPauseBtn.innerHTML = '<iconify-icon icon="ic:round-error-outline" width="24" height="24"></iconify-icon>';
    }
}

export function stopArticleAudio() {
    if (audioSource) {
        audioSource.stop();
    }
    isArticlePlaying = false;
    audioBuffer = null;
    const playPauseBtn = document.getElementById('play-pause-btn');
    if(playPauseBtn) {
       playPauseBtn.innerHTML = '<iconify-icon icon="ic:round-play-arrow" width="24" height="24"></iconify-icon>';
    }
}

export function toggleArticleAudio() {
    const playPauseBtn = document.getElementById('play-pause-btn');
    if (!playPauseBtn) return;

    if (isArticlePlaying) {
        // Pause
        if (audioSource) {
            audioSource.stop(); // This will trigger the 'onended' event
        }
    } else {
        // Play
        if (!audioBuffer) return;
        audioSource = audioContext.createBufferSource();
        audioSource.buffer = audioBuffer;
        audioSource.connect(audioContext.destination);
        audioSource.start(0);
        isArticlePlaying = true;
        playPauseBtn.innerHTML = '<iconify-icon icon="ic:round-pause" width="24" height="24"></iconify-icon>';

        audioSource.onended = () => {
            isArticlePlaying = false;
            playPauseBtn.innerHTML = '<iconify-icon icon="ic:round-play-arrow" width="24" height="24"></iconify-icon>';
        };
    }
}

export function toggleBackgroundMusic() {
    if (isMusicPlaying) {
        DOM.backgroundMusic.pause();
        DOM.musicControl.classList.remove('playing');
        DOM.musicControl.innerHTML = '<iconify-icon icon="ic:round-music-note" width="24" height="24"></iconify-icon>';
    } else {
        DOM.backgroundMusic.play().catch(error => {
            console.error("Audio playback failed:", error);
            // Can't use UI.showToast here to avoid circular dependency, so console log is fine
            console.log("Couldn't play audio. User interaction might be required first.");
            isMusicPlaying = false;
            return;
        });
        DOM.musicControl.classList.add('playing');
        DOM.musicControl.innerHTML = '<iconify-icon icon="ic:round-music-off" width="24" height="24"></iconify-icon>';
    }
    isMusicPlaying = !isMusicPlaying;
}