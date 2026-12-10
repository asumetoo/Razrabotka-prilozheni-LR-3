import {
    AmbientLight, Color, DirectionalLight, PerspectiveCamera, Scene, WebGLRenderer,
} from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";

function disposeAirplane(airplane) {
    airplane.traverse(part => {
        if (!part.isMesh) return;
        part.geometry.dispose();
        const materials = Array.isArray(part.material) ? part.material : [part.material];
        for (const material of materials) material.dispose();
    });
}

export async function renderAirplane(container) {
    const status = container.querySelector("[role=status]");
    let airplane;
    let renderer;

    try {
        const gltf = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + "models/passenger-plane.glb");
        airplane = gltf.scene;
        if (!container.isConnected) {
            disposeAirplane(airplane);
            return;
        }

        renderer = new WebGLRenderer({antialias: true});
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        const scene = new Scene();
        scene.background = new Color(0xe9f4fe);
        const camera = new PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(7.6, 4.8, 8.8);

        const sun = new DirectionalLight(0xffffff, 2.6);
        sun.position.set(4, 8, 5);
        scene.add(new AmbientLight(0xffffff, 1.4), sun, airplane);

        const viewport = container.querySelector(".airplane-viewport");
        viewport.append(renderer.domElement);
        renderer.domElement.setAttribute("aria-label", "Интерактивная 3D-модель пассажирского самолёта");
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enablePan = false;
        controls.enableDamping = true;
        controls.minDistance = 6;
        controls.maxDistance = 24;

        const resize = new ResizeObserver(() => {
            const {clientWidth, clientHeight} = viewport;
            if (clientWidth === 0 || clientHeight === 0) return;
            camera.aspect = clientWidth / clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(clientWidth, clientHeight, false);
        });
        resize.observe(viewport);
        viewport.hidden = false;
        container.dataset.modelStatus = "ready";
        status.textContent = "Перетащите мышью, чтобы повернуть самолёт. Колесо меняет масштаб.";
        renderer.setAnimationLoop(() => {
            if (!container.isConnected) {
                renderer.setAnimationLoop(null);
                resize.disconnect();
                controls.dispose();
                disposeAirplane(airplane);
                renderer.dispose();
                return;
            }
            controls.update();
            renderer.render(scene, camera);
        });
    } catch {
        if (airplane) disposeAirplane(airplane);
        if (renderer) renderer.dispose();
        if (!container.isConnected) return;
        container.dataset.modelStatus = "unavailable";
        status.textContent = "Не удалось открыть 3D-модель. Для просмотра нужен браузер с WebGL.";
    }
}
