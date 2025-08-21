import { useGLTF, Html } from '@react-three/drei';
import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useKeyboardControls } from './hooks/useKeyboardControls';

const MODEL_PATH = 'models/mclaren/mclaren.gltf';

const Car = React.forwardRef((props, ref) => {
  const groupRef = ref || useRef();

  // Load model using the modern suspense-based approach
  const { scene } = useGLTF(MODEL_PATH);

  // Physics state
  const currentSpeed = useRef(0);
  const maxSpeed = 0.3;
  const acceleration = 0.01;
  const rotationSpeed = 0.05;

  // Keyboard controls
  const { forward, backward, left, right } = useKeyboardControls();

  // Animation frame loop
  useFrame(() => {
    if (!groupRef.current) return;

    // Handle acceleration/deceleration
    if (forward) {
      currentSpeed.current = Math.min(currentSpeed.current + acceleration, maxSpeed);
    } else if (backward) {
      currentSpeed.current = Math.max(currentSpeed.current - acceleration, -maxSpeed);
    } else {
      // Apply friction
      currentSpeed.current *= 0.95;
    }

    // Handle rotation - corrected for intuitive steering
    if (Math.abs(currentSpeed.current) > 0.01) {
      if (left) groupRef.current.rotation.y += rotationSpeed;
      if (right) groupRef.current.rotation.y -= rotationSpeed;
    }

    // Update position based on rotation and speed
    groupRef.current.position.x -= Math.sin(groupRef.current.rotation.y) * currentSpeed.current;
    groupRef.current.position.z -= Math.cos(groupRef.current.rotation.y) * currentSpeed.current;
  });

  // Effect to set up the model once it's loaded
  useEffect(() => {
    if (!scene) return;

    // Set initial position and orientation
    groupRef.current.position.set(0, 0, 0); // Ground the car
    scene.rotation.y = Math.PI; // Rotate 180 degrees to face forward

    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [scene, groupRef]);

  return (
    <group ref={groupRef} scale={[200, 200, 200]}>
      <primitive
        object={scene}
        onPointerOver={() => console.log('Car hovered')}
        onClick={() => console.log('Car clicked')}
        scale={[1, 1, 1]}
      />
      <axesHelper args={[5]} />
      {scene && <boxHelper args={[scene, 0x00ff00]} />}

      {/* Controls Help Text */}
      <Html position={[0, 2.5, 0]}>
        <div style={{
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          padding: '5px 10px',
          borderRadius: '5px',
          whiteSpace: 'nowrap',
          fontSize: '14px',
          pointerEvents: 'none'
        }}>
          W: Forward | S: Backward | A/D: Rotate
        </div>
      </Html>
    </group>
  );
});

// Preload the model
useGLTF.preload(MODEL_PATH);

export default Car;