// dofEffect.js – Adaptive Depth-of-Field für M279
import * as THREE from 'three';

export class DoFEffect {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    
    this.enabled = false;
    this.focusTarget = null;
    this.focusDistance = 180; // Kuppelradius
    this.aperture = 0.02;
    this.maxBlur = 1.5;
    
    // Render targets
    const size = renderer.getSize(new THREE.Vector2());
    this.rtColor = new THREE.WebGLRenderTarget(size.width, size.height, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType
    });
    this.rtDepth = new THREE.WebGLRenderTarget(size.width, size.height, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RedFormat,
      type: THREE.HalfFloatType
    });
    
    // Depth material
    this.depthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      cameraNear: camera.near,
      cameraFar: camera.far
    });
    
    // Composite shader
    this.compositeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: this.rtColor.texture },
        tDepth: { value: this.rtDepth.texture },
        focusDistance: { value: this.focusDistance },
        aperture: { value: this.aperture },
        maxBlur: { value: this.maxBlur },
        cameraNear: { value: camera.near },
        cameraFar: { value: camera.far },
        enabled: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tColor;
        uniform sampler2D tDepth;
        uniform float focusDistance;
        uniform float aperture;
        uniform float maxBlur;
        uniform float cameraNear;
        uniform float cameraFar;
        uniform int enabled;
        varying vec2 vUv;
        
        float readDepth(sampler2D depthMap, vec2 uv) {
          vec4 rgba = texture2D(depthMap, uv);
          return rgba.r; // RGBADepthPacking: r channel holds depth
        }
        
        float linearizeDepth(float d) {
          return cameraNear * cameraFar / (cameraFar - d * (cameraFar - cameraNear));
        }
        
        float coc(float depth) {
          float d = linearizeDepth(depth);
          return aperture * abs(d - focusDistance) / focusDistance;
        }
        
        vec3 bokeh(sampler2D tex, vec2 uv, float coc) {
          if (coc < 0.001) return texture2D(tex, uv).rgb;
          
          vec3 col = vec3(0.0);
          float weight = 0.0;
          const int SAMPLES = 12;
          for (int i = 0; i < SAMPLES; i++) {
            float angle = float(i) * 6.283185 / float(SAMPLES);
            vec2 offset = vec2(cos(angle), sin(angle)) * coc * maxBlur * 0.002;
            vec3 sample = texture2D(tex, uv + offset).rgb;
            float w = 1.0 - float(i) / float(SAMPLES);
            col += sample * w;
            weight += w;
          }
          return col / max(weight, 0.001);
        }
        
        void main() {
          if (enabled == 0) {
            gl_FragColor = texture2D(tColor, vUv);
            return;
          }
          float depth = readDepth(tDepth, vUv);
          float c = coc(depth);
          vec3 color = bokeh(tColor, vUv, c);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      depthWrite: false,
      depthTest: false
    });
    
    this.quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      this.compositeMaterial
    );
    this.quad.frustumCulled = false;
    this.postScene = new THREE.Scene();
    this.postScene.add(this.quad);
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  
  setFocusTarget(target, distance) {
    this.focusTarget = target;
    if (distance) this.focusDistance = distance;
    this.enabled = true;
    this.compositeMaterial.uniforms.enabled.value = 1;
  }
  
  clearFocus() {
    this.focusTarget = null;
    this.enabled = false;
    this.compositeMaterial.uniforms.enabled.value = 0;
  }
  
  update(camera) {
    if (!this.enabled) return;
    
    if (this.focusTarget) {
      const targetPos = this.focusTarget.isVector3 
        ? this.focusTarget 
        : this.focusTarget.position;
      const dist = camera.position.distanceTo(targetPos);
      this.focusDistance = THREE.MathUtils.lerp(this.focusDistance, dist, 0.1);
    }
    
    this.compositeMaterial.uniforms.focusDistance.value = this.focusDistance;
    this.compositeMaterial.uniforms.cameraNear.value = camera.near;
    this.compositeMaterial.uniforms.cameraFar.value = camera.far;
  }
  
  render() {
    if (!this.enabled) return;
    
    // Render depth
    this.scene.overrideMaterial = this.depthMaterial;
    this.renderer.setRenderTarget(this.rtDepth);
    this.renderer.render(this.scene, this.camera);
    this.scene.overrideMaterial = null;
    
    // Render color
    this.renderer.setRenderTarget(this.rtColor);
    this.renderer.render(this.scene, this.camera);
    
    // Composite to screen
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);
  }
  
  setSize(width, height) {
    this.rtColor.setSize(width, height);
    this.rtDepth.setSize(width, height);
  }
  
  dispose() {
    this.rtColor.dispose();
    this.rtDepth.dispose();
    this.depthMaterial.dispose();
    this.compositeMaterial.dispose();
    this.quad.geometry.dispose();
  }
}