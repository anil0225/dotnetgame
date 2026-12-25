import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';

export type GlbModelName =
  | 'architect'
  | 'citadel-tower'
  | 'citadel-gate'
  | 'harbor-ship'
  | 'harbor-lighthouse'
  | 'express-bullet'
  | 'factory-cog'
  | 'patterns-fountain'
  | 'vault-gate'
  | 'vault-chest'
  | 'clr-temple';

const MODEL_PATHS: Record<GlbModelName, string> = {
  architect: './models/mini-characters/architect.glb',
  'citadel-tower': './models/pirate/citadel-tower.glb',
  'citadel-gate': './models/castle/citadel-gate.glb',
  'harbor-ship': './models/pirate/harbor-ship.glb',
  'harbor-lighthouse': './models/pirate/harbor-lighthouse.glb',
  'express-bullet': './models/train/express-bullet.glb',
  'factory-cog': './models/factory/factory-cog.glb',
  'patterns-fountain': './models/fantasy-town/patterns-fountain.glb',
  'vault-gate': './models/castle/vault-gate.glb',
  'vault-chest': './models/pirate/vault-chest.glb',
  'clr-temple': './models/clr-temple.glb',
};

// Preload core CC0 stylized models cleanly on startup (856 KB total, static cached on GitHub Pages)
Object.values(MODEL_PATHS).forEach((path) => {
  try {
    useGLTF.preload(path);
  } catch {
    // Safe no-op during SSR/tests
  }
});

interface GlbAssetProps {
  model: GlbModelName;
  /** Scales model proportionally so its bounding-box height equals targetHeight (or max dim if fitMode='max') */
  targetHeight?: number;
  fitMode?: 'height' | 'max';
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Optional subtle color tint multiplier or emissive accent */
  envMapIntensity?: number;
  /** Optional animation clip name (e.g., 'idle', 'sprint', 'emote-yes') */
  animationName?: string;
  paused?: boolean;
}

class ModelErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const GlbAssetInner: React.FC<GlbAssetProps> = ({
  model,
  targetHeight = 1.4,
  fitMode = 'height',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  envMapIntensity = 1.25,
  animationName,
  paused = false,
}) => {
  const path = MODEL_PATHS[model];
  const { scene, animations } = useGLTF(path);
  const animRootRef = useRef<THREE.Group>(null);

  const { cloned, scale, offset } = useMemo(() => {
    // Use SkeletonUtils.clone for animated/skinned GLBs so rigs & instances never collide
    const hasSkin = animations.length > 0;
    const clone = hasSkin ? SkeletonUtils.clone(scene) : scene.clone(true);

    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if ('envMapIntensity' in m) {
              (m as THREE.MeshStandardMaterial).envMapIntensity = envMapIntensity;
            }
          });
        }
      }
    });

    // Compute exact normalized scale & floor-grounded offset (base sits flush at y = 0)
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const refDim =
      fitMode === 'max'
        ? Math.max(size.x, size.y, size.z, 0.001)
        : Math.max(size.y, 0.001);
    const s = targetHeight / refDim;

    return {
      cloned: clone,
      scale: s,
      offset: [-center.x * s, -box.min.y * s, -center.z * s] as [number, number, number],
    };
  }, [scene, animations.length, targetHeight, fitMode, envMapIntensity]);

  const { actions } = useAnimations(animations, animRootRef);

  useEffect(() => {
    if (!animationName || !actions) return;
    const action = actions[animationName] || actions['idle'] || Object.values(actions)[0];
    if (!action) return;
    action.reset().fadeIn(0.25).play();
    action.paused = paused;
    return () => {
      action.fadeOut(0.2);
    };
  }, [animationName, actions, paused]);

  useEffect(() => {
    if (!animationName || !actions) return;
    const action = actions[animationName] || actions['idle'];
    if (action) action.paused = paused;
  }, [paused, animationName, actions]);

  return (
    <group position={position} rotation={rotation}>
      <group ref={animRootRef} position={offset} scale={scale}>
        <primitive object={cloned} />
      </group>
    </group>
  );
};

export const GlbAsset: React.FC<GlbAssetProps> = (props) => (
  <ModelErrorBoundary>
    <Suspense fallback={null}>
      <GlbAssetInner {...props} />
    </Suspense>
  </ModelErrorBoundary>
);
