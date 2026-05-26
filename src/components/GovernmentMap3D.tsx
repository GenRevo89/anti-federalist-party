'use client';

import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { GovernmentAgency, AuditStatus } from '@/types/government';

interface GraphNode {
  agency: GovernmentAgency;
  position: [number, number, number];
  color: string;
  size: number;
}

interface GraphLink {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
}

// Helper to parse rgba strings for Three.js compatibility (prevents Color Alpha warnings)
function parseRgba(colorStr: string) {
  if (colorStr.startsWith('rgba')) {
    const match = colorStr.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/);
    if (match) {
      const r = match[1];
      const g = match[2];
      const b = match[3];
      const a = parseFloat(match[4]);
      return {
        color: `rgb(${r},${g},${b})`,
        opacity: a
      };
    }
  }
  return { color: colorStr, opacity: 1.0 };
}

// Upgraded outward-branching layout positioning solver with Central US Gov Core and multiple perspectives
function useGraphLayout(
  agencies: GovernmentAgency[], 
  selectedYear: number, 
  selectedAgencyId?: string, 
  searchTerm?: string,
  layout3d: 'cosmic' | 'helix' | 'swarm' = 'cosmic',
  colorScheme3d: 'audit' | 'lineage' | 'budget' | 'personnel' = 'audit'
) {
  return useMemo(() => {
    // Map active agencies by ID for parent validation
    const activeMap: { [id: string]: GovernmentAgency } = {};
    agencies.forEach(ag => {
      const isBorn = ag.establishedYear <= selectedYear;
      const isStillActive = ag.dissolvedYear === null || ag.dissolvedYear >= selectedYear;
      if (isBorn && isStillActive) {
        activeMap[ag.id] = ag;
      }
    });

    const query = (searchTerm || '').trim().toLowerCase();

    // Helper to see if an agency matches query
    const matchesQuery = (ag: GovernmentAgency): boolean => {
      if (!query) return true;
      return !!(ag.name.toLowerCase().includes(query) || 
        (ag.abbreviation && ag.abbreviation.toLowerCase().includes(query)));
    };

    const nodes: { [id: string]: GraphNode } = {};
    const links: GraphLink[] = [];

    // Group by parent
    const childrenMap: { [parentId: string]: GovernmentAgency[] } = {};
    const roots: GovernmentAgency[] = [];

    Object.keys(activeMap).forEach(id => {
      const ag = activeMap[id];
      if (ag.parentAgencyId && activeMap[ag.parentAgencyId]) {
        if (!childrenMap[ag.parentAgencyId]) {
          childrenMap[ag.parentAgencyId] = [];
        }
        childrenMap[ag.parentAgencyId].push(ag);
      } else {
        roots.push(ag);
      }
    });

    // 1. Create a Monumental Central Core Node representing the central US Federal Government
    const usGovAgency: GovernmentAgency = {
      id: 'united-states-government',
      name: 'United States Federal Government',
      abbreviation: 'USGOV',
      parentAgencyId: null,
      establishedYear: 1789,
      dissolvedYear: null,
      description: 'The centralized federal administrative apparatus of the United States of America. Governs all three branches of state, controlling all executive departments, administrative bureaus, and independent regulatory agencies. The GAO has repeatedly issued a Disclaimer of Opinion on the consolidated financial statements of the federal government due to systemic material weaknesses.',
      snapshots: {}
    };

    // Dynamically calculate aggregate annual snapshots for the central government node
    for (let yr = 1789; yr <= 2026; yr++) {
      let sumBudget = 0;
      let sumOutlay = 0;
      let sumPersonnel = 0;

      roots.forEach(r => {
        const snap = r.snapshots[yr];
        if (snap) {
          sumBudget += snap.budgetEnacted;
          sumOutlay += snap.budgetOutlay;
          sumPersonnel += snap.civilianCount;
        }
      });

      if (sumPersonnel > 0) {
        usGovAgency.snapshots[yr] = {
          budgetEnacted: Number(sumBudget.toFixed(4)),
          budgetOutlay: Number(sumOutlay.toFixed(4)),
          civilianCount: sumPersonnel,
          auditStatus: yr >= 1990 ? 'FAILED_DISCLAIMER' : 'UNAUDITED' // Globally failed to account for consolidated ledgers
        };
      }
    }

    const usGovMatch = matchesQuery(usGovAgency);
    nodes['united-states-government'] = {
      agency: usGovAgency,
      position: [0, 0, 0],
      color: usGovMatch ? '#FFFFFF' : '#111A24', // Radiant White Core
      size: selectedAgencyId === 'united-states-government' ? 0.45 : 0.28
    };

    // Colors mappings for lineage offshoots
    const LINEAGE_COLORS: { [rootId: string]: string } = {
      'state-department': '#00B4D8', // Bright Teal-Blue
      'treasury-department': '#FFB703', // Vibrant Gold
      'war-department': '#E63946', // War/Defense Crimson
      'defense-department': '#E63946',
      'justice-department': '#06D6A0', // Emerald Green
      'interior-department': '#8338EC', // Deep Purple
      'agriculture-department': '#F77F00', // Amber Orange
      'commerce-department': '#EC4899', // Hot Pink
      'labor-department': '#3A86FF', // Electric Blue
      'health-and-human-services-department': '#A8DADC', // Pastel Mint
      'housing-and-urban-development-department': '#FF006E', // Magenta
      'transportation-department': '#D62828', // Rust Red
      'energy-department': '#70E000', // Neon Green
      'education-department': '#FF9F1C', // Bright Orange
      'veterans-affairs-department': '#9B5DE5', // Lavender
      'homeland-security-department': '#00F5D4' // Bright Turquoise
    };

    const getRootParentId = (agencyId: string): string => {
      let currentId = agencyId;
      let visited = new Set<string>();
      while (activeMap[currentId] && activeMap[currentId].parentAgencyId) {
        if (visited.has(currentId)) break;
        visited.add(currentId);
        currentId = activeMap[currentId].parentAgencyId!;
      }
      return currentId;
    };

    const getNodeColor = (agency: GovernmentAgency, isMatch: boolean): string => {
      if (!isMatch) return '#111A24';
      if (agency.id === 'united-states-government') return '#FFFFFF';

      const snap = agency.snapshots[selectedYear];
      const auditStatus = snap ? snap.auditStatus : 'UNAUDITED';

      if (colorScheme3d === 'audit') {
        if (roots.some(r => r.id === agency.id)) return '#C9A94E';
        if (auditStatus === 'CLEAN') return '#2EC4B6';
        if (auditStatus === 'FAILED_DISCLAIMER') return '#EF4444';
        if (auditStatus === 'QUALIFIED' || auditStatus === 'ADVERSE') return '#F59E0B';
        return '#7F8C8D';
      }

      if (colorScheme3d === 'lineage') {
        const rootId = getRootParentId(agency.id);
        const matchedColor = LINEAGE_COLORS[rootId];
        if (matchedColor) return matchedColor;
        
        let hash = 0;
        for (let i = 0; i < rootId.length; i++) {
          hash = rootId.charCodeAt(i) + ((hash << 5) - hash);
        }
        const colors = ['#A8DADC', '#457B9D', '#E63946', '#1D3557', '#9B5DE5', '#F15BB5', '#FEE440', '#00F5D4', '#00BBF9'];
        const index = Math.abs(hash) % colors.length;
        return colors[index];
      }

      if (colorScheme3d === 'budget') {
        const budget = snap ? snap.budgetEnacted : 0;
        if (budget >= 100.0) return '#8B5CF6'; // Over $100B (Purple)
        if (budget >= 10.0) return '#F59E0B';  // $10B - $100B (Amber/Gold)
        if (budget >= 1.0) return '#2EC4B6';   // $1B - $10B (Teal)
        if (budget > 0.0) return '#7F8C8D';    // Under $1B (Gray)
        return '#252C36';                      // Minimal or Zero (Dark Slate)
      }

      if (colorScheme3d === 'personnel') {
        const personnel = snap ? snap.civilianCount : 0;
        if (personnel >= 100000) return '#EF4444'; // Massive regulatory centers (Red)
        if (personnel >= 10000) return '#F97316';  // $10K - $100K FTEs (Orange)
        if (personnel >= 1000) return '#EAB308';   // $1K - $10K FTEs (Yellow)
        if (personnel > 0) return '#10B981';       // Under $1K FTEs (Green)
        return '#252C36';                          // Zero/Minimal (Dark)
      }

      return '#7F8C8D';
    };

    const getLinkColor = (fromId: string, toNode: GraphNode, isMatch: boolean, defaultColor: string): string => {
      if (!isMatch) return 'rgba(38,50,68,0.005)';
      
      const isSelect = selectedAgencyId === 'united-states-government' || selectedAgencyId === toNode.agency.id || selectedAgencyId === fromId;
      if (isSelect) return '#2EC4B6'; // active highlights remain bright Teal

      if (colorScheme3d === 'lineage') {
        return `${toNode.color}0d`; // Faded lineage color offshoot line (~5% opacity)
      }
      if (colorScheme3d === 'budget') {
        return `${toNode.color}0d`; // Faded budget color flow line (~5% opacity)
      }
      if (colorScheme3d === 'personnel') {
        return `${toNode.color}0d`; // Faded headcount color line (~5% opacity)
      }

      return defaultColor;
    };

    if (layout3d === 'cosmic') {
      // Cosmic Tree layout (outward branching cones)
      // Differentiate major cabinets (with active children) from minor boards (0 active children)
      const majorRoots = roots.filter(r => childrenMap[r.id] && childrenMap[r.id].length > 0);
      const minorRoots = roots.filter(r => !childrenMap[r.id] || childrenMap[r.id].length === 0);

      // Position Major Cabinet Roots in an inner Fibonacci Sphere
      const numMajor = majorRoots.length;
      majorRoots.forEach((root, idx) => {
        const phi = Math.acos(1 - 2 * (idx + 0.5) / numMajor);
        const theta = idx * 2.399963229728653; // golden angle in radians

        const radius = 3.8; 
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);

        const isMatch = matchesQuery(root);
        const color = getNodeColor(root, isMatch);
        const size = root.id === selectedAgencyId ? 0.35 : isMatch ? 0.22 : 0.08;

        nodes[root.id] = {
          agency: root,
          position: [x, y, z],
          color,
          size
        };
      });

      // Position Minor independent Roots in an outer wider Fibonacci Sphere (star constellation)
      const numMinor = minorRoots.length;
      minorRoots.forEach((root, idx) => {
        const phi = Math.acos(1 - 2 * (idx + 0.5) / numMinor);
        const theta = idx * 2.399963229728653; // golden angle

        const radius = 7.0; 
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);

        const isMatch = matchesQuery(root);
        const color = getNodeColor(root, isMatch);
        const size = root.id === selectedAgencyId ? 0.22 : isMatch ? 0.06 : 0.02;

        nodes[root.id] = {
          agency: root,
          position: [x, y, z],
          color,
          size
        };
      });

      // Link Major Roots directly to the Central US Government core node
      majorRoots.forEach(root => {
        const node = nodes[root.id];
        if (node) {
          const isMatch = matchesQuery(root);
          const linkColor = getLinkColor('united-states-government', node, isMatch, 'rgba(201,169,78,0.05)');
          links.push({
            from: [0, 0, 0],
            to: node.position,
            color: linkColor
          });
        }
      });

      // Link Minor roots to Central US Gov Core
      minorRoots.forEach(root => {
        const node = nodes[root.id];
        if (node) {
          const isMatch = matchesQuery(root);
          const linkColor = getLinkColor('united-states-government', node, isMatch, 'rgba(38,50,68,0.06)');
          links.push({
            from: [0, 0, 0],
            to: node.position,
            color: linkColor
          });
        }
      });

      // Recursively position children orbiting parent nodes in outward-facing vector cones
      const positionChildren = (parentId: string, depth: number) => {
        const parentNode = nodes[parentId];
        if (!parentNode) return;

        const children = childrenMap[parentId] || [];
        const numChildren = children.length;
        if (numChildren === 0) return;

        const [px, py, pz] = parentNode.position;
        const orbitRadius = depth === 1 ? 2.2 : 1.0; 

        // Compute outward radial direction vector away from origin (0,0,0)
        const len = Math.sqrt(px * px + py * py + pz * pz) || 1;
        const dx = px / len;
        const dy = py / len;
        const dz = pz / len;

        // u and v perpendicular frame
        let ux = 1, uy = 0, uz = 0;
        if (Math.abs(dx) > 0.9) {
          ux = 0; uy = 1; uz = 0;
        }
        const dot = ux * dx + uy * dy + uz * dz;
        ux -= dot * dx;
        uy -= dot * dy;
        uz -= dot * dz;
        const uLen = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
        ux /= uLen;
        uy /= uLen;
        uz /= uLen;

        const vx = dy * uz - dz * uy;
        const vy = dz * ux - dx * uz;
        const vz = dx * uy - dy * ux;

        children.forEach((child, idx) => {
          const coneAngle = 0.55; 
          const theta = (idx / numChildren) * Math.PI * 2;

          const ox = Math.cos(theta) * Math.sin(coneAngle) * ux + Math.sin(theta) * Math.sin(coneAngle) * vx + Math.cos(coneAngle) * dx;
          const oy = Math.cos(theta) * Math.sin(coneAngle) * uy + Math.sin(theta) * Math.sin(coneAngle) * vy + Math.cos(coneAngle) * dy;
          const oz = Math.cos(theta) * Math.sin(coneAngle) * uz + Math.sin(theta) * Math.sin(coneAngle) * vz + Math.cos(coneAngle) * dz;

          const cx = px + orbitRadius * ox;
          const cy = py + orbitRadius * oy;
          const cz = pz + orbitRadius * oz;

          const isMatch = matchesQuery(child);
          const color = getNodeColor(child, isMatch);

          const size = child.id === selectedAgencyId 
            ? 0.22 
            : isMatch 
              ? (depth === 1 ? 0.08 : 0.05) 
              : 0.02;

          const childNode: GraphNode = {
            agency: child,
            position: [cx, cy, cz],
            color,
            size
          };

          nodes[child.id] = childNode;

          const linkColor = getLinkColor(parentId, childNode, isMatch, 'rgba(38,50,68,0.08)');
          links.push({
            from: [px, py, pz],
            to: [cx, cy, cz],
            color: linkColor
          });

          positionChildren(child.id, depth + 1);
        });
      };

      majorRoots.forEach(root => {
        positionChildren(root.id, 1);
      });

    } else if (layout3d === 'helix') {
      // Chronological Funnel Spiral layout
      const activeList = Object.values(activeMap).filter(ag => ag.id !== 'united-states-government');
      const sorted = [...activeList].sort((a, b) => a.establishedYear - b.establishedYear);
      const total = sorted.length;

      sorted.forEach((agency, idx) => {
        const theta = idx * 0.14; // spiral angle
        const yearDiff = selectedYear - 1789 || 1;
        const t = (agency.establishedYear - 1789) / yearDiff; // 0 to 1
        const y = -3.2 + t * 6.5; 
        
        const radius = 1.6 + t * 2.6; 
        const x = radius * Math.cos(theta);
        const z = radius * Math.sin(theta);

        const isMatch = matchesQuery(agency);
        const color = getNodeColor(agency, isMatch);

        const size = agency.id === selectedAgencyId
          ? 0.22
          : isMatch
            ? (roots.some(r => r.id === agency.id) ? 0.16 : 0.07)
            : 0.02;

        nodes[agency.id] = {
          agency,
          position: [x, y, z],
          color,
          size
        };
      });

      // Link creation for spiral
      sorted.forEach(agency => {
        const node = nodes[agency.id];
        if (!node) return;
        const isMatch = matchesQuery(agency);

        if (agency.parentAgencyId && activeMap[agency.parentAgencyId]) {
          const parentNode = nodes[agency.parentAgencyId];
          if (parentNode) {
            const linkColor = getLinkColor(agency.parentAgencyId, node, isMatch, 'rgba(38,50,68,0.08)');
            links.push({
              from: parentNode.position,
              to: node.position,
              color: linkColor
            });
          }
        } else {
          const [nx, ny, nz] = node.position;
          const linkColor = getLinkColor('united-states-government', node, isMatch, 'rgba(201,169,78,0.05)');
          links.push({
            from: [0, ny, 0],
            to: node.position,
            color: linkColor
          });
        }
      });

    } else if (layout3d === 'swarm') {
      // Centralized Galaxy (Virus Swarm) Layout
      const activeList = Object.values(activeMap).filter(ag => ag.id !== 'united-states-government');
      const total = activeList.length;

      activeList.forEach((agency, idx) => {
        const phi = Math.acos(1 - 2 * (idx + 0.5) / total);
        const theta = idx * 2.399963229728653; // golden angle

        const radius = 4.2;
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);

        const isMatch = matchesQuery(agency);
        const color = getNodeColor(agency, isMatch);

        const size = agency.id === selectedAgencyId
          ? 0.22
          : isMatch
            ? (roots.some(r => r.id === agency.id) ? 0.16 : 0.07)
            : 0.02;

        nodes[agency.id] = {
          agency,
          position: [x, y, z],
          color,
          size
        };
      });

      // Link creation for swarm
      activeList.forEach(agency => {
        const node = nodes[agency.id];
        if (!node) return;
        const isMatch = matchesQuery(agency);

        if (agency.parentAgencyId && activeMap[agency.parentAgencyId]) {
          const parentNode = nodes[agency.parentAgencyId];
          if (parentNode) {
            const linkColor = getLinkColor(agency.parentAgencyId, node, isMatch, 'rgba(38,50,68,0.08)');
            links.push({
              from: parentNode.position,
              to: node.position,
              color: linkColor
            });
          }
        } else {
          const linkColor = getLinkColor('united-states-government', node, isMatch, 'rgba(201,169,78,0.05)');
          links.push({
            from: [0, 0, 0],
            to: node.position,
            color: linkColor
          });
        }
      });
    }

    return {
      nodes: Object.values(nodes),
      links
    };
  }, [agencies, selectedYear, selectedAgencyId, searchTerm, layout3d, colorScheme3d]);
}

