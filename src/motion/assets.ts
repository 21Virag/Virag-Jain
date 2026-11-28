export interface ReelImageSet {
  architecture: HTMLImageElement | null;
  prism: HTMLImageElement | null;
  keyboard: HTMLImageElement | null;
  sculpture: HTMLImageElement | null;
  hardware: HTMLImageElement | null;
}

export const REEL_IMAGE_URLS = {
  architecture: '/src/assets/images/gridwork_architectural_grid_1795867717273.jpg',
  prism: '/src/assets/images/gridwork_glass_prism_1795867720366.jpg',
  keyboard: '/src/assets/images/gridwork_hands_keyboard_1795867721014.jpg',
  sculpture: '/src/assets/images/gridwork_kinetic_sculpture_1795867720928.jpg',
  hardware: '/src/assets/images/gridwork_macro_hardware_1795867723776.jpg',
} as const;

const loadedImages: ReelImageSet = {
  architecture: null,
  prism: null,
  keyboard: null,
  sculpture: null,
  hardware: null,
};

let preloadPromise: Promise<ReelImageSet> | null = null;

function loadOne(url: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function getReelImages(): ReelImageSet {
  if (typeof Image !== 'undefined' && !preloadPromise) {
    void preloadReelImages();
  }
  return loadedImages;
}

export function preloadReelImages(): Promise<ReelImageSet> {
  if (typeof Image === 'undefined') {
    return Promise.resolve(loadedImages);
  }
  if (!preloadPromise) {
    preloadPromise = Promise.all([
      loadOne(REEL_IMAGE_URLS.architecture),
      loadOne(REEL_IMAGE_URLS.prism),
      loadOne(REEL_IMAGE_URLS.keyboard),
      loadOne(REEL_IMAGE_URLS.sculpture),
      loadOne(REEL_IMAGE_URLS.hardware),
    ]).then(([architecture, prism, keyboard, sculpture, hardware]) => {
      loadedImages.architecture = architecture;
      loadedImages.prism = prism;
      loadedImages.keyboard = keyboard;
      loadedImages.sculpture = sculpture;
      loadedImages.hardware = hardware;
      return loadedImages;
    });
  }
  return preloadPromise;
}
