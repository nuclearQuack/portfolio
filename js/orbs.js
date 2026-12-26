import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const menu = document.querySelector('#menu');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
const mobile = window.matchMedia('(max-width: 768px) and (orientation: portrait)');
const TRAIL_LENGTH = 30;

function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
}

function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, 'rgba(70, 183, 215, 1)');
    fade.addColorStop(1, 'rgba(70, 183, 215, 0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
}

function createOrb() {
    const orb = new THREE.Mesh(geometry, material);
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.set(1.5, 1.5, 1);
    orb.add(glow);
    orb.scale.setScalar(0.5);

    return orb;
}

function createOrbGroup() {
    const group = new THREE.Group();
    group.position.x = mobile.matches ? 0 : -2.5;
    for (let i = 0; i < 7; i++) {
        group.add(createOrb());
    }
    return group;
}

function createTrails() {
    // All orbs share the same fading materials.
    const materials = [];
    for (let j = 0; j < TRAIL_LENGTH; j++) {
        const glow = glowMaterial.clone();
        glow.opacity = 0.08 * (1 - j / TRAIL_LENGTH);
        materials.push(glow);
    }

    return group.children.map(orb => materials.map((glow, j) => {
        const sprite = new THREE.Sprite(glow);
        sprite.scale.setScalar(0.3 * (1 - j / TRAIL_LENGTH));
        orb.getWorldPosition(sprite.position);
        scene.add(sprite);
        return sprite;
    }));
}

function updateOrbPositions(t) {
    const radius = mobile.matches ? 0.8 : 1.2;

    // each orb moves along the flat ring at its own speed
    group.children.forEach((orb, k) => {
        const angle = t * k * 0.1;
        orb.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    });
}

function updateGroupRotation(t) {
    // 'XZY' applies Y first, then Z, then X to each point
    group.rotation.set(t * 0.52, t * 1.1, t * 2.15, 'XZY');
}

function updateTrails() {
    trails.forEach((trail, i) => {
        const orb = group.children[i];
        // move each sprite to the position of the orb, then move it down the trail
        for (let j = trail.length - 1; j > 0; j--) {
            trail[j].position.copy(trail[j - 1].position);
        }
        orb.getWorldPosition(trail[0].position);
    });
}

function updateGroupPosition() {
    if (mobile.matches) {
        const targetY = menu.hidden ? 2.3 : 1.4;
        group.position.x = 0;
        group.position.y += (targetY - group.position.y) * 0.05;
        group.scale.setScalar(1.1);
    } else {
        const targetX = menu.hidden ? -3.5 : -2.5;
        group.position.x += (targetX - group.position.x) * 0.05;
        group.position.y = 0;
        group.scale.setScalar(1);
    }
}

function animate() {
    const t = performance.now() / 1000;
    updateOrbPositions(t);
    updateGroupRotation(t);
    updateGroupPosition();
    updateTrails();
    renderer.render(scene, camera);
}

function initScene() {
    camera.position.z = 5;
    document.body.appendChild(renderer.domElement);
    resize();
    window.addEventListener('resize', resize);

    scene.add(group);
    // Position the orbs before creating their trails.
    const startTime = performance.now() / 1000;
    updateOrbPositions(startTime);
    updateGroupRotation(startTime);
}

const geometry = new THREE.SphereGeometry(.2, 32, 32);
const material = new THREE.MeshBasicMaterial({ color: 0x46b7d7 });
const glowMaterial = new THREE.SpriteMaterial({
    map: createGlowTexture(),
    blending: THREE.AdditiveBlending,
    depthTest: false
});

const group = createOrbGroup();
initScene();
const trails = createTrails();
renderer.setAnimationLoop(animate);
