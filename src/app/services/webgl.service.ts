import { Injectable, NgZone, inject } from '@angular/core';
import * as THREE from 'three';

@Injectable({
  providedIn: 'root'
})
export class WebglService {
  private readonly zone = inject(NgZone);

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private observer: ResizeObserver | null = null;

  private readonly pointer = new THREE.Vector2();
  private readonly smoothPointer = new THREE.Vector2();

  private readonly clock = new THREE.Clock();

  private particles: THREE.Points | null = null;
  private sculpture: THREE.Group | null = null;

  private frameId = 0;
  private cleanup: (() => void) | null = null;

  initialize(container: HTMLElement): void {
    this.destroy();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      try {
        this.renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance'
        });
      } catch {
        return;
      }

      this.scene = new THREE.Scene();

      this.camera = new THREE.PerspectiveCamera(
        45,
        1,
        0.1,
        100
      );

      this.camera.position.set(0, 0, 12);

      this.renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
      );

      this.renderer.setClearColor(0x000000, 0);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.2;

      const canvas = this.renderer.domElement;

      Object.assign(canvas.style, {
        display: 'block',
        width: '100%',
        height: '100%',
        pointerEvents: 'none'
      });

      canvas.setAttribute('aria-hidden', 'true');

      container.appendChild(canvas);

      this.createParticles();
      this.createSculpture();
      this.createLighting();

      const resize = (): void => {
        if (!this.renderer || !this.camera) return;

        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height, false);

        if (this.sculpture) {
          this.sculpture.scale.setScalar(width < 768 ? 0.65 : 1);
        }
      };

      const move = (event: PointerEvent): void => {
        if (event.pointerType !== 'mouse') return;

        this.pointer.set(
          (event.clientX / window.innerWidth) * 2 - 1,
          -(event.clientY / window.innerHeight) * 2 + 1
        );
      };

      const reset = (): void => {
        this.pointer.set(0, 0);
      };

      const visibility = (): void => {
        cancelAnimationFrame(this.frameId);
        this.frameId = 0;

        if (!document.hidden) {
          this.animate();
        }
      };

      this.observer = new ResizeObserver(resize);
      this.observer.observe(container);

      window.addEventListener('pointermove', move, {
        passive: true
      });

      window.addEventListener('blur', reset);
      document.addEventListener('visibilitychange', visibility);

      this.cleanup = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('blur', reset);
        document.removeEventListener('visibilitychange', visibility);
      };

      this.setTheme(
        document.documentElement.dataset['theme'] === 'light'
          ? 'light'
          : 'dark'
      );

      resize();

      this.clock.start();
      this.animate();
    });
  }

  private createParticles(): void {
    if (!this.scene) return;

    const count = window.innerWidth < 768 ? 450 : 1200;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const primary = new THREE.Color('#818cf8');
    const secondary = new THREE.Color('#22d3ee');

    for (let i = 0; i < count; i++) {
      const index = i * 3;

      positions[index] = (Math.random() - 0.5) * 32;
      positions[index + 1] = (Math.random() - 0.5) * 20;
      positions[index + 2] = (Math.random() - 0.5) * 20;

      const color = primary.clone().lerp(
        secondary,
        Math.random()
      );

      colors[index] = color.r;
      colors[index + 1] = color.g;
      colors[index + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors, 3)
    );

    const material = new THREE.PointsMaterial({
      size: 0.035,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, material);

    this.scene.add(this.particles);
  }

  private createSculpture(): void {
    if (!this.scene) return;

    this.sculpture = new THREE.Group();

    const coreGeometry = new THREE.IcosahedronGeometry(1.8, 2);

    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x818cf8,
      metalness: 0.8,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.12,
      depthWrite: false
    });

    const core = new THREE.Mesh(
      coreGeometry,
      coreMaterial
    );

    this.sculpture.add(core);

    const wireGeometry = new THREE.WireframeGeometry(coreGeometry);

    const wireMaterial = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });

    const wireframe = new THREE.LineSegments(
      wireGeometry,
      wireMaterial
    );

    wireframe.scale.setScalar(1.02);

    this.sculpture.add(wireframe);

    const outerGeometry = new THREE.IcosahedronGeometry(2.45, 1);

    const outerMaterial = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
      depthWrite: false
    });

    const outer = new THREE.Mesh(
      outerGeometry,
      outerMaterial
    );

    outer.rotation.set(0.5, 0.4, 0.2);

    this.sculpture.add(outer);

    for (let i = 0; i < 3; i++) {
      const ringGeometry = new THREE.TorusGeometry(
        2.6 + i * 0.25,
        0.008,
        8,
        128
      );

      const ringMaterial = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x818cf8 : 0x22d3ee,
        transparent: true,
        opacity: 0.3,
        depthWrite: false
      });

      const ring = new THREE.Mesh(
        ringGeometry,
        ringMaterial
      );

      ring.rotation.set(
        Math.PI / 3 + i * 0.7,
        i * 0.8,
        i * 0.4
      );

      this.sculpture.add(ring);
    }

    this.sculpture.position.set(2.5, 0, 0);

    this.scene.add(this.sculpture);
  }

  private createLighting(): void {
    if (!this.scene) return;

    const ambient = new THREE.AmbientLight(
      0xffffff,
      1.5
    );

    const primary = new THREE.PointLight(
      0x818cf8,
      30,
      25
    );

    primary.position.set(5, 5, 5);

    const secondary = new THREE.PointLight(
      0x22d3ee,
      25,
      25
    );

    secondary.position.set(-5, -3, 4);

    this.scene.add(ambient, primary, secondary);
  }

  setTheme(theme: 'dark' | 'light'): void {
    const isDark = theme === 'dark';

    if (this.particles) {
      const material = this.particles.material as THREE.PointsMaterial;

      material.opacity = isDark ? 0.65 : 0.35;

      material.blending = isDark
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;

      material.needsUpdate = true;
    }

    this.sculpture?.traverse(object => {
      if (object instanceof THREE.Mesh ||
          object instanceof THREE.LineSegments) {
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(material => {
          if ('color' in material && material.color instanceof THREE.Color) {
            material.color.set(
              isDark ? 0x818cf8 : 0x4f46e5
            );
          }
        });
      }
    });
  }

  private readonly animate = (): void => {
    if (!this.renderer || !this.scene || !this.camera) {
      return;
    }

    if (document.hidden) return;

    const time = this.clock.getElapsedTime();

    this.smoothPointer.lerp(this.pointer, 0.035);

    if (this.particles) {
      this.particles.rotation.y = time * 0.018;
      this.particles.rotation.x = this.smoothPointer.y * 0.08;
    }

    if (this.sculpture) {
      this.sculpture.rotation.x =
        time * 0.12 + this.smoothPointer.y * 0.3;

      this.sculpture.rotation.y =
        time * 0.16 + this.smoothPointer.x * 0.4;

      this.sculpture.rotation.z = time * 0.035;

      this.sculpture.position.y =
        Math.sin(time * 0.65) * 0.2;
    }

    this.camera.position.x = this.smoothPointer.x * 0.5;
    this.camera.position.y = this.smoothPointer.y * 0.3;

    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);

    this.frameId = requestAnimationFrame(this.animate);
  };

  destroy(): void {
    cancelAnimationFrame(this.frameId);

    this.frameId = 0;

    this.cleanup?.();
    this.cleanup = null;

    this.observer?.disconnect();
    this.observer = null;

    this.scene?.traverse(object => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.Points ||
        object instanceof THREE.LineSegments
      ) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(material => material.dispose());
      }
    });

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.renderer.domElement.remove();
    }

    this.scene?.clear();
    this.clock.stop();

    this.pointer.set(0, 0);
    this.smoothPointer.set(0, 0);

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.particles = null;
    this.sculpture = null;
  }
}