"use client";

import { useRef, useMemo, useState, useEffect, Suspense, type ComponentRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html, Stars } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { RotateCcw } from "lucide-react";
import { GovernmentAgency } from "@/types/government";

const MAX_NODES = 650;
const MAX_LINKS = 700;

interface GraphNode {
  agency: GovernmentAgency;
  position: [number, number, number];
  parentId: string | null;
  color: string;
  size: number;
  isMatch: boolean;
}

interface GraphLink {
  fromId: string;
  toId: string;
  color: string;
  isHighlighted: boolean;
}

const LINEAGE_COLORS: Record<string, string> = {
  "state-department": "#00B4D8",
  "treasury-department": "#FFB703",
  "war-department": "#E63946",
  "defense-department": "#E63946",
  "justice-department": "#06D6A0",
  "interior-department": "#8338EC",
  "agriculture-department": "#F77F00",
  "commerce-department": "#EC4899",
  "labor-department": "#3A86FF",
  "health-and-human-services-department": "#A8DADC",
  "housing-and-urban-development-department": "#FF006E",
  "transportation-department": "#D62828",
  "energy-department": "#70E000",
  "education-department": "#FF9F1C",
  "veterans-affairs-department": "#9B5DE5",
  "homeland-security-department": "#00F5D4",
};

