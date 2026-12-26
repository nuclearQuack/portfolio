const menu = document.querySelector('#menu');

function transition(update) {
    if (document.startViewTransition) {
        document.startViewTransition(update);
    } else {
        update();
    }
}

async function loadAbout() {
    const response = await fetch('about.html');
    if (!response.ok) throw new Error('Could not load About');
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    return page.querySelector('main');
}

function showPage(main) {
    document.querySelector('main')?.remove();
    menu.hidden = Boolean(main);
    if (main) document.body.append(main);
}

export async function openAbout() {
    const main = await loadAbout();
    transition(() => {
        if (menu.hidden) return;
        showPage(main);
        history.pushState({}, '', 'about.html');
    });
}

// Back and Forward already changed the URL, so don't push another entry.
async function restorePage() {
    const path = location.pathname;
    const main = path.endsWith('/about.html') ? await loadAbout() : null;
    transition(() => {
        // Another history action may have occurred while About was loading.
        if (location.pathname === path) showPage(main);
    });
}

window.addEventListener('popstate', restorePage);
