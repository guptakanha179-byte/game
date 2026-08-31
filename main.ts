<!DOCTYPE html >
    <html lang="en" >
        <head>
        <meta charset="UTF-8" >
            <title>3D Shooter Engine Base < /title>
                < style >
                body { margin: 0; overflow: hidden; font - family: sans - serif; background: #000; }
    #crosshair {
    position: absolute; top: 50 %; left: 50 %;
    width: 10px; height: 10px;
    border: 2px solid white; border - radius: 50 %;
    transform: translate(-50 %, -50 %); pointer - events: none;
}
    #ui {
    position: absolute; top: 20px; left: 20px; color: white;
    background: rgba(0, 0, 0, 0.6); padding: 10px; border - radius: 5px;
}
</style>
    < /head>
    < body >
    <div id="crosshair" > </div>
        < div id = "ui" >
            <div><strong>Fire Mode: </strong> <span id="fireModeUI">AUTO</span > (Press 'B' to switch)</div>
                < div > <strong>Ammo: </strong> <span id="ammoUI">30</span > / 30</div >
                    <div>Click screen to lock mouse and play.< /div>
                        < /div>

                        < !--Import Three.js-- >
                            <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" > </script>
                                < script >
    // --- SCENE & SETUP ---
    const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue
scene.fog = new THREE.Fog(0x87ceeb, 10, 100);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// --- LIGHTING ---
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 20, 15);
scene.add(light);
scene.add(new THREE.AmbientLight(0x404040));

// --- ENVIRONMENT ---
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshLambertMaterial({ color: 0x228b22 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// Targets (Dummy Enemies)
const targets = [];
for (let i = 0; i < 5; i++) {
    const target = new THREE.Mesh(
        new THREE.BoxGeometry(1, 2, 1),
        new THREE.MeshLambertMaterial({ color: 0xff0000 })
    );
    target.position.set((Math.random() - 0.5) * 20, 1, -5 - Math.random() * 15);
    scene.add(target);
    targets.push(target);
}

// --- WEAPON & ANIMATION SETUP ---
const gunGroup = new THREE.Group();
const gunMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.8),
    new THREE.MeshLambertMaterial({ color: 0x333333 })
);
gunMesh.position.set(0.3, -0.3, -0.6);
gunGroup.add(gunMesh);
camera.add(gunGroup);
scene.add(camera);

// Muzzle Flash
const flash = new THREE.PointLight(0xffaa00, 0, 5);
flash.position.set(0.3, -0.3, -1.1);
camera.add(flash);

// --- GAME STATE ---
let fireMode = 'AUTO'; // 'SINGLE' or 'AUTO'
let isFiring = false;
let ammo = 30;
let lastFireTime = 0;
const fireRate = 100; // ms between shots

// Camera & Movement controls
camera.position.set(0, 1.6, 0);
let pitch = 0, yaw = 0;

document.addEventListener('click', () => document.body.requestPointerLock());
document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === document.body) {
        yaw -= e.movementX * 0.002;
        pitch -= e.movementY * 0.002;
        pitch = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, pitch));
        camera.rotation.set(pitch, yaw, 0, 'YXZ');
    }
});

// Fire Mode Switching
document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'b') {
        fireMode = fireMode === 'AUTO' ? 'SINGLE' : 'AUTO';
        document.getElementById('fireModeUI').innerText = fireMode;
    }
});

// Mouse Shooting
document.addEventListener('mousedown', (e) => {
    if (e.button === 0 && document.pointerLockElement === document.body) {
        if (fireMode === 'SINGLE') {
            shoot();
        } else {
            isFiring = true;
        }
    }
});

document.addEventListener('mouseup', (e) => {
    if (e.button === 0) isFiring = false;
});

// --- SHOOTING & RECOIL MECHANICS ---
function shoot() {
    const now = performance.now();
    if (now - lastFireTime < fireRate || ammo <= 0) return;

    lastFireTime = now;
    ammo--;
    document.getElementById('ammoUI').innerText = ammo;

    // 1. Recoil Animation
    gunMesh.position.z += 0.15; // Kickback
    pitch += 0.015; // Vertical recoil pattern
    camera.rotation.set(pitch, yaw, 0, 'YXZ');

    // 2. Muzzle Flash Animation
    flash.intensity = 2;
    setTimeout(() => { flash.intensity = 0; }, 40);

    // 3. Raycasting (Hit Detection)
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const intersects = raycaster.intersectObjects(targets);

    if (intersects.length > 0) {
        const hitTarget = intersects[0].object;
        hitTarget.material.color.setHex(0x00ff00); // Highlight hit target
        setTimeout(() => hitTarget.material.color.setHex(0xff0000), 200);
    }
}

// --- GAME LOOP ---
function animate() {
    requestAnimationFrame(animate);

    // Automatic Firing Loop
    if (isFiring && fireMode === 'AUTO') {
        shoot();
    }

    // Smoothly recover recoil
    gunMesh.position.z += (-0.6 - gunMesh.position.z) * 0.2;

    renderer.render(scene, camera);
}
animate();
</script>
    < /body>
    < /html>
