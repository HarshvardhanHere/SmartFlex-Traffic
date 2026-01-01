import React from 'react';
import { Lane, MARIState } from '../../types';
import { getMainRouteColor } from '../../utils/calculations';
import { getLaneColor, getLaneOpacity, isLaneActive } from '../../utils/laneSuggestivity';
import './RouteVisualization.css';

interface RouteVisualizationProps {
  mari: MARIState;
  lanes: Lane[];
  onLaneClick?: (laneId: string) => void;
}

export const RouteVisualization: React.FC<RouteVisualizationProps> = ({ 
  mari, 
  lanes,
  onLaneClick 
}) => {
  const svgWidth = 800;
  const svgHeight = 600;
  
  // FIXED COORDINATES
  const pointA = { x: 100, y: 80 };
  const pointB = { x: 700, y: 520 };
  
  // 1. MAIN ARTERY GEOMETRY (Smoother S-Curve)
  const mainRoutePath = `M ${pointA.x} ${pointA.y} 
    C ${pointA.x + 300} ${pointA.y}, ${pointB.x - 350} ${pointB.y}, ${pointB.x} ${pointB.y}`;
  
  // Helper: Get point on Bezier Curve
  const getPointOnBezier = (t: number) => {
    const p0 = pointA;
    const p1 = { x: pointA.x + 300, y: pointA.y };
    const p2 = { x: pointB.x - 350, y: pointB.y };
    const p3 = pointB;

    const oneMinusT = 1 - t;
    const x = Math.pow(oneMinusT, 3) * p0.x + 
              3 * Math.pow(oneMinusT, 2) * t * p1.x + 
              3 * oneMinusT * Math.pow(t, 2) * p2.x + 
              Math.pow(t, 3) * p3.x;
    const y = Math.pow(oneMinusT, 3) * p0.y + 
              3 * Math.pow(oneMinusT, 2) * t * p1.y + 
              3 * oneMinusT * Math.pow(t, 2) * p2.y + 
              Math.pow(t, 3) * p3.y;
    return { x, y };
  };
  
  // 2. REFINED LANE GEOMETRY (Smoother flow)
  const lanePaths: Record<string, string> = {
    // L1: Top loop (Smoother exit)
    L1: (() => {
      const start = getPointOnBezier(0.15);
      const end = getPointOnBezier(0.40);
      // Control points push OUT along the flow first
      return `M ${start.x} ${start.y} 
              C ${start.x + 150} ${start.y}, ${end.x + 100} ${end.y - 150}, ${end.x} ${end.y}`;
    })(),
    // L2: Bottom loop (Underpass style)
    L2: (() => {
      const start = getPointOnBezier(0.45);
      const end = getPointOnBezier(0.80);
      return `M ${start.x} ${start.y} 
              C ${start.x - 150} ${start.y + 150}, ${end.x - 200} ${end.y + 50}, ${end.x} ${end.y}`;
    })(),
    // L3: End loop (Tight re-entry)
    L3: (() => {
      const start = getPointOnBezier(0.60);
      const end = getPointOnBezier(0.90);
      return `M ${start.x} ${start.y} 
              C ${start.x + 100} ${start.y + 100}, ${end.x + 150} ${end.y - 50}, ${end.x} ${end.y}`;
    })(),
    // L4: THE BIG ONE (Fixed to look like a bypass, not a tangle)
    L4: (() => {
      const start = getPointOnBezier(0.20);
      const end = getPointOnBezier(0.70);
      // Pushing control points further apart to widen the loop
      return `M ${start.x} ${start.y} 
              C ${start.x - 250} ${start.y + 50}, ${end.x - 250} ${end.y - 150}, ${end.x} ${end.y}`;
    })()
  };
  
  const mainRouteColor = getMainRouteColor(mari.value);
  
  return (
    <div className="route-visualization">
      {/* SATELLITE BACKGROUND (CSS Only fallback included) */}
      <div className="satellite-bg" />

      <svg width={svgWidth} height={svgHeight} className="route-svg">
        
        {/* === LAYER GROUP 1: BLUE LANES (DRAWN FIRST so they are UNDER red road) === */}
        {lanes.map(lane => {
          const isActive = isLaneActive(lane.id, mari.value);
          const laneColor = getLaneColor(lane, mari.value);
          const opacity = getLaneOpacity(lane, mari.value);
          
          return (
            <g key={lane.id}>
              {/* Lane Shadow/Border */}
              <path
                d={lanePaths[lane.id]}
                fill="none"
                stroke="#001a33"
                strokeWidth={isActive ? 8 : 6}
                opacity={0.5}
              />
              {/* Lane Fill */}
              <path
                d={lanePaths[lane.id]}
                fill="none"
                stroke={laneColor}
                strokeWidth={isActive ? 4 : 3}
                strokeDasharray={!lane.delta_active ? "6,4" : "none"}
                opacity={opacity}
                className={onLaneClick ? "lane-path-clickable" : ""}
                onClick={() => onLaneClick && onLaneClick(lane.id)}
              />
               {/* Labels */}
               {(() => {
                  const labelPos = {
                      L1: { x: 380, y: 100 },
                      L2: { x: 250, y: 400 },
                      L3: { x: 620, y: 450 },
                      L4: { x: 150, y: 250 }
                  }[lane.id] || {x:0, y:0};
                  return (
                    <text x={labelPos.x} y={labelPos.y} fill="#fff" fontSize="14" fontWeight="bold" 
                          style={{textShadow: '0 2px 4px #000'}} opacity={0.9}>
                       {lane.id}
                    </text>
                  );
               })()}
            </g>
          );
        })}

        {/* === LAYER GROUP 2: MAIN ARTERY (DRAWN LAST to cover connections) === */}
        
        {/* 1. Dark Outline (The "Pavement") */}
        <path
          d={mainRoutePath}
          fill="none"
          stroke="#3d1111" 
          strokeWidth="28" 
          strokeLinecap="round"
        />

        {/* 2. Inner Asphalt (Darker Red) */}
        <path
          d={mainRoutePath}
          fill="none"
          stroke="#7f2222" 
          strokeWidth="22" 
          strokeLinecap="round"
        />

        {/* 3. The Traffic Flow (Bright Dynamic Color) */}
        <path
          d={mainRoutePath}
          fill="none"
          stroke={mainRouteColor} 
          strokeWidth="12"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 8px rgba(255,50,50,0.4))' }}
        />

        {/* Markers */}
        <g transform={`translate(${pointA.x}, ${pointA.y})`}>
             <circle r="8" fill="#fff" stroke="#333" strokeWidth="2"/>
             <text x="-20" y="5" fontWeight="bold" fontSize="12" fill="white">A</text>
        </g>
        <g transform={`translate(${pointB.x}, ${pointB.y})`}>
             <circle r="8" fill="#fff" stroke="#333" strokeWidth="2"/>
             <text x="20" y="5" fontWeight="bold" fontSize="12" fill="white">B</text>
        </g>

      </svg>
      
      <div className="mari-state-indicator">
        MARI: {mari.value.toFixed(2)}
      </div>
    </div>
  );
};