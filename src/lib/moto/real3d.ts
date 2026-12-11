/**
 * Real-looking bikes for the 3D stage, keyed by model id.
 *
 * "relief": a cut-out photo raised into a two-sided relief by a depth map (see the build notes below).
 * "glb":    a full 3D model (for example from an image-to-3D tool). It is scaled to `length` and stood on the floor.
 *
 * Files live in public/lab-media/<id>/ (noindex in .htaccess). A model with no entry here keeps the
 * procedural bike.
 *
 * Build notes for a relief: remove the background, crop to the bike, export photo.webp with alpha, and
 * export depth.png (white = closest to the viewer) from a distance transform of the silhouette, with the
 * depth capped inside the wheels so the tyres stay thinner than the bodywork.
 */

export type Credit = {
  author: string;
  source: string;
  url: string;
  license: string;
  licenseUrl: string;
};

/** A point on the photo, as fractions of its width and height from the top left. */
type Anchor = [number, number];

export type RealAsset =
  | {
      kind: "relief";
      photo: string;
      depth: string;
      /** Photo width / height. */
      aspect: number;
      /** Bike length on the stage, in scene units (the procedural bikes are about 3.3). */
      length: number;
      /** Thickest point of the relief on each side, in scene units. */
      thickness: number;
      anchors: { headlight: Anchor; exhaust: Anchor; taillight: Anchor };
      /** Where each tyre meets the ground in the photo. A three-quarter shot puts the far wheel higher;
       *  the relief is levelled so both stand on the floor. */
      ground: { rear: Anchor; front: Anchor };
      credit: Credit;
    }
  | {
      kind: "glb";
      src: string;
      length: number;
      /** Turn it round if the model's front points the wrong way. */
      flip?: boolean;
      credit?: Credit;
    };

export const realAssets: Partial<Record<string, RealAsset>> = {
  "kawasaki-ninja-400": {
    kind: "relief",
    photo: "/lab-media/kawasaki-ninja-400/photo.webp",
    depth: "/lab-media/kawasaki-ninja-400/depth.png",
    aspect: 962 / 722,
    length: 3.3,
    thickness: 0.27,
    anchors: { headlight: [0.873, 0.357], exhaust: [0.06, 0.44], taillight: [0.125, 0.172] },
    ground: { rear: [0.146, 0.867], front: [0.818, 0.993] },
    credit: {
      author: "Mr.choppers",
      source: "Wikimedia Commons",
      url: "https://commons.wikimedia.org/wiki/File:Kawasaki_Ninja_400_KRT_Edition_(facelift_model)_right_side.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
};

export function realAssetFor(id: string) {
  return realAssets[id];
}
