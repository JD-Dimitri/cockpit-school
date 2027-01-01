declare module '*.webp' {
  const url: string;
  export default url;
}
declare module '*.svg' {
  const text: string;
  export default text;
}
// textes bruts (bibliothèques tierces injectées dans le moteur d'origine, ex. Leaflet)
declare module '*.txt' {
  const content: string;
  export default content;
}
// modèles 3D glTF binaires, intégrés en base64 (R3DI)
declare module '*.glb' {
  const b64: string;
  export default b64;
}
// feuilles de style importées pour leurs effets (esbuild les regroupe dans app.css)
declare module '*.css';
// valeurs posées au build par esbuild (define) — build.mjs
declare const process: { env: { NODE_ENV: string; PS_DEMO_BUILD: string } };
declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.webm' {
  const url: string;
  export default url;
}
declare module '*.mp4' {
  const url: string;
  export default url;
}
