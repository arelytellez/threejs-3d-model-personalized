import * as THREE from 'three';

import Stats from 'three/addons/libs/stats.module.js';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';



const manager = new THREE.LoadingManager();

let camera, scene, renderer, stats, object, loader, guiMorphsFolder;
let mixer;
let actions = {};
let activeAction;
let previousAction;

const timer = new THREE.Timer();
timer.connect(document);

const params = {
    asset: 'Samba Dancing'
};

const assets = [
    'Taunt',
    'Mutant Punch',
    'Sitting',
    'Standing Idle To Fight Idle',
    'Standing Walk Back',
 
];


init();

function init() {

    const container = document.createElement('div');
    document.body.appendChild(container);

    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 2000);
    camera.position.set(100, 200, 300);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa0a0a0);
    scene.fog = new THREE.Fog(0xa0a0a0, 200, 1000);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 5);
    hemiLight.position.set(0, 200, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 5);
    dirLight.position.set(0, 200, 100);
    dirLight.castShadow = true;
    dirLight.shadow.camera.top = 180;
    dirLight.shadow.camera.bottom = - 100;
    dirLight.shadow.camera.left = - 120;
    dirLight.shadow.camera.right = 120;
    scene.add(dirLight);

    // scene.add( new THREE.CameraHelper( dirLight.shadow.camera ) );

    // ground
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshPhongMaterial({ color: 0x999999, depthWrite: false }));
    mesh.rotation.x = - Math.PI / 2;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const grid = new THREE.GridHelper(2000, 20, 0x000000, 0x000000);
    grid.material.opacity = 0.2;
    grid.material.transparent = true;
    scene.add(grid);

    loader = new FBXLoader(manager);
    loadModel();

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setAnimationLoop(animate);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 100, 0);
    controls.update();

    window.addEventListener('resize', onWindowResize);

    // stats
    stats = new Stats();
    container.appendChild(stats.dom);

    const gui = new GUI();
    gui.add(params, 'asset', assets).onChange(function (value) {

        loadAsset(value);

    });

    guiMorphsFolder = gui.addFolder('Morphs').hide();

}

function loadModel() {

    loader.load('models/fbx/Taunt.fbx', function (group) {

        object = group;
        scene.add(object);

        mixer = new THREE.AnimationMixer(object);

        const clip = group.animations[0];
        const action = mixer.clipAction(clip);

        action.play();
        action.enabled = true;

        actions["Taunt"] = action;
        activeAction = action;

        loadAnimations();

    });

}

function loadAnimations() {

    const animationFiles = [
        'Mutant Punch',
        'Sitting',
        'Hip Hop Dancing',
        'Standing Walk Back'
    ];

    animationFiles.forEach(name => {

        loader.load('models/fbx/' + name + '.fbx', function (anim) {

            const clip = anim.animations[0];

            console.log("Duración:", name, clip.duration);

            const action = mixer.clipAction(clip);

            action.enabled = true;
            action.setEffectiveWeight(0);
            action.setLoop(THREE.LoopRepeat); // 🔥 FORZAR LOOP
            action.clampWhenFinished = false;
            action.play();

            actions[name] = action;

            console.log("Animación lista:", name);

        });

    });

}

function fadeToAction(name, duration = 0.5) {

    if (!actions[name]) {
        console.log("No existe:", name);
        return;
    }

    if (activeAction === actions[name]) return;

    previousAction = activeAction;
    activeAction = actions[name];

    previousAction.fadeOut(duration);

    activeAction
        .reset()
        .setEffectiveTimeScale(1)
        .setEffectiveWeight(1)
        .fadeIn(duration)
        .play();

}

window.addEventListener("keydown", (event) => {

    switch (event.key) {
        case "1":
            fadeToAction("Taunt");
            break;
        case "2":
            fadeToAction("Mutant Punch");
            break;
        case "3":
            fadeToAction("Sitting");
            break;
        case "4":
            fadeToAction("Hip Hop Dancing");
            break;
        case "5":
            fadeToAction("Standing Walk Back");
            break;
    }

});

function onWindowResize() {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);

}

//

function animate() {

    timer.update();

    const delta = timer.getDelta();

    if (mixer) mixer.update(delta);

    renderer.render(scene, camera);

    stats.update();
    if (!activeAction) return;

}

