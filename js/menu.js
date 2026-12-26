import { playSound } from './audio.js';
import { openAbout } from './navigation.js';

const menu = document.querySelector('#menu');
const items = menu.querySelectorAll('div');
let index = 0;

function selectItem(nextIndex) {
    index = nextIndex;
    items.forEach((item, i) => item.classList.toggle('selected', i === index));
}

function moveSelection(direction) {
    const nextIndex = (index + direction + items.length) % items.length;
    selectItem(nextIndex);
    playSound('select');
}

function handleHover(event, i) {
    if (event.pointerType !== 'mouse' || index === i) return;
    selectItem(i);
    playSound('select');
}

function activateItem(i) {
    selectItem(i);
    playSound('confirm');
    if (items[i].id === 'about-link') openAbout();
}

function handleMenuKey(event) {
    if (menu.hidden) {
        if (event.key === 'Escape') {
            playSound('back');
            history.back();
        }
        return;
    }

    if (event.key === 'Enter') {
        activateItem(index);
    } else if (event.key === 'ArrowUp') {
        moveSelection(-1);
    } else if (event.key === 'ArrowDown') {
        moveSelection(1);
    }
}

function initMenu() {
    items.forEach((item, i) => {
        item.addEventListener('pointerenter', event => handleHover(event, i));
        item.addEventListener('click', () => activateItem(i));
    });
    window.addEventListener('keydown', handleMenuKey);
}

initMenu();
