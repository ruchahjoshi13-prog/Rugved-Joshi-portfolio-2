import { useRef, useState, ReactNode, MouseEvent } from 'react';
import { motion } from 'motion/react';

interface ThreeDTiltCardProps {
  children: ReactNode;
  key?: string | number;
  className?: string;
  maxRotate?: number; // Defaults to 12 degrees
  scale?: number;     // Defaults to 1.02 on hover
  glowColor?: string; // Subtle reflection accent color
}

export default function ThreeDTiltCard({
  children,
  className = '',
  maxRotate = 10,
  scale = 1.02,
  glowColor = 'rgba(99, 102, 241, 0.15)'
}: ThreeDTiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [shine, setShine] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element.
    const y = e.clientY - rect.top;  // y position within the element.

    const width = rect.width;
    const height = rect.height;

    // Calculate normalized position from -0.5 to 0.5
    const normX = (x / width) - 0.5;
    const normY = (y / height) - 0.5;

    // Calculate rotation angle around Y (horizontal input affects Y rotation) and X (vertical input affects X rotation)
    const rotateY = normX * maxRotate * 2;    // Multiply by 2 for dynamic response
    const rotateX = -normY * maxRotate * 2;   // Invert Y direction

    setRotation({ x: rotateX, y: rotateY });
    setIsHovered(true);

    // Calculate reflection/shine coordinates in percent
    const shineX = (x / width) * 100;
    const shineY = (y / height) * 100;
    setShine({ x: shineX, y: shineY, opacity: 0.6 });
  };

  const handleMouseLeave = () => {
    // Reset to center smoothly
    setRotation({ x: 0, y: 0 });
    setShine(prev => ({ ...prev, opacity: 0 }));
    setIsHovered(false);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX: rotation.x,
        rotateY: rotation.y,
        scale: isHovered ? scale : 1,
        z: isHovered ? 15 : 0
      }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 22,
        mass: 0.6
      }}
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px'
      }}
      className={`relative overflow-hidden group/tilt ${className}`}
    >
      {/* Visual content children rendered inside */}
      <div style={{ transform: 'translateZ(25px)', transformStyle: 'preserve-3d' }}>
        {children}
      </div>

      {/* Sleek 3D Dynamic Reflection/Shine overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300"
        style={{
          opacity: shine.opacity,
          background: `radial-gradient(circle 140px at ${shine.x}% ${shine.y}%, ${glowColor}, transparent 80%)`
        }}
      />
    </motion.div>
  );
}
