/**
 * Studio HDRI asset reference prepared for custom Three.js scenes.
 * Stored in `public/assets/hdri/studio_small_08_1k.hdr`.
 *
 * When integrating with a custom Three.js scene, load via RGBELoader + PMREMGenerator
 * and assign to `scene.environment` while keeping `scene.background` null/dark
 * so studio reflections remain visible without altering the #08090B backdrop.
 */
export const STUDIO_HDRI_PATH = "/assets/hdri/studio_small_08_1k.hdr";
