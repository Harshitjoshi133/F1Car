import { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, useProgress, Environment } from '@react-three/drei';
import * as THREE from 'three';
import Car from './Car';
import styles from '../styles/Home.module.css';
import { useRef } from 'react';
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div style={{ 
        color: 'white', 
        fontSize: '18px',
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: '20px',
        borderRadius: '10px'
      }}>
        Loading... {Math.round(progress)}%
      </div>
    </Html>
  );
}

export default function Scene() {
  const carRef = useRef();
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setMounted(true);
    // Global error handler
    const errorHandler = (event) => {
      console.error('Global error:', event.error);
      setError(event.error);
    };
    window.addEventListener('error', errorHandler);
    return () => window.removeEventListener('error', errorHandler);
  }, []);

  if (!mounted) {
    return <div className={styles.container}>Initializing...</div>;
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div style={{ 
          color: 'white', 
          padding: '20px',
          backgroundColor: 'rgba(200,50,50,0.8)',
          margin: '20px',
          borderRadius: '10px'
        }}>
          <h2>Error loading scene</h2>
          <p>{error.message}</p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              marginTop: '10px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.canvasContainer}>
        <Canvas
          camera={{ position: [10, 10, 10], fov: 50 }}
          shadows
          onCreated={({ gl, camera }) => {
            gl.shadowMap.enabled = true;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            // Make camera look at the center
            camera.lookAt(0, 0, 0);
          }}
        >
          <color attach="background" args={['#87CEEB']} />
          <ambientLight intensity={0.7} color="#ffffff" />
          <directionalLight
            position={[10, 20, 10]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          >
            <orthographicCamera attach="shadow-camera" args={[-20, 20, 20, -20, 0.1, 50]} />
          </directionalLight>
          <Suspense fallback={<Loader />}>
            <Car ref={carRef} />
            <Environment preset="sunset" />
          </Suspense> 
        </Canvas>
      </div>
    </div>
  );
}
