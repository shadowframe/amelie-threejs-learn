import { LoadingManager } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export function createKenneyLoader(colormapUrl: string) {
  const manager = new LoadingManager();
  manager.setURLModifier((url) =>
    url.includes("Textures/colormap.png") ? colormapUrl : url,
  );
  return new GLTFLoader(manager);
}
