import { Location, Device } from './types';

const DEVICES_PER_LOCATION = 10;
const LOCATIONS_COUNT = 20;

const generateDevices = (locId: number): Device[] => {
  return Array.from({ length: DEVICES_PER_LOCATION }).map((_, i) => ({
    id: `loc${locId}-dev${i + 1}`,
    name: `Device ${locId}-${i + 1} (Pressure/Temp)`,
    type: i % 2 === 0 ? 'analog_gauge' : 'digital_meter',
    value: '',
    status: 'pending',
  }));
};

export const INITIAL_LOCATIONS: Location[] = Array.from({ length: LOCATIONS_COUNT }).map((_, i) => ({
  id: i + 1,
  name: `Checkpoint ${String.fromCharCode(65 + i)} - Zone ${i + 1}`,
  lat: 0,
  lng: 0,
  status: 'pending',
  devices: generateDevices(i + 1),
}));

export const MOCK_GEO = {
  lat: 25.0330,
  lng: 121.5654
};

// Tech style SVG map approximating the user's image (Dark bg, blue/cyan paths, red pin)
const SVG_MAP = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" style="background-color:#0f172a">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" stroke-width="1"/>
    </pattern>
    <marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L9,3 z" fill="#22d3ee" />
    </marker>
    <filter id="glow">
      <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  
  <!-- Background Grid -->
  <rect width="100%" height="100%" fill="url(#grid)" />
  
  <!-- Schematic Lines (Background Context) -->
  <path d="M 50 350 L 150 350 L 150 100 L 700 100" fill="none" stroke="#334155" stroke-width="4" opacity="0.3" />
  <rect x="650" y="80" width="100" height="150" fill="none" stroke="#334155" stroke-width="2" opacity="0.3" />
  <path d="M 120 380 L 120 250" fill="none" stroke="#334155" stroke-width="2" opacity="0.3" />

  <!-- Route Path (Dashed) -->
  <path d="M 100 300 L 350 180 L 550 180 L 650 220" fill="none" stroke="#06b6d4" stroke-width="3" stroke-dasharray="12,8" filter="url(#glow)" />
  
  <!-- Waypoint Indicator Arrows -->
  <path d="M 350 180 L 351 180" stroke="#22d3ee" stroke-width="0" marker-end="url(#arrow)" />
  <path d="M 550 180 L 551 180" stroke="#22d3ee" stroke-width="0" marker-end="url(#arrow)" />

  <!-- Checkpoint 22 (Blue Circle) -->
  <circle cx="100" cy="300" r="22" fill="#1e3a8a" stroke="#60a5fa" stroke-width="3" />
  <circle cx="100" cy="300" r="28" fill="none" stroke="#60a5fa" stroke-width="1" stroke-dasharray="4,4" opacity="0.6" />
  <text x="100" y="306" font-family="monospace" font-weight="bold" font-size="16" fill="white" text-anchor="middle">22</text>
  <path d="M 100 270 L 100 260" stroke="#22d3ee" stroke-width="2" marker-end="url(#arrow)" />

  <!-- Checkpoint 23 (Red Pin) -->
  <g transform="translate(650, 220)">
    <path d="M 0 0 C -15 -30 -25 -45 -25 -60 C -25 -80 -10 -95 10 -95 C 30 -95 45 -80 45 -60 C 45 -45 35 -30 20 0 Z" fill="#ef4444" stroke="white" stroke-width="2" transform="translate(-10, 0)" />
    <circle cx="0" cy="-60" r="14" fill="#991b1b" />
    <text x="0" y="-55" font-family="monospace" font-weight="bold" font-size="14" fill="white" text-anchor="middle">23</text>
  </g>
  <path d="M 650 190 L 650 200" stroke="#22d3ee" stroke-width="2" marker-end="url(#arrow)" />

</svg>
`;

export const DEFAULT_SITE_MAP = `data:image/svg+xml;base64,${btoa(SVG_MAP)}`;