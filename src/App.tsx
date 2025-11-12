import React, { useRef, useEffect } from "react";
import * as BABYLON from "@babylonjs/core";
import "@babylonjs/loaders"; // əgər future modellər yükləyəcəksənsə

const BabylonScene: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    if (!canvas) return;

    const engine = new BABYLON.Engine(canvas, true);
    engineRef.current = engine;

    const scene = new BABYLON.Scene(engine);
    sceneRef.current = scene;

    // Camera
    const camera = new BABYLON.ArcRotateCamera(
      "camera",
      Math.PI / 2,
      Math.PI / 3,
      10,
      new BABYLON.Vector3(0, 1, 0),
      scene
    );
    camera.attachControl(canvas, true);

    // Light
    const light = new BABYLON.HemisphericLight(
      "hemi",
      new BABYLON.Vector3(0, 1, 0),
      scene
    );
    light.intensity = 0.9;

    // Ground
    const ground = BABYLON.MeshBuilder.CreateGround(
      "ground",
      { width: 20, height: 20 },
      scene
    );
    const groundMat = new BABYLON.StandardMaterial("gmat", scene);
    groundMat.diffuseColor = new BABYLON.Color3(0.4, 0.6, 0.4);
    ground.material = groundMat;

    // Sphere (player / object)
    const sphere = BABYLON.MeshBuilder.CreateSphere(
      "ball",
      { diameter: 1 },
      scene
    );
    sphere.position = new BABYLON.Vector3(0, 1, 0);
    const mat = new BABYLON.StandardMaterial("smat", scene);
    mat.diffuseColor = new BABYLON.Color3(0.9, 0.2, 0.2);
    sphere.material = mat;

    // Simple animation: sphere up/down
    let dir = 1;
    scene.onBeforeRenderObservable.add(() => {
      sphere.position.y += 0.01 * dir;
      if (sphere.position.y > 2) dir = -1;
      if (sphere.position.y < 1) dir = 1;
    });

    // Pointer event example: click to change color
    scene.onPointerObservable.add((pointerInfo) => {
      if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERPICK) {
        const pickResult = pointerInfo.pickInfo;
        if (pickResult?.hit && pickResult.pickedMesh === sphere) {
          // random color
          mat.diffuseColor = BABYLON.Color3.Random();
        }
      }
    });

    // Render loop
    engine.runRenderLoop(() => {
      scene.render();
    });

    // Resize
    const onResize = () => engine.resize();
    window.addEventListener("resize", onResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", onResize);
      scene.dispose();
      engine.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100vw", height: "100vh", display: "block" }}
    />
  );
};

export default function App() {
  return <BabylonScene />;
}