function useGraphLayout(
  agencies: GovernmentAgency[],
  selectedYear: number,
  selectedAgencyId?: string,
  searchTerm?: string,
  layout3d: "cosmic" | "helix" | "swarm" = "cosmic",
  colorScheme3d: "audit" | "lineage" | "budget" | "personnel" = "audit"
) {
  return useMemo(() => {
    const activeMap: Record<string, GovernmentAgency> = {};
    for (const ag of agencies) {
      const isBorn = ag.establishedYear <= selectedYear;
      const isStillActive = ag.dissolvedYear === null || ag.dissolvedYear >= selectedYear;
      if (isBorn && isStillActive) {
        activeMap[ag.id] = ag;
      }
    }

    const query = (searchTerm || "").trim().toLowerCase();
    const matchesQuery = (ag: GovernmentAgency): boolean => {
      if (!query) return true;
      return !!(
        ag.name.toLowerCase().includes(query) ||
        (ag.abbreviation && ag.abbreviation.toLowerCase().includes(query))
      );
    };

    const childrenMap: Record<string, GovernmentAgency[]> = {};
    const roots: GovernmentAgency[] = [];
    for (const id of Object.keys(activeMap)) {
      const ag = activeMap[id];
      if (ag.parentAgencyId && activeMap[ag.parentAgencyId]) {
        if (!childrenMap[ag.parentAgencyId]) childrenMap[ag.parentAgencyId] = [];
        childrenMap[ag.parentAgencyId].push(ag);
      } else {
        roots.push(ag);
      }
    }

    // Build lineage ancestor set for selected agency so its full path glows
    const lineageSet = new Set<string>();
    if (selectedAgencyId) {
      lineageSet.add(selectedAgencyId);
      lineageSet.add("united-states-government");
      let cur = selectedAgencyId;
      let guard = 0;
      while (activeMap[cur]?.parentAgencyId && guard < 12) {
        const pid = activeMap[cur].parentAgencyId!;
        lineageSet.add(pid);
        cur = pid;
        guard++;
      }
      // Also highlight direct children of selected agency
      for (const ch of childrenMap[selectedAgencyId] || []) {
        lineageSet.add(ch.id);
      }
    }

    // Monumental Central US Government Core Node
    const usGovAgency: GovernmentAgency = {
      id: "united-states-government",
      name: "United States Federal Government",
      abbreviation: "USGOV",
      parentAgencyId: null,
      establishedYear: 1789,
      dissolvedYear: null,
      description:
        "The centralized federal administrative apparatus of the United States of America. Governs all three branches of state, controlling all executive departments, administrative bureaus, and independent regulatory agencies. The GAO has repeatedly issued a Disclaimer of Opinion on the consolidated financial statements of the federal government due to systemic material weaknesses.",
      snapshots: {},
    };

    // Fast single-year aggregate for selected year (plus neighbor years)
    let sumBudget = 0;
    let sumOutlay = 0;
    let sumPersonnel = 0;
    for (const r of roots) {
      const snap = r.snapshots[selectedYear];
      if (snap) {
        sumBudget += snap.budgetEnacted;
        sumOutlay += snap.budgetOutlay;
        sumPersonnel += snap.civilianCount;
      }
    }
    usGovAgency.snapshots[selectedYear] = {
      budgetEnacted: Number(sumBudget.toFixed(4)),
      budgetOutlay: Number(sumOutlay.toFixed(4)),
      civilianCount: sumPersonnel,
      auditStatus: selectedYear >= 1990 ? "FAILED_DISCLAIMER" : "UNAUDITED",
    };

    const getRootParentId = (agencyId: string): string => {
      let currentId = agencyId;
      const visited = new Set<string>();
      while (activeMap[currentId]?.parentAgencyId) {
        if (visited.has(currentId)) break;
        visited.add(currentId);
        currentId = activeMap[currentId].parentAgencyId!;
      }
      return currentId;
    };

    const rootIds = new Set(roots.map((r) => r.id));

    const getNodeColor = (agency: GovernmentAgency, isMatch: boolean): string => {
      if (!isMatch) return "#141D2A";
      if (agency.id === "united-states-government") return "#FFFFFF";

      if (selectedAgencyId && !lineageSet.has(agency.id)) {
        return "#1B2534";
      }

      const snap = agency.snapshots[selectedYear];
      const auditStatus = snap ? snap.auditStatus : "UNAUDITED";

      if (colorScheme3d === "audit") {
        if (rootIds.has(agency.id)) return "#C9A94E";
        if (auditStatus === "CLEAN") return "#2EC4B6";
        if (auditStatus === "FAILED_DISCLAIMER") return "#EF4444";
        if (auditStatus === "QUALIFIED" || auditStatus === "ADVERSE") return "#F59E0B";
        return "#7F8C8D";
      }

      if (colorScheme3d === "lineage") {
        const rootId = getRootParentId(agency.id);
        if (LINEAGE_COLORS[rootId]) return LINEAGE_COLORS[rootId];
        let hash = 0;
        for (let i = 0; i < rootId.length; i++) {
          hash = rootId.charCodeAt(i) + ((hash << 5) - hash);
        }
        const colors = ["#A8DADC", "#457B9D", "#E63946", "#9B5DE5", "#F15BB5", "#FEE440", "#00F5D4", "#00BBF9"];
        return colors[Math.abs(hash) % colors.length];
      }

      if (colorScheme3d === "budget") {
        const budget = snap ? snap.budgetEnacted : 0;
        if (budget >= 100.0) return "#8B5CF6";
        if (budget >= 10.0) return "#F59E0B";
        if (budget >= 1.0) return "#2EC4B6";
        if (budget > 0.0) return "#7F8C8D";
        return "#2A3444";
      }

      const personnel = snap ? snap.civilianCount : 0;
      if (personnel >= 100000) return "#EF4444";
      if (personnel >= 10000) return "#F97316";
      if (personnel >= 1000) return "#EAB308";
      if (personnel > 0) return "#10B981";
      return "#2A3444";
    };

    const nodesMap: Record<string, GraphNode> = {};
    const links: GraphLink[] = [];

    const usGovMatch = matchesQuery(usGovAgency);
    nodesMap["united-states-government"] = {
      agency: usGovAgency,
      position: [0, 0, 0],
      parentId: null,
      color: usGovMatch ? "#FFFFFF" : "#182230",
      size: selectedAgencyId === "united-states-government" ? 0.42 : 0.28,
      isMatch: usGovMatch,
    };

    if (layout3d === "cosmic") {
      const majorRoots = roots.filter((r) => (childrenMap[r.id]?.length || 0) > 0);
      const minorRoots = roots.filter((r) => !childrenMap[r.id] || childrenMap[r.id].length === 0);

      majorRoots.forEach((root, idx) => {
        const phi = Math.acos(1 - (2 * (idx + 0.5)) / Math.max(1, majorRoots.length));
        const theta = idx * 2.399963229728653;
        const radius = 3.8;
        const pos: [number, number, number] = [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta),
        ];
        const isMatch = matchesQuery(root);
        const color = getNodeColor(root, isMatch);
        nodesMap[root.id] = {
          agency: root,
          position: pos,
          parentId: "united-states-government",
          color,
          size: root.id === selectedAgencyId ? 0.34 : isMatch ? 0.2 : 0.07,
          isMatch,
        };
        links.push({
          fromId: "united-states-government",
          toId: root.id,
          color: lineageSet.has(root.id) ? "#2EC4B6" : color,
          isHighlighted: lineageSet.has(root.id),
        });
      });

      minorRoots.forEach((root, idx) => {
        const phi = Math.acos(1 - (2 * (idx + 0.5)) / Math.max(1, minorRoots.length));
        const theta = idx * 2.399963229728653;
        const radius = 6.9;
        const pos: [number, number, number] = [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta),
        ];
        const isMatch = matchesQuery(root);
        const color = getNodeColor(root, isMatch);
        nodesMap[root.id] = {
          agency: root,
          position: pos,
          parentId: "united-states-government",
          color,
          size: root.id === selectedAgencyId ? 0.22 : isMatch ? 0.065 : 0.025,
          isMatch,
        };
        links.push({
          fromId: "united-states-government",
          toId: root.id,
          color: lineageSet.has(root.id) ? "#2EC4B6" : color,
          isHighlighted: lineageSet.has(root.id),
        });
      });

      const positionChildren = (parentId: string, depth: number) => {
        const parentNode = nodesMap[parentId];
        if (!parentNode) return;
        const children = childrenMap[parentId] || [];
        if (children.length === 0) return;

        const [px, py, pz] = parentNode.position;
        const orbitRadius = depth === 1 ? 2.15 : 1.05;
        const len = Math.sqrt(px * px + py * py + pz * pz) || 1;
        const dx = px / len;
        const dy = py / len;
        const dz = pz / len;

        let ux = Math.abs(dx) > 0.9 ? 0 : 1;
        let uy = Math.abs(dx) > 0.9 ? 1 : 0;
        let uz = 0;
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
          const coneAngle = 0.58;
          const theta = (idx / children.length) * Math.PI * 2;
          const ox = Math.cos(theta) * Math.sin(coneAngle) * ux + Math.sin(theta) * Math.sin(coneAngle) * vx + Math.cos(coneAngle) * dx;
          const oy = Math.cos(theta) * Math.sin(coneAngle) * uy + Math.sin(theta) * Math.sin(coneAngle) * vy + Math.cos(coneAngle) * dy;
          const oz = Math.cos(theta) * Math.sin(coneAngle) * uz + Math.sin(theta) * Math.sin(coneAngle) * vz + Math.cos(coneAngle) * dz;

          const isMatch = matchesQuery(child);
          const color = getNodeColor(child, isMatch);
          nodesMap[child.id] = {
            agency: child,
            position: [px + orbitRadius * ox, py + orbitRadius * oy, pz + orbitRadius * oz],
            parentId,
            color,
            size: child.id === selectedAgencyId ? 0.22 : isMatch ? (depth === 1 ? 0.085 : 0.055) : 0.025,
            isMatch,
          };
          links.push({
            fromId: parentId,
            toId: child.id,
            color: lineageSet.has(child.id) && lineageSet.has(parentId) ? "#2EC4B6" : color,
            isHighlighted: lineageSet.has(child.id) && lineageSet.has(parentId),
          });
          positionChildren(child.id, depth + 1);
        });
      };

      majorRoots.forEach((root) => positionChildren(root.id, 1));
    } else if (layout3d === "helix") {
      const activeList = Object.values(activeMap).filter((ag) => ag.id !== "united-states-government");
      const sorted = [...activeList].sort((a, b) => a.establishedYear - b.establishedYear);
      const yearDiff = Math.max(1, selectedYear - 1789);

      sorted.forEach((agency, idx) => {
        const theta = idx * 0.16;
        const t = (agency.establishedYear - 1789) / yearDiff;
        const y = -3.4 + t * 6.8;
        const radius = 1.55 + t * 2.8;
        const isMatch = matchesQuery(agency);
        const color = getNodeColor(agency, isMatch);
        const parentId = agency.parentAgencyId && activeMap[agency.parentAgencyId]
          ? agency.parentAgencyId
          : "united-states-government";

        nodesMap[agency.id] = {
          agency,
          position: [radius * Math.cos(theta), y, radius * Math.sin(theta)],
          parentId,
          color,
          size: agency.id === selectedAgencyId ? 0.22 : isMatch ? (rootIds.has(agency.id) ? 0.16 : 0.075) : 0.025,
          isMatch,
        };
        links.push({
          fromId: parentId,
          toId: agency.id,
          color: lineageSet.has(agency.id) ? "#2EC4B6" : color,
          isHighlighted: lineageSet.has(agency.id),
        });
      });
    } else {
      const activeList = Object.values(activeMap).filter((ag) => ag.id !== "united-states-government");
      const total = Math.max(1, activeList.length);
      activeList.forEach((agency, idx) => {
        const phi = Math.acos(1 - (2 * (idx + 0.5)) / total);
        const theta = idx * 2.399963229728653;
        const radius = 4.3;
        const isMatch = matchesQuery(agency);
        const color = getNodeColor(agency, isMatch);
        const parentId = agency.parentAgencyId && activeMap[agency.parentAgencyId]
          ? agency.parentAgencyId
          : "united-states-government";

        nodesMap[agency.id] = {
          agency,
          position: [
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta),
          ],
          parentId,
          color,
          size: agency.id === selectedAgencyId ? 0.22 : isMatch ? (rootIds.has(agency.id) ? 0.16 : 0.075) : 0.025,
          isMatch,
        };
        links.push({
          fromId: parentId,
          toId: agency.id,
          color: lineageSet.has(agency.id) ? "#2EC4B6" : color,
          isHighlighted: lineageSet.has(agency.id),
        });
      });
    }

    return { nodes: Object.values(nodesMap), links };
  }, [agencies, selectedYear, selectedAgencyId, searchTerm, layout3d, colorScheme3d]);
}

