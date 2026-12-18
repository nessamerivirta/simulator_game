import type { MeshStandardMaterial } from 'three';

// World-space grain stays continuous across the batched cave and masonry meshes.
export function stoneFinish(material: MeshStandardMaterial, strength: number, bands: number) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 stonePosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nstonePosition = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 stonePosition;
      float stoneHash(vec3 p) {
        p = fract(p * 0.3183099 + 0.11) * 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float stoneGrain(vec3 p) {
        vec3 cell = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(stoneHash(cell), stoneHash(cell + vec3(1,0,0)), f.x),
          mix(stoneHash(cell + vec3(0,1,0)), stoneHash(cell + vec3(1,1,0)), f.x), f.y),
          mix(mix(stoneHash(cell + vec3(0,0,1)), stoneHash(cell + vec3(1,0,1)), f.x),
          mix(stoneHash(cell + vec3(0,1,1)), stoneHash(cell + vec3(1,1,1)), f.x), f.y), f.z);
      }`).replace('#include <color_fragment>', `#include <color_fragment>
      float mottling = stoneGrain(stonePosition * 0.18);
      float stratum = sin(stonePosition.y * 0.34 + mottling * 3.7 + stonePosition.x * 0.027);
      float worn = stoneHash(floor(stonePosition * 1.22));
      float relief = (mottling - 0.5) * ${strength.toFixed(3)} +
        (worn - 0.5) * 0.052 + stratum * ${bands.toFixed(3)};
      diffuseColor.rgb *= 1.0 + relief;`);
  };
  material.customProgramCacheKey = () => `stone-finish/${strength}/${bands}`;
  return material;
}
