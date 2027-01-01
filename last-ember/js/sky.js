// Sun, sky dome, image-based lighting and the three times of day.
import * as THREE from 'three';
import { U, GLSL_SKY, GLSL_NOISE } from './core.js';
export const TIMES = {
  golden: { el: 13, sun: [1, .60, .30], si: 5.2, zen: [.075, .19, .46], hor: [.66, .44, .36], glow: [1.45, .66, .27], stars: .0, env: 2.05, exp: 1.0, cov: .78, fog: [.95, .60, .42], night: 0 },
  day: { el: 46, sun: [1, .93, .82], si: 5.0, zen: [.09, .24, .62], hor: [.55, .71, .90], glow: [.9, .92, .95], stars: 0, env: 1.05, exp: .82, cov: .7, fog: [.62, .74, .90], night: 0 },
  figinel: { el: 34, sun: [1, .9, .74], si: 5.2, zen: [.10, .34, .62], hor: [.80, .66, .78], glow: [1.2, .8, .7], stars: 0, env: 1.2, exp: .86, cov: 0, fog: [.9, .75, .8], night: 0 },
  lab: { el: 60, sun: [.75, .88, 1], si: 2.6, zen: [.05, .08, .12], hor: [.12, .18, .26], glow: [.1, .2, .3], stars: 0, env: 2.4, exp: 1.9, cov: 0, fog: [.1, .15, .2], night: 0 },
  void: { el: 40, sun: [.8, .7, 1], si: 2.6, zen: [.012, .008, .03], hor: [.07, .035, .14], glow: [.12, .06, .25], stars: 1, env: 3.4, exp: 2.0, cov: 0, fog: [.06, .04, .12], night: 0 },
  origin: { el: 40, sun: [1, .88, .62], si: 4.2, zen: [.30, .36, .62], hor: [1.0, .82, .58], glow: [1.4, 1.0, .55], stars: .25, env: 1.15, exp: .78, cov: 0, fog: [1, .85, .6], night: 0 },
  nothing: { el: 55, sun: [1, 1, 1], si: 2.6, zen: [1.9, 1.9, 1.95], hor: [2.3, 2.3, 2.3], glow: [.4, .4, .4], stars: 0, env: .62, exp: .84, cov: 0, fog: [1, 1, 1], night: 0 },
  night: { el: 30, sun: [.42, .58, 1], si: .62, zen: [.007, .014, .04], hor: [.035, .06, .11], glow: [.05, .085, .16], stars: 1, env: 1.7, exp: 2.5, cov: .42, fog: [.05, .08, .15], night: 1 },
};
export function buildSky(r, scene) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 vD; uniform float uSea; uniform vec3 uCam; ${GLSL_NOISE}${GLSL_SKY} void main(){vec3 d=normalize(vD); vec3 c=skyColor(d); float mu=dot(d,uSunDir);
      if(uNight<.5) c+=uSunCol*14.*smoothstep(.99965,.99982,mu); else { float m=smoothstep(.99955,.9997,mu); c+=vec3(1.5,1.7,2.1)*m*(.6+.5*vn(d.xy*160.)); }
      if(uStars>.0&&d.y>0.){ vec2 q=d.xz/(d.y+.35)*150.; vec2 i=floor(q),f=fract(q)-.5; float h=h12(i); vec2 o=(h22(i)-.5)*.7; float s=smoothstep(.09,.0,length(f-o))*step(.9,h); c+=s*uStars*vec3(.8,.9,1.2)*(.5+2.5*fract(h*77.))*(.7+.3*sin(uTime*2.+h*90.))*smoothstep(0.,.25,d.y); c+=uStars*vec3(.05,.045,.09)*pow(vfbm(d.xz*3.+d.y*2.),3.)*exp(-pow((d.x+d.z*.6)*2.2,2.))*2.; }
      if(uSea>.5){ float cd=clamp(-uCam.y/300.,0.,1.); c=mix(vec3(.020,.30,.40),vec3(.004,.050,.115),clamp(cd-d.y*.35,0.,1.))*mix(1.,.22,uNight); } gl_FragColor=vec4(c,1.);} ` }));
  dome.frustumCulled = false; dome.renderOrder = 10; scene.add(dome);
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; scene.add(sun, sun.target);
  const pm = new THREE.PMREMGenerator(r), envScene = new THREE.Scene(); const d2 = dome.clone(); envScene.add(d2); let env;
  const api = { dome, sun, cur: TIMES.golden, set(name) {
    const t = api.cur = TIMES[name], az = Math.atan2(.36, .9), e = t.el * Math.PI / 180; U.uSunDir.value.set(Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e));
    U.uSunCol.value.setRGB(...t.sun).multiplyScalar(t.si); U.uZen.value.setRGB(...t.zen); U.uHor.value.setRGB(...t.hor); U.uGlow.value.setRGB(...t.glow); U.uStars.value = t.stars; U.uNight.value = t.night; U.uCloudCov.value = t.cov;
    sun.color.setRGB(...t.sun); sun.intensity = t.si * 1.15; if (env) env.dispose(); env = pm.fromScene(envScene, 0, .01, 10); scene.environment = env.texture; scene.environmentIntensity = t.env;
  }, shadow(size, ext) { sun.shadow.mapSize.set(size, size); const c = sun.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 1; c.far = 1600; c.updateProjectionMatrix(); sun.shadow.bias = -.0006; sun.shadow.normalBias = .35; api.ext = ext; api.size = size; if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } },
  follow(p) { // snap to shadow texels so edges do not shimmer
    const D = U.uSunDir.value, up = new THREE.Vector3(0, 1, 0), rt = new THREE.Vector3().crossVectors(up, D).normalize(), u2 = new THREE.Vector3().crossVectors(D, rt), t = 2 * api.ext / api.size; const a = Math.round(p.dot(rt) / t) * t, b = Math.round(p.dot(u2) / t) * t, c = p.dot(D);
    sun.target.position.set(0, 0, 0).addScaledVector(rt, a).addScaledVector(u2, b).addScaledVector(D, c); sun.position.copy(sun.target.position).addScaledVector(D, 800); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); } };
  return api;
}
