import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { NgIf, NgStyle } from '@angular/common';
import * as THREE from 'three';

@Component({
  selector: 'app-viewer3d',
  standalone: true,
  imports: [NgIf, NgStyle],
  templateUrl: './viewer3d.html',
  styleUrls: ['./viewer3d.scss'],
})
export class Viewer3dComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas3d', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;

  private animationId: number | null = null;
  private resizeObserver?: ResizeObserver;

  private ecoRing?: THREE.Mesh;
  private techCloud?: THREE.Mesh;
  private particlesGeometry?: THREE.BufferGeometry;

  // Tooltip state
  public tooltipText = '';
  public tooltipVisible = false;
  public tooltipX = 0;
  public tooltipY = 0;

  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();

  ngAfterViewInit(): void {
    this.initThree();
    this.startAnimation();
    this.initResizeObserver();
  }

  ngOnDestroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.renderer?.dispose();
    this.resizeObserver?.disconnect();
  }

  private initThree(): void {
    const canvas = this.canvasRef.nativeElement;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x020617);
    this.scene.fog = new THREE.Fog(0x020617, 10, 30);

    const width = canvas.clientWidth || 400;
    const height = canvas.clientHeight || 400;

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(6, 5.5, 9);
    this.camera.lookAt(0, 0.8, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.addLights();
    this.createVillage();
  }

  private addLights(): void {
    const hemiLight = new THREE.HemisphereLight(0xa5b4fc, 0x020617, 0.6);
    hemiLight.position.set(0, 6, 0);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(6, 10, 4);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    const rimGreen = new THREE.PointLight(0x22c55e, 0.7, 15);
    rimGreen.position.set(-6, 3, 4);
    this.scene.add(rimGreen);

    const rimBlue = new THREE.PointLight(0x38bdf8, 0.7, 15);
    rimBlue.position.set(6, 3, -4);
    this.scene.add(rimBlue);

    const spot = new THREE.SpotLight(0x22c55e, 1.8, 30, Math.PI / 6, 0.35);
    spot.position.set(0, 8, 6);
    spot.target.position.set(0, 0.8, 0);
    spot.castShadow = true;
    this.scene.add(spot);
    this.scene.add(spot.target);

    const fillLight = new THREE.PointLight(0xffffff, 0.4, 20);
    fillLight.position.set(0, 3, 2);
    this.scene.add(fillLight);
  }

  private createVillage(): void {
    // Plateau
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(6, 6, 0.4, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0x020617,
        roughness: 0.85,
        metalness: 0.05,
      })
    );
    platform.position.y = -0.2;
    platform.receiveShadow = true;
    this.scene.add(platform);

    // Anneau vert
    const ecoRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.04, 16, 100),
      new THREE.MeshPhysicalMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.6,
      })
    );
    ecoRing.rotation.x = Math.PI / 2;
    ecoRing.position.y = 0.5;
    this.scene.add(ecoRing);
    this.ecoRing = ecoRing;

    // Tour Big Tech
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 1.6, 0.6),
      new THREE.MeshPhysicalMaterial({
        color: 0x4b5563,
        metalness: 0.6,
        roughness: 0.4,
      })
    );
    tower.position.set(0, 0.8, -3.2);
    tower.scale.set(0.7, 0.7, 0.7);
    tower.castShadow = true;
    tower.receiveShadow = true;
    tower.receiveShadow = true;
    tower.name = 'BigTechTower';
    this.scene.add(tower);

    const techCloud = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.06, 16, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0x9ca3af,
        emissive: 0x6b7280,
        emissiveIntensity: 0.45,
      })
    );
    techCloud.position.set(0, 1.2, -3.2);
    techCloud.rotation.x = Math.PI / 2;
    this.scene.add(techCloud);
    this.techCloud = techCloud;

    // Particules
    const count = 80;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      positions[ix] = (Math.random() - 0.5) * 1;
      positions[ix + 1] = Math.random() * 1 + 0.5;
      positions[ix + 2] = -3.2 + Math.random() * 0.5;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particlesGeometry = particlesGeo;

    const particlesMat = new THREE.PointsMaterial({
      color: 0xa5b4fc,
      size: 0.06,
      transparent: true,
      opacity: 0.9,
    });

    const dataFlow = new THREE.Points(particlesGeo, particlesMat);
    this.scene.add(dataFlow);
  }

  private startAnimation(): void {
    const animate = () => {
      if (this.ecoRing) this.ecoRing.rotation.z += 0.002;
      if (this.techCloud) this.techCloud.rotation.z += 0.01;

      if (this.particlesGeometry) {
        const attr = this.particlesGeometry.getAttribute(
          'position'
        ) as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 2] += 0.02;
          if (arr[i + 2] > 0.2) {
            arr[i] = (Math.random() - 0.5) * 1;
            arr[i + 1] = Math.random() * 1 + 0.5;
            arr[i + 2] = -3.2 + Math.random() * 0.5;
          }
        }
        attr.needsUpdate = true;
      }

      this.renderer.render(this.scene, this.camera);
      this.animationId = requestAnimationFrame(animate);
    };
    animate();
  }

  private initResizeObserver(): void {
    const canvas = this.canvasRef.nativeElement;
    const container = canvas.parentElement;
    if (!container) return;

    this.resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 400;

      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    });

    this.resizeObserver.observe(container);
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (!this.camera || !this.scene) return;

    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();

    // Normalised mouse coordinates
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const intersects = this.raycaster.intersectObjects(this.scene.children, true);

    let found = false;

    if (intersects.length > 0) {
      // Traverse up to find if we hit something interesting
      const hit = intersects[0].object;

      if (hit === this.ecoRing) {
        this.tooltipText = 'Eco-Responsabilité : Architecture frugale et locale.';
        found = true;
      } else if (hit === this.techCloud) {
        this.tooltipText = 'Cloud Centralisé : Risque de dépendance et de fuite de données.';
        found = true;
      } else if (hit.name === 'BigTechTower') { // We need to name the tower mesh
        this.tooltipText = 'Big Tech : Modèle propriétaire fermé.';
        found = true;
      }
    }

    if (found) {
      this.tooltipVisible = true;
      this.tooltipX = event.clientX - rect.left + 15;
      this.tooltipY = event.clientY - rect.top + 15;
      canvas.style.cursor = 'pointer';
    } else {
      this.tooltipVisible = false;
      canvas.style.cursor = 'default';
    }
  }
}