// 3D Connection Link lines (compatible with Three.js Color alpha limitations)
function LinkLine({ from, to, color }: { from: [number, number, number]; to: [number, number, number]; color: string }) {
  const points = useMemo(() => [new THREE.Vector3(...from), new THREE.Vector3(...to)], [from, to]);
  const lineGeom = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
  
  const { color: parsedColor, opacity } = useMemo(() => parseRgba(color), [color]);

  const lineMaterial = useMemo(() => new THREE.LineBasicMaterial({
    color: parsedColor,
    transparent: true,
    opacity: opacity
  }), [parsedColor, opacity]);

  const lineObj = useMemo(() => new THREE.Line(lineGeom, lineMaterial), [lineGeom, lineMaterial]);

  return <primitive object={lineObj} />;
}

// Interactive 3D Node Sphere
function NodeSphere({ 
  node, 
  isSelected, 
  onSelect, 
  hoveredId, 
  setHoveredId 
}: { 
  node: GraphNode; 
  isSelected: boolean; 
  onSelect: (agency: GovernmentAgency) => void;
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const isHovered = hoveredId === node.agency.id;

  useFrame((state) => {
    if (meshRef.current) {
      if (isSelected || isHovered) {
        // Neon pulse animation when hovered or selected
        const pulse = 1.0 + Math.sin(state.clock.elapsedTime * 8) * 0.12;
        meshRef.current.scale.setScalar(pulse);
      } else {
        meshRef.current.scale.setScalar(1.0);
      }
    }
  });

  return (
    <mesh 
      ref={meshRef}
      position={node.position} 
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.agency);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHoveredId(node.agency.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'default';
        setHoveredId(null);
      }}
    >
      <sphereGeometry args={[node.size, 16, 16]} />
      <meshStandardMaterial 
        color={node.color} 
        emissive={node.color}
        emissiveIntensity={isSelected ? 2.0 : isHovered ? 1.0 : 0.3}
        roughness={0.2}
        metalness={0.6}
      />
      {isHovered && (
        <Html distanceFactor={8} position={[0, node.size + 0.15, 0]} pointerEvents="none">
          <div style={{
            background: 'rgba(8, 8, 12, 0.95)',
            border: '1px solid rgba(46,196,182,0.4)',
            borderRadius: '6px',
            padding: '6px 10px',
            color: '#F0EDE6',
            fontFamily: 'var(--font-display)',
            fontSize: '0.7rem',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ color: '#2EC4B6', fontFamily: 'var(--font-mono)' }}>
              {node.agency.abbreviation || 'AGENCY'}
            </span>
            <span style={{ color: 'rgba(240,237,230,0.6)', fontWeight: 500 }}>
              {node.agency.name.length > 35 ? `${node.agency.name.substring(0, 35)}...` : node.agency.name}
            </span>
          </div>
        </Html>
      )}
    </mesh>
  );
}

