// Las notas de voz (voz/*.mp3) se meten dentro del archivo final como texto
// base64 (esbuild, loader "base64"). Esto le cuenta a TypeScript qué recibe
// quien hace `import saludo from '../voz/saludo.mp3'`.
declare module '*.mp3' {
  const base64: string;
  export default base64;
}
