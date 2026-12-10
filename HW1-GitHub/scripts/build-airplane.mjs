import {Buffer} from "node:buffer";
import {mkdir, writeFile} from "node:fs/promises";
import {
    BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh,
    MeshStandardMaterial, Shape, SphereGeometry, TorusGeometry, Vector2,
} from "three";
import {GLTFExporter} from "three/addons/exporters/GLTFExporter.js";

globalThis.FileReader = class {
    async readAsArrayBuffer(blob) {
        this.result = await blob.arrayBuffer();
        this.onloadend();
    }
    async readAsDataURL(blob) {
        this.result = "data:" + blob.type + ";base64," + Buffer.from(await blob.arrayBuffer()).toString("base64");
        this.onloadend();
    }
};

const airplane = new Group();
airplane.name = "Пассажирский самолёт";
const bodyPaint = new MeshStandardMaterial({color: 0xf2f7ff, roughness: 0.48, metalness: 0.15});
const wingPaint = new MeshStandardMaterial({color: 0xb6cce1, roughness: 0.46, metalness: 0.18});
const bluePaint = new MeshStandardMaterial({color: 0x157ad1, roughness: 0.45});
const darkPaint = new MeshStandardMaterial({color: 0x15324c, roughness: 0.65});

function addPart(name, geometry, material, position = [0, 0, 0]) {
    const part = new Mesh(geometry, material);
    part.name = name;
    part.position.set(...position);
    airplane.add(part);
    return part;
}

const hull = [[0,-3.7],[0.17,-3.49],[0.36,-2.9],[0.55,-1.85],[0.59,-0.8],[0.59,1.8],
    [0.54,2.52],[0.40,3.01],[0.24,3.31],[0.08,3.48],[0,3.52]];
const fuselage = addPart("Фюзеляж", new LatheGeometry(hull.map(point => new Vector2(...point)), 48), bodyPaint);
fuselage.rotation.x = Math.PI / 2;

function panel(name, points, thickness, material) {
    const shape = new Shape(points.map(point => new Vector2(...point)));
    shape.closePath();
    return addPart(name, new ExtrudeGeometry(shape, {depth: thickness, bevelEnabled: false}), material);
}

for (const sign of [-1, 1]) {
    const wing = panel("Крыло", [[0.33,0.95],[1.45,0.38],[4.2,-1.22],
        [4.35,-1.47],[3.95,-1.62],[0.35,-1.05]].map(([x,z]) => [sign*x,z]), 0.11, wingPaint);
    wing.rotation.x = Math.PI / 2;
    const tail = panel("Стабилизатор", [[0.06,-2.48],[0.76,-2.72],[1.57,-3.49],
        [1.17,-3.60],[0.08,-3.27]].map(([x,z]) => [sign*x,z]), 0.09, wingPaint);
    tail.rotation.x = Math.PI / 2;
    tail.position.y = 0.08;

    const engine = addPart("Двигатель", new CylinderGeometry(0.28, 0.24, 1.1, 32),
        bluePaint, [sign*1.53,-0.35,0.10]);
    engine.rotation.x = Math.PI / 2;
    const intake = addPart("Воздухозаборник", new CylinderGeometry(0.23,0.23,0.031,32),
        darkPaint, [sign*1.53,-0.35,0.66]);
    intake.rotation.x = Math.PI / 2;
    addPart("Кромка двигателя", new TorusGeometry(0.245, 0.032, 12, 32),
        bodyPaint, [sign*1.53,-0.35,0.68]);
    for (const z of [-1.68,-1.33,-0.98,-0.63,-0.28,0.07,0.42,0.77,1.12,1.47,1.82]) {
        const radius = z === -1.68 ? 0.54 : 0.58;
        const window = addPart("Иллюминатор", new SphereGeometry(1,12,8),
            darkPaint, [sign*(radius-0.025),0.15,z]);
        window.scale.set(0.025,0.053,0.081);
    }
    const cockpit = addPart("Окно кабины", new BoxGeometry(0.27,0.11,0.32),
        darkPaint, [sign*0.28,0.25,2.79]);
    cockpit.rotation.y = -sign*0.42;
    cockpit.rotation.x = 0.22;
}

const fin = panel("Киль", [[-2.32,0.17],[-2.84,0.52],[-3.38,1.39],
    [-3.70,1.41],[-3.60,0.22]], 0.1, bluePaint);
fin.rotation.y = -Math.PI / 2;
fin.position.x = 0.05;

const exported = await new GLTFExporter().parseAsync(airplane, {binary: true});
await mkdir("public/models", {recursive:true});
await writeFile("public/models/passenger-plane.glb", Buffer.from(exported));
