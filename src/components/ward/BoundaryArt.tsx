import { boundaryPath } from '@/lib/ward';

export function BoundaryArt({ className = '' }: { className?: string }) {
  const path = boundaryPath();
  return <svg viewBox="0 0 800 800" fill="none" className={`boundary-art ${className}`} aria-label="Official Ward 115 boundary outline" role="img">
    <g className="boundary-contours">
      {[1.38, 1.28, 1.18, 1.08, 1, .94, .88, .82, .76, .70].map((scale, i) => <path key={scale} d={path} transform={`translate(400 400) scale(${scale}) translate(-400 -400)`} className={i === 4 ? 'boundary-main' : 'boundary-contour'} />)}
    </g>
    <path d="M50 400H750 M400 50V750" className="boundary-axis" />
    <circle cx="400" cy="400" r="7" className="boundary-dot" />
  </svg>;
}