// Inner canvas logic to map and render links & nodes
function GraphScene({ 
  nodes, 
  links, 
  selectedAgencyId, 
  onSelect 
}: { 
  nodes: GraphNode[]; 
  links: GraphLink[]; 
  selectedAgencyId?: string; 
  onSelect: (agency: GovernmentAgency) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.5} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />
      
      {/* 3D Connecting Lines */}
      {links.map((link, idx) => (
        <LinkLine key={`link-${idx}`} from={link.from} to={link.to} color={link.color} />
      ))}
      
      {/* 3D Spherical Nodes */}
      {nodes.map((node) => (
        <NodeSphere 
          key={node.agency.id} 
          node={node} 
          isSelected={node.agency.id === selectedAgencyId}
          onSelect={onSelect}
          hoveredId={hoveredId}
          setHoveredId={setHoveredId}
        />
      ))}
      
      <OrbitControls 
        enableDamping={true} 
        dampingFactor={0.05} 
        maxDistance={15} 
        minDistance={2} 
      />
    </>
  );
}

interface GovernmentMap3DProps {
  agencies: GovernmentAgency[];
  selectedYear: number;
  selectedAgency: GovernmentAgency | null;
  onSelect: (agency: GovernmentAgency) => void;
  searchTerm?: string;
  layout3d: 'cosmic' | 'helix' | 'swarm';
  colorScheme3d: 'audit' | 'lineage' | 'budget' | 'personnel';
}

