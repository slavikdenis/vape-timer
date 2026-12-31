export type Color = readonly [red: number, green: number, blue: number];

/** Lengths are shares of the short side of the picture, measured from its center. */
export type Blob = {
  x: number;
  y: number;
  radius: number;
  color: Color;
  /** 1 if left out */ strength?: number;
};

type Picture = Pick<ImageData, 'data' | 'width' | 'height'>;

/** Below the first strength there is nothing to see, above the second one a blob is solid. */
const EDGE = [0.02, 1.7] as const;

const smoothstep = (from: number, to: number, value: number) => {
  const share = Math.min(Math.max((value - from) / (to - from), 0), 1);
  return share * share * (3 - 2 * share);
};

/**
 * Metaballs: every blob adds its strength to one shared field, and what is seen is the field. Two
 * blobs that come close fill the gap between them, so they grow together instead of overlapping.
 * A slow current bends the space they are in, which keeps their outlines from being circles.
 */
export function paintBlobs({ data, width, height }: Picture, blobs: readonly Blob[], seconds: number) {
  const shortSide = Math.min(width, height);

  for (let row = 0; row < height; row++) {
    const y = (row + 0.5 - height / 2) / shortSide;
    for (let column = 0; column < width; column++) {
      const x = (column + 0.5 - width / 2) / shortSide;
      const bentX =
        x + 0.11 * Math.sin(y * 3.1 + seconds * 0.17) + 0.03 * Math.sin(y * 6.3 - seconds * 0.13 + x * 2);
      const bentY =
        y + 0.11 * Math.sin(x * 2.9 - seconds * 0.15) + 0.03 * Math.sin(x * 5.9 + seconds * 0.19 + y * 2);

      let strength = 0;
      let weights = 0;
      let red = 0;
      let green = 0;
      let blue = 0;
      for (const blob of blobs) {
        const distance = ((bentX - blob.x) ** 2 + (bentY - blob.y) ** 2) / blob.radius ** 2;
        if (distance >= 1) continue;
        const share = (blob.strength ?? 1) * (1 - distance) ** 2;
        strength += share;
        // squared, so the strongest blob sets the colour; an even mix of many turns grey
        const weight = share ** 2;
        weights += weight;
        red += weight * blob.color[0];
        green += weight * blob.color[1];
        blue += weight * blob.color[2];
      }

      const pixel = (row * width + column) * 4;
      data[pixel] = red / (weights || 1);
      data[pixel + 1] = green / (weights || 1);
      data[pixel + 2] = blue / (weights || 1);
      data[pixel + 3] = 255 * smoothstep(...EDGE, strength);
    }
  }
}
