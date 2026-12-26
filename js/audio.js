const sounds = {
    select: new Audio('audio/SCPH-10000_00021.wav'),
    confirm: new Audio('audio/SCPH-10000_00022.wav'),
    back: new Audio('audio/SCPH-10000_00025.wav')
};

function stopSounds() {
    for (const sound of Object.values(sounds)) {
        sound.pause();
        sound.currentTime = 0;
    }
}

function handlePlaybackError(error) {
    // Hover audio may be blocked, and a new sound can interrupt playback.
    if (error.name === 'NotAllowedError' || error.name === 'AbortError') return;
    console.warn('Could not play menu sound', error);
}

export function playSound(name) {
    stopSounds();
    sounds[name].play().catch(handlePlaybackError);
}
