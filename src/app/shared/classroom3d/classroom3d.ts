import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import * as THREE from 'three';

@Component({
  selector: 'app-classroom3d',
  standalone: true,
  templateUrl: './classroom3d.html',
  styleUrls: ['./classroom3d.scss'],
})
export class Classroom3dComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasClassroom', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private animationId: number | null = null;
  private resizeObserver?: ResizeObserver;

  private classroomGroup?: THREE.Group;

  // Interactive State
  public isNirdMode = true; // Start in sustainable mode
  private desks: THREE.Mesh[] = [];
  private screens: THREE.Mesh[] = [];

  ngAfterViewInit(): void {
    this.initThree();
    this.buildClassroom();
    this.startAnimation();
    this.initResizeObserver();
  }

  ngOnDestroy(): void {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.renderer?.dispose();
    this.resizeObserver?.disconnect();
  }

  private initThree(): void {
    const canvas = this.canvasRef.nativeElement;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x020617);

    const width = canvas.clientWidth || 400;
    const height = canvas.clientHeight || 300;

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(4, 3, 6);
    this.camera.lookAt(0, 1, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;

    const hemi = new THREE.HemisphereLight(0xa5b4fc, 0x020617, 0.7);
    hemi.position.set(0, 4, 0);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(4, 6, 4);
    dir.castShadow = true;
    this.scene.add(dir);
  }

  private buildClassroom(): void {
    const group = new THREE.Group();

    // floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.1, 3),
      new THREE.MeshPhysicalMaterial({
        color: 0x020617,
        roughness: 0.6,
        metalness: 0.1,
      })
    );
    floor.position.set(0, 0.05, 0);
    floor.receiveShadow = true;
    group.add(floor);

    // back wall
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 2, 0.1),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.5,
        metalness: 0.2,
      })
    );
    wall.position.set(0, 1.05, -1.45);
    group.add(wall);

    // board
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.9, 0.05),
      new THREE.MeshPhysicalMaterial({
        color: 0x022c22,
        emissive: 0x064e3b,
        emissiveIntensity: 0.45,
      })
    );
    board.position.set(0, 1.2, -1.43);
    group.add(board);

    // teacher desk + screen
    const teacherDesk = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.4, 0.5),
      new THREE.MeshPhysicalMaterial({
        color: 0x1f2933,
        roughness: 0.5,
        metalness: 0.2,
      })
    );
    teacherDesk.position.set(0, 0.35, -0.6);
    teacherDesk.castShadow = true;
    group.add(teacherDesk);

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.35, 0.05),
      new THREE.MeshPhysicalMaterial({
        color: 0x020617,
        roughness: 0.3,
        metalness: 0.7,
      })
    );
    screen.position.set(0, 0.7, -0.55);
    group.add(screen);

    const screenInner = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.28, 0.02),
      new THREE.MeshPhysicalMaterial({
        color: 0x22c55e,
        emissive: 0x22c55e,
        emissiveIntensity: 0.7,
      })
    );
    screenInner.position.set(0, 0.7, -0.52);
    screenInner.position.set(0, 0.7, -0.52);
    group.add(screenInner);
    this.screens.push(screenInner);

    // desks & students
    const deskMat = new THREE.MeshPhysicalMaterial({
      color: 0x111827,
      roughness: 0.55,
      metalness: 0.15,
    });
    const seatMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.6,
      metalness: 0.1,
    });

    const deskGeo = new THREE.BoxGeometry(0.6, 0.1, 0.4);
    const seatGeo = new THREE.BoxGeometry(0.5, 0.08, 0.35);

    const rowsZ = [0.0, 0.6, 1.2];
    const colsX = [-1.2, -0.4, 0.4, 1.2];

    rowsZ.forEach((z) => {
      colsX.forEach((x) => {
        const desk = new THREE.Mesh(deskGeo, deskMat);
        desk.position.set(x, 0.35, z);
        desk.castShadow = true;
        desk.position.set(x, 0.35, z);
        desk.castShadow = true;
        group.add(desk);
        this.desks.push(desk);

        const seat = new THREE.Mesh(seatGeo, seatMat);
        seat.position.set(x, 0.2, z + 0.25);
        seat.castShadow = true;
        group.add(seat);

        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 16, 16),
          new THREE.MeshPhysicalMaterial({
            color: 0xa855f7,
            emissive: 0xa855f7,
            emissiveIntensity: 0.5,
          })
        );
        head.position.set(x, 0.32, z + 0.25);
        group.add(head);
      });
    });

    group.position.set(0, 0, 0);
    group.rotation.y = Math.PI / 6;

    group.traverse((child: any) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this.scene.add(group);
    this.classroomGroup = group;
  }

  private startAnimation(): void {
    const animate = () => {
      if (this.classroomGroup) {
        this.classroomGroup.rotation.y += 0.002;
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
      const h = container.clientHeight || 300;

      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    });

    this.resizeObserver.observe(container);
  }

  public toggleMode(): void {
    this.isNirdMode = !this.isNirdMode;
    this.updateMaterials();
  }

  private updateMaterials(): void {
    const screenColor = this.isNirdMode ? 0x22c55e : 0xef4444; // Green vs Red
    const screenEmissive = this.isNirdMode ? 0x16a34a : 0xb91c1c;

    // Update screens (software)
    this.screens.forEach(screen => {
      const mat = screen.material as THREE.MeshPhysicalMaterial;
      mat.color.setHex(screenColor);
      mat.emissive.setHex(screenEmissive);
    });

    // Update desks (material usage: wood vs plastic/metal)
    const deskColor = this.isNirdMode ? 0xa16207 : 0x334155; // Wood vs Metal
    this.desks.forEach(desk => {
      const mat = desk.material as THREE.MeshPhysicalMaterial;
      // We need to clone material if it's shared to animate individually, 
      // but here they share one material instance. 
      // So we'll iterate but actually we should just update the shared material if possible, 
      // or if we pushed individual meshes, we might need to handle the shared material.
      // In the buildClassroom, 'deskMat' is shared. Let's handle that by updating the shared material directly 
      // if we had a reference, OR simple re-traverse.
      // Actually, let's just update the material on the mesh. 
      // Since they share 'deskMat', changing one changes all? 
      // Yes, in buildClassroom: const deskMat = ...
      // So we can just store the material ref or access it from the first desk.
      mat.color.setHex(deskColor);
    });
  }
}