export default function GovernmentMap3D({ 
  agencies, 
  selectedYear, 
  selectedAgency, 
  onSelect,
  searchTerm,
  layout3d,
  colorScheme3d
}: GovernmentMap3DProps) {
  const { nodes, links } = useGraphLayout(agencies, selectedYear, selectedAgency?.id, searchTerm, layout3d, colorScheme3d);

  return (
    <div style={{
      width: '100%',
      height: '600px',
      borderRadius: '1rem',
      border: '1px solid rgba(255,255,255,0.06)',
      background: 'rgba(8, 8, 12, 0.75)',
      backdropFilter: 'blur(20px)',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.6), 0 8px 32px rgba(0, 0, 0, 0.3)'
    }}>
      {/* 3D WebGL Canvas */}
      <Canvas camera={{ position: [0, 0, 8.0], fov: 55 }}>
        <GraphScene 
          nodes={nodes} 
          links={links} 
          selectedAgencyId={selectedAgency?.id} 
          onSelect={onSelect} 
        />
      </Canvas>

      {/* 3D Graph Floating Legend & Instructions Overlay */}
      <div style={{
        position: 'absolute',
        bottom: '1rem',
        left: '1rem',
        background: 'rgba(8, 8, 12, 0.90)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '8px',
        padding: '0.75rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        pointerEvents: 'none',
        zIndex: 10
      }}>
        <span style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ash)' }}>
          {colorScheme3d === 'audit' && 'Audit Opinion Key'}
          {colorScheme3d === 'lineage' && 'Branch Lineage Key'}
          {colorScheme3d === 'budget' && 'Fiscal Velocity Key'}
          {colorScheme3d === 'personnel' && 'Regulatory Density Key'}
        </span>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.65rem', fontWeight: 600 }}>
          {colorScheme3d === 'audit' && (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#FFFFFF' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} /> US Gov Core
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#C9A94E' }} /> Cabinet Root
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#2EC4B6' }} /> Clean Audit
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F59E0B' }} /> Warning Audit
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }} /> Disclaimer/Fail
              </span>
            </>
          )}
          {colorScheme3d === 'lineage' && (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#FFFFFF' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} /> US Gov Core
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00B4D8' }} /> State
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFB703' }} /> Treasury
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E63946' }} /> Defense
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#06D6A0' }} /> Justice
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8338EC' }} /> Interior
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F77F00' }} /> Agriculture
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3A86FF' }} /> Labor
              </span>
            </>
          )}
          {colorScheme3d === 'budget' && (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#FFFFFF' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} /> US Gov Core
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#8B5CF6' }} /> &ge; $100B Enacted
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F59E0B' }} /> $10B - $100B
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#2EC4B6' }} /> $1B - $10B
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#7F8C8D' }} /> &lt; $1B
              </span>
            </>
          )}
          {colorScheme3d === 'personnel' && (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#FFFFFF' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} /> US Gov Core
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }} /> &ge; 100K FTEs
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F97316' }} /> 10K - 100K FTEs
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EAB308' }} /> 1K - 10K FTEs
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--cream)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} /> &lt; 1K FTEs
              </span>
            </>
          )}
        </div>
      </div>

      <div style={{
        position: 'absolute',
        top: '1rem',
        right: '1rem',
        background: 'rgba(8, 8, 12, 0.90)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '8px',
        padding: '6px 10px',
        fontSize: '0.6rem',
        color: 'var(--ash)',
        pointerEvents: 'none',
        zIndex: 10
      }}>
        Drag to Rotate | Scroll to Zoom | Click Nodes
      </div>
    </div>
  );
}
