import { useState, useEffect } from 'react';

export function useKeyboardControls() {
  const [keys, setKeys] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  const keyMap = {
    KeyW: 'forward',
    ArrowUp: 'forward',
    KeyS: 'backward',
    ArrowDown: 'backward',
    KeyA: 'left',
    ArrowLeft: 'left',
    KeyD: 'right',
    ArrowRight: 'right',
  };

  // Debug effect to log key state changes
  useEffect(() => {
    console.log('Key states updated:', keys);
  }, [keys]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Prevent default for arrow keys to stop page scrolling
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.code)) {
        e.preventDefault();
      }
      
      const key = keyMap[e.code];
      if (key) {
        setKeys(prevKeys => ({
          ...prevKeys,
          [key]: true
        }));
        console.log(`Key down: ${e.code} -> ${key}`);
      }
    };

    const handleKeyUp = (e) => {
      const key = keyMap[e.code];
      if (key) {
        setKeys(prevKeys => ({
          ...prevKeys,
          [key]: false
        }));
        console.log(`Key up: ${e.code} -> ${key}`);
      }
    };

    // Add event listeners with passive: false to allow preventDefault
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { passive: false });
      window.removeEventListener('keyup', handleKeyUp, { passive: false });
    };
  }, []);

  return keys;
}
