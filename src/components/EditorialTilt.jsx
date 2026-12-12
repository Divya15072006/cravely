import { useRef, useState } from 'react';
import './EditorialTilt.css';

function EditorialTilt({ children, maxTilt = 5, className = '' }) {
  const containerRef = useRef(null);
  const [tiltStyle, setTiltStyle] = useState({
    transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg)',
  });
  const [sheenStyle, setSheenStyle] = useState({});

  const handleMouseMove = (e) => {
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalize cursor coordinates from -0.5 to +0.5
    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;

    const rotateY = (normX * maxTilt * 2).toFixed(2);
    const rotateX = (-normY * maxTilt * 2).toFixed(2);

    setTiltStyle({
      transform: `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`,
    });

    const percentX = Math.round((x / rect.width) * 100);
    const percentY = Math.round((y / rect.height) * 100);

    setSheenStyle({
      background: `radial-gradient(circle at ${percentX}% ${percentY}%, rgba(213, 161, 125, 0.16), transparent 60%)`,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    });
  };

  return (
    <div
      ref={containerRef}
      className={`editorial-tilt-wrapper ${className}`}
      style={tiltStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="editorial-tilt-sheen" style={sheenStyle} />
      {children}
    </div>
  );
}

export default EditorialTilt;