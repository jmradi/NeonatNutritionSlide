import React, { useRef, useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { ChartData } from '../types';

interface Props {
  data: ChartData[];
  onTrade: (indexA: number, indexB: number, delta: number) => void;
}

const VolumetricPieChart: React.FC<Props> = ({ data, onTrade }) => {
  // We simulate volume by stacking multiple charts.
  // The bottom layers use the 'darkColor' to create a shadow/side effect.
  // The top layer uses the 'color' for the face.
  
  const layers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // Depth layers
  const chartSize = 380;
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Interaction State
  const [dragging, setDragging] = useState<{
    boundaryIndex: number; // 0: Slice0/Slice1, 1: Slice1/Slice2, 2: Slice2/Slice0
    lastAngle: number;
  } | null>(null);

  const [activeHandle, setActiveHandle] = useState<number | null>(null);

  // Helper: Convert client coordinates to chart angle (0-360)
  // Accounts for the CSS rotateX(60deg) transform by unsquashing the Y axis.
  const getAngle = (clientX: number, clientY: number) => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    
    const dx = clientX - cx;
    const dy = (clientY - cy) * 2; // Un-squash the 60deg rotation (cos(60)=0.5)

    // Calculate angle in radians. 
    // Recharts 0deg is Right (3 o'clock). 90deg is Top (12 o'clock) if CCW.
    // Standard atan2: 0 is Right, positive is clockwise on screen (Y down).
    // We want 0 at Right, 90 at Top.
    // atan2(dy, dx) -> (0,1)=>90 (Bottom). (0,-1)=>-90 (Top).
    // We negate the result to flip Y axis logic for standard math coordinates.
    const rad = Math.atan2(dy, dx);
    let deg = - (rad * 180 / Math.PI); 

    // Normalize to 0-360
    if (deg < 0) deg += 360;
    
    // Now we have: Right=0, Top=90, Left=180, Bottom=270.
    return deg;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const angle = getAngle(e.clientX, e.clientY);
    
    // Calculate current boundary angles
    // Start angle 90 (Top).
    // B1: 90 + val0 * 3.6
    // B2: B1 + val1 * 3.6
    // B3: B2 + val2 * 3.6 (Should close loop)
    
    let b1 = 90 + data[0].value * 3.6;
    let b2 = b1 + data[1].value * 3.6;
    let b3 = b2 + data[2].value * 3.6;
    
    // Normalize boundaries to 0-360 for comparison
    const norm = (a: number) => {
        let n = a % 360;
        if (n < 0) n += 360;
        return n;
    }
    
    const boundaries = [norm(b1), norm(b2), norm(b3)];
    
    // Find closest boundary
    let closestIndex = -1;
    let minDiff = 1000;

    boundaries.forEach((b, i) => {
        let diff = Math.abs(b - angle);
        if (diff > 180) diff = 360 - diff; // Handle wrap around distance
        if (diff < minDiff) {
            minDiff = diff;
            closestIndex = i;
        }
    });

    // Threshold for grabbing (e.g., 20 degrees)
    if (minDiff < 30) {
        setDragging({ boundaryIndex: closestIndex, lastAngle: angle });
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    // Update cursor style on hover
    if (!dragging) {
        const angle = getAngle(e.clientX, e.clientY);
        let b1 = 90 + data[0].value * 3.6;
        let b2 = b1 + data[1].value * 3.6;
        let b3 = b2 + data[2].value * 3.6;
        const norm = (a: number) => { let n = a % 360; if (n < 0) n += 360; return n; }
        const boundaries = [norm(b1), norm(b2), norm(b3)];
        let minDiff = 1000;
        let closest = -1;
        boundaries.forEach((b, i) => {
            let diff = Math.abs(b - angle);
            if (diff > 180) diff = 360 - diff;
            if (diff < minDiff) { minDiff = diff; closest = i; }
        });
        if (minDiff < 30) setActiveHandle(closest);
        else setActiveHandle(null);
        return;
    }

    e.preventDefault();
    const currentAngle = getAngle(e.clientX, e.clientY);
    
    // Calculate delta
    let deltaAngle = currentAngle - dragging.lastAngle;
    // Handle wrap around for delta calculation
    if (deltaAngle > 180) deltaAngle -= 360;
    if (deltaAngle < -180) deltaAngle += 360;

    const deltaPercent = deltaAngle / 3.6;

    // Boundary Index Mappings:
    // 0: Between Slice 0 and Slice 1. Moving CCW increases 0, decreases 1.
    // 1: Between Slice 1 and Slice 2. Moving CCW increases 1, decreases 2.
    // 2: Between Slice 2 and Slice 0. Moving CCW increases 2, decreases 0.
    
    let indexA = 0;
    let indexB = 1;

    if (dragging.boundaryIndex === 0) { indexA = 0; indexB = 1; }
    else if (dragging.boundaryIndex === 1) { indexA = 1; indexB = 2; }
    else if (dragging.boundaryIndex === 2) { indexA = 2; indexB = 0; }

    if (Math.abs(deltaPercent) > 0.1) {
        onTrade(indexA, indexB, deltaPercent);
        setDragging({ ...dragging, lastAngle: currentAngle });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setDragging(null);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  // Pre-calculate handle positions for visual rendering
  const getHandleStyle = (sliceLimitAngle: number) => {
    // sliceLimitAngle is in Recharts degrees (90 = Top, CCW)
    // We need to convert to CSS position on the circle (Top=250,0)
    // CSS Angle: 0 = Top? No.
    // x = cx + r * cos(theta_standard)
    // Recharts 90 (Top) -> Standard 90.
    // Recharts 180 (Left) -> Standard 180.
    // So Recharts Angle is effectively Standard Angle.
    // Note: JS Math.cos takes Radians. Standard 0 is Right. 90 is Bottom (if Y down).
    // Let's use the same logic as getAngle but reverse.
    // getAngle returns: Right=0, Top=90.
    // So to plot: x = r * cos(-rad), y = r * sin(-rad)? 
    // Let's simpler:
    // Angle 90 (Top): x=0, y=-1.
    // Angle 180 (Left): x=-1, y=0.
    // Angle 270 (Bottom): x=0, y=1.
    // Angle 0 (Right): x=1, y=0.
    
    const rad = sliceLimitAngle * Math.PI / 180;
    // Standard trig: x = cos, y = -sin (since screen Y is down, but we want 90 to be Top i.e. negative Y)
    // cos(90) = 0. -sin(90) = -1. Correct.
    // cos(180) = -1. -sin(180) = 0. Correct.
    
    const r = chartSize / 2; 
    const x = r * Math.cos(rad);
    const y = r * -Math.sin(rad);

    return {
        transform: `translate(${x}px, ${y}px)`,
    };
  };

  const b1 = 90 + data[0].value * 3.6;
  const b2 = b1 + data[1].value * 3.6;
  const b3 = b2 + data[2].value * 3.6;
  const handleAngles = [b1, b2, b3];

  return (
    <div className="relative w-full h-full flex justify-center items-center perspective-1000">
      <div 
        ref={containerRef}
        className="relative w-[500px] h-[500px] transform rotate-x-[60deg] preserve-3d"
      >
        
        {/* Render the "side" volume layers */}
        {layers.map((layerIndex) => (
          <div
            key={`layer-${layerIndex}`}
            className="absolute inset-0 pointer-events-none"
            style={{
              transform: `translateY(${layerIndex * 2}px)`,
              zIndex: 20 - layerIndex, // Lower layers are behind
              opacity: 1,
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={chartSize / 2}
                  startAngle={90}
                  endAngle={450}
                  dataKey="value"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-dark-${index}`} fill={entry.darkColor} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        ))}

        {/* Render the Top Face */}
        <div
          className="absolute inset-0 z-30 transform -translate-y-1"
          style={{ filter: 'drop-shadow(0px 10px 10px rgba(0,0,0,0.2))' }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={0}
                outerRadius={chartSize / 2}
                startAngle={90}
                endAngle={450}
                dataKey="value"
                stroke="white"
                strokeWidth={2}
                isAnimationActive={true}
                animationDuration={0} // Disable animation for drag responsiveness
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          
          {/* Handles for interaction - Rendered in the same 3D plane */}
          {handleAngles.map((angle, i) => (
            <div
                key={`handle-${i}`}
                className={`absolute top-1/2 left-1/2 w-6 h-6 -ml-3 -mt-3 bg-white rounded-full shadow-md border-2 border-slate-300 z-50 transition-transform ${activeHandle === i || dragging?.boundaryIndex === i ? 'scale-125 bg-amber-200 border-amber-500' : 'scale-75 opacity-70 hover:opacity-100 hover:scale-110'}`}
                style={getHandleStyle(angle)}
            />
          ))}

          {/* Invisible Interactive Overlay */}
          <div 
             className="absolute inset-0 z-50 rounded-full"
             style={{ cursor: dragging ? 'grabbing' : (activeHandle !== null ? 'grab' : 'default') }}
             onPointerDown={handlePointerDown}
             onPointerMove={handlePointerMove}
             onPointerUp={handlePointerUp}
             onPointerLeave={handlePointerUp}
          />
        </div>
      </div>
      
      {/* Decorative Interaction Arrows (Static Visual Cue) */}
      <div className="absolute inset-0 pointer-events-none opacity-60">
         <svg className="w-full h-full" viewBox="0 0 500 400">
            <path d="M 150 100 Q 250 50 350 100" fill="none" stroke="#4F81BD" strokeWidth="4" markerEnd="url(#arrowhead)" strokeDasharray="10,5" />
            <path d="M 380 250 Q 250 350 120 250" fill="none" stroke="#D96BC0" strokeWidth="4" markerEnd="url(#arrowhead)" strokeDasharray="10,5" />
             <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#888" />
                </marker>
            </defs>
         </svg>
      </div>

    </div>
  );
};

export default VolumetricPieChart;