import React, { useRef, useEffect, useState, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ScholarNode, PlacedDecorItem, ThemeMode } from '../types';
import {
  RotateCw,
  RefreshCw,
  Sparkles,
  HelpCircle,
  Eye,
  Coffee,
  Footprints,
  BookOpen,
  Folder,
  GraduationCap,
  Layers,
} from 'lucide-react';

interface Campus3DCanvasProps {
  themeMode?: ThemeMode;
  scholars: ScholarNode[];
  decorItems: PlacedDecorItem[];
  gridSize: number;
  selectedScholarId?: string | null;
  onSelectScholar?: (id: string) => void;
  onOpenFolders?: () => void;
  onStartQuiz?: (topic: string) => void;
  onOpenNotes?: () => void;
  onOpenMilestones?: () => void;
}

interface ScholarWalkingState {
  scholarId: string;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  currentX: number;
  currentZ: number;
  progress: number;
  phase: 'to_target' | 'dwelling' | 'return';
  dwellTimeLeft: number;
  reasonCode: string;
}

export const Campus3DCanvas: React.FC<Campus3DCanvasProps> = ({
  themeMode = 'light',
  scholars,
  decorItems = [],
  gridSize,
  selectedScholarId,
  onSelectScholar,
  onOpenFolders,
  onStartQuiz,
  onOpenNotes,
  onOpenMilestones,
}) => {
  const isLight = themeMode === 'light';
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [dimensions, setDimensions] = useState({ width: 800, height: 550 });
  const [showHelpers, setShowHelpers] = useState(true);
  const [cinematicEffects, setCinematicEffects] = useState(false);
  const [allowRandomWalks, setAllowRandomWalks] = useState(true);
  const [activeMotiveLabel, setActiveMotiveLabel] = useState<string | null>(null);
  const [activeHoverLabel, setActiveHoverLabel] = useState<string | null>(null);

  // Sync callbacks to refs to avoid re-binding scene listeners
  const onOpenNotesRef = useRef(onOpenNotes);
  useEffect(() => {
    onOpenNotesRef.current = onOpenNotes;
  }, [onOpenNotes]);

  const onOpenMilestonesRef = useRef(onOpenMilestones);
  useEffect(() => {
    onOpenMilestonesRef.current = onOpenMilestones;
  }, [onOpenMilestones]);

  const onOpenFoldersRef = useRef(onOpenFolders);
  useEffect(() => {
    onOpenFoldersRef.current = onOpenFolders;
  }, [onOpenFolders]);

  const onStartQuizRef = useRef(onStartQuiz);
  useEffect(() => {
    onStartQuizRef.current = onStartQuiz;
  }, [onStartQuiz]);

  const onSelectScholarRef = useRef(onSelectScholar);
  useEffect(() => {
    onSelectScholarRef.current = onSelectScholar;
  }, [onSelectScholar]);

  // Keep track of continuous walking states for scholars
  const [walkingScholars, setWalkingScholars] = useState<{ [id: string]: ScholarWalkingState }>({});
  const walkingScholarsRef = useRef(walkingScholars);

  useEffect(() => {
    walkingScholarsRef.current = walkingScholars;
  }, [walkingScholars]);

  // Monitor canvas resized dimension changes fluidly
  useLayoutEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 350),
          height: Math.max(height, 460),
        });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const [breakTimeLeft, setBreakTimeLeft] = useState(120);

  // Trigger random group of scholars to wander to study hall settings
  const triggerAutomaticStudyBreak = () => {
    if (scholars.length === 0) return;

    setWalkingScholars((prev) => {
      const next = { ...prev };
      const idleScholars = scholars.filter((s) => !next[s.id]);
      if (idleScholars.length === 0) return prev;

      const numScholarsToSelect = Math.min(idleScholars.length, Math.floor(Math.random() * 2) + 1);
      const shuffled = [...idleScholars].sort(() => 0.5 - Math.random());
      const chosenScholars = shuffled.slice(0, numScholarsToSelect);

      chosenScholars.forEach((sc) => {
        const settings: Array<{ type: string; name: string; x: number; z: number }> = [];

        if (decorItems && decorItems.length > 0) {
          decorItems.forEach((decor) => {
            let label = 'Study Hall Setting';
            if (decor.type === 'coffee') label = 'Coffee Station';
            if (decor.type === 'cooler') label = 'Water Dispenser';
            if (decor.type === 'plant') label = 'Ficus Botanical Area';
            if (decor.type === 'couch') label = 'Reading Lounge Couch';
            if (decor.type === 'wall') label = 'Partition Board';
            if (decor.type === 'store') label = 'Campus Kiosk & Books';
            if (decor.type === 'conference') label = 'Group Study Table';
            if (decor.type === 'cupboard') label = 'Library Cupboard 📚';
            if (decor.type === 'teacher_desk') label = "Teacher's Desk 👨‍🏫";

            settings.push({
              type: decor.type,
              name: label,
              x: decor.x,
              z: decor.z,
            });
          });
        }

        let targetX = Math.floor(Math.random() * gridSize);
        let targetZ = Math.floor(Math.random() * gridSize);
        let motive = 'Pacing around the campus corridor... 🚶';

        if (settings.length > 0) {
          const picked = settings[Math.floor(Math.random() * settings.length)];
          targetX = picked.x;
          targetZ = picked.z;

          if (picked.type === 'coffee') {
            motive = 'Getting espresso refueled... ☕';
          } else if (picked.type === 'cooler') {
            motive = 'Chilled cooler beverage break! 💧';
          } else if (picked.type === 'plant') {
            motive = 'Resting eyes at botanical green... 🪴';
          } else if (picked.type === 'couch') {
            motive = 'Lounging for creative brainstorming... 🛋️';
          } else if (picked.type === 'wall') {
            motive = 'Reviewing architecture diagrams... 🧱';
          } else if (picked.type === 'store') {
            motive = 'Grabbing paper & books at Campus Store... 🏪';
          } else if (picked.type === 'conference') {
            motive = 'Collaborative review at Group Table... 👥';
          } else if (picked.type === 'cupboard') {
            motive = 'Browsing research papers at Library Cupboard... 📚';
          } else if (picked.type === 'teacher_desk') {
            motive = "Consulting professor at Teacher's Desk... 👨‍🏫";
          }
        }

        targetX = Math.max(0, Math.min(gridSize - 1, targetX));
        targetZ = Math.max(0, Math.min(gridSize - 1, targetZ));

        next[sc.id] = {
          scholarId: sc.id,
          homeX: sc.gridPosition.x,
          homeZ: sc.gridPosition.z,
          targetX: targetX,
          targetZ: targetZ,
          currentX: sc.gridPosition.x,
          currentZ: sc.gridPosition.z,
          progress: 0,
          phase: 'to_target',
          dwellTimeLeft: 120, // frames
          reasonCode: motive,
        };
      });

      return next;
    });
  };

  // Countdown timer for automatic break scheduling
  useEffect(() => {
    const timer = setInterval(() => {
      setBreakTimeLeft((prev) => {
        if (prev <= 1) {
          if (allowRandomWalks) {
            triggerAutomaticStudyBreak();
          }
          return 120;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [allowRandomWalks, scholars, decorItems, gridSize]);

  // Continuous 100ms pathing updates to move scholars in WebGL view
  useEffect(() => {
    const interval = setInterval(() => {
      if (scholars.length === 0) return;

      setWalkingScholars((prev) => {
        const next = { ...prev };

        Object.keys(next).forEach((id) => {
          const w = next[id];
          if (w.phase === 'to_target') {
            w.progress += 0.018; // walking speed
            if (w.progress >= 1.0) {
              w.progress = 1.0;
              w.currentX = w.targetX;
              w.currentZ = w.targetZ;
              w.phase = 'dwelling';
            } else {
              w.currentX = w.homeX + (w.targetX - w.homeX) * w.progress;
              w.currentZ = w.homeZ + (w.targetZ - w.homeZ) * w.progress;
            }
          } else if (w.phase === 'dwelling') {
            w.dwellTimeLeft--;
            if (w.dwellTimeLeft <= 0) {
              w.phase = 'return';
              w.progress = 0;
            }
          } else if (w.phase === 'return') {
            w.progress += 0.018;
            if (w.progress >= 1.0) {
              w.progress = 1.0;
              w.currentX = w.homeX;
              w.currentZ = w.homeZ;
              delete next[id]; // returned to desk
            } else {
              w.currentX = w.targetX + (w.homeX - w.targetX) * w.progress;
              w.currentZ = w.targetZ + (w.homeZ - w.targetZ) * w.progress;
            }
          }
        });

        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [scholars, gridSize]);

  // Track active motive label for HUD
  useEffect(() => {
    const list = Object.values(walkingScholars) as ScholarWalkingState[];
    if (list.length > 0) {
      const activeWalker = list[0];
      const name = scholars.find((s) => s.id === activeWalker.scholarId)?.name || 'Scholar';
      setActiveMotiveLabel(`🚶 ${name.split(' ')[0]}: ${activeWalker.reasonCode}`);
    } else {
      setActiveMotiveLabel(null);
    }
  }, [walkingScholars, scholars]);

  // Distinct visual characteristics for human 3D models in Three.js
  const getHumanFeatures = (id: string, name: string) => {
    const charSum = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const skinTones = [0xffdbac, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
    const hairColors = [0x1a1510, 0x2c0600, 0xb84305, 0xe5c158, 0x5a504a];
    const clothesColors = [0x0f766e, 0x0369a1, 0x4f46e5, 0x7c3aed, 0xbe185d, 0xc2410c, 0x14b8a6, 0x334155];
    const trouserColors = [0x051311, 0x1e293b, 0x334155, 0x111827];

    return {
      skin: skinTones[charSum % skinTones.length],
      hairColor: hairColors[(charSum + 2) % hairColors.length],
      clothesColor: clothesColors[(charSum + 4) % clothesColors.length],
      trouserColor: trouserColors[(charSum + 5) % trouserColors.length],
      hairStyle: charSum % 5,
    };
  };

  // --- THREE.JS MAIN INTEGRATION HOOK ---
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef3d = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const studyHallGroupRef = useRef<THREE.Group | null>(null);
  const requestRef = useRef<number>(0);

  // Setup Three.js Context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      dimensions.width / dimensions.height,
      0.1,
      200
    );
    camera.position.set(13, 12, 17);
    cameraRef3d.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(dimensions.width, dimensions.height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // lock above floor
    controls.minDistance = 3;
    controls.maxDistance = 60;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    const studyHallGroup = new THREE.Group();
    scene.add(studyHallGroup);
    studyHallGroupRef.current = studyHallGroup;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(15, 24, 12);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 60;
    const offset = 15;
    dirLight.shadow.camera.left = -offset;
    dirLight.shadow.camera.right = offset;
    dirLight.shadow.camera.top = offset;
    dirLight.shadow.camera.bottom = -offset;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const floorGeometry = new THREE.PlaneGeometry(120, 120);
    const floorMaterial = new THREE.MeshStandardMaterial({
      roughness: 0.85,
      metalness: 0.1,
    });
    const floorPlane = new THREE.Mesh(floorGeometry, floorMaterial);
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.receiveShadow = true;
    scene.add(floorPlane);

    let clock = new THREE.Clock();

    const tick = () => {
      const elapsed = clock.getElapsedTime();

      if (controlsRef.current) {
        controlsRef.current.update();
      }

      // Continuous rotation of cinematic drift if enabled
      if (cinematicEffects && cameraRef3d.current && controlsRef.current) {
        const driftAngle = elapsed * 0.04;
        const currentRadius = new THREE.Vector2(
          cameraRef3d.current.position.x - controlsRef.current.target.x,
          cameraRef3d.current.position.z - controlsRef.current.target.z
        ).length();

        const targetHeight = 12 + Math.sin(elapsed * 0.1) * 0.5;
        cameraRef3d.current.position.x = controlsRef.current.target.x + Math.cos(driftAngle) * currentRadius * 0.999;
        cameraRef3d.current.position.z = controlsRef.current.target.z + Math.sin(driftAngle) * currentRadius * 0.999;
        cameraRef3d.current.position.y += (targetHeight - cameraRef3d.current.position.y) * 0.05;
      }

      // Animate walking scholars, posture, steam
      if (studyHallGroupRef.current) {
        studyHallGroupRef.current.children.forEach((mesh) => {
          // Billboarding labels
          if (mesh.name.startsWith('sc-label-')) {
            if (cameraRef3d.current) {
              mesh.quaternion.copy(cameraRef3d.current.quaternion);
            }
            const targetScholarId = mesh.name.replace('sc-label-', '');
            const counterpartScholar = studyHallGroupRef.current?.getObjectByName(`scholar-${targetScholarId}`);
            if (counterpartScholar) {
              mesh.position.set(counterpartScholar.position.x, 1.62, counterpartScholar.position.z);
            }
          }

          // Scholar walks & sitting posture states
          if (mesh.userData && mesh.userData.isScholar) {
            const scholarId = mesh.userData.scholarId;
            const sc = scholars.find((s) => s.id === scholarId);
            const spacingVal = 1.6;
            const centerVal = (gridSize - 1) / 2;

            let x = sc ? sc.gridPosition.x : 0;
            let z = sc ? sc.gridPosition.z : 0;

            const walker = walkingScholarsRef.current[scholarId];
            if (walker) {
              x = walker.currentX;
              z = walker.currentZ;
            }

            const currentCellX = Math.round(x);
            const currentCellZ = Math.round(z);
            const decorAtCell = decorItems.find(
              (d) => Math.round(d.x) === currentCellX && Math.round(d.z) === currentCellZ
            );

            const isOccupyingCell = !walker || walker.phase === 'dwelling';

            let offsetX = 0;
            let offsetZ = 0;
            let rotationOverride: number | null = null;
            let forceSitting = false;
            let forceStanding = false;

            const deskRotRad = ((sc?.deskRotation || 0) * Math.PI) / 180;

            if (isOccupyingCell) {
              if (decorAtCell) {
                const occupiers = scholars
                  .filter((otherSc) => {
                    const otherWalker = walkingScholarsRef.current[otherSc.id];
                    const ox = otherWalker ? otherWalker.currentX : otherSc.gridPosition.x;
                    const oz = otherWalker ? otherWalker.currentZ : otherSc.gridPosition.z;
                    const isOtherOccupying = !otherWalker || otherWalker.phase === 'dwelling';
                    return isOtherOccupying && Math.round(ox) === currentCellX && Math.round(oz) === currentCellZ;
                  })
                  .map((otherSc) => otherSc.id)
                  .sort();

                const occupantIndex = Math.max(0, occupiers.indexOf(scholarId));

                if (decorAtCell.type === 'conference') {
                  forceSitting = true;
                  const chairPositions = [
                    { x: -0.6, z: 0, rotY: Math.PI / 2 },
                    { x: 0.6, z: 0, rotY: -Math.PI / 2 },
                    { x: 0, z: -0.4, rotY: 0 },
                    { x: 0, z: 0.4, rotY: Math.PI },
                  ];
                  const pos = chairPositions[occupantIndex % 4];
                  offsetX = pos.x;
                  offsetZ = pos.z;
                  rotationOverride = pos.rotY;
                } else if (decorAtCell.type === 'couch') {
                  forceSitting = true;
                  const couchPositions = [
                    { x: -0.5, z: -0.06, rotY: 0 },
                    { x: 0, z: -0.06, rotY: 0 },
                    { x: 0.5, z: -0.06, rotY: 0 },
                  ];
                  const pos = couchPositions[occupantIndex % 3];
                  offsetX = pos.x;
                  offsetZ = pos.z;
                  rotationOverride = pos.rotY;
                } else {
                  forceStanding = true;
                  const count = occupiers.length || 1;
                  const angle = (occupantIndex * (2 * Math.PI)) / count;
                  const radius = 0.35;
                  offsetX = Math.sin(angle) * radius;
                  offsetZ = Math.cos(angle) * radius;
                  rotationOverride = angle + Math.PI;
                }
              } else {
                offsetX = Math.sin(deskRotRad) * 0.35;
                offsetZ = Math.cos(deskRotRad) * 0.35;
              }
            }

            let isSitting = !walker || walker.phase === 'dwelling';
            if (forceSitting) isSitting = true;
            if (forceStanding) isSitting = false;

            const leftLeg = mesh.getObjectByName('left-leg');
            const rightLeg = mesh.getObjectByName('right-leg');
            const leftArm = mesh.getObjectByName('left-arm');
            const rightArm = mesh.getObjectByName('right-arm');
            const torso = mesh.getObjectByName('torso');

            if (isSitting) {
              const breathing = Math.sin(elapsed * 2.5) * 0.012;
              if (torso) {
                torso.position.set(0, 0.42 + breathing, 0);
                torso.rotation.set(0.06, 0, 0);
              }

              if (leftLeg) {
                leftLeg.position.set(-0.065, 0.22, 0.12);
                leftLeg.rotation.set(Math.PI / 2, 0, 0);
              }
              if (rightLeg) {
                rightLeg.position.set(0.065, 0.22, 0.12);
                rightLeg.rotation.set(Math.PI / 2, 0, 0);
              }

              const typingSwivelL = Math.sin(elapsed * 20.0) * 0.02;
              const typingSwivelR = Math.cos(elapsed * 20.0 + 1.2) * 0.02;
              if (leftArm) {
                leftArm.position.set(-0.16, 0.60 + typingSwivelL, 0.08);
                leftArm.rotation.set(-1.4 + typingSwivelL, 0.15, 0.1);
              }
              if (rightArm) {
                rightArm.position.set(0.16, 0.60 + typingSwivelR, 0.08);
                rightArm.rotation.set(-1.4 + typingSwivelR, -0.15, -0.1);
              }
            } else {
              if (torso) {
                torso.position.set(0, 0.45, 0);
                torso.rotation.set(0, 0, 0);
              }

              const waddle = Math.sin(elapsed * 12.0) * 0.25;
              if (leftLeg) {
                leftLeg.position.set(-0.065, 0.14, 0);
                leftLeg.rotation.set(waddle, 0, 0);
              }
              if (rightLeg) {
                rightLeg.position.set(0.065, 0.14, 0);
                rightLeg.rotation.set(-waddle, 0, 0);
              }
              if (leftArm) {
                leftArm.position.set(-0.18, 0.48, 0);
                leftArm.rotation.set(-waddle * 1.5, 0, 0.1);
              }
              if (rightArm) {
                rightArm.position.set(0.18, 0.48, 0);
                rightArm.rotation.set(waddle * 1.5, 0, -0.1);
              }
            }

            const targetWorldX = (x - centerVal) * spacingVal + offsetX;
            const targetWorldZ = (z - centerVal) * spacingVal + offsetZ;

            mesh.position.x += (targetWorldX - mesh.position.x) * 0.35;
            mesh.position.z += (targetWorldZ - mesh.position.z) * 0.35;

            if (walker && walker.phase !== 'dwelling') {
              const dx = walker.targetX - walker.homeX;
              const dz = walker.targetZ - walker.homeZ;
              const angle = Math.atan2(dx, dz);
              let diff = angle - mesh.rotation.y;
              while (diff < -Math.PI) diff += Math.PI * 2;
              while (diff > Math.PI) diff -= Math.PI * 2;
              mesh.rotation.y += diff * 0.2;
            } else {
              const rotTarget = rotationOverride !== null ? rotationOverride : (Math.PI + deskRotRad);
              let diff = rotTarget - mesh.rotation.y;
              while (diff < -Math.PI) diff += Math.PI * 2;
              while (diff > Math.PI) diff -= Math.PI * 2;
              mesh.rotation.y += diff * 0.12;
            }

            // Spinning halo ring
            const halo = mesh.getObjectByName('halo-ring');
            if (halo) {
              halo.rotation.z = elapsed * 3.0;
              halo.scale.setScalar(1.0 + Math.sin(elapsed * 5.0) * 0.1);
              const pointLight = halo.getObjectByName('halo-light') as THREE.PointLight;
              if (pointLight) {
                pointLight.intensity = 0.7 + Math.sin(elapsed * 6.0) * 0.3;
              }
            }
          }

          // Coffee Steam
          if (mesh.userData && mesh.userData.isCoffeeSteam) {
            mesh.position.y += 0.015;
            mesh.scale.multiplyScalar(0.975);
            if (mesh.position.y > 2.2) {
              mesh.position.y = 1.1;
              mesh.scale.setScalar(1);
            }
          }

          // Rotating Floating Hologram Crystal
          if (mesh.userData && mesh.userData.isHologramRotating) {
            mesh.rotation.y += 0.025;
            mesh.rotation.x += 0.012;
            mesh.position.y = 1.05 + Math.sin(elapsed * 2.8) * 0.08;
          }

          // Cyber Server Telemetry Pulse
          if (mesh.userData && mesh.userData.isServerLed) {
            const pulse = (Math.sin(elapsed * 8 + mesh.userData.ledSeed) + 1) * 0.5;
            if (mesh instanceof THREE.Mesh && mesh.material instanceof THREE.MeshBasicMaterial) {
              mesh.material.opacity = 0.35 + pulse * 0.65;
            }
          }
        });

        // Ticking classroom wall clock second hand
        const secHand = studyHallGroupRef.current.getObjectByName('classroom-clock-second-hand');
        if (secHand) {
          secHand.rotation.z = -elapsed * ((Math.PI * 2) / 60);
        }
      }

      renderer.render(scene, camera);
      requestRef.current = requestAnimationFrame(tick);
    };

    // --- Interactive Raycaster for Clicking & Hovering in 3D Classroom ---
    const raycaster = new THREE.Raycaster();
    let pointerDownPos: { x: number; y: number } | null = null;

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const findInteractiveObject = (clientX: number, clientY: number) => {
      if (!studyHallGroupRef.current || !cameraRef3d.current) return null;
      const rect = canvas.getBoundingClientRect();
      const mouseX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const mouseY = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef3d.current);
      const intersects = raycaster.intersectObjects(studyHallGroupRef.current.children, true);
      if (intersects.length === 0) return null;

      for (const hit of intersects) {
        let cur: THREE.Object3D | null = hit.object;
        while (cur && cur !== studyHallGroupRef.current) {
          if (cur.userData?.isLibraryCupboard) {
            return {
              type: 'cupboard',
              label: '📚 Learning Tracks Shelf • Click to browse Tracks',
              data: cur.userData,
            };
          }
          if (cur.userData?.isTeacherDesk) {
            return {
              type: 'teacher_desk',
              label: '👨‍🏫 AI Quiz Desk • Click to start AI Quiz',
              data: cur.userData,
            };
          }
          if (cur.userData?.isTeacherOrBoard) {
            return {
              type: 'blackboard',
              label: '👨‍🏫 Blackboard • Click to start AI Quiz',
              data: cur.userData,
            };
          }
          if (cur.userData?.isScholar) {
            const sc = scholars.find((s) => s.id === cur.userData.scholarId);
            return {
              type: 'scholar',
              label: `🎓 ${sc?.name || 'My Study Desk'} • Click to open Desk Notes`,
              scholarId: cur.userData.scholarId,
              data: cur.userData,
            };
          }
          if (cur.userData?.isDesk) {
            return {
              type: 'desk',
              label: cur.userData.label || '📝 Desk Notes: Personal Notes • Click to open',
              scholarId: cur.userData.scholarId,
              data: cur.userData,
            };
          }
          if (cur.userData?.isCoffee) {
            return {
              type: 'coffee',
              label: '☕ Espresso Station • Study break',
              data: cur.userData,
            };
          }
          if (cur.userData?.isCooler) {
            return {
              type: 'cooler',
              label: '💧 Water Dispenser • Hydration station',
              data: cur.userData,
            };
          }
          if (cur.userData?.isTrophyCase) {
            return {
              type: 'milestones',
              label: '🏆 Glass Honor Trophy Cabinet • 7-Day Sprint Master (Click to view Milestones & Streaks)',
              data: cur.userData,
            };
          }
          if (cur.userData?.isServerRack) {
            return {
              type: 'milestones',
              label: '🖥️ RGB Cyber Server Rack • 30-Day Monthly Vanguard (Click to view Milestones & Streaks)',
              data: cur.userData,
            };
          }
          if (cur.userData?.isHologramPod) {
            return {
              type: 'hologram',
              label: '💠 AI Hologram Mentor Pod • Curriculum Graduate (Click to start AI Curriculum Quiz)',
              data: cur.userData,
            };
          }
          if (cur.userData?.isBonsai) {
            return {
              type: 'milestones',
              label: '🪴 Zen Bonsai Study Focus • 3-Day Focus Habit (Click to view Milestones & Streaks)',
              data: cur.userData,
            };
          }
          cur = cur.parent;
        }
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const hit = findInteractiveObject(e.clientX, e.clientY);
      if (hit) {
        canvas.style.cursor = 'pointer';
        setActiveHoverLabel(hit.label);
      } else {
        canvas.style.cursor = 'grab';
        setActiveHoverLabel(null);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      pointerDownPos = null;

      // Click detected (not camera drag/orbit)
      if (dx < 8 && dy < 8) {
        const hit = findInteractiveObject(e.clientX, e.clientY);
        if (hit) {
          if (hit.type === 'cupboard') {
            onOpenFoldersRef.current?.();
          } else if (hit.type === 'teacher_desk' || hit.type === 'blackboard' || hit.type === 'hologram') {
            onStartQuizRef.current?.('Distributed Systems & Architecture');
          } else if (hit.type === 'milestones') {
            onOpenMilestonesRef.current?.();
          } else if (hit.type === 'desk') {
            if (hit.scholarId) {
              onSelectScholarRef.current?.(hit.scholarId);
            }
            onOpenNotesRef.current?.();
          } else if (hit.type === 'scholar' && hit.scholarId) {
            onSelectScholarRef.current?.(hit.scholarId);
            onOpenNotesRef.current?.();
          }
        }
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);

    tick();

    return () => {
      cancelAnimationFrame(requestRef.current);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, [scholars, gridSize]);

  // Viewport resize
  useEffect(() => {
    if (rendererRef.current && cameraRef3d.current) {
      cameraRef3d.current.aspect = dimensions.width / dimensions.height;
      cameraRef3d.current.updateProjectionMatrix();
      rendererRef.current.setSize(dimensions.width, dimensions.height);
    }
  }, [dimensions]);

  // --- SCENE MODEL RE-CONSTRUCTION & RE-THEMING ---
  useEffect(() => {
    const scene = sceneRef.current;
    const studyHallGroup = studyHallGroupRef.current;
    if (!scene || !studyHallGroup) return;

    // 1. Flush previous children
    while (studyHallGroup.children.length > 0) {
      const obj = studyHallGroup.children[0];
      studyHallGroup.remove(obj);

      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else {
              child.material.dispose();
            }
          }
        }
      });
    }

    const previousGrid = scene.getObjectByName('campus-grid-helper');
    if (previousGrid) scene.remove(previousGrid);

    // 2. Adaptive Light / Dark 3D Theme Palette
    const clearColor = isLight ? 0xeaf4f1 : 0x051311;
    const gridColor1 = isLight ? 0xcbd5e1 : 0x0c2d29;
    const gridColor2 = isLight ? 0x0d9488 : 0x00d2b4;
    const deskWoodColor = isLight ? 0xd4b48c : 0x0f2a24;
    const chairSteelColor = isLight ? 0x64748b : 0x1e293b;
    const floorColor = isLight ? 0xf8fafc : 0x071b18;
    const accentHex = isLight ? 0x0d9488 : 0x00d2b4;
    const cabinetColor = isLight ? 0xe2ece9 : 0x0b2824;
    const trimColor = isLight ? 0xcbd5e1 : 0x0c2d29;
    const cupboardWoodColor = isLight ? 0xc69c6d : 0x0f2a24;
    const wallColor = isLight ? 0xe5efec : 0x071e1a;
    const frameWoodColor = isLight ? 0x8b5a2b : 0x3e2315;
    const clockRimColor = isLight ? 0x475569 : 0x051311;

    rendererRef.current?.setClearColor(clearColor);
    scene.fog = new THREE.FogExp2(clearColor, isLight ? 0.014 : 0.025);

    const floor = scene.children.find((c) => c instanceof THREE.Mesh && c.geometry instanceof THREE.PlaneGeometry) as THREE.Mesh;
    if (floor) {
      (floor.material as THREE.MeshStandardMaterial).color.setHex(floorColor);
    }

    const spacing = 1.6;
    const center = (gridSize - 1) / 2;
    const totalSize = gridSize * spacing;

    const gridHelper = new THREE.GridHelper(totalSize, gridSize, gridColor2, gridColor1);
    gridHelper.name = 'campus-grid-helper';
    gridHelper.position.set(0, 0.01, 0);
    scene.add(gridHelper);

    // Light adjustments
    const ambient = scene.children.find((c) => c instanceof THREE.AmbientLight) as THREE.AmbientLight;
    if (ambient) {
      ambient.color.setHex(isLight ? 0xf8fafc : 0xffffff);
      ambient.intensity = isLight ? 0.92 : 0.48;
    }

    const sunLight = scene.children.find((c) => c instanceof THREE.DirectionalLight) as THREE.DirectionalLight;
    if (sunLight) {
      sunLight.color.setHex(isLight ? 0xfffbeb : 0xffffff);
      sunLight.intensity = isLight ? 1.05 : 0.8;
    }

    // 3. Assemble Custom 3D Desks and Chairs at Scholar Hubs
    const deskMat = new THREE.MeshStandardMaterial({
      color: deskWoodColor,
      roughness: 0.25,
      metalness: 0.05,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: chairSteelColor,
      metalness: 0.85,
      roughness: 0.15,
    });

    scholars.forEach((sc) => {
      const ax = sc.gridPosition.x;
      const az = sc.gridPosition.z;

      const wx = (ax - center) * spacing;
      const wz = (az - center) * spacing;

      const station = new THREE.Group();
      station.position.set(wx, 0, wz);
      const deskRotDeg = sc.deskRotation || 0;
      station.rotation.y = (deskRotDeg * Math.PI) / 180;
      studyHallGroup.add(station);

      // Desk Top
      const topGeo = new THREE.BoxGeometry(1.2, 0.05, 0.8);
      const topMesh = new THREE.Mesh(topGeo, deskMat);
      topMesh.position.set(0, 0.55, 0);
      topMesh.castShadow = true;
      topMesh.receiveShadow = true;
      station.add(topMesh);

      // Desk Legs
      const legGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.55);
      const legOffsets = [
        [-0.55, -0.4],
        [0.55, -0.4],
        [-0.55, 0.4],
        [0.55, 0.4],
      ];
      legOffsets.forEach((o) => {
        const leg = new THREE.Mesh(legGeo, steelMat);
        leg.position.set(o[0], 0.275, o[1]);
        leg.castShadow = true;
        station.add(leg);
      });

      // Dual-Monitor Workstation Setup!
      // 1. Laptop
      const lapGroup = new THREE.Group();
      lapGroup.position.set(-0.22, 0.58, -0.05);
      lapGroup.rotation.y = 0.3;
      station.add(lapGroup);

      const baseGeo = new THREE.BoxGeometry(0.24, 0.015, 0.16);
      const lapBase = new THREE.Mesh(baseGeo, steelMat);
      lapBase.castShadow = true;
      lapGroup.add(lapBase);

      const lidGeo = new THREE.BoxGeometry(0.24, 0.16, 0.01);
      const lapLid = new THREE.Mesh(lidGeo, steelMat);
      lapLid.position.set(0, 0.07, 0.08);
      lapLid.rotation.x = -0.3;
      lapLid.castShadow = true;
      lapGroup.add(lapLid);

      const screenGeo = new THREE.PlaneGeometry(0.21, 0.12);
      const screenMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
      });
      const screenPl = new THREE.Mesh(screenGeo, screenMat);
      screenPl.position.set(0, 0.08, 0.073);
      screenPl.rotation.x = -0.3;
      lapGroup.add(screenPl);

      // 2. High-End Desktop Widescreen Monitor
      const monGroup = new THREE.Group();
      monGroup.position.set(0.18, 0.58, -0.15);
      monGroup.rotation.y = -0.25;
      station.add(monGroup);

      const monBaseGeo = new THREE.BoxGeometry(0.16, 0.01, 0.1);
      const monBase = new THREE.Mesh(monBaseGeo, steelMat);
      monBase.castShadow = true;
      monBase.receiveShadow = true;
      monGroup.add(monBase);

      const monStemGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8);
      const monStem = new THREE.Mesh(monStemGeo, steelMat);
      monStem.position.set(0, 0.09, -0.02);
      monStem.castShadow = true;
      monGroup.add(monStem);

      const bezelMat = new THREE.MeshStandardMaterial({ color: isLight ? 0x334155 : 0x0C2D29, roughness: 0.7 });
      const bezelGeo = new THREE.BoxGeometry(0.42, 0.25, 0.02);
      const bezel = new THREE.Mesh(bezelGeo, bezelMat);
      bezel.position.set(0, 0.22, -0.02);
      bezel.castShadow = true;
      monGroup.add(bezel);

      const displayGeo = new THREE.PlaneGeometry(0.39, 0.22);
      const codeScreenMat = new THREE.MeshBasicMaterial({
        color: 0x051311,
      });
      const displayPanel = new THREE.Mesh(displayGeo, codeScreenMat);
      displayPanel.position.set(0, 0.22, -0.009);
      monGroup.add(displayPanel);

      // Colored code lines
      const codeLinesCount = 5;
      const codeColors = [0x00D2B4, 0x34d399, 0x60a5fa, 0xfbbf24, 0xa78bfa];
      for (let c = 0; c < codeLinesCount; c++) {
        const lineGeo = new THREE.PlaneGeometry(0.12 + Math.random() * 0.15, 0.015);
        const lineMat = new THREE.MeshBasicMaterial({
          color: codeColors[c % codeColors.length],
        });
        const line = new THREE.Mesh(lineGeo, lineMat);
        line.position.set(-0.06 + Math.random() * 0.03, 0.29 - c * 0.04, -0.008);
        monGroup.add(line);
      }

      // Office Task Chair
      const chairGroup = new THREE.Group();
      chairGroup.position.set(0, 0, 0.35);
      station.add(chairGroup);

      const stemGeo = new THREE.CylinderGeometry(0.02, 0.04, 0.2);
      const stem = new THREE.Mesh(stemGeo, steelMat);
      stem.position.set(0, 0.1, 0);
      chairGroup.add(stem);

      const footGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.22);
      for (let i = 0; i < 5; i++) {
        const foot = new THREE.Mesh(footGeo, steelMat);
        foot.rotation.x = Math.PI / 2;
        foot.rotation.y = (i * Math.PI * 2) / 5;
        foot.position.set(0, 0.01, 0);
        chairGroup.add(foot);
      }

      const cushionGeo = new THREE.BoxGeometry(0.42, 0.04, 0.4);
      const cushionMat = new THREE.MeshStandardMaterial({
        color: sc.avatarColor ? parseInt(sc.avatarColor.replace('#', '0x')) : 0x00D2B4,
        roughness: 0.75,
      });
      const cushion = new THREE.Mesh(cushionGeo, cushionMat);
      cushion.position.set(0, 0.22, 0);
      cushion.castShadow = true;
      chairGroup.add(cushion);

      const backGeo = new THREE.BoxGeometry(0.38, 0.35, 0.04);
      const back = new THREE.Mesh(backGeo, cushionMat);
      back.position.set(0, 0.44, 0.18);
      back.castShadow = true;
      chairGroup.add(back);

      // 3. Desk Spiral Notebook & Pen for Personal Study Notes
      const nbGroup = new THREE.Group();
      nbGroup.position.set(-0.35, 0.58, 0.12);
      nbGroup.rotation.y = 0.15;
      station.add(nbGroup);

      const nbCover = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.02, 0.32),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.6 })
      );
      nbCover.castShadow = true;
      nbGroup.add(nbCover);

      const nbPages = new THREE.Mesh(
        new THREE.BoxGeometry(0.23, 0.025, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.9 })
      );
      nbPages.position.set(0, 0.015, 0);
      nbPages.castShadow = true;
      nbGroup.add(nbPages);

      const penMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.007, 0.007, 0.22, 8),
        new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.8, roughness: 0.2 })
      );
      penMesh.rotation.x = Math.PI / 2;
      penMesh.rotation.z = -0.25;
      penMesh.position.set(0.16, 0.02, 0);
      penMesh.castShadow = true;
      nbGroup.add(penMesh);

      // Tag all meshes within the student desk station for interactive raycasting
      station.name = `desk-station-${sc.id}`;
      station.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.userData = {
            isDesk: true,
            scholarId: sc.id,
            scholarName: sc.name,
            label: `📝 ${sc.name}'s Desk • Click to open Personal Notes`,
          };
        }
      });
    });

    // 4. Populate 3D Study Hall Decor Items
    const plantPotMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.8 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.9, flatShading: true });

    decorItems.forEach((decor) => {
      const dx = (decor.x - center) * spacing;
      const dz = (decor.z - center) * spacing;

      const itemGroup = new THREE.Group();
      itemGroup.position.set(dx, 0, dz);
      studyHallGroup.add(itemGroup);

      if (decor.type === 'plant') {
        const potGeo = new THREE.CylinderGeometry(0.2, 0.13, 0.28, 12);
        const pot = new THREE.Mesh(potGeo, plantPotMat);
        pot.position.set(0, 0.14, 0);
        pot.castShadow = true;
        itemGroup.add(pot);

        const leaf1Geo = new THREE.SphereGeometry(0.22, 8, 8);
        const leaf1 = new THREE.Mesh(leaf1Geo, foliageMat);
        leaf1.position.set(0, 0.42, 0);
        leaf1.scale.set(1.1, 1.4, 0.9);
        leaf1.castShadow = true;
        itemGroup.add(leaf1);

        const leaf2 = new THREE.Mesh(leaf1Geo, foliageMat);
        leaf2.position.set(-0.1, 0.60, 0.05);
        leaf2.scale.set(0.8, 1.2, 0.8);
        leaf2.castShadow = true;
        itemGroup.add(leaf2);

        const leaf3 = new THREE.Mesh(leaf1Geo, foliageMat);
        leaf3.position.set(0.08, 0.52, -0.08);
        leaf3.scale.set(0.8, 1.2, 0.8);
        leaf3.castShadow = true;
        itemGroup.add(leaf3);
      } else if (decor.type === 'coffee') {
        const cabGeo = new THREE.BoxGeometry(0.7, 0.65, 0.6);
        const cabMat = new THREE.MeshStandardMaterial({ color: cabinetColor, metalness: 0.1 });
        const cabinet = new THREE.Mesh(cabGeo, cabMat);
        cabinet.position.set(0, 0.325, 0);
        cabinet.castShadow = true;
        cabinet.receiveShadow = true;
        itemGroup.add(cabinet);

        const dripGeo = new THREE.BoxGeometry(0.42, 0.42, 0.38);
        const dripMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.35 });
        const drip = new THREE.Mesh(dripGeo, dripMat);
        drip.position.set(0, 0.86, 0);
        drip.castShadow = true;
        itemGroup.add(drip);

        const trayGeo = new THREE.BoxGeometry(0.25, 0.04, 0.24);
        const tray = new THREE.Mesh(trayGeo, steelMat);
        tray.position.set(0, 0.68, 0.08);
        tray.castShadow = true;
        itemGroup.add(tray);

        const cupGeo = new THREE.CylinderGeometry(0.04, 0.03, 0.06);
        const cupMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const cup = new THREE.Mesh(cupGeo, cupMat);
        cup.position.set(0, 0.73, 0.08);
        cup.castShadow = true;
        itemGroup.add(cup);

        // Steam particle emitters
        for (let s = 0; s < 3; s++) {
          const steamGeo = new THREE.SphereGeometry(0.03 + s * 0.01, 5, 5);
          const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
          const steam = new THREE.Mesh(steamGeo, steamMat);
          steam.position.set(0, 0.82 + s * 0.15, 0.08);
          steam.userData = { isCoffeeSteam: true };
          itemGroup.add(steam);
        }
      } else if (decor.type === 'cooler') {
        const dispGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.7, 12);
        const base = new THREE.Mesh(dispGeo, steelMat);
        base.position.set(0, 0.35, 0);
        base.castShadow = true;
        base.receiveShadow = true;
        itemGroup.add(base);

        const tankGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.46, 12);
        const tankMat = new THREE.MeshStandardMaterial({
          color: 0x00D2B4,
          transparent: true,
          opacity: 0.65,
          roughness: 0.0,
          metalness: 0.3,
        });
        const reservoir = new THREE.Mesh(tankGeo, tankMat);
        reservoir.position.set(0, 0.93, 0);
        reservoir.castShadow = true;
        itemGroup.add(reservoir);
      } else if (decor.type === 'couch') {
        const frameGeo = new THREE.BoxGeometry(1.6, 0.12, 0.72);
        const frame = new THREE.Mesh(frameGeo, deskMat);
        frame.position.set(0, 0.08, 0);
        frame.castShadow = true;
        itemGroup.add(frame);

        const stubGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
        const feetOffsets = [
          [-0.7, -0.3],
          [0.7, -0.3],
          [-0.7, 0.3],
          [0.7, 0.3],
        ];
        feetOffsets.forEach((fo) => {
          const foot = new THREE.Mesh(stubGeo, steelMat);
          foot.position.set(fo[0], 0.01, fo[1]);
          foot.castShadow = true;
          itemGroup.add(foot);
        });

        const sheetGeo = new THREE.BoxGeometry(1.5, 0.22, 0.65);
        const sheetMat = new THREE.MeshStandardMaterial({
          color: isLight ? 0x99d5cc : 0x0B2824,
          roughness: 0.9,
        });
        const pad = new THREE.Mesh(sheetGeo, sheetMat);
        pad.position.set(0, 0.22, 0.01);
        pad.castShadow = true;
        itemGroup.add(pad);

        const backRestGeo = new THREE.BoxGeometry(1.5, 0.4, 0.12);
        const backRest = new THREE.Mesh(backRestGeo, sheetMat);
        backRest.position.set(0, 0.48, -0.27);
        backRest.castShadow = true;
        itemGroup.add(backRest);
      } else if (decor.type === 'wall') {
        const partWallColor = cabinetColor;
        const wallMat = new THREE.MeshStandardMaterial({
          color: partWallColor,
          roughness: 0.6,
          metalness: 0.1,
        });
        const wallGeo = new THREE.BoxGeometry(1.6, 1.4, 0.25);
        const wallSegment = new THREE.Mesh(wallGeo, wallMat);
        wallSegment.position.set(0, 0.7, 0);
        wallSegment.castShadow = true;
        wallSegment.receiveShadow = true;
        itemGroup.add(wallSegment);

        const capColor = accentHex;
        const capMat = new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.3 });
        const capGeo = new THREE.BoxGeometry(1.64, 0.06, 0.29);
        const capSegment = new THREE.Mesh(capGeo, capMat);
        capSegment.position.set(0, 1.43, 0);
        capSegment.castShadow = true;
        itemGroup.add(capSegment);
      } else if (decor.type === 'store') {
        const kioskBaseGeo = new THREE.BoxGeometry(1.4, 0.6, 1.0);
        const kioskBaseMat = new THREE.MeshStandardMaterial({ color: cabinetColor, roughness: 0.5 });
        const kioskBase = new THREE.Mesh(kioskBaseGeo, kioskBaseMat);
        kioskBase.position.set(0, 0.3, 0);
        kioskBase.castShadow = true;
        kioskBase.receiveShadow = true;
        itemGroup.add(kioskBase);

        const backWallGeo = new THREE.BoxGeometry(1.4, 1.3, 0.12);
        const backWallMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.7 });
        const backWall = new THREE.Mesh(backWallGeo, backWallMat);
        backWall.position.set(0, 0.95, -0.44);
        backWall.castShadow = true;
        itemGroup.add(backWall);

        const shelfGeo = new THREE.BoxGeometry(1.2, 0.04, 0.22);
        const shelfMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3 });

        const shelf1 = new THREE.Mesh(shelfGeo, shelfMat);
        shelf1.position.set(0, 0.65, -0.25);
        shelf1.castShadow = true;
        itemGroup.add(shelf1);

        const shelf2 = new THREE.Mesh(shelfGeo, shelfMat);
        shelf2.position.set(0, 1.05, -0.25);
        shelf2.castShadow = true;
        itemGroup.add(shelf2);

        // Books / stationery
        const itemColors = [0x00D2B4, 0x38bdf8, 0xf59e0b, 0xa855f7, 0xec4899];
        for (let i = 0; i < 4; i++) {
          const pColor = itemColors[i % itemColors.length];
          const prodGeo = new THREE.BoxGeometry(0.12, 0.16, 0.1);
          const prodMat = new THREE.MeshStandardMaterial({ color: pColor, roughness: 0.4 });
          const prod = new THREE.Mesh(prodGeo, prodMat);
          prod.position.set(-0.45 + i * 0.3, 0.75, -0.15);
          prod.castShadow = true;
          itemGroup.add(prod);
        }

        // Register
        const regBaseGeo = new THREE.BoxGeometry(0.16, 0.02, 0.16);
        const regBase = new THREE.Mesh(regBaseGeo, steelMat);
        regBase.position.set(-0.3, 0.61, 0.2);
        regBase.castShadow = true;
        itemGroup.add(regBase);

        const regScreenGeo = new THREE.BoxGeometry(0.14, 0.1, 0.015);
        const regScreenMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });
        const regScreen = new THREE.Mesh(regScreenGeo, regScreenMat);
        regScreen.position.set(-0.3, 0.69, 0.2);
        regScreen.rotation.x = -0.4;
        regScreen.castShadow = true;
        itemGroup.add(regScreen);

        // Header sign
        const signGeo = new THREE.BoxGeometry(1.2, 0.25, 0.08);
        const signMat = new THREE.MeshStandardMaterial({ color: isLight ? 0x1e293b : 0x051311, roughness: 0.8 });
        const signBoard = new THREE.Mesh(signGeo, signMat);
        signBoard.position.set(0, 1.7, -0.44);
        signBoard.castShadow = true;
        itemGroup.add(signBoard);

        const neonGeo = new THREE.BoxGeometry(1.0, 0.05, 0.1);
        const neonMat = new THREE.MeshBasicMaterial({ color: accentHex });
        const neonBar = new THREE.Mesh(neonGeo, neonMat);
        neonBar.position.set(0, 1.7, -0.38);
        itemGroup.add(neonBar);
      } else if (decor.type === 'conference') {
        const tableColor = deskWoodColor;
        const tableMat = new THREE.MeshStandardMaterial({ color: tableColor, roughness: 0.2, metalness: 0.1 });

        const topGeo = new THREE.BoxGeometry(1.5, 0.06, 0.9);
        const topMesh = new THREE.Mesh(topGeo, tableMat);
        topMesh.position.set(0, 0.65, 0);
        topMesh.castShadow = true;
        topMesh.receiveShadow = true;
        itemGroup.add(topMesh);

        const legGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.62, 8);
        const leg1 = new THREE.Mesh(legGeo, steelMat);
        leg1.position.set(-0.45, 0.31, 0);
        leg1.castShadow = true;
        itemGroup.add(leg1);

        const leg2 = new THREE.Mesh(legGeo, steelMat);
        leg2.position.set(0.45, 0.31, 0);
        leg2.castShadow = true;
        itemGroup.add(leg2);

        const chairSeatGeo = new THREE.BoxGeometry(0.28, 0.04, 0.28);
        const chairBackGeo = new THREE.BoxGeometry(0.28, 0.34, 0.04);
        const leatherMat = new THREE.MeshStandardMaterial({ color: isLight ? 0x0f766e : 0x0C2D29, roughness: 0.75 });

        const chairPositions = [
          { x: -0.6, z: 0, rotY: Math.PI / 2 },
          { x: 0.6, z: 0, rotY: -Math.PI / 2 },
          { x: 0, z: -0.4, rotY: 0 },
          { x: 0, z: 0.4, rotY: Math.PI },
        ];

        chairPositions.forEach((pos) => {
          const chairGroup = new THREE.Group();
          chairGroup.position.set(pos.x, 0, pos.z);
          chairGroup.rotation.y = pos.rotY;

          const sStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), steelMat);
          sStem.position.set(0, 0.175, 0);
          chairGroup.add(sStem);

          const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 8), steelMat);
          sBase.position.set(0, 0.015, 0);
          chairGroup.add(sBase);

          const seat = new THREE.Mesh(chairSeatGeo, leatherMat);
          seat.position.set(0, 0.36, 0);
          chairGroup.add(seat);

          const back = new THREE.Mesh(chairBackGeo, leatherMat);
          back.position.set(0, 0.52, -0.12);
          chairGroup.add(back);

          itemGroup.add(chairGroup);
        });

        itemGroup.name = `conference-desk-${decor.id}`;
        itemGroup.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.userData = {
              isDesk: true,
              label: '📝 Group Conference Desk • Click to open Personal Notes',
            };
          }
        });
      } else if (decor.type === 'cupboard') {
        // --- 3D Library Cupboard (Bookshelf Cabinet) ---
        const cupGroup = new THREE.Group();
        cupGroup.name = `cupboard-${decor.id}`;

        const woodColor = cupboardWoodColor;
        const woodMat = new THREE.MeshStandardMaterial({
          color: woodColor,
          roughness: 0.5,
          metalness: 0.1,
        });

        const bookMats = [
          new THREE.MeshStandardMaterial({ color: 0x00D2B4, roughness: 0.5 }),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 }),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }),
          new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.5 }),
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 }),
        ];

        const frameW = 1.35;
        const frameH = 1.85;
        const frameD = 0.52;
        const wallThick = 0.06;

        // Backboard
        const backGeo = new THREE.BoxGeometry(frameW, frameH, wallThick);
        const backMesh = new THREE.Mesh(backGeo, woodMat);
        backMesh.position.set(0, frameH / 2, -frameD / 2 + wallThick / 2);
        backMesh.castShadow = true;
        cupGroup.add(backMesh);

        // Sides
        const sideGeo = new THREE.BoxGeometry(wallThick, frameH, frameD);
        const leftSide = new THREE.Mesh(sideGeo, woodMat);
        leftSide.position.set(-frameW / 2 + wallThick / 2, frameH / 2, 0);
        leftSide.castShadow = true;
        cupGroup.add(leftSide);

        const rightSide = new THREE.Mesh(sideGeo, woodMat);
        rightSide.position.set(frameW / 2 - wallThick / 2, frameH / 2, 0);
        rightSide.castShadow = true;
        cupGroup.add(rightSide);

        // Top Crown and Base
        const topGeo = new THREE.BoxGeometry(frameW + 0.1, wallThick * 1.5, frameD + 0.08);
        const topMesh = new THREE.Mesh(topGeo, woodMat);
        topMesh.position.set(0, frameH + wallThick * 0.25, 0);
        topMesh.castShadow = true;
        cupGroup.add(topMesh);

        const baseGeo = new THREE.BoxGeometry(frameW + 0.05, 0.12, frameD + 0.04);
        const baseMesh = new THREE.Mesh(baseGeo, woodMat);
        baseMesh.position.set(0, 0.06, 0);
        baseMesh.castShadow = true;
        cupGroup.add(baseMesh);

        // 3 Shelves
        const shelfLevels = [0.48, 0.95, 1.42];
        const shelfGeo = new THREE.BoxGeometry(frameW - wallThick * 2, wallThick, frameD - 0.04);
        shelfLevels.forEach((sy) => {
          const shelf = new THREE.Mesh(shelfGeo, woodMat);
          shelf.position.set(0, sy, 0);
          shelf.castShadow = true;
          cupGroup.add(shelf);
        });

        // Books on Shelves
        const bookShelves = [
          { y: 0.12, height: 0.32 },
          { y: 0.54, height: 0.36 },
          { y: 1.01, height: 0.35 },
        ];

        bookShelves.forEach((bShelf, sIdx) => {
          const numBooks = 8 + (sIdx % 2) * 2;
          const bookSpacing = (frameW - wallThick * 2 - 0.1) / numBooks;
          for (let b = 0; b < numBooks; b++) {
            const bWidth = 0.045 + (b % 3) * 0.015;
            const bHeight = bShelf.height - 0.04 - (b % 4) * 0.02;
            const bDepth = frameD * 0.65 + (b % 2) * 0.05;
            const bookGeo = new THREE.BoxGeometry(bWidth, bHeight, bDepth);
            const bookMesh = new THREE.Mesh(bookGeo, bookMats[(b + sIdx * 3) % bookMats.length]);
            const bx = -frameW / 2 + wallThick + 0.06 + b * bookSpacing;
            bookMesh.position.set(bx, bShelf.y + bHeight / 2, 0.02);
            bookMesh.castShadow = true;
            cupGroup.add(bookMesh);
          }
        });

        // Top Shelf decorations: Brass Globe
        const globeStandMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 });
        const globeGeo = new THREE.SphereGeometry(0.11, 12, 12);
        const globeMat = new THREE.MeshStandardMaterial({ color: 0x00D2B4, roughness: 0.4 });
        const globe = new THREE.Mesh(globeGeo, globeMat);
        globe.position.set(-0.35, 1.62, 0);
        globe.castShadow = true;
        cupGroup.add(globe);

        const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.12), globeStandMat);
        standStem.position.set(-0.35, 1.5, 0);
        cupGroup.add(standStem);

        // Sign Header on Top: "TRACKS SHELF 📚"
        const signCanvas = document.createElement('canvas');
        signCanvas.width = 256;
        signCanvas.height = 64;
        const sCtx = signCanvas.getContext('2d')!;
        sCtx.fillStyle = isLight ? '#ffffff' : '#051311';
        sCtx.beginPath();
        sCtx.roundRect(4, 4, 248, 56, 8);
        sCtx.fill();
        sCtx.strokeStyle = isLight ? '#0D9488' : '#00D2B4';
        sCtx.lineWidth = 3;
        sCtx.stroke();
        sCtx.fillStyle = isLight ? '#0F766E' : '#00D2B4';
        sCtx.font = 'bold 18px monospace';
        sCtx.textAlign = 'center';
        sCtx.fillText('TRACKS SHELF 📚', 128, 38);

        const signTex = new THREE.CanvasTexture(signCanvas);
        const signMat = new THREE.MeshBasicMaterial({ map: signTex, transparent: true });
        const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), signMat);
        signMesh.position.set(0, frameH + 0.26, 0.05);
        cupGroup.add(signMesh);

        // Floating interactive click badge sprite
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 240;
        spriteCanvas.height = 60;
        const spCtx = spriteCanvas.getContext('2d')!;
        spCtx.fillStyle = isLight ? 'rgba(13, 148, 136, 0.96)' : 'rgba(0, 210, 180, 0.95)';
        spCtx.beginPath();
        spCtx.roundRect(4, 4, 232, 52, 26);
        spCtx.fill();
        spCtx.fillStyle = isLight ? '#ffffff' : '#051311';
        spCtx.font = 'bold 18px Inter, sans-serif';
        spCtx.textAlign = 'center';
        spCtx.fillText('📚 Browse Tracks', 120, 36);

        const badgeTex = new THREE.CanvasTexture(spriteCanvas);
        const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
        const badgeSprite = new THREE.Sprite(badgeMat);
        badgeSprite.position.set(0, frameH + 0.65, 0);
        badgeSprite.scale.set(1.4, 0.38, 1);
        cupGroup.add(badgeSprite);

        // Subtle glow point light
        const cupLight = new THREE.PointLight(0x00D2B4, 0.5, 3.5);
        cupLight.position.set(0, 1.2, 0.4);
        cupGroup.add(cupLight);

        // Tag all meshes with userData for click & hover detection
        cupGroup.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
            child.userData = {
              isLibraryCupboard: true,
              decorId: decor.id,
              label: '📚 Learning Tracks Shelf • Click to browse Tracks',
            };
          }
        });

        itemGroup.add(cupGroup);
      } else if (decor.type === 'teacher_desk') {
        // --- 3D Teacher's Table & Lecturer Podium ---
        const teachGroup = new THREE.Group();
        teachGroup.name = `teacher-desk-${decor.id}`;

        const deskWood = new THREE.MeshStandardMaterial({
          color: cupboardWoodColor,
          roughness: 0.35,
          metalness: 0.1,
        });
        const trimGold = new THREE.MeshStandardMaterial({
          color: 0xd4af37,
          metalness: 0.8,
          roughness: 0.2,
        });

        // Main Executive Desk Table
        const deskW = 1.8;
        const deskH = 0.72;
        const deskD = 0.9;

        // Desktop Top
        const topGeo = new THREE.BoxGeometry(deskW, 0.08, deskD);
        const topMesh = new THREE.Mesh(topGeo, deskWood);
        topMesh.position.set(0, deskH, 0);
        topMesh.castShadow = true;
        topMesh.receiveShadow = true;
        teachGroup.add(topMesh);

        // Left and Right Pedestals (Drawers)
        const pedGeo = new THREE.BoxGeometry(0.42, deskH - 0.08, deskD - 0.1);
        const leftPed = new THREE.Mesh(pedGeo, deskWood);
        leftPed.position.set(-deskW / 2 + 0.24, (deskH - 0.08) / 2, 0);
        leftPed.castShadow = true;
        teachGroup.add(leftPed);

        const rightPed = new THREE.Mesh(pedGeo, deskWood);
        rightPed.position.set(deskW / 2 - 0.24, (deskH - 0.08) / 2, 0);
        rightPed.castShadow = true;
        teachGroup.add(rightPed);

        // Modesty Panel
        const modGeo = new THREE.BoxGeometry(deskW - 0.5, deskH - 0.2, 0.04);
        const modMesh = new THREE.Mesh(modGeo, deskWood);
        modMesh.position.set(0, (deskH - 0.08) / 2, -deskD / 2 + 0.12);
        modMesh.castShadow = true;
        teachGroup.add(modMesh);

        // Lecturer Podium Rostrum beside desk
        const podW = 0.45;
        const podH = 1.15;
        const podD = 0.4;
        const podGeo = new THREE.BoxGeometry(podW, podH, podD);
        const podium = new THREE.Mesh(podGeo, deskWood);
        podium.position.set(-deskW / 2 - 0.35, podH / 2, 0);
        podium.castShadow = true;
        teachGroup.add(podium);

        // Slanted podium reading surface
        const slantGeo = new THREE.BoxGeometry(podW + 0.06, 0.04, podD + 0.06);
        const slant = new THREE.Mesh(slantGeo, deskWood);
        slant.position.set(-deskW / 2 - 0.35, podH + 0.02, 0);
        slant.rotation.x = 0.2;
        slant.castShadow = true;
        teachGroup.add(slant);

        // Teacher's Open Laptop
        const lapGroup = new THREE.Group();
        lapGroup.position.set(0.1, deskH + 0.04, 0.05);
        teachGroup.add(lapGroup);

        const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.2), steelMat);
        lapBase.castShadow = true;
        lapGroup.add(lapBase);

        const lapScreen = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.015), steelMat);
        lapScreen.position.set(0, 0.1, -0.1);
        lapScreen.rotation.x = 0.25;
        lapGroup.add(lapScreen);

        const displayMat = new THREE.MeshBasicMaterial({ color: 0x00D2B4 });
        const screenP = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.18), displayMat);
        screenP.position.set(0, 0.1, -0.09);
        screenP.rotation.x = 0.25;
        lapGroup.add(screenP);

        // Desk Lamp with warm glow
        const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 12), trimGold);
        lampBase.position.set(deskW / 2 - 0.2, deskH + 0.05, -0.2);
        teachGroup.add(lampBase);

        const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.35), trimGold);
        lampStem.position.set(deskW / 2 - 0.2, deskH + 0.2, -0.2);
        teachGroup.add(lampStem);

        const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 12), trimGold);
        lampShade.position.set(deskW / 2 - 0.2, deskH + 0.35, -0.14);
        lampShade.rotation.x = 0.5;
        teachGroup.add(lampShade);

        const warmLight = new THREE.PointLight(0xffeedd, 0.9, 3);
        warmLight.position.set(deskW / 2 - 0.2, deskH + 0.3, -0.12);
        teachGroup.add(warmLight);

        // Stacks of graded exam papers
        const paperGeo = new THREE.BoxGeometry(0.24, 0.04, 0.3);
        const paperMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.9 });
        const paperStack = new THREE.Mesh(paperGeo, paperMat);
        paperStack.position.set(-0.35, deskH + 0.06, 0.05);
        paperStack.rotation.y = 0.15;
        paperStack.castShadow = true;
        teachGroup.add(paperStack);

        // Executive Professor Chair
        const chairGroup = new THREE.Group();
        chairGroup.position.set(0, 0, -0.45);
        chairGroup.rotation.y = Math.PI; // facing forward
        teachGroup.add(chairGroup);

        const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), deskWood);
        cSeat.position.set(0, 0.38, 0);
        chairGroup.add(cSeat);

        const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 0.06), deskWood);
        cBack.position.set(0, 0.7, -0.22);
        chairGroup.add(cBack);

        const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36), steelMat);
        cStem.position.set(0, 0.18, 0);
        chairGroup.add(cStem);

        // Floating interactive click badge sprite
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 240;
        spriteCanvas.height = 60;
        const spCtx = spriteCanvas.getContext('2d')!;
        spCtx.fillStyle = 'rgba(245, 158, 11, 0.95)'; // Amber
        spCtx.beginPath();
        spCtx.roundRect(4, 4, 232, 52, 26);
        spCtx.fill();
        spCtx.fillStyle = '#051311';
        spCtx.font = 'bold 18px Inter, sans-serif';
        spCtx.textAlign = 'center';
        spCtx.fillText("👨‍🏫 Click for AI Quiz", 120, 36);

        const badgeTex = new THREE.CanvasTexture(spriteCanvas);
        const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
        const badgeSprite = new THREE.Sprite(badgeMat);
        badgeSprite.position.set(0, deskH + 0.85, 0);
        badgeSprite.scale.set(1.4, 0.38, 1);
        teachGroup.add(badgeSprite);

        teachGroup.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
            child.userData = {
              isTeacherDesk: true,
              decorId: decor.id,
              label: "👨‍🏫 Teacher's Table • Click to start AI Quiz",
            };
          }
        });

        itemGroup.add(teachGroup);
      } else if (decor.type === 'trophy_case') {
        // --- 3D Glass Honor Trophy Cabinet (7-Day Sprint Master Reward) ---
        const caseGroup = new THREE.Group();
        caseGroup.name = `trophy-case-${decor.id}`;

        const mahoganyMat = new THREE.MeshStandardMaterial({
          color: 0x2c1308,
          roughness: 0.35,
          metalness: 0.15,
        });
        const brassMat = new THREE.MeshStandardMaterial({
          color: 0xd4af37,
          metalness: 0.85,
          roughness: 0.2,
        });
        const glassMat = new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.32,
          roughness: 0.05,
          metalness: 0.1,
        });
        const shelfGlassMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.45,
          roughness: 0.1,
        });

        const cW = 1.2;
        const cH = 1.9;
        const cD = 0.5;

        // Base pedestal
        const baseGeo = new THREE.BoxGeometry(cW + 0.08, 0.18, cD + 0.08);
        const baseMesh = new THREE.Mesh(baseGeo, mahoganyMat);
        baseMesh.position.set(0, 0.09, 0);
        baseMesh.castShadow = true;
        caseGroup.add(baseMesh);

        // Top Crown
        const topGeo = new THREE.BoxGeometry(cW + 0.1, 0.14, cD + 0.1);
        const topMesh = new THREE.Mesh(topGeo, mahoganyMat);
        topMesh.position.set(0, cH + 0.07, 0);
        topMesh.castShadow = true;
        caseGroup.add(topMesh);

        // Brass corner pillars
        const pillarGeo = new THREE.CylinderGeometry(0.022, 0.022, cH - 0.18, 12);
        const pillarOffsets = [
          [-cW / 2 + 0.03, -cD / 2 + 0.03],
          [cW / 2 - 0.03, -cD / 2 + 0.03],
          [-cW / 2 + 0.03, cD / 2 - 0.03],
          [cW / 2 - 0.03, cD / 2 - 0.03],
        ];
        pillarOffsets.forEach(([px, pz]) => {
          const pil = new THREE.Mesh(pillarGeo, brassMat);
          pil.position.set(px, (cH + 0.18) / 2, pz);
          pil.castShadow = true;
          caseGroup.add(pil);
        });

        // Glass Enclosure Panes
        const backGlass = new THREE.Mesh(new THREE.BoxGeometry(cW - 0.04, cH - 0.22, 0.02), mahoganyMat);
        backGlass.position.set(0, (cH + 0.18) / 2, -cD / 2 + 0.02);
        caseGroup.add(backGlass);

        const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(cW - 0.04, cH - 0.22, 0.015), glassMat);
        frontGlass.position.set(0, (cH + 0.18) / 2, cD / 2 - 0.02);
        caseGroup.add(frontGlass);

        const sideGlassGeo = new THREE.BoxGeometry(0.015, cH - 0.22, cD - 0.06);
        const leftGlass = new THREE.Mesh(sideGlassGeo, glassMat);
        leftGlass.position.set(-cW / 2 + 0.02, (cH + 0.18) / 2, 0);
        caseGroup.add(leftGlass);

        const rightGlass = new THREE.Mesh(sideGlassGeo, glassMat);
        rightGlass.position.set(cW / 2 - 0.02, (cH + 0.18) / 2, 0);
        caseGroup.add(rightGlass);

        // 2 Interior Floating Glass Shelves
        const shelfGeo = new THREE.BoxGeometry(cW - 0.08, 0.025, cD - 0.08);
        const shelf1 = new THREE.Mesh(shelfGeo, shelfGlassMat);
        shelf1.position.set(0, 0.75, 0);
        caseGroup.add(shelf1);

        const shelf2 = new THREE.Mesh(shelfGeo, shelfGlassMat);
        shelf2.position.set(0, 1.32, 0);
        caseGroup.add(shelf2);

        // Gold Championship Cup on Top Shelf
        const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.05, 16), brassMat);
        cupBase.position.set(-0.25, 1.36, 0);
        caseGroup.add(cupBase);

        const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 12), brassMat);
        cupStem.position.set(-0.25, 1.425, 0);
        caseGroup.add(cupStem);

        const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.04, 0.18, 16, 1, true), brassMat);
        cupBowl.position.set(-0.25, 1.55, 0);
        caseGroup.add(cupBowl);

        // Handles for gold cup
        const handleGeo = new THREE.TorusGeometry(0.06, 0.012, 8, 16);
        const leftHandle = new THREE.Mesh(handleGeo, brassMat);
        leftHandle.position.set(-0.36, 1.55, 0);
        leftHandle.rotation.y = Math.PI / 2;
        caseGroup.add(leftHandle);

        const rightHandle = new THREE.Mesh(handleGeo, brassMat);
        rightHandle.position.set(-0.14, 1.55, 0);
        rightHandle.rotation.y = Math.PI / 2;
        caseGroup.add(rightHandle);

        // Silver Honors Chalice
        const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 });
        const silBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.03, 0.16, 16), silverMat);
        silBowl.position.set(0.25, 1.46, 0);
        caseGroup.add(silBowl);

        // Bottom Shelf: Bronze Medallion on Stand & Academic Scroll
        const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xcd7f32, metalness: 0.8, roughness: 0.25 });
        const medal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.015, 24), bronzeMat);
        medal.position.set(-0.22, 0.86, 0);
        medal.rotation.x = 0.4;
        caseGroup.add(medal);

        const scrollMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 0.28, 16),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.7 })
        );
        scrollMesh.rotation.z = Math.PI / 2;
        scrollMesh.position.set(0.2, 0.8, 0);
        caseGroup.add(scrollMesh);

        // Interior Golden Spotlight
        const trophyLight = new THREE.PointLight(0xf59e0b, 0.75, 2.8);
        trophyLight.position.set(0, 1.8, 0.1);
        caseGroup.add(trophyLight);

        // Floating interactive badge sprite
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 250;
        spriteCanvas.height = 64;
        const spCtx = spriteCanvas.getContext('2d')!;
        spCtx.fillStyle = 'rgba(217, 119, 6, 0.95)';
        spCtx.beginPath();
        spCtx.roundRect(4, 4, 242, 56, 28);
        spCtx.fill();
        spCtx.fillStyle = '#ffffff';
        spCtx.font = 'bold 18px Inter, sans-serif';
        spCtx.textAlign = 'center';
        spCtx.fillText('🏆 7-Day Sprint Trophy', 125, 38);

        const badgeTex = new THREE.CanvasTexture(spriteCanvas);
        const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
        const badgeSprite = new THREE.Sprite(badgeMat);
        badgeSprite.position.set(0, cH + 0.65, 0);
        badgeSprite.scale.set(1.45, 0.38, 1);
        caseGroup.add(badgeSprite);

        caseGroup.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
            child.userData = {
              isTrophyCase: true,
              decorId: decor.id,
              label: '🏆 Glass Honor Trophy Cabinet • 7-Day Sprint Master (Click to view Milestones & Streaks)',
            };
          }
        });

        itemGroup.add(caseGroup);
      } else if (decor.type === 'server_rack') {
        // --- 3D RGB Cyber Server Rack (30-Day Monthly Vanguard Reward) ---
        const serverGroup = new THREE.Group();
        serverGroup.name = `server-rack-${decor.id}`;

        const chassisMat = new THREE.MeshStandardMaterial({
          color: 0x09090b,
          metalness: 0.85,
          roughness: 0.35,
        });
        const bladeMat = new THREE.MeshStandardMaterial({
          color: 0x18181b,
          metalness: 0.9,
          roughness: 0.25,
        });
        const cyberCyanMat = new THREE.MeshBasicMaterial({ color: 0x00D2B4 });

        const rW = 0.9;
        const rH = 1.95;
        const rD = 0.75;

        // Outer Rack Cabinet
        const rackGeo = new THREE.BoxGeometry(rW, rH, rD);
        const rackMesh = new THREE.Mesh(rackGeo, chassisMat);
        rackMesh.position.set(0, rH / 2, 0);
        rackMesh.castShadow = true;
        serverGroup.add(rackMesh);

        // Rack Blade Server Bays (6 stacked blades)
        const bladeHeight = 0.22;
        for (let b = 0; b < 6; b++) {
          const by = 0.25 + b * (bladeHeight + 0.05);
          const bladeGeo = new THREE.BoxGeometry(rW - 0.12, bladeHeight, 0.08);
          const blade = new THREE.Mesh(bladeGeo, bladeMat);
          blade.position.set(0, by, rD / 2 + 0.02);
          serverGroup.add(blade);

          // Front handle pulls
          const handleGeo = new THREE.BoxGeometry(0.04, bladeHeight - 0.06, 0.025);
          const hL = new THREE.Mesh(handleGeo, chassisMat);
          hL.position.set(-rW / 2 + 0.1, by, rD / 2 + 0.06);
          serverGroup.add(hL);

          const hR = new THREE.Mesh(handleGeo, chassisMat);
          hR.position.set(rW / 2 - 0.1, by, rD / 2 + 0.06);
          serverGroup.add(hR);

          // Blinking LED status lights
          for (let l = 0; l < 4; l++) {
            const ledColor = l === 0 ? 0x10b981 : l === 1 ? 0x00D2B4 : l === 2 ? 0xf59e0b : 0x38bdf8;
            const led = new THREE.Mesh(
              new THREE.CircleGeometry(0.014, 8),
              new THREE.MeshBasicMaterial({ color: ledColor, transparent: true, opacity: 0.9 })
            );
            led.position.set(-rW / 2 + 0.2 + l * 0.06, by, rD / 2 + 0.065);
            led.userData = { isServerLed: true, ledSeed: b * 4 + l };
            serverGroup.add(led);
          }
        }

        // Cyber Edge Light Pipes (Left and Right glowing vertical bars)
        const pipeGeo = new THREE.CylinderGeometry(0.015, 0.015, rH - 0.2, 8);
        const pipeL = new THREE.Mesh(pipeGeo, cyberCyanMat);
        pipeL.position.set(-rW / 2 + 0.02, rH / 2, rD / 2 + 0.01);
        serverGroup.add(pipeL);

        const pipeR = new THREE.Mesh(pipeGeo, cyberCyanMat);
        pipeR.position.set(rW / 2 - 0.02, rH / 2, rD / 2 + 0.01);
        serverGroup.add(pipeR);

        // Cyber Server Glow Light
        const rackLight = new THREE.PointLight(0x00D2B4, 0.8, 3.2);
        rackLight.position.set(0, 1.2, rD / 2 + 0.3);
        serverGroup.add(rackLight);

        // Floating interactive badge sprite
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 250;
        spriteCanvas.height = 64;
        const spCtx = spriteCanvas.getContext('2d')!;
        spCtx.fillStyle = 'rgba(0, 210, 180, 0.95)';
        spCtx.beginPath();
        spCtx.roundRect(4, 4, 242, 56, 28);
        spCtx.fill();
        spCtx.fillStyle = '#051311';
        spCtx.font = 'bold 18px Inter, sans-serif';
        spCtx.textAlign = 'center';
        spCtx.fillText('🖥️ 30-Day Server Tower', 125, 38);

        const badgeTex = new THREE.CanvasTexture(spriteCanvas);
        const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
        const badgeSprite = new THREE.Sprite(badgeMat);
        badgeSprite.position.set(0, rH + 0.65, 0);
        badgeSprite.scale.set(1.45, 0.38, 1);
        serverGroup.add(badgeSprite);

        serverGroup.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
            child.userData = {
              ...child.userData,
              isServerRack: true,
              decorId: decor.id,
              label: '🖥️ RGB Cyber Server Rack • 30-Day Monthly Vanguard (Click to view Milestones & Streaks)',
            };
          }
        });

        itemGroup.add(serverGroup);
      } else if (decor.type === 'hologram_pod') {
        // --- 3D AI Hologram Mentor Pod (Curriculum Mastery Reward) ---
        const podGroup = new THREE.Group();
        podGroup.name = `hologram-pod-${decor.id}`;

        const baseMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.9,
          roughness: 0.2,
        });
        const cyberMat = new THREE.MeshBasicMaterial({ color: 0x00D2B4 });

        // Hexagonal Metallic Base Platform
        const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 0.18, 6), baseMat);
        baseMesh.position.set(0, 0.09, 0);
        baseMesh.castShadow = true;
        podGroup.add(baseMesh);

        // Circular Neon Emitter Ring
        const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.025, 12, 32), cyberMat);
        ringMesh.position.set(0, 0.19, 0);
        ringMesh.rotation.x = Math.PI / 2;
        podGroup.add(ringMesh);

        // Cylindrical Holographic Energy Projection Column
        const beamGeo = new THREE.CylinderGeometry(0.38, 0.52, 1.4, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0x00D2B4,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
        });
        const beamMesh = new THREE.Mesh(beamGeo, beamMat);
        beamMesh.position.set(0, 0.9, 0);
        podGroup.add(beamMesh);

        // Hovering Rotating Multifaceted Hologram Crystal Core
        const crystalGroup = new THREE.Group();
        crystalGroup.position.set(0, 1.05, 0);

        const crystalCore = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            roughness: 0.1,
            metalness: 0.2,
            transparent: true,
            opacity: 0.85,
            emissive: 0x00D2B4,
            emissiveIntensity: 0.5,
          })
        );
        crystalGroup.add(crystalCore);

        // Outer rotating wireframe prism cage
        const wireframeCage = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.28, 0),
          new THREE.MeshBasicMaterial({
            color: 0x00D2B4,
            wireframe: true,
          })
        );
        crystalGroup.add(wireframeCage);
        crystalGroup.userData = { isHologramRotating: true };
        podGroup.add(crystalGroup);

        // Light Emitter
        const holoLight = new THREE.PointLight(0x00D2B4, 1.0, 3.5);
        holoLight.position.set(0, 1.1, 0);
        podGroup.add(holoLight);

        // Floating interactive badge sprite
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 250;
        spriteCanvas.height = 64;
        const spCtx = spriteCanvas.getContext('2d')!;
        spCtx.fillStyle = 'rgba(6, 182, 212, 0.95)';
        spCtx.beginPath();
        spCtx.roundRect(4, 4, 242, 56, 28);
        spCtx.fill();
        spCtx.fillStyle = '#051311';
        spCtx.font = 'bold 18px Inter, sans-serif';
        spCtx.textAlign = 'center';
        spCtx.fillText('💠 AI Hologram Mentor', 125, 38);

        const badgeTex = new THREE.CanvasTexture(spriteCanvas);
        const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
        const badgeSprite = new THREE.Sprite(badgeMat);
        badgeSprite.position.set(0, 2.1, 0);
        badgeSprite.scale.set(1.45, 0.38, 1);
        podGroup.add(badgeSprite);

        podGroup.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite || child instanceof THREE.Group) {
            child.userData = {
              ...child.userData,
              isHologramPod: true,
              decorId: decor.id,
              label: '💠 AI Hologram Mentor Pod • Curriculum Graduate (Click to start AI Curriculum Quiz)',
            };
          }
        });

        itemGroup.add(podGroup);
      } else if (decor.type === 'bonsai') {
        // --- 3D Zen Bonsai Study Display (3-Day Daily Focus Habit Reward) ---
        const bonsaiGroup = new THREE.Group();
        bonsaiGroup.name = `bonsai-${decor.id}`;

        const standWoodMat = new THREE.MeshStandardMaterial({
          color: 0x1c1917,
          roughness: 0.4,
          metalness: 0.1,
        });
        const potMat = new THREE.MeshStandardMaterial({
          color: 0x0f766e,
          roughness: 0.25,
          metalness: 0.2,
        });
        const trunkMat = new THREE.MeshStandardMaterial({
          color: 0x3e2723,
          roughness: 0.85,
        });
        const foliageMatDark = new THREE.MeshStandardMaterial({
          color: 0x166534,
          roughness: 0.8,
        });
        const foliageMatBright = new THREE.MeshStandardMaterial({
          color: 0x22c55e,
          roughness: 0.75,
        });

        const sW = 0.65;
        const sH = 0.65;
        const sD = 0.5;

        // Pedestal Table Top
        const pTop = new THREE.Mesh(new THREE.BoxGeometry(sW, 0.05, sD), standWoodMat);
        pTop.position.set(0, sH, 0);
        pTop.castShadow = true;
        bonsaiGroup.add(pTop);

        // 4 Slender Legs
        const legGeo = new THREE.CylinderGeometry(0.02, 0.015, sH, 8);
        const legOffsets = [
          [-sW / 2 + 0.05, -sD / 2 + 0.05],
          [sW / 2 - 0.05, -sD / 2 + 0.05],
          [-sW / 2 + 0.05, sD / 2 - 0.05],
          [sW / 2 - 0.05, sD / 2 - 0.05],
        ];
        legOffsets.forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(legGeo, standWoodMat);
          leg.position.set(lx, sH / 2, lz);
          leg.castShadow = true;
          bonsaiGroup.add(leg);
        });

        // Glazed Ceramic Planter Tray
        const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.1, 16), potMat);
        potMesh.position.set(0, sH + 0.07, 0);
        potMesh.castShadow = true;
        bonsaiGroup.add(potMesh);

        // Emerald Moss Mound
        const mossMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.21, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 })
        );
        mossMesh.scale.set(1, 0.25, 1);
        mossMesh.position.set(0, sH + 0.12, 0);
        bonsaiGroup.add(mossMesh);

        // Twisted Tree Trunk
        const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.22, 8), trunkMat);
        t1.position.set(0, sH + 0.22, 0);
        t1.rotation.z = -0.25;
        t1.castShadow = true;
        bonsaiGroup.add(t1);

        const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.18, 8), trunkMat);
        t2.position.set(0.06, sH + 0.36, 0);
        t2.rotation.z = 0.3;
        t2.castShadow = true;
        bonsaiGroup.add(t2);

        // Cloud-like Foliage Spheres
        const fol1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), foliageMatDark);
        fol1.scale.set(1.4, 0.7, 1.2);
        fol1.position.set(0.16, sH + 0.44, 0.02);
        fol1.castShadow = true;
        bonsaiGroup.add(fol1);

        const fol2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), foliageMatBright);
        fol2.scale.set(1.3, 0.65, 1.1);
        fol2.position.set(-0.08, sH + 0.38, -0.04);
        fol2.castShadow = true;
        bonsaiGroup.add(fol2);

        const fol3 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), foliageMatDark);
        fol3.scale.set(1.2, 0.6, 1.0);
        fol3.position.set(0.04, sH + 0.54, 0.02);
        fol3.castShadow = true;
        bonsaiGroup.add(fol3);

        // Zen River Pebble Accent
        const pebble = new THREE.Mesh(
          new THREE.SphereGeometry(0.035, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 })
        );
        pebble.scale.set(1.4, 0.6, 1.0);
        pebble.position.set(-0.1, sH + 0.13, 0.06);
        bonsaiGroup.add(pebble);

        // Floating interactive badge sprite
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 250;
        spriteCanvas.height = 64;
        const spCtx = spriteCanvas.getContext('2d')!;
        spCtx.fillStyle = 'rgba(34, 197, 94, 0.95)';
        spCtx.beginPath();
        spCtx.roundRect(4, 4, 242, 56, 28);
        spCtx.fill();
        spCtx.fillStyle = '#051311';
        spCtx.font = 'bold 18px Inter, sans-serif';
        spCtx.textAlign = 'center';
        spCtx.fillText('🪴 3-Day Focus Bonsai', 125, 38);

        const badgeTex = new THREE.CanvasTexture(spriteCanvas);
        const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
        const badgeSprite = new THREE.Sprite(badgeMat);
        badgeSprite.position.set(0, sH + 0.85, 0);
        badgeSprite.scale.set(1.45, 0.38, 1);
        bonsaiGroup.add(badgeSprite);

        bonsaiGroup.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
            child.userData = {
              isBonsai: true,
              decorId: decor.id,
              label: '🪴 Zen Bonsai Study Focus • 3-Day Focus Habit (Click to view Milestones & Streaks)',
            };
          }
        });

        itemGroup.add(bonsaiGroup);
      }
    });

    // --- 5. Assemble Classroom Architecture: Front Board, Wall, Clock ---
    const frontWallZ = (0 - center) * spacing - 1.25;
    const classroomWallMat = new THREE.MeshStandardMaterial({
      color: wallColor,
      roughness: 0.9,
    });

    // Front Wall
    const frontWallGeo = new THREE.BoxGeometry(totalSize + 6, 5.0, 0.2);
    const frontWallMesh = new THREE.Mesh(frontWallGeo, classroomWallMat);
    frontWallMesh.position.set(0, 2.5, frontWallZ);
    frontWallMesh.receiveShadow = true;
    studyHallGroup.add(frontWallMesh);

    // Large Classroom Board (Whiteboard in Light Mode, Chalkboard in Dark Mode)
    const boardW = Math.min(9.5, totalSize * 0.72);
    const boardH = 2.4;
    const boardFrameMat = new THREE.MeshStandardMaterial({
      color: frameWoodColor,
      roughness: 0.5,
    });
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(boardW + 0.16, boardH + 0.16, 0.08),
      boardFrameMat
    );
    boardFrame.position.set(0, 2.1, frontWallZ + 0.1);
    boardFrame.castShadow = true;
    boardFrame.userData = {
      isTeacherOrBoard: true,
      label: isLight
        ? "👨‍🏫 Whiteboard • Click to start AI Quiz"
        : "👨‍🏫 Blackboard • Click to start AI Quiz",
    };
    studyHallGroup.add(boardFrame);

    // Board Canvas Texture with distributed systems diagrams & math
    const boardCanvas = document.createElement('canvas');
    boardCanvas.width = 1024;
    boardCanvas.height = 512;
    const bCtx = boardCanvas.getContext('2d')!;

    bCtx.fillStyle = isLight ? '#ffffff' : '#0f241d';
    bCtx.fillRect(0, 0, 1024, 512);

    bCtx.fillStyle = isLight ? 'rgba(13, 148, 136, 0.04)' : 'rgba(255, 255, 255, 0.04)';
    bCtx.fillRect(20, 20, 984, 472);

    // Header Title
    bCtx.fillStyle = isLight ? '#0f172a' : '#ffffff';
    bCtx.font = 'bold 30px "Courier New", monospace';
    bCtx.fillText('CLASSROOM 401: DISTRIBUTED SYSTEMS & CONSENSUS', 40, 56);

    bCtx.fillStyle = isLight ? '#0d9488' : '#00D2B4';
    bCtx.font = '20px "Courier New", monospace';
    bCtx.fillText('Prof. Dr. Evelyn Vance • Raft Leader Election & Quorum Replication', 40, 92);

    // Divider line
    bCtx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.2)' : 'rgba(255, 255, 255, 0.3)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(40, 108);
    bCtx.lineTo(980, 108);
    bCtx.stroke();

    // Diagram 1: State Machine Box Follower -> Candidate -> Leader
    bCtx.fillStyle = isLight ? '#0284c7' : '#38bdf8';
    bCtx.font = 'bold 18px "Courier New", monospace';
    bCtx.fillText('1. RAFT FINITE STATE MACHINE:', 50, 145);

    bCtx.strokeStyle = isLight ? '#0d9488' : '#00D2B4';
    bCtx.lineWidth = 2.5;
    // Follower
    bCtx.strokeRect(60, 165, 150, 60);
    bCtx.fillStyle = isLight ? '#0f172a' : '#ffffff';
    bCtx.font = 'bold 16px sans-serif';
    bCtx.fillText('FOLLOWER', 95, 202);

    // Arrow 1
    bCtx.strokeStyle = isLight ? '#d97706' : '#f59e0b';
    bCtx.beginPath();
    bCtx.moveTo(210, 195);
    bCtx.lineTo(310, 195);
    bCtx.stroke();
    bCtx.fillStyle = isLight ? '#b45309' : '#f59e0b';
    bCtx.font = '12px monospace';
    bCtx.fillText('Election Timeout', 215, 185);

    // Candidate
    bCtx.strokeStyle = isLight ? '#d97706' : '#f59e0b';
    bCtx.strokeRect(310, 165, 160, 60);
    bCtx.fillStyle = isLight ? '#0f172a' : '#ffffff';
    bCtx.font = 'bold 16px sans-serif';
    bCtx.fillText('CANDIDATE', 345, 202);

    // Arrow 2
    bCtx.strokeStyle = isLight ? '#0d9488' : '#00D2B4';
    bCtx.beginPath();
    bCtx.moveTo(470, 195);
    bCtx.lineTo(580, 195);
    bCtx.stroke();
    bCtx.fillStyle = isLight ? '#0f766e' : '#00D2B4';
    bCtx.font = '12px monospace';
    bCtx.fillText('Votes >= ⌊N/2⌋+1', 475, 185);

    // Leader
    bCtx.strokeStyle = isLight ? '#0d9488' : '#00D2B4';
    bCtx.strokeRect(580, 165, 150, 60);
    bCtx.fillStyle = isLight ? '#0f172a' : '#ffffff';
    bCtx.font = 'bold 16px sans-serif';
    bCtx.fillText('LEADER 👑', 612, 202);

    // Math & Formulas
    bCtx.fillStyle = isLight ? '#334155' : '#fef08a';
    bCtx.font = '19px "Courier New", monospace';
    bCtx.fillText('• Quorum Majority Formula: Q = ⌊N/2⌋ + 1 (tolerates f < N/2 faults)', 50, 275);
    bCtx.fillText('• Log Replication Invariant: Matching Index & Term => Identical Prefix', 50, 310);
    bCtx.fillText('• Heartbeat: AppendEntriesRPC(term, leaderId, prevLogIndex, entries[])', 50, 345);

    // Bottom interactive call to action
    bCtx.fillStyle = isLight ? '#0d9488' : '#00D2B4';
    bCtx.font = 'bold 22px "Courier New", monospace';
    bCtx.fillText(
      isLight
        ? '👉 CLICK WHITEBOARD OR TEACHER DESK TO START AI CURRICULUM QUIZ'
        : '👉 CLICK BLACKBOARD OR TEACHER DESK TO START AI CURRICULUM QUIZ',
      50,
      435
    );

    const boardTex = new THREE.CanvasTexture(boardCanvas);
    const boardMat = new THREE.MeshBasicMaterial({ map: boardTex });
    const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), boardMat);
    boardMesh.position.set(0, 2.1, frontWallZ + 0.15);
    boardMesh.userData = {
      isTeacherOrBoard: true,
      label: isLight
        ? "👨‍🏫 Whiteboard • Click to start AI Quiz"
        : "👨‍🏫 Blackboard • Click to start AI Quiz",
    };
    studyHallGroup.add(boardMesh);

    // Chalk / Marker tray at bottom of board
    const trayGeo = new THREE.BoxGeometry(boardW, 0.05, 0.14);
    const trayMat = new THREE.MeshStandardMaterial({
      color: isLight ? 0x94a3b8 : 0xd4af37,
      metalness: 0.5,
    });
    const trayMesh = new THREE.Mesh(trayGeo, trayMat);
    trayMesh.position.set(0, 2.1 - boardH / 2, frontWallZ + 0.16);
    studyHallGroup.add(trayMesh);

    // Eraser and markers / chalk sticks
    const eraserGeo = new THREE.BoxGeometry(0.18, 0.04, 0.07);
    const eraserMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 });
    const eraser = new THREE.Mesh(eraserGeo, eraserMat);
    eraser.position.set(0.3, 2.1 - boardH / 2 + 0.03, frontWallZ + 0.16);
    studyHallGroup.add(eraser);

    for (let c = 0; c < 3; c++) {
      const chalkGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.08);
      const chalkMat = new THREE.MeshBasicMaterial({ color: c === 0 ? 0xffffff : c === 1 ? accentHex : 0xfef08a });
      const chalk = new THREE.Mesh(chalkGeo, chalkMat);
      chalk.rotation.z = Math.PI / 2;
      chalk.position.set(-0.2 + c * 0.06, 2.1 - boardH / 2 + 0.02, frontWallZ + 0.16);
      studyHallGroup.add(chalk);
    }

    // Classroom Wall Clock above board
    const clockGroup = new THREE.Group();
    clockGroup.position.set(0, 3.8, frontWallZ + 0.12);
    studyHallGroup.add(clockGroup);

    const clockRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: clockRimColor, metalness: 0.8 })
    );
    clockRim.rotation.x = Math.PI / 2;
    clockGroup.add(clockRim);

    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    clockFace.position.set(0, 0, 0.025);
    clockGroup.add(clockFace);

    // Clock hour ticks
    for (let h = 0; h < 12; h++) {
      const angle = (h * Math.PI) / 6;
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.05, 0.005),
        new THREE.MeshBasicMaterial({ color: 0x111827 })
      );
      tick.position.set(Math.sin(angle) * 0.26, Math.cos(angle) * 0.26, 0.03);
      tick.rotation.z = -angle;
      clockGroup.add(tick);
    }

    // Hands
    const hourHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.16, 0.005),
      new THREE.MeshBasicMaterial({ color: 0x111827 })
    );
    hourHand.position.set(0.04, 0.04, 0.032);
    hourHand.rotation.z = -0.8;
    clockGroup.add(hourHand);

    const minHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.22, 0.005),
      new THREE.MeshBasicMaterial({ color: 0x111827 })
    );
    minHand.position.set(-0.03, 0.08, 0.033);
    minHand.rotation.z = 0.4;
    clockGroup.add(minHand);

    const secHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.25, 0.005),
      new THREE.MeshBasicMaterial({ color: 0x00D2B4 })
    );
    secHand.name = 'classroom-clock-second-hand';
    secHand.position.set(0, 0.08, 0.034);
    clockGroup.add(secHand);

    // 6. Assemble 3D Scholar Human Avatars
    scholars.forEach((sc) => {
      const feat = getHumanFeatures(sc.id, sc.name);

      const scholarGroup = new THREE.Group();
      scholarGroup.name = `scholar-${sc.id}`;
      scholarGroup.userData = {
        isScholar: true,
        scholarId: sc.id,
      };

      const x = sc.gridPosition.x;
      const z = sc.gridPosition.z;
      scholarGroup.position.set((x - center) * spacing, 0, (z - center) * spacing);
      studyHallGroup.add(scholarGroup);

      // Legs
      const legMat = new THREE.MeshStandardMaterial({ color: feat.trouserColor, roughness: 0.8 });
      const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), legMat);
      leftLeg.name = 'left-leg';
      leftLeg.position.set(-0.065, 0.14, 0);
      leftLeg.castShadow = true;
      scholarGroup.add(leftLeg);

      const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), legMat);
      rightLeg.name = 'right-leg';
      rightLeg.position.set(0.065, 0.14, 0);
      rightLeg.castShadow = true;
      scholarGroup.add(rightLeg);

      const skinMat = new THREE.MeshStandardMaterial({ color: feat.skin, roughness: 0.65 });
      const clothesMat = new THREE.MeshStandardMaterial({ color: feat.clothesColor, roughness: 0.5 });

      // Torso
      const torso = new THREE.Group();
      torso.name = 'torso';
      torso.position.set(0, 0.45, 0);
      scholarGroup.add(torso);

      const isFemale = sc.gender === 'female';
      if (isFemale) {
        const mainGeo = new THREE.CylinderGeometry(0.14, 0.08, 0.32, 24);
        const mainTorsoMesh = new THREE.Mesh(mainGeo, clothesMat);
        mainTorsoMesh.castShadow = true;
        torso.add(mainTorsoMesh);

        const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), clothesMat);
        topCap.position.y = 0.16;
        torso.add(topCap);

        const bottomCap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), clothesMat);
        bottomCap.position.y = -0.16;
        torso.add(bottomCap);
      } else {
        const mainGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.28, 24);
        const mainTorsoMesh = new THREE.Mesh(mainGeo, clothesMat);
        mainTorsoMesh.castShadow = true;
        torso.add(mainTorsoMesh);

        const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), clothesMat);
        topCap.position.y = 0.14;
        torso.add(topCap);

        const bottomCap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), clothesMat);
        bottomCap.position.y = -0.14;
        torso.add(bottomCap);
      }

      // Collar & Tie
      const collarGeo = new THREE.BoxGeometry(0.11, 0.08, 0.015);
      const collarMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.position.set(0, 0.14, 0.08);
      torso.add(collar);

      const tieGeo = new THREE.BoxGeometry(0.026, 0.14, 0.005);
      const tieMat = new THREE.MeshStandardMaterial({ color: 0x00D2B4 }); // emerald tie
      const tie = new THREE.Mesh(tieGeo, tieMat);
      tie.position.set(0, 0.07, 0.09);
      torso.add(tie);

      // Arms
      const leftArm = new THREE.Group();
      leftArm.name = 'left-arm';
      leftArm.position.set(-0.18, 0.48, 0);
      leftArm.rotation.z = 0.1;
      scholarGroup.add(leftArm);

      const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.22, 12), clothesMat);
      leftSleeve.position.set(0, -0.11, 0);
      leftArm.add(leftSleeve);

      const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 16), skinMat);
      leftHand.position.set(0, -0.22, 0);
      leftArm.add(leftHand);

      const rightArm = new THREE.Group();
      rightArm.name = 'right-arm';
      rightArm.position.set(0.18, 0.48, 0);
      rightArm.rotation.z = -0.1;
      scholarGroup.add(rightArm);

      const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.22, 12), clothesMat);
      rightSleeve.position.set(0, -0.11, 0);
      rightArm.add(rightSleeve);

      const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 16), skinMat);
      rightHand.position.set(0, -0.22, 0);
      rightArm.add(rightHand);

      // Neck & Head
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 10), skinMat);
      neck.position.set(0, 0.66, 0);
      scholarGroup.add(neck);

      const headGeo = new THREE.SphereGeometry(0.14, 16, 16);
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.set(0, 0.81, 0);
      head.castShadow = true;
      scholarGroup.add(head);

      // Eyes
      const eyeGeo = new THREE.SphereGeometry(0.018, 8, 8);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0a0a0a });
      const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
      leftEye.position.set(-0.045, 0.02, 0.115);
      head.add(leftEye);

      const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
      rightEye.position.set(0.045, 0.02, 0.115);
      head.add(rightEye);

      // Hair
      const hairMat = new THREE.MeshStandardMaterial({ color: feat.hairColor, roughness: 0.75 });
      if (feat.hairStyle === 0) {
        for (let sp = 0; sp < 6; sp++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), hairMat);
          spike.rotation.x = -0.5 + Math.random() * 0.3;
          spike.rotation.y = Math.random() * Math.PI;
          spike.position.set(-0.07 + Math.random() * 0.14, 0.12, -0.05 + Math.random() * 0.1);
          head.add(spike);
        }
      } else if (feat.hairStyle === 1) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), hairMat);
        cap.position.set(0, 0.04, -0.02);
        cap.scale.set(1.02, 0.9, 1.05);
        head.add(cap);

        const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.01, 0.28, 8), hairMat);
        lock.position.set(0, -0.12, -0.155);
        lock.rotation.x = 0.45;
        head.add(lock);
      } else if (feat.hairStyle === 2) {
        const hairBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.22), hairMat);
        hairBox.position.set(0, 0.11, -0.01);
        head.add(hairBox);
      } else if (feat.hairStyle === 3) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), hairMat);
        cap.position.set(0, 0.03, -0.02);
        head.add(cap);

        for (let b = 0; b < 10; b++) {
          const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), hairMat);
          bubble.position.set(-0.11 + Math.random() * 0.22, 0.08 + Math.random() * 0.06, -0.08 + Math.random() * 0.14);
          head.add(bubble);
        }
      } else {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.152, 14, 14), hairMat);
        cap.position.set(0, 0.02, -0.01);
        head.add(cap);

        const leftBang = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.14), hairMat);
        leftBang.position.set(-0.13, -0.03, 0.04);
        head.add(leftBang);

        const rightBang = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.14), hairMat);
        rightBang.position.set(0.13, -0.03, 0.04);
        head.add(rightBang);
      }

      // Halo ring for selected scholar
      if (sc.id === selectedScholarId) {
        const ringGeo = new THREE.RingGeometry(0.24, 0.28, 16);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x00D2B4,
          side: THREE.DoubleSide,
        });
        const haloRing = new THREE.Mesh(ringGeo, ringMat);
        haloRing.name = 'halo-ring';
        haloRing.position.set(0, 1.15, 0);
        haloRing.rotation.x = Math.PI / 2;
        scholarGroup.add(haloRing);

        const haloLight = new THREE.PointLight(0x00D2B4, 0.85, 1.5);
        haloLight.name = 'halo-light';
        haloLight.position.set(0, 1.0, 0);
        scholarGroup.add(haloLight);
      }

      // Floating Billboard Label Texture
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = 180;
      spriteCanvas.height = 84;
      const sCtx = spriteCanvas.getContext('2d')!;

      sCtx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(5, 19, 17, 0.9)';
      sCtx.beginPath();
      sCtx.roundRect(4, 4, 172, 76, 10);
      sCtx.fill();
      sCtx.strokeStyle =
        sc.id === selectedScholarId
          ? isLight
            ? '#0D9488'
            : '#00D2B4'
          : isLight
            ? '#CBD5E1'
            : '#0C2D29';
      sCtx.lineWidth = 2.5;
      sCtx.stroke();

      sCtx.fillStyle = isLight ? '#0f172a' : '#ffffff';
      sCtx.font = 'bold 16px Arial, sans-serif';
      sCtx.textAlign = 'center';
      sCtx.fillText(sc.name.split(' ')[0], 90, 34);

      sCtx.fillStyle = isLight ? '#0D9488' : '#00D2B4';
      sCtx.font = 'bold 10px monospace';
      const desigSnippet = sc.designation.length > 22 ? sc.designation.substring(0, 20) + '..' : sc.designation;
      sCtx.fillText(desigSnippet, 90, 58);

      const labelTex = new THREE.CanvasTexture(spriteCanvas);
      const labelMat = new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthTest: false });
      const labelSprite = new THREE.Sprite(labelMat);
      labelSprite.name = `sc-label-${sc.id}`;
      labelSprite.position.set((x - center) * spacing, 1.62, (z - center) * spacing);
      labelSprite.scale.set(1.5, 0.75, 1);
      studyHallGroup.add(labelSprite);
    });
  }, [scholars, decorItems, gridSize, selectedScholarId, themeMode]);

  const handleResetCamera = () => {
    if (cameraRef3d.current && controlsRef.current) {
      cameraRef3d.current.position.set(13, 12, 17);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleCameraPreset = (mode: 'overview' | 'teacher' | 'cupboard' | 'desks') => {
    if (!cameraRef3d.current || !controlsRef.current) return;
    if (mode === 'overview') {
      cameraRef3d.current.position.set(13, 12, 17);
      controlsRef.current.target.set(0, 0, 0);
    } else if (mode === 'teacher') {
      // Focus on teacher's desk and blackboard
      cameraRef3d.current.position.set(0, 3.5, -1.8);
      controlsRef.current.target.set(0, 1.6, -4.8);
    } else if (mode === 'cupboard') {
      // Focus on library cupboard
      cameraRef3d.current.position.set(-3.5, 3.2, 1.8);
      controlsRef.current.target.set(-4.5, 1.2, -0.8);
    } else if (mode === 'desks') {
      // Birdseye view of student desk rows
      cameraRef3d.current.position.set(0.2, 9, 8);
      controlsRef.current.target.set(0, 0.5, 0.5);
    }
    controlsRef.current.update();
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[525px] sm:h-[580px] rounded-2xl overflow-hidden border flex flex-col justify-between select-none transition-colors ${
        isLight
          ? 'bg-[#eaf4f1] border-[var(--border-primary)] shadow-md'
          : 'bg-[#051311] border-[#0C2D29] shadow-2xl'
      }`}
    >
      {/* Top Interactive Overlay Bar (Responsive flex wrap prevents mobile overlap) */}
      <div className="absolute top-2.5 inset-x-2.5 sm:inset-x-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Camera Preset Switcher */}
        <div
          className={`pointer-events-auto flex flex-wrap items-center gap-1 sm:gap-1.5 p-1.5 rounded-xl backdrop-blur-md border shadow-md ${
            isLight
              ? 'bg-white/90 border-[var(--border-primary)]'
              : 'bg-[#051311]/90 border-[#0C2D29]'
          }`}
        >
          <span
            className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 border-r tracking-wider ${
              isLight
                ? 'text-teal-700 border-[var(--border-primary)]'
                : 'text-[#00D2B4] border-[#0C2D29]'
            }`}
          >
            My Room 3D
          </span>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => handleCameraPreset('overview')}
              className={`px-2 py-0.5 text-[9px] font-mono rounded-lg transition-colors border border-transparent ${
                isLight
                  ? 'text-slate-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200'
                  : 'text-[#C6D1CE] hover:bg-emerald-500/20 hover:text-[#00D2B4] hover:border-emerald-500/30'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset('teacher')}
              className={`px-2 py-0.5 text-[9px] font-mono rounded-lg transition-colors border border-transparent ${
                isLight
                  ? 'text-slate-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
                  : 'text-[#C6D1CE] hover:bg-amber-500/20 hover:text-amber-400 hover:border-amber-500/30'
              }`}
            >
              👨‍🏫 Quiz Desk
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset('cupboard')}
              className={`px-2 py-0.5 text-[9px] font-mono rounded-lg transition-colors border border-transparent ${
                isLight
                  ? 'text-slate-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200'
                  : 'text-[#C6D1CE] hover:bg-teal-500/20 hover:text-teal-300 hover:border-teal-500/30'
              }`}
            >
              📚 Tracks
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset('desks')}
              className={`px-2 py-0.5 text-[9px] font-mono rounded-lg transition-colors border border-transparent ${
                isLight
                  ? 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                  : 'text-[#C6D1CE] hover:bg-emerald-500/20 hover:text-[#00D2B4] hover:border-emerald-500/30'
              }`}
            >
              💻 My Desk
            </button>
          </div>
        </div>

        {/* Real-time ambient settings controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAllowRandomWalks((w) => !w)}
            className={`px-2.5 py-1.5 text-[9px] font-mono tracking-wider border rounded-xl transition-all uppercase font-bold backdrop-blur-md ${
              allowRandomWalks
                ? isLight
                  ? 'bg-teal-50/95 text-teal-700 border-teal-300 shadow-sm'
                  : 'bg-emerald-500/20 text-[#00D2B4] border-emerald-500/40 shadow-sm'
                : isLight
                  ? 'bg-white/90 text-slate-500 border-[var(--border-primary)] hover:text-slate-900'
                  : 'bg-[#051311]/85 text-[#C6D1CE]/60 border-[#0C2D29] hover:text-white'
            }`}
            id="toggle-roaming-scholars"
            title="Toggle study break stretch animation"
          >
            {allowRandomWalks ? 'Breaks: Active' : 'Breaks: Seated'}
          </button>

          <button
            type="button"
            onClick={() => setCinematicEffects((c) => !c)}
            className={`px-2.5 py-1.5 text-[9px] font-mono tracking-wider border rounded-xl transition-all uppercase font-bold backdrop-blur-md ${
              cinematicEffects
                ? isLight
                  ? 'bg-teal-50/95 text-teal-700 border-teal-300 shadow-sm'
                  : 'bg-emerald-500/20 text-[#00D2B4] border-emerald-500/40 shadow-sm'
                : isLight
                  ? 'bg-white/90 text-slate-500 border-[var(--border-primary)] hover:text-slate-900'
                  : 'bg-[#051311]/85 text-[#C6D1CE]/60 border-[#0C2D29] hover:text-white'
            }`}
            id="toggle-cinematic-drift"
            title="Toggle slow drifting cinematic 360 camera rotation"
          >
            {cinematicEffects ? 'Orbit: Auto' : 'Orbit: Manual'}
          </button>

          <button
            type="button"
            onClick={() => setShowHelpers((h) => !h)}
            className={`p-1.5 border rounded-xl backdrop-blur-md transition-colors ${
              isLight
                ? 'bg-white/90 border-[var(--border-primary)] text-slate-600 hover:text-teal-700'
                : 'bg-[#051311]/85 border-[#0C2D29] text-[#C6D1CE] hover:text-white'
            }`}
            title="Toggle controls guide"
            id="toggle-canvas-helpers"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Hover Label Prompt */}
      {activeHoverLabel && (
        <div
          className={`absolute top-24 sm:top-14 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl border shadow-xl backdrop-blur-md flex items-center gap-2 animate-fadeIn pointer-events-none ${
            isLight
              ? 'border-teal-300 bg-white/95 text-slate-900'
              : 'border-[#00D2B4] bg-[#051311]/95 text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[var(--brand-accent)] shrink-0 animate-spin" />
          <span className="text-xs font-mono font-bold tracking-wide text-[var(--brand-accent)]">
            {activeHoverLabel}
          </span>
        </div>
      )}

      {/* Dynamic Motivation / Walking indicator */}
      {activeMotiveLabel && (
        <div
          className={`absolute bottom-16 right-4 z-10 px-3.5 py-2 rounded-xl border text-[11px] shadow-xl animate-bounce font-mono ${
            isLight
              ? 'border-teal-300 bg-white/95 text-teal-700'
              : 'border-emerald-500/40 bg-[#051311]/95 text-[#00D2B4]'
          }`}
        >
          {activeMotiveLabel}
        </div>
      )}

      {/* WebGL Canvas Node */}
      <canvas
        ref={canvasRef}
        className={`w-full h-full block cursor-grab active:cursor-grabbing ${
          isLight ? 'bg-[#eaf4f1]' : 'bg-[#051311]'
        }`}
        id="isometric-study-hall-canvas"
      />

      {/* Action / Reset Floating footer panel with Quick Actions */}
      <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleResetCamera}
          className={`px-3 py-1.5 border text-[10px] uppercase font-mono font-bold rounded-xl flex items-center gap-1.5 shadow-md backdrop-blur-md transition-all ${
            isLight
              ? 'bg-white/90 border-[var(--border-primary)] hover:border-teal-400 text-slate-700 hover:text-teal-700'
              : 'bg-[#081f1c] border-[#0C2D29] hover:border-emerald-500/40 text-[#C6D1CE] hover:text-white'
          }`}
          title="Reset zoom and rotation target"
          id="hud-reset-cam"
        >
          <RefreshCw className="w-3 h-3 text-[var(--brand-accent)]" />
          <span>Reset Camera</span>
        </button>

        {/* Quick Tracks Shelf Action */}
        <button
          type="button"
          onClick={() => onOpenFolders?.()}
          className={`px-3 py-1.5 border text-[10px] uppercase font-mono font-bold rounded-xl flex items-center gap-1.5 shadow-md backdrop-blur-md transition-all ${
            isLight
              ? 'bg-teal-50/95 hover:bg-teal-100 text-teal-700 border-teal-300'
              : 'bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border-teal-500/30'
          }`}
          title="Browse Learning Tracks & Lessons"
          id="btn-quick-cupboard"
        >
          <Folder className={`w-3 h-3 ${isLight ? 'text-teal-600' : 'text-teal-400'}`} />
          <span>Tracks Shelf</span>
        </button>

        {/* Quick AI Quiz Desk Action */}
        <button
          type="button"
          onClick={() => onStartQuiz?.('Distributed Systems & Architecture')}
          className={`px-3 py-1.5 border text-[10px] uppercase font-mono font-bold rounded-xl flex items-center gap-1.5 shadow-md backdrop-blur-md transition-all ${
            isLight
              ? 'bg-amber-50/95 hover:bg-amber-100 text-amber-800 border-amber-300'
              : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30'
          }`}
          title="Start AI Quiz"
          id="btn-quick-teacher"
        >
          <GraduationCap className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
          <span>AI Quiz Desk</span>
        </button>

        {/* Dynamic Break Timer Badge */}
        <div
          className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-[10px] font-mono tracking-wider font-bold shadow-md backdrop-blur-md ${
            isLight
              ? 'bg-white/90 border-[var(--border-primary)] text-slate-700'
              : 'bg-[#081f1c] border-[#0C2D29] text-[#C6D1CE]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[var(--brand-accent)] animate-ping shrink-0" />
          <span className="uppercase text-[9px] text-[var(--text-muted)]">Break In:</span>
          <span className="text-[var(--brand-accent)]">
            {Math.floor(breakTimeLeft / 60)}:{(breakTimeLeft % 60).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Informative guidelines HUD */}
      {showHelpers && (
        <div
          className={`hidden sm:block absolute bottom-4 right-4 p-3.5 rounded-2xl border max-w-xs transition-opacity z-10 shadow-xl space-y-1 backdrop-blur-md ${
            isLight
              ? 'border-[var(--border-primary)] bg-white/92 text-slate-700'
              : 'border-[#0C2D29] bg-[#051311]/95 text-[#C6D1CE]'
          }`}
        >
          <div className="flex items-center gap-1.5 text-[var(--text-primary)] font-extrabold uppercase text-[10px] tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[var(--brand-accent)] animate-pulse" />
            <span>Interactive My Room</span>
          </div>
          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            Click the{' '}
            <strong className={isLight ? 'text-teal-700' : 'text-teal-300'}>Tracks Shelf</strong> to
            open the lesson feed, click the{' '}
            <strong className={isLight ? 'text-amber-700' : 'text-amber-300'}>
              Quiz Desk or {isLight ? 'Whiteboard' : 'Blackboard'}
            </strong>{' '}
            to launch an AI quiz, or click{' '}
            <strong className="text-[var(--brand-accent)]">My Desk</strong> to open personal notes.
          </p>
        </div>
      )}
    </div>
  );
};
