import React, { useRef } from 'react';

/**
 * Elevated 3D-styled card that stays completely stationary on hover
 * (no tilt or shift), with a subtle specular light sheen following the cursor.
 */
export default function TiltCard3D({
  children,
  className = '',
  glare = true,
  as: Component = 'div',
}) {
  const glareRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!glare || !glareRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    glareRef.current.style.opacity = '1';
    glareRef.current.style.background = `radial-gradient(320px circle at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgba(255, 255, 255, 0.24), transparent 65%)`;
  };

  const handleMouseLeave = () => {
    if (glare && glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <Component
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`card-3d-slab relative overflow-hidden ${className}`}
    >
      {children}
      {glare && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300"
        />
      )}
    </Component>
  );
}
