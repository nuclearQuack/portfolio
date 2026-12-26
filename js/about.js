// Only runs when about.html is opened directly.
function handleAboutKey(event) {
    if (event.key === 'Escape') location.href = 'index.html';
}

window.addEventListener('keydown', handleAboutKey);
