import { MeshPhongMaterial } from 'three';
import { usesSoftwareDriver } from './Instrument';

// Grain stays in the stock as the part turns. Reflections follow the studio
// lights and the actual surface normals. No colour, bump or environment maps.
const finish = /* glsl */ `
varying vec4 vCoat;
varying vec3 stock;

float hash21(vec2 p) {
  vec3 p3 = fract(p.xyx * vec3(.1031,.1030,.0973));
  p3 += dot(p3,p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float grain(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),
    mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);
}
vec3 surface(vec3 n, vec3 pos, float light) {
  vec2 p = stock.xy + stock.z * .43;
  vec3 base = vCoat.rgb;
  float type = vCoat.a;
  #ifdef COMPACT
    float dust = 0.;
    float patina = .5;
  #else
    float dust = grain(p*4.)-.5;
    float patina = grain(p*.46)*.66 + grain(p*1.9)*.34;
  #endif
  float gloss = .23;
  vec3 eye = normalize(pos);
  vec3 r = reflect(-eye,n);
  float edge = pow(1.-max(dot(n,eye),0.),3.);
  vec3 key = normalize(vec3(-.52,.74,1.));
  float shade = max(dot(n,key),0.);
  float rim = max(dot(n,normalize(vec3(.82,-.45,.3))),0.);
  float l = .52 + .7*shade + .28*rim;
  vec3 shine = vec3(1.,.91,.75);
  float highlight = pow(max(0.,dot(r,key)),30.);
  if (type < 1.5) {
    base *= 1. + dust*.09;
    gloss = .53;
    highlight += .2*pow(max(0.,.93*r.y-.37*r.x),8.);
  } else if (type < 2.5) {
    // Long rectangular windows reflected by turned or burnished brass.
    float a = r.x*.82 + r.y*.48 + pos.x*.011 + pos.y*.006;
    float strip = exp(-52.*pow(abs(a-.17),2.)) + .78*exp(-84.*pow(abs(a+.72),2.));
    l = .26 + .67*shade + .17*rim + .46*strip;
    base *= .82 + .34*patina + dust*.14;
    highlight += strip*.22 + .38*pow(max(0.,r.y),5.);
    gloss = .9;
  } else if (type < 3.5) {
    #ifdef COMPACT
      float seam = p.y*1.9 + sin(p.x*.1) + sin(.19*p.y);
      float fibre = .69 + .2*sin(seam) + .09*sin(seam*2.8);
    #else
      float seam = p.y*.95 + sin(p.x*.1)*.25 + 1.25*grain(p*.115);
      float fibre = grain(vec2(.18*p.x,seam*2.5)) + grain(vec2(.07*p.x,seam*7.))*.38;
    #endif
    base *= .6 + .48*fibre + .16*patina + .12*dust;
    gloss = .29;
  } else if (type < 4.5) {
    base *= .91 + patina*.15 + .07*dust;
    gloss = .035;
  } else if (type < 5.5) {
    vec2 weave = sin(p * 8.);
    base *= .72 + .12*weave.x + .08*weave.y + .16*weave.x*weave.y + .19*patina;
    gloss = .075;
  } else {
    // The moulded receiver picks up the long studio window most strongly
    // where its front rounds into the polished shoulders and grille ribs.
    vec2 windowRay = r.xy + vec2(pos.x * .003, pos.y * .0015);
    float brow = exp(-96.*pow(windowRay.y-.45,2.)) * (.56+.44*max(0.,r.z));
    float stile = exp(-210.*pow(windowRay.x+.64,2.)) * smoothstep(-.7,.4,windowRay.y);
    float sky = smoothstep(-.55,.38,windowRay.y);
    base *= .87 + .26*patina + dust*.034;
    gloss = .64;
    shine = vec3(.99,.98,.97);
    highlight = .8*highlight + .39*brow + .46*stile + .13*sky;
  }
  vec3 color = base*l + shine*gloss*(highlight + edge*.48);
  #ifdef MINIATURE
    // Fine grain must not shimmer when a tabletop fills only a few pixels.
    vec3 broad = vCoat.rgb*(.68 + .61*shade + .12*rim);
    color = mix(color,broad,type < 1.5 ? .52 : type < 2.5 ? .4 : .78);
    color *= vec3(1.07,1.02,.95);
    return color * mix(vec3(.67,.58,.5),vec3(1.),light);
  #else
    return color * mix(vec3(.56,.5,.47),vec3(1.),light);
  #endif
}`;

export function studioMaterial(miniature = false) {
  const material = new MeshPhongMaterial();
  material.defines = {
    ...(miniature && { MINIATURE: 1 }),
    ...(usesSoftwareDriver() && { COMPACT: 1 }),
  };
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute vec4 coat; varying vec4 vCoat; varying vec3 stock;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n vCoat = coat; stock = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n' + finish)
      .replace('#include <opaque_fragment>', 'outgoingLight = pow(max(surface(normal, vViewPosition, getShadowMask()),vec3(0.)),vec3(2.2));\n#include <opaque_fragment>');
  };
  return material;
}