/* ---------- 2-Draw-Call Instanced Graph Engine with Spring Morphing & Camera Fly-To ---------- */
function InstancedGraphScene({
  nodes,
  links,
  selectedAgencyId,
  onSelect,
  resetSignal,
}: {
  nodes: GraphNode[];
  links: GraphLink[];
  selectedAgencyId?: string;
  onSelect: (agency: GovernmentAgency) => void;
  resetSignal: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const linesGeomRef = useRef<THREE.BufferGeometry>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Persistent per-agency animated 3D state for silky morphing between years & layouts
  const animPosMap = useRef<Map<string, THREE.Vector3>>(new Map());
  const animScaleMap = useRef<Map<string, number>>(new Map());

  // Camera fly-to state
  const flyTarget = useRef<THREE.Vector3 | null>(null);
  const flyCamPos = useRef<THREE.Vector3 | null>(null);
  const isUserDragging = useRef(false);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratchColor = useMemo(() => new THREE.Color(), []);
  const dimLineColor = useMemo(() => new THREE.Color("#1E2C3E"), []);

  const linePositions = useMemo(() => new Float32Array(MAX_LINKS * 2 * 3), []);
  const lineColors = useMemo(() => new Float32Array(MAX_LINKS * 2 * 3), []);

  // Build quick index map for links
  const nodeIndexById = useMemo(() => {
    const map = new Map<string, number>();
    nodes.forEach((n, idx) => map.set(n.agency.id, idx));
    return map;
  }, [nodes]);

  // Trigger smooth camera fly-to when selectedAgencyId changes
  useEffect(() => {
    if (!selectedAgencyId) return;
    const targetNode = nodes.find((n) => n.agency.id === selectedAgencyId);
    if (!targetNode) return;
    const [x, y, z] = targetNode.position;
    const tVec = new THREE.Vector3(x, y, z);
    flyTarget.current = tVec;

    const dir = tVec.lengthSq() > 0.01 ? tVec.clone().normalize() : new THREE.Vector3(0, 0.2, 1).normalize();
    const dist = selectedAgencyId === "united-states-government" ? 8.2 : 4.2;
    flyCamPos.current = tVec.clone().addScaledVector(dir, dist).add(new THREE.Vector3(0, 0.7, 0));
  }, [selectedAgencyId, nodes]);

  // Reset camera on signal
  useEffect(() => {
    if (resetSignal === 0) return;
    flyTarget.current = new THREE.Vector3(0, 0, 0);
    flyCamPos.current = new THREE.Vector3(0, 0.6, 9.2);
  }, [resetSignal]);

  // Reset hovered index if nodes array shrinks
  useEffect(() => {
    if (hoveredIdx !== null && hoveredIdx >= nodes.length) {
      setHoveredIdx(null);
    }
  }, [nodes.length, hoveredIdx]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const time = clock.getElapsedTime();
    const posLerp = 1 - Math.exp(-6.5 * delta);
    const scaleLerp = 1 - Math.exp(-8.0 * delta);

    // 1. Update InstancedMesh for all nodes in 1 draw call
    const mesh = meshRef.current;
    if (mesh) {
      const count = Math.min(nodes.length, MAX_NODES);
      mesh.count = count;

      for (let i = 0; i < count; i++) {
        const node = nodes[i];
        const id = node.agency.id;

        let cur = animPosMap.current.get(id);
        if (!cur) {
          // Newly born agencies bloom outward from their parent's position (or origin)
          const parentPos = node.parentId ? animPosMap.current.get(node.parentId) : null;
          cur = parentPos ? parentPos.clone() : new THREE.Vector3(0, 0, 0);
          animPosMap.current.set(id, cur);
          animScaleMap.current.set(id, 0.001);
        }

        cur.x += (node.position[0] - cur.x) * posLerp;
        cur.y += (node.position[1] - cur.y) * posLerp;
        cur.z += (node.position[2] - cur.z) * posLerp;

        const isSel = id === selectedAgencyId;
        const isHov = i === hoveredIdx;
        const pulse = isSel || isHov ? 1.15 + Math.sin(time * 7) * 0.14 : 1.0;
        const targetScale = node.size * pulse;
        const prevScale = animScaleMap.current.get(id) ?? node.size;
        const nextScale = prevScale + (targetScale - prevScale) * scaleLerp;
        animScaleMap.current.set(id, nextScale);

        dummy.position.copy(cur);
        dummy.scale.setScalar(nextScale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);

        scratchColor.set(node.color);
        if (isSel || isHov) {
          scratchColor.multiplyScalar(1.45);
        }
        mesh.setColorAt(i, scratchColor);
      }

      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // 2. Update merged LineSegments for all vascular links in 1 draw call
    const lGeom = linesGeomRef.current;
    if (lGeom) {
      const lPosAttr = lGeom.getAttribute("position") as THREE.BufferAttribute;
      const lColAttr = lGeom.getAttribute("color") as THREE.BufferAttribute;
      const pArr = lPosAttr.array as Float32Array;
      const cArr = lColAttr.array as Float32Array;

      let written = 0;
      const limit = Math.min(links.length, MAX_LINKS);
      for (let i = 0; i < limit; i++) {
        const lk = links[i];
        const a = animPosMap.current.get(lk.fromId);
        const b = animPosMap.current.get(lk.toId);
        if (!a || !b) continue;

        const o = written * 6;
        pArr[o] = a.x;
        pArr[o + 1] = a.y;
        pArr[o + 2] = a.z;
        pArr[o + 3] = b.x;
        pArr[o + 4] = b.y;
        pArr[o + 5] = b.z;

        if (lk.isHighlighted) {
          scratchColor.set("#2EC4B6");
        } else if (selectedAgencyId) {
          scratchColor.copy(dimLineColor).multiplyScalar(0.35);
        } else {
          scratchColor.set(lk.color).multiplyScalar(0.24);
        }

        cArr[o] = scratchColor.r;
        cArr[o + 1] = scratchColor.g;
        cArr[o + 2] = scratchColor.b;
        cArr[o + 3] = scratchColor.r;
        cArr[o + 4] = scratchColor.g;
        cArr[o + 5] = scratchColor.b;
        written++;
      }

      lGeom.setDrawRange(0, written * 2);
      lPosAttr.needsUpdate = true;
      lColAttr.needsUpdate = true;
    }

    // 3. Gently rotate central federal monument halo ring
    if (haloRef.current) {
      haloRef.current.rotation.z = time * 0.25;
      haloRef.current.rotation.x = Math.PI / 2 + Math.sin(time * 0.4) * 0.18;
    }

    // 4. Smooth Camera Fly-To
    if (!isUserDragging.current && flyTarget.current && flyCamPos.current && controlsRef.current) {
      const camLerp = 1 - Math.exp(-4.5 * delta);
      controlsRef.current.target.lerp(flyTarget.current, camLerp);
      camera.position.lerp(flyCamPos.current, camLerp);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(flyCamPos.current) < 0.08 &&
        controlsRef.current.target.distanceTo(flyTarget.current) < 0.05
      ) {
        flyTarget.current = null;
        flyCamPos.current = null;
      }
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (typeof e.instanceId === "number" && e.instanceId < nodes.length) {
      setHoveredIdx(e.instanceId);
      document.body.style.cursor = "pointer";
    }
  };

  const handlePointerOut = () => {
    setHoveredIdx(null);
    document.body.style.cursor = "default";
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (typeof e.instanceId === "number" && e.instanceId < nodes.length) {
      onSelect(nodes[e.instanceId].agency);
    }
  };

  const hoveredNode = hoveredIdx !== null ? nodes[hoveredIdx] : null;
  const hoveredPos = hoveredNode ? animPosMap.current.get(hoveredNode.agency.id) : null;

  // Avoid unused var warning while keeping index lookup ready
  void nodeIndexById;

  return (
    <>
      <ambientLight intensity={0.55} />
      <pointLight position={[12, 12, 12]} intensity={1.8} color="#ffffff" />
      <pointLight position={[-12, -10, -10]} intensity={0.75} color="#2EC4B6" />

      {/* Subtle astronomical depth starfield */}
      <Stars radius={42} depth={28} count={900} factor={2.2} saturation={0.2} fade speed={0.4} />

      {/* Central USGOV Core Architectural Halo */}
      <mesh ref={haloRef} position={[0, 0, 0]}>
        <torusGeometry args={[0.62, 0.008, 12, 64]} />
        <meshBasicMaterial color="#C9A94E" transparent opacity={0.42} />
      </mesh>

      {/* Merged 1-Draw-Call Links */}
      <lineSegments frustumCulled={false}>
        <bufferGeometry ref={linesGeomRef}>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[lineColors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent opacity={0.78} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>

      {/* Merged 1-Draw-Call Instanced Agency Spheres */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, MAX_NODES]}
        frustumCulled={false}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[1, 18, 18]} />
        <meshStandardMaterial
          roughness={0.22}
          metalness={0.48}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Floating Glass Tooltip for Hovered Node */}
      {hoveredNode && hoveredPos && (
        <Html
          position={[hoveredPos.x, hoveredPos.y + hoveredNode.size + 0.25, hoveredPos.z]}
          center
          pointerEvents="none"
        >
          <div
            style={{
              background: "rgba(8, 9, 16, 0.96)",
              border: "1px solid rgba(46,196,182,0.48)",
              borderRadius: "8px",
              padding: "7px 11px",
              color: "#F0EDE6",
              fontFamily: "var(--font-display)",
              fontSize: "0.74rem",
              fontWeight: 700,
              whiteSpace: "nowrap",
              boxShadow: "0 10px 28px rgba(0,0,0,0.7)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span style={{ color: "#2EC4B6", fontFamily: "var(--font-mono)", fontSize: "0.68rem" }}>
              {hoveredNode.agency.abbreviation || "AGENCY"}
            </span>
            <span style={{ color: "rgba(240,237,230,0.85)", fontWeight: 600 }}>
              {hoveredNode.agency.name.length > 38
                ? `${hoveredNode.agency.name.substring(0, 38)}…`
                : hoveredNode.agency.name}
            </span>
            <span style={{ color: "#C9A94E", fontFamily: "var(--font-mono)", fontSize: "0.64rem" }}>
              Est. {hoveredNode.agency.establishedYear}
            </span>
          </div>
        </Html>
      )}

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        maxDistance={18}
        minDistance={1.8}
        onStart={() => {
          isUserDragging.current = true;
          flyTarget.current = null;
          flyCamPos.current = null;
        }}
        onEnd={() => {
          isUserDragging.current = false;
        }}
      />

      <Suspense fallback={null}>
        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.85} intensity={0.65} mipmapBlur />
        </EffectComposer>
      </Suspense>
    </>
  );
}

interface GovernmentMap3DProps {
  agencies: GovernmentAgency[];
  selectedYear: number;
  selectedAgency: GovernmentAgency | null;
  onSelect: (agency: GovernmentAgency) => void;
  searchTerm?: string;
  layout3d: "cosmic" | "helix" | "swarm";
  colorScheme3d: "audit" | "lineage" | "budget" | "personnel";
  eraBadge?: { year: number; label: string; desc: string };
}

export default function GovernmentMap3D({
  agencies,
  selectedYear,
  selectedAgency,
  onSelect,
  searchTerm,
  layout3d,
  colorScheme3d,
  eraBadge,
}: GovernmentMap3DProps) {
  const [resetSignal, setResetSignal] = useState(0);
  const { nodes, links } = useGraphLayout(
    agencies,
    selectedYear,
    selectedAgency?.id,
    searchTerm,
    layout3d,
    colorScheme3d
  );

  return (
    <div
      style={{
        width: "100%",
        height: "620px",
        borderRadius: "1rem",
        border: "1px solid rgba(46, 196, 182, 0.16)",
        background: "radial-gradient(circle at 50% 45%, rgba(13, 28, 38, 0.55), rgba(6, 7, 13, 0.94) 75%)",
        backdropFilter: "blur(20px)",
        position: "relative",
        overflow: "hidden",
        boxShadow: "inset 0 0 60px rgba(0, 0, 0, 0.72), 0 12px 44px rgba(0, 0, 0, 0.45)",
      }}
    >
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.6, 9.2], fov: 50 }} gl={{ antialias: true }}>
        <InstancedGraphScene
          nodes={nodes}
          links={links}
          selectedAgencyId={selectedAgency?.id}
          onSelect={onSelect}
          resetSignal={resetSignal}
        />
      </Canvas>

      {/* Top-Left Live Year + Era HUD */}
      <div
        style={{
          position: "absolute",
          top: "1rem",
          left: "1rem",
          background: "rgba(8, 9, 16, 0.88)",
          border: "1px solid rgba(46, 196, 182, 0.25)",
          borderRadius: "10px",
          padding: "0.55rem 0.95rem",
          pointerEvents: "none",
          zIndex: 10,
          backdropFilter: "blur(12px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.6rem" }}>
          <span className="tabular-nums" style={{ fontFamily: "var(--font-mono)", fontSize: "1.15rem", fontWeight: 800, color: "#2EC4B6" }}>
            {selectedYear}
          </span>
          <span className="tabular-nums" style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: "#C9A94E" }}>
            {nodes.length - 1} active agencies
          </span>
        </div>
        {eraBadge && (
          <div style={{ fontSize: "0.7rem", color: "rgba(240,237,230,0.7)", marginTop: "2px" }}>
            <strong style={{ color: "#F0EDE6" }}>{eraBadge.label}:</strong> {eraBadge.desc}
          </div>
        )}
      </div>

      {/* Top-Right Controls & Reset View */}
      <div
        style={{
          position: "absolute",
          top: "1rem",
          right: "1rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          zIndex: 10,
        }}
      >
        <span
          style={{
            background: "rgba(8, 9, 16, 0.88)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "8px",
            padding: "6px 10px",
            fontSize: "0.62rem",
            color: "var(--ash)",
            pointerEvents: "none",
          }}
        >
          Drag Rotate · Scroll Zoom · Click Node to Fly-To
        </span>
        <button
          type="button"
          onClick={() => setResetSignal((s) => s + 1)}
          title="Reset camera view"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            background: "rgba(8, 9, 16, 0.9)",
            border: "1px solid rgba(46,196,182,0.28)",
            borderRadius: "8px",
            padding: "6px 10px",
            fontSize: "0.64rem",
            fontWeight: 700,
            color: "#2EC4B6",
            cursor: "pointer",
          }}
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {/* Floating Legend Key */}
      <div
        style={{
          position: "absolute",
          bottom: "1rem",
          left: "1rem",
          background: "rgba(8, 9, 16, 0.9)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "10px",
          padding: "0.7rem 0.95rem",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          pointerEvents: "none",
          zIndex: 10,
          maxWidth: "calc(100% - 2rem)",
        }}
      >
        <span style={{ fontSize: "0.58rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ash)" }}>
          {colorScheme3d === "audit" && "Audit Opinion Key"}
          {colorScheme3d === "lineage" && "Branch Lineage Key"}
          {colorScheme3d === "budget" && "Fiscal Velocity Key"}
          {colorScheme3d === "personnel" && "Workforce Density Key"}
        </span>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", fontSize: "0.65rem", fontWeight: 600 }}>
          {colorScheme3d === "audit" && (
            <>
              <LegendDot color="#FFFFFF" label="US Gov Core" />
              <LegendDot color="#C9A94E" label="Cabinet Root" />
              <LegendDot color="#2EC4B6" label="Clean Audit" />
              <LegendDot color="#F59E0B" label="Warning Audit" />
              <LegendDot color="#EF4444" label="Disclaimer / Fail" />
            </>
          )}
          {colorScheme3d === "lineage" && (
            <>
              <LegendDot color="#FFFFFF" label="US Gov Core" />
              <LegendDot color="#00B4D8" label="State" />
              <LegendDot color="#FFB703" label="Treasury" />
              <LegendDot color="#E63946" label="Defense" />
              <LegendDot color="#06D6A0" label="Justice" />
              <LegendDot color="#8338EC" label="Interior" />
              <LegendDot color="#F77F00" label="Agriculture" />
              <LegendDot color="#3A86FF" label="Labor" />
            </>
          )}
          {colorScheme3d === "budget" && (
            <>
              <LegendDot color="#FFFFFF" label="US Gov Core" />
              <LegendDot color="#8B5CF6" label="≥ $100B" />
              <LegendDot color="#F59E0B" label="$10B – $100B" />
              <LegendDot color="#2EC4B6" label="$1B – $10B" />
              <LegendDot color="#7F8C8D" label="< $1B" />
            </>
          )}
          {colorScheme3d === "personnel" && (
            <>
              <LegendDot color="#FFFFFF" label="US Gov Core" />
              <LegendDot color="#EF4444" label="≥ 100K FTEs" />
              <LegendDot color="#F97316" label="10K – 100K" />
              <LegendDot color="#EAB308" label="1K – 10K" />
              <LegendDot color="#10B981" label="< 1K FTEs" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: "var(--cream)" }}>
      <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}` }} />
      {label}
    </span>
  );
}
