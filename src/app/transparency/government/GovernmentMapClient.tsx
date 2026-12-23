'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { 
  Landmark, 
  Search, 
  Sliders, 
  ChevronRight, 
  ChevronDown, 
  ShieldAlert, 
  CheckCircle, 
  Users, 
  Activity, 
  DollarSign, 
  ExternalLink,
  BookOpen,
  X,
  FileText,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SceneWrapper from '@/components/SceneWrapper';
import ScrollReveal from '@/components/ScrollReveal';
import { ReadingProgressRail, SpotlightCard } from '@/components/motion/MotionPrimitives';
import { GovernmentAgency, AuditStatus, AgencySnapshot } from '@/types/government';
import dynamic from 'next/dynamic';

const GovernmentMap3D = dynamic(() => import('@/components/GovernmentMap3D'), { ssr: false });

// Timeline key events markers
const TIMELINE_MARKERS = [
  { year: 1789, label: 'Constitution', desc: 'State, War, Treasury founded.' },
  { year: 1862, label: 'Civil War', desc: 'USDA & IRS established to fund the Union.' },
  { year: 1913, label: 'Income Tax', desc: 'Federal Reserve Act enacted.' },
  { year: 1933, label: 'New Deal', desc: 'Massive administrative expansion under FDR.' },
  { year: 1947, label: 'Cold War', desc: 'Modern Defense and Intelligence state created.' },
  { year: 2002, label: '9/11 Reform', desc: 'Department of Homeland Security formed.' },
  { year: 2026, label: 'Present', desc: 'The modern administrative apparatus.' }
];

export default function GovernmentMapClient() {
  const [agencies, setAgencies] = useState<GovernmentAgency[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedAgency, setSelectedAgency] = useState<GovernmentAgency | null>(null);
  const [viewMode, setViewMode] = useState<'tree' | 'graph3d'>('graph3d');
  const [layout3d, setLayout3d] = useState<'cosmic' | 'helix' | 'swarm'>('cosmic');
  const [colorScheme3d, setColorScheme3d] = useState<'audit' | 'lineage' | 'budget' | 'personnel'>('audit');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<1 | 2 | 5>(2);

  // Cinematic 1789 -> 2026 Time-Lapse Playback
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = playSpeed === 5 ? 45 : playSpeed === 2 ? 110 : 220;
    const timer = setInterval(() => {
      setSelectedYear((prev) => {
        if (prev >= 2026) {
          setIsPlaying(false);
          return 2026;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, playSpeed]);

  const currentEra = useMemo(() => {
    let matched = TIMELINE_MARKERS[0];
    for (const mk of TIMELINE_MARKERS) {
      if (selectedYear >= mk.year) matched = mk;
    }
    return matched;
  }, [selectedYear]);

  // Stats for the rolling millisecond clock
  const [realtimeOutlay, setRealtimeOutlay] = useState<number>(0);
  const outlayRef = useRef<number>(0);
  const dailySpendRef = useRef<number>(0);

  // Load the compiled temporal static asset
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/data/government-map.json');
        if (!res.ok) throw new Error('Failed to load static government mapping asset.');
        const data = await res.json();
        setAgencies(data);
        setLoading(false);
      } catch (err: any) {
        console.error(err);
        setError(err.message);
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter agencies and build active tree for the selected year
  const activeTree = useMemo(() => {
    if (agencies.length === 0) return [];

    // 1. Filter agencies active during the selected year
    const activeList = agencies.filter(agency => {
      const isBorn = agency.establishedYear <= selectedYear;
      const isStillActive = agency.dissolvedYear === null || agency.dissolvedYear >= selectedYear;
      return isBorn && isStillActive;
    });

    // 2. Map and resolve snapshots
    const agencyMap: { [id: string]: GovernmentAgency & { resolvedSnapshot: AgencySnapshot; children: any[] } } = {};
    const roots: any[] = [];

    activeList.forEach(agency => {
      const snapshot = agency.snapshots[selectedYear] || {
        budgetEnacted: 0,
        budgetOutlay: 0,
        civilianCount: 0,
        auditStatus: 'UNAUDITED'
      };

      agencyMap[agency.id] = {
        ...agency,
        resolvedSnapshot: snapshot,
        children: []
      };
    });

    // 3. Assemble parent-child tree links
    Object.keys(agencyMap).forEach(id => {
      const node = agencyMap[id];
      if (node.parentAgencyId && agencyMap[node.parentAgencyId]) {
        agencyMap[node.parentAgencyId].children.push(node);
      } else {
        roots.push(node);
      }
    });

    // 4. Handle real-time search filtering and auto-expand hierarchy paths
    if (!searchTerm.trim()) return roots;

    const query = searchTerm.toLowerCase();
    
    // Recursive search helper that returns a node if it or any of its children match
    const filterNode = (node: any): any | null => {
      const matchesSelf = 
        node.name.toLowerCase().includes(query) || 
        (node.abbreviation && node.abbreviation.toLowerCase().includes(query));
      
      const filteredChildren = node.children
        .map((child: any) => filterNode(child))
        .filter((child: any) => child !== null);
      
      if (matchesSelf || filteredChildren.length > 0) {
        return {
          ...node,
          children: filteredChildren,
          isExpanded: true // Auto-expand when searching
        };
      }
      return null;
    };

    return roots.map(root => filterNode(root)).filter(root => root !== null);
  }, [agencies, selectedYear, searchTerm]);

  // Aggregate stats of active departments in the selected year
  const aggregates = useMemo(() => {
    let totalBudget = 0;
    let totalOutlay = 0;
    let totalPersonnel = 0;
    let cleanAuditBudget = 0;
    let activeCount = 0;

    agencies.forEach(agency => {
      const isBorn = agency.establishedYear <= selectedYear;
      const isStillActive = agency.dissolvedYear === null || agency.dissolvedYear >= selectedYear;
      
      if (isBorn && isStillActive) {
        const snap = agency.snapshots[selectedYear];
        if (snap) {
          activeCount++;
          // Only add to aggregate if it represents a root cabinet/independent agency to prevent double-counting sub-agencies
          if (agency.parentAgencyId === null) {
            totalBudget += snap.budgetEnacted;
            totalOutlay += snap.budgetOutlay;
            totalPersonnel += snap.civilianCount;
            if (snap.auditStatus === 'CLEAN') {
              cleanAuditBudget += snap.budgetEnacted;
            }
          }
        }
      }
    });

    const cleanAuditPercent = totalBudget > 0 ? (cleanAuditBudget / totalBudget) * 100 : 0;

    return {
      totalBudget,
      totalOutlay,
      totalPersonnel,
      cleanAuditPercent,
      activeCount
    };
  }, [agencies, selectedYear]);

  // Set up the real-time outlay burn-rate clock
  useEffect(() => {
    if (loading || error || aggregates.totalOutlay === 0) return;

    // Daily spend (Outlay in Billions / 365) converted to absolute dollars
    const annualOutlayDollars = aggregates.totalOutlay * 1e9;
    const dailySpendDollars = annualOutlayDollars / 365;
    const millisecondSpend = annualOutlayDollars / (365 * 24 * 60 * 60 * 1000);

    dailySpendRef.current = dailySpendDollars;
    
    // Set seed value to start from "outlay spent to this point in the day"
    const now = new Date();
    const msSinceMidnight = (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) * 1000 + now.getMilliseconds();
    outlayRef.current = msSinceMidnight * millisecondSpend;

    let frameId: number;
    let lastTime = performance.now();

    const updateClock = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;

      outlayRef.current += delta * millisecondSpend;
      setRealtimeOutlay(outlayRef.current);

      frameId = requestAnimationFrame(updateClock);
    };

    frameId = requestAnimationFrame(updateClock);
    return () => cancelAnimationFrame(frameId);
  }, [loading, error, aggregates.totalOutlay]);

  const formatCurrency = (valInBillions: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(valInBillions * 1e9);
  };

  const getAuditDetails = (status: AuditStatus) => {
    switch (status) {
      case 'CLEAN':
        return { label: 'Clean Audit', color: '#2EC4B6', desc: 'Unmodified opinion. Ledger records align with audit guidelines.' };
      case 'QUALIFIED':
        return { label: 'Qualified', color: '#F59E0B', desc: 'Incomplete compliance. Moderate deviations or errors flagged.' };
      case 'ADVERSE':
        return { label: 'Adverse', color: '#F59E0B', desc: 'Systemic financial errors. The records do not reflect reality.' };
      case 'FAILED_DISCLAIMER':
        return { label: 'Failed (Disclaimer)', color: '#EF4444', desc: 'Disclaimer of Opinion. The agency cannot account for its spending. Records are too chaotic or incomplete to audit.' };
      default:
        return { label: 'Unaudited', color: 'var(--ash)', desc: 'Prior to the 1990 CFO Act or exempt from audit reporting.' };
    }
  };

  return (
    <SceneWrapper theme="matrix">
      <ReadingProgressRail color="gold" />
      <Navbar />
      <main className="relative z-10" style={{ background: 'transparent', minHeight: '100vh', paddingBottom: '6rem' }}>
        
        {/* HERO SECTION */}
        <section style={{ paddingTop: '8rem', paddingBottom: '3rem', textAlign: 'center' }}>
          <div className="content-wrap">
            <ScrollReveal>
              <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.35em', color: '#2EC4B6', marginBottom: '1rem' }}>Temporal Bureaucracy Index</p>
              <h1 style={{ fontSize: 'clamp(2.2rem, 5.5vw, 3.8rem)', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#F0EDE6', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: '1rem' }}>
                The Government<br /><em style={{ fontStyle: 'italic', color: '#C9A94E' }}>Expansion Matrix</em>
              </h1>
              <div style={{ width: '3rem', height: '2px', background: '#2EC4B6', margin: '0 auto 1.5rem' }} />
              <p style={{ color: 'rgba(240,237,230,0.6)', fontSize: '1rem', maxWidth: '42rem', margin: '0 auto', lineHeight: 1.8 }}>
                Travel through the historical timeline of the US federal government. Exposing the physical
                multiplication of agencies, inflating budgets, personnel counts, and the systemic failure of public audits.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem 0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', border: '3px solid rgba(46,196,182,0.1)', borderTopColor: '#2EC4B6', borderRadius: '50%', animation: 'scrollPulse 1.5s infinite linear' }} />
              <p style={{ color: 'var(--ash)', fontSize: '0.85rem', letterSpacing: '0.1em' }}>Harmonizing federal ledger snapshots...</p>
            </div>
          </div>
        ) : error ? (
          <div className="content-wrap-md" style={{ textAlign: 'center', padding: '4rem 0' }}>
            <ShieldAlert size={48} style={{ color: '#EF4444', marginBottom: '1rem' }} />
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#F0EDE6', marginBottom: '0.5rem' }}>Failed to Load Government Matrix</h3>
            <p style={{ color: 'var(--ash)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary">Retry Connection</button>
          </div>
        ) : (
          <div className="content-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* LIVE OUTLAY BURN RATE CLOCK */}
            <div style={{
              borderRadius: '1rem',
              border: '1px solid rgba(46, 196, 182, 0.15)',
              background: 'linear-gradient(135deg, rgba(8,8,15,0.8), rgba(13,115,119,0.06))',
              backdropFilter: 'blur(20px)',
              padding: '1.5rem 2rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.5rem',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3), 0 0 20px rgba(46,196,182,0.03)'
            }}>
              <div>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#2EC4B6', marginBottom: '0.25rem' }}>
                  <Activity size={12} style={{ animation: 'scrollPulse 2s infinite' }} />
                  Live Outlay Spent Today (FY {selectedYear})
                </span>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
                  fontWeight: 800,
                  color: '#F0EDE6',
                  letterSpacing: '0.02em',
                  lineHeight: 1
                }}>
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(realtimeOutlay)}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--ash)', display: 'block', marginBottom: '0.25rem' }}>
                  Averaging Daily Burn
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 700, color: '#C9A94E' }}>
                  +{formatCurrency(dailySpendRef.current / 1e9)} / day
                </span>
              </div>
            </div>

            {/* TIMELINE RANGE SLIDER CONTROLS */}
            <div style={{
              borderRadius: '1rem',
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(8, 8, 12, 0.90)',
              backdropFilter: 'blur(30px)',
              padding: '2rem',
              boxShadow: '0 4px 24px rgba(0,0,0,0.25)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: '#F0EDE6', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sliders size={16} style={{ color: '#2EC4B6' }} />
                    Temporal Year Travel
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isPlaying && selectedYear >= 2026) setSelectedYear(1789);
                        setIsPlaying((p) => !p);
                      }}
                      className="btn-primary"
                      style={{ padding: '0.45rem 0.95rem', fontSize: '0.72rem', borderRadius: '7px' }}
                    >
                      {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                      {isPlaying ? 'Pause' : selectedYear >= 2026 ? 'Play 1789 → 2026' : 'Resume'}
                    </button>
                    {([1, 2, 5] as const).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setPlaySpeed(spd)}
                        style={{
                          padding: '0.4rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.68rem',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: playSpeed === spd ? '1px solid rgba(46,196,182,0.5)' : '1px solid rgba(255,255,255,0.08)',
                          background: playSpeed === spd ? 'rgba(46,196,182,0.16)' : 'rgba(255,255,255,0.03)',
                          color: playSpeed === spd ? '#2EC4B6' : 'var(--ash)',
                        }}
                      >
                        {spd}x
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setSelectedYear(1789);
                      }}
                      title="Reset timeline to 1789"
                      style={{
                        padding: '0.4rem 0.55rem',
                        borderRadius: '6px',
                        border: '1px solid rgba(255,255,255,0.08)',
                        background: 'rgba(255,255,255,0.03)',
                        color: 'var(--ash)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                    >
                      <RotateCcw size={13} />
                    </button>
                  </div>
                </div>
                <span className="tabular-nums" style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '2rem',
                  fontWeight: 800,
                  color: '#2EC4B6',
                  background: 'rgba(46,196,182,0.1)',
                  padding: '2px 16px',
                  borderRadius: '6px',
                  border: '1px solid rgba(46,196,182,0.2)'
                }}>
                  {selectedYear}
                </span>
              </div>

              {/* Slider Input */}
              <div style={{ position: 'relative', margin: '2rem 0' }}>
                <input 
                  id="gov-timeline-slider"
                  aria-label="Timeline Year Slider"
                  type="range" 
                  min={1789} 
                  max={2026} 
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: '#2EC4B6',
                    cursor: 'pointer',
                    height: '6px',
                    borderRadius: '3px',
                    background: 'rgba(255,255,255,0.08)',
                    outline: 'none'
                  }}
                />
                
                {/* Timeline Markers */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '1rem',
                  position: 'relative'
                }}>
                  {TIMELINE_MARKERS.map((mk) => {
                    const isSelected = selectedYear === mk.year;
                    const isPassed = selectedYear >= mk.year;
                    return (
                      <button 
                        key={mk.year}
                        onClick={() => setSelectedYear(mk.year)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          textAlign: 'center',
                          padding: '0 4px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          maxWidth: '90px',
                          outline: 'none'
                        }}
                      >
                        <span style={{ 
                          width: '8px', 
                          height: '8px', 
                          borderRadius: '50%', 
                          background: isSelected ? '#2EC4B6' : isPassed ? '#0D7377' : 'rgba(255,255,255,0.1)',
                          boxShadow: isSelected ? '0 0 10px #2EC4B6' : 'none',
                          transition: 'all 0.3s ease',
                          marginBottom: '0.5rem'
                        }} />
                        <span style={{ 
                          fontFamily: 'var(--font-mono)', 
                          fontSize: '0.7rem', 
                          fontWeight: 700, 
                          color: isSelected ? '#2EC4B6' : 'rgba(240,237,230,0.4)',
                          display: 'block'
                        }}>
                          {mk.year}
                        </span>
                        <span style={{ 
                          fontSize: '0.5rem', 
                          color: isSelected ? 'var(--cream)' : 'rgba(240,237,230,0.2)',
                          display: 'none', 
                          marginTop: '2px',
                          lineHeight: 1.2
                        }} className="timeline-hover-desc">
                          {mk.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* DYNAMIC AGGREGATES CARDS */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem'
            }}>
              {/* Active Departments */}
              <div style={{ padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8, 8, 12, 0.88)', backdropFilter: 'blur(30px)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: '#2EC4B6', background: 'rgba(46,196,182,0.05)', padding: '10px', borderRadius: '8px' }}>
                  <Landmark size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', display: 'block' }}>Active Bureaucracies</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--cream)' }}>
                    {aggregates.activeCount} <small style={{ fontSize: '0.75rem', color: 'var(--ash)' }}>units</small>
                  </span>
                </div>
              </div>

              {/* Aggregated Budget */}
              <div style={{ padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8, 8, 12, 0.88)', backdropFilter: 'blur(30px)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: '#C9A94E', background: 'rgba(201,169,78,0.05)', padding: '10px', borderRadius: '8px' }}>
                  <DollarSign size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', display: 'block' }}>Enacted Budget</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--cream)' }}>
                    {formatCurrency(aggregates.totalBudget)}
                  </span>
                </div>
              </div>

              {/* Aggregate Personnel */}
              <div style={{ padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8, 8, 12, 0.88)', backdropFilter: 'blur(30px)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: '#8B5CF6', background: 'rgba(139,92,246,0.05)', padding: '10px', borderRadius: '8px' }}>
                  <Users size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', display: 'block' }}>Civilian Workforce</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--cream)' }}>
                    {new Intl.NumberFormat('en-US', { notation: 'compact' }).format(aggregates.totalPersonnel)} <small style={{ fontSize: '0.75rem', color: 'var(--ash)' }}>FTEs</small>
                  </span>
                </div>
              </div>

              {/* Audit Transparency Ratio */}
              <div style={{ padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8, 8, 12, 0.88)', backdropFilter: 'blur(30px)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  color: aggregates.cleanAuditPercent > 40 ? '#2EC4B6' : '#EF4444', 
                  background: aggregates.cleanAuditPercent > 40 ? 'rgba(46,196,182,0.05)' : 'rgba(239,68,68,0.05)', 
                  padding: '10px', 
                  borderRadius: '8px' 
                }}>
                  <CheckCircle size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', display: 'block' }}>Clean Audit Audited Ratio</span>
                  <span style={{ 
                    fontFamily: 'var(--font-display)', 
                    fontSize: '1.5rem', 
                    fontWeight: 800, 
                    color: aggregates.cleanAuditPercent > 40 ? '#2EC4B6' : '#EF4444' 
                  }}>
                    {aggregates.cleanAuditPercent.toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>

            {/* DUAL WORKSPACE LAYOUT (SEARCH, HIERARCHY TREE, SIDE-BY-SIDE DETAIL DRAWER) */}
            <div className={`matrix-split-workspace ${viewMode === 'graph3d' && selectedAgency ? 'with-drawer' : ''}`}>
              
              {/* TREE PANEL */}
              <div style={{
                borderRadius: '1rem',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(8, 8, 12, 0.92)',
                backdropFilter: 'blur(30px)',
                padding: '2rem',
                boxShadow: '0 4px 24px rgba(0,0,0,0.2)'
              }}>
                {/* View Mode Toggle Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: '#F0EDE6' }}>
                    Federal Structure Directory
                  </span>
                  <div style={{ display: 'flex', gap: '4px', background: 'rgba(240,237,230,0.03)', padding: '4px', borderRadius: '8px', border: '1px solid rgba(240,237,230,0.08)' }}>
                    <button 
                      onClick={() => setViewMode('tree')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        background: viewMode === 'tree' ? '#2EC4B6' : 'transparent',
                        color: viewMode === 'tree' ? 'var(--obsidian)' : 'var(--ash)',
                        transition: 'all 0.2s ease',
                        outline: 'none'
                      }}
                    >
                      Lineage Tree
                    </button>
                    <button 
                      onClick={() => setViewMode('graph3d')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        background: viewMode === 'graph3d' ? '#2EC4B6' : 'transparent',
                        color: viewMode === 'graph3d' ? 'var(--obsidian)' : 'var(--ash)',
                        transition: 'all 0.2s ease',
                        outline: 'none'
                      }}
                    >
                      3D Network Graph
                    </button>
                  </div>
                </div>

                {/* Search Header */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--ash)' }} />
                    <input 
                      id="gov-search-input"
                      aria-label="Search Government Agencies"
                      type="text" 
                      placeholder="Search bureaus, cabinet offices, abbreviations..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.85rem 1rem 0.85rem 2.5rem',
                        background: 'rgba(240,237,230,0.04)',
                        border: '1px solid rgba(240,237,230,0.08)',
                        borderRadius: '8px',
                        color: 'var(--cream)',
                        fontSize: '0.9rem',
                        outline: 'none',
                        transition: 'all 0.3s ease'
                      }}
                      className="cta-input"
                    />
                  </div>
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      style={{
                        padding: '0 1rem',
                        background: 'rgba(239,68,68,0.1)',
                        border: '1px solid rgba(239,68,68,0.2)',
                        color: '#EF4444',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        fontWeight: 600
                      }}
                    >
                      Clear Search
                    </button>
                  )}
                </div>

                {/* Conditional Viewer (Tree vs. 3D WebGL Graph) */}
                <div>
                  {viewMode === 'graph3d' ? (
                    <>
                      {/* Secondary 3D Visualizer Controls Toolbar */}
                      <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column',
                        gap: '12px', 
                        background: 'rgba(240,237,230,0.02)', 
                        padding: '12px 16px', 
                        borderRadius: '8px', 
                        border: '1px solid rgba(240,237,230,0.05)',
                        marginBottom: '1rem'
                      }}>
                        {/* Perspective Selector */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', width: '90px', flexShrink: 0 }}>
                            3D Perspective:
                          </span>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            <button 
                              onClick={() => setLayout3d('cosmic')}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                background: layout3d === 'cosmic' ? 'rgba(46,196,182,0.15)' : 'transparent',
                                color: layout3d === 'cosmic' ? '#2EC4B6' : 'var(--ash)',
                                border: layout3d === 'cosmic' ? '1px solid rgba(46,196,182,0.3)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                              }}
                            >
                              Cosmic Tree
                            </button>
                            <button 
                              onClick={() => setLayout3d('helix')}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                background: layout3d === 'helix' ? 'rgba(201,169,78,0.15)' : 'transparent',
                                color: layout3d === 'helix' ? '#C9A94E' : 'var(--ash)',
                                border: layout3d === 'helix' ? '1px solid rgba(201,169,78,0.3)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                              }}
                            >
                              Chronological Spiral
                            </button>
                            <button 
                              onClick={() => setLayout3d('swarm')}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                background: layout3d === 'swarm' ? 'rgba(239,68,68,0.12)' : 'transparent',
                                color: layout3d === 'swarm' ? '#EF4444' : 'var(--ash)',
                                border: layout3d === 'swarm' ? '1px solid rgba(239,68,68,0.25)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                              }}
                            >
                              Virus Swarm
                            </button>
                          </div>
                        </div>

                        {/* Color Schema Selector */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', width: '90px', flexShrink: 0 }}>
                            Color Scheme:
                          </span>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            <button 
                              onClick={() => setColorScheme3d('audit')}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                background: colorScheme3d === 'audit' ? 'rgba(46,196,182,0.15)' : 'transparent',
                                color: colorScheme3d === 'audit' ? '#2EC4B6' : 'var(--ash)',
                                border: colorScheme3d === 'audit' ? '1px solid rgba(46,196,182,0.3)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                              }}
                            >
                              GAO Audit Ratings
                            </button>
                            <button 
                              onClick={() => setColorScheme3d('lineage')}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                background: colorScheme3d === 'lineage' ? 'rgba(139,92,246,0.15)' : 'transparent',
                                color: colorScheme3d === 'lineage' ? '#A78BFA' : 'var(--ash)',
                                border: colorScheme3d === 'lineage' ? '1px solid rgba(139,92,246,0.3)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                              }}
                            >
                              Lineage Branches
                            </button>
                            <button 
                              onClick={() => setColorScheme3d('budget')}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                background: colorScheme3d === 'budget' ? 'rgba(201,169,78,0.15)' : 'transparent',
                                color: colorScheme3d === 'budget' ? '#C9A94E' : 'var(--ash)',
                                border: colorScheme3d === 'budget' ? '1px solid rgba(201,169,78,0.3)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                              }}
                            >
                              Fiscal Budget Scale
                            </button>
                            <button 
                              onClick={() => setColorScheme3d('personnel')}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                background: colorScheme3d === 'personnel' ? 'rgba(239,68,68,0.12)' : 'transparent',
                                color: colorScheme3d === 'personnel' ? '#EF4444' : 'var(--ash)',
                                border: colorScheme3d === 'personnel' ? '1px solid rgba(239,68,68,0.25)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                              }}
                            >
                              Workforce Density
                            </button>
                          </div>
                        </div>
                      </div>
                      <GovernmentMap3D 
                        agencies={agencies}
                        selectedYear={selectedYear}
                        selectedAgency={selectedAgency}
                        onSelect={setSelectedAgency}
                        searchTerm={searchTerm}
                        layout3d={layout3d}
                        colorScheme3d={colorScheme3d}
                        eraBadge={currentEra}
                      />
                    </>
                  ) : activeTree.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--ash)' }}>
                      <Landmark size={32} style={{ color: 'rgba(255,255,255,0.05)', marginBottom: '0.5rem' }} />
                      <p style={{ fontSize: '0.9rem' }}>No active bureaus found for search query &ldquo;{searchTerm}&rdquo; in year {selectedYear}.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {activeTree.map((agency) => (
                        <TreeRow 
                          key={agency.id} 
                          node={agency} 
                          selectedYear={selectedYear}
                          selectedAgency={selectedAgency}
                          onSelect={setSelectedAgency} 
                          getAuditDetails={getAuditDetails}
                          onCloseDetails={() => setSelectedAgency(null)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* DRAWER SIDEBAR PANEL */}
              {viewMode === 'graph3d' && selectedAgency && (
                <AgencyDetailsPane 
                  selectedAgency={selectedAgency}
                  selectedYear={selectedYear}
                  formatCurrency={formatCurrency}
                  getAuditDetails={getAuditDetails}
                  onClose={() => setSelectedAgency(null)}
                />
              )}

            </div>

            {/* ESSAY SECTION */}
            <SpotlightCard
              accent="gold"
              style={{
                marginTop: '3rem',
                borderRadius: '1rem',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(8, 8, 12, 0.78)',
                backdropFilter: 'blur(30px)',
                padding: 'clamp(1.5rem, 4vw, 3rem)',
                boxShadow: '0 12px 44px rgba(0,0,0,0.38)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                textAlign: 'left'
              }}
            >
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.25em', color: '#2EC4B6' }}>
                Critical Analysis & Systems Theory
              </span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: '#F0EDE6', lineHeight: 1.2, margin: 0 }}>
                The Pathological State: <br />
                <em style={{ fontStyle: 'italic', color: '#C9A94E' }}>Malignancy, Angiogenesis, and the Administrative Sprawl</em>
              </h2>
              <div style={{ width: '4rem', height: '2px', background: '#2EC4B6' }} />
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontSize: '0.95rem', color: 'rgba(240,237,230,0.7)', lineHeight: 1.8 }}>
                <p>
                  To visualize the United States federal government in three-dimensional space is to immediately move beyond the sterile, mechanical hierarchy of constitutional civics. Standard diagrams present the government as a balanced tripartite machine—a system of gears and checks operating under the rule of law. Yet, when we chart the actual data of the modern administrative state, the visual output shifts from the mechanical to the pathological. The resulting 3D network resembles less a well-calibrated instrument of civil governance and more a highly complex, self-perpetuating virion or an unchecked cellular malignancy.
                </p>
                <p>
                  This biological parallel is not merely an aesthetic coincidence; it exposes a structural truth about the expansion of the modern state. Historically, political philosophers like Thomas Hobbes conceived of the sovereign state as a <em>Leviathan</em>—an artificial organism representing the collective will and physical body of the citizenry. In Hobbes' framing, the health of the state and the civic body were one and the same. But the visual sprawl of the modern administrative state reveals a different relational model: that of a parasite. A parasite does not integrate organically with the host; it establishes its own parallel circulatory pathways, hijacking the host's primary metabolic resources to sustain its own unchecked replication.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1rem 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>I.</span> The Viral Replication of the Regulatory Code
                </h3>
                <p>
                  In the biological world, a virus represents pure genetic information stripped of independent metabolic functions. It cannot survive on its own; it replicates by penetrating a healthy cell, overriding the cell's native DNA, and converting the host's cytoplasm into a manufacturing plant for new virions. 
                </p>
                <p>
                  The administrative state operates under an identical evolutionary mechanism. The core of this replication is the Federal Register—a massive, ever-expanding catalog of administrative code that now governs the minutiae of domestic life. Major cabinet departments, once created, act as host-hijackers. They establish countless sub-agencies, bureaus, advisory boards, and regulatory divisions. From the initial 1789 Constitutional baseline of three fundamental cabinet offices, the executive branch has divided and subdivided into over 470 distinct administrative entities.
                </p>
                <p>
                  In healthy biological systems, cells are governed by strict lifecycle bounds. When a cell becomes redundant, mutated, or completes its specific function, it receives programmed signals to initiate <em>apoptosis</em>—cell death—to protect the organism. Bureaucracies, however, are structurally immune to apoptosis. Because they are insulated from direct democratic accountability and the market forces of profit and loss, they never receive the signal to dissolve. Instead, an agency's primary biological drive is self-preservation. It continually expands its regulatory scope, invents new compliance mandates, and siphons greater public resources simply to justify its own ongoing replication.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1rem 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>II.</span> Angiogenesis and the Fiscal Circulatory System
                </h3>
                <p>
                  When a localized group of cells undergoes malignant mutation, it faces a physical constraint: it can only grow to a few millimeters in diameter before it exhausts local nutrients and begins to suffocate. To overcome this, the tumor releases signaling proteins that trigger <em>angiogenesis</em>—the physical growth of new blood vessels siphoning directly from the host's primary circulatory system into the malignant cluster. 
                </p>
                <p>
                  The visualizer's 3D connection lines map this fiscal and regulatory angiogenesis with remarkable precision. Every link line radiating from the central white monument represents a vascular conduit. The central core node of the federal government does not generate wealth; it survives entirely on the influx of resources drawn through these angiogenetic pathways. These lines siphon capital from the productive local communities and pump it into the administrative centers. In return, they push outward a chaotic web of compliance mandates, regulatory codes, and federal directives. This loop siphons the decision-making autonomy of counties, states, and individuals, feeding the centralized core while starving the civic periphery of its self-determination.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1rem 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>III.</span> The Metastasis of the Fourth Branch
                </h3>
                <p>
                  The outer constellation shell of our 3D graph is populated by hundreds of small, isolated minor roots—independent boards, commissions, and regulatory councils. They appear as a starry background, seemingly disconnected from the central core of the three constitutional branches. Yet, they are bound by thin, nearly invisible conduits directly to the central state.
                </p>
                <p>
                  This outer shell represents the "metastasis" of the administrative state into the "Fourth Branch" of government—an amorphous, opaque layer of executive boards that possess legislative, executive, and judicial powers simultaneously. They write the rules (legislation), enforce them (execution), and adjudicate violations inside their own administrative courts (judicial), bypassing standard constitutional checks and balances. By distributing these minor roots widely in the outer space, the state insulates itself from scrutiny. A citizen looking at this sprawling cosmic web cannot easily trace where authority begins or where accountability ends. The sheer density of the network acts as a shield, protecting the centralized core from democratic oversight.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1.5rem 0 0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>IV.</span> The Epigenetic Blockade of Local Sovereignty
                </h3>
                <p>
                  Historically, the United States Constitution was designed as a static genetic sequence—a robust baseline code containing the structural instructions to express a specific, decentralized phenotype of self-governance. In molecular biology, however, the DNA sequence itself is not the sole determinant of physical expression; <em>epigenetic</em> modifications—chemical tags such as methyl groups added to the DNA—can silence or over-express entire genetic pathways without altering a single underlying nucleotide.
                </p>
                <p>
                  The modern administrative state operates precisely as an epigenetic blockade. It does not undergo the high-friction process of rewriting the constitutional DNA; indeed, the text of the founding documents remains pristine, celebrated, and widely taught. Instead, the executive apparatus applies an overwhelming chemical overlay of regulations, executive directives, and administrative precedents that systematically &ldquo;silence&rdquo; the expression of local sovereignty and individual liberty. The genetic pathways of community mutual-aid, state-level experimentation, and localized civic autonomy are heavily methylated and shut down. Meanwhile, the pathways of central reliance, dependent fiscal subsidies, and state-aligned corporate consolidation are dramatically over-expressed, altering the actual expressed phenotype of the republic while leaving the genotype deceptively intact.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1.5rem 0 0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>V.</span> Cybernetics and the Loss of Homeostatic Feedback
                </h3>
                <p>
                  Healthy biological systems survive by containing entropy through negative feedback loops, as detailed in the cybernetic principles of Norbert Wiener and Stafford Beer. If an organism&apos;s internal temperature rises, a homeostatic reflex activates to cool the system; if blood pressure drops, the heart rate accelerates to restore equilibrium. The system maintains viability by continually correcting for deviations.
                </p>
                <p>
                  Malignancy, conversely, is characterized by the catastrophic breakdown of negative feedback and the absolute dominance of <em>positive feedback loops</em>. An oncogene signals a cell to divide; the dividing cells release localized growth factors that signal neighboring cells to divide even faster, triggering an exponential growth cascade that terminates only when the host organism is consumed.
                </p>
                <p>
                  The administrative state is structurally insulated from homeostatic negative feedback. In a decentralized market economy, a failing enterprise receives the corrective signal of loss and eventual bankruptcy, forcing it to dissolve and release its resources. But in the centralized administrative sphere, failure is systematically rewarded with expansion. If a federal bureau fails to secure its target objectives, eliminate a social crisis, or balance its books, this failure is cited by political actors as definitive proof that the agency is underfunded. This triggers an increased budget allocation, expanded staff hiring, and a broader regulatory jurisdiction. This positive feedback loop guarantees that the bureaucracy expands in direct proportion to its inefficiency, transforming a steering mechanism into an uncontrolled, self-reinforcing engine of systemic growth.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1.5rem 0 0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>VI.</span> Cellular Senescence and the Secretion of Administrative SASP
                </h3>
                <p>
                  During biological aging, cells that have sustained irreversible damage or completed their replicative lifespan enter a state of permanent arrest known as <em>cellular senescence</em>. Rather than initiating apoptosis (programmed cell death) to clear space for healthy new tissues, these &ldquo;zombie cells&rdquo; remain physically present within the organ. Crucially, they begin secreting a highly toxic cocktail of inflammatory cytokines, chemokines, and tissue-degrading enzymes, a phenomenon known as the Senescence-Associated Secretory Phenotype (SASP). The accumulation of SASP systematically degrades the surrounding microenvironment, wasting healthy muscle tissue (sarcopenia) and accelerating systemic decay.
                </p>
                <p>
                  The federal registry is populated by hundreds of senescent administrative entities. Dozens of emergency boards, temporary commissions, and obsolete bureaus—established decades ago to manage long-resolved crises—refuse to undergo structural apoptosis. Insulated from democratic accountability, they linger indefinitely, consuming public revenues and secreting their own administrative SASP: a relentless flow of regulatory burdens, reporting mandates, and licensing restrictions. This regulatory SASP induces chronic systemic inflammation across the civic body, exhausting the productive capital muscles of local economies, stifling entrepreneurial creation, and rendering the national economy brittle and unable to withstand genuine external crises.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1.5rem 0 0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>VII.</span> Angiogenesis of the Corporate-State Nexus
                </h3>
                <p>
                  A cellular malignancy does not expand in isolation; it actively restructures its local microenvironment to ensure its survival. By releasing signaling proteins, the tumor recruits adjacent stromal cells, prompting them to construct supportive extracellular structures and actively suppress the body&apos;s natural immune cells.
                </p>
                <p>
                  This biological manipulation is mirrored in the symbiotic alliance between the administrative state and corporate cartels. In a free market, high barriers to entry are difficult to sustain, as dynamic innovators continually disrupt established firms. To protect their market share, dominant corporate giants (the stromal cells) enter into a symbiotic relationship with regulatory agencies (the tumor). They actively collaborate to write complex, highly costly regulatory standards.
                </p>
                <p>
                  While these regulations are publicly marketed as consumer protections, their actual systemic function is to act as capital-intensive barriers to entry. A multinational conglomerate can easily absorb the cost of a 2,000-page compliance framework by expanding its in-house legal and accounting divisions; a local business or startup is instantly crushed by the overhead. The administrative state secures the political loyalty and compliance of the corporate class, while the corporate class relies on the state&apos;s angiogenetic regulatory power to suppress competitive disruption, resulting in a highly centralized, pathogen-friendly corporate-state nexus.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1.5rem 0 0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>VIII.</span> The Necrotic Core and the Un-auditable Black Box
                </h3>
                <p>
                  When a tumor grows past a critical threshold, its physical expansion outpaces the growth of its newly formed blood vessels. The center of the mass becomes hypoxic and starves, resulting in a <em>necrotic core</em>—a central zone of dead, chaotic cellular debris that poisons the surrounding healthy tissues.
                </p>
                <p>
                  The visualizer&apos;s mapping of the federal ledger reveals a massive fiscal necrotic core. The central monument node of the United States federal government has never passed a consolidated financial audit. Trillions of dollars are channeled through un-auditable dark pools, intelligence budgets, and defense programs that cannot be reconciled or accounted for by the Government Accountability Office (GAO).
                </p>
                <p>
                  This is the ultimate thermodynamic limit of administrative centralization: the system has grown so vast, so layered, and so self-shielding that it is mathematically incapable of computing its own internal state. The sovereign has lost the physical capacity to audit its own books, leaving a dark, necrotic void at the center of the republic where public resources are permanently converted into unaccountable administrative power.
                </p>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#F0EDE6', margin: '1.5rem 0 0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9A94E' }}>IX.</span> Restoring Civic Immunology
                </h3>
                <p>
                  If the modern administrative state operates structurally as an unchecked cellular pathology, the preservation of a free society depends on the urgent restoration of civic immunology. A biological organism does not survive a chronic infection by negotiating with the pathogen; it survives by deploying targeted antibodies to isolate, neutralize, and digest the foreign invader.
                </p>
                <p>
                  In a socio-political context, this immunological response requires the deployment of structural, decentralized antibodies:
                </p>
                <p style={{ paddingLeft: '1rem', borderLeft: '2px solid #2EC4B6', color: 'rgba(240,237,230,0.85)' }}>
                  <strong>1. Radical Ledger Transparency:</strong> Forcing the entire administrative apparatus into the light, mapping every node, every dollar of budget outlay, and every personnel FTE in real-time, stripping the bureaucracy of its operational camouflage.
                </p>
                <p style={{ paddingLeft: '1rem', borderLeft: '2px solid #2EC4B6', color: 'rgba(240,237,230,0.85)' }}>
                  <strong>2. Systemic Apoptosis (Sunset Provisions):</strong> Enforcing strict, automatic expiration dates on every administrative bureau and regulatory framework, requiring them to prove their efficacy or face immediate, non-negotiable dissolution.
                </p>
                <p style={{ paddingLeft: '1rem', borderLeft: '2px solid #2EC4B6', color: 'rgba(240,237,230,0.85)' }}>
                  <strong>3. Reclaiming Separation of Powers:</strong> Stripping the executive &ldquo;Fourth Branch&rdquo; of its combined legislative, executive, and judicial powers, and returning all rule-making authority to local, democratically accountable representatives.
                </p>
                <p style={{ paddingLeft: '1rem', borderLeft: '2px solid #2EC4B6', color: 'rgba(240,237,230,0.85)' }}>
                  <strong>4. Cultivating Local Homeostasis:</strong> Shifting authority and resources away from the bloated central monument and returning them to the self-determining local periphery, allowing local communities to regain their homeostatic balance and native resilience.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  Only by deploying these structural antibodies can we restore the biological balance of the civic body, defend the nation from administrative parasitism, and secure a resilient, decentralized future for the republic.
                </p>
              </div>
            </SpotlightCard>

          </div>
        )}

      </main>
      <Footer />
    </SceneWrapper>
  );
}

// Sub-Component: Reusable Details Pane (inline or full-width)
interface AgencyDetailsPaneProps {
  selectedAgency: GovernmentAgency;
  selectedYear: number;
  formatCurrency: (val: number) => string;
  getAuditDetails: (status: AuditStatus) => { label: string; color: string; desc: string };
  onClose: () => void;
  inline?: boolean;
}

function AgencyDetailsPane({ 
  selectedAgency, 
  selectedYear, 
  formatCurrency, 
  getAuditDetails, 
  onClose,
  inline = false 
}: AgencyDetailsPaneProps) {
  return (
    <div style={{
      borderRadius: '1rem',
      border: '1px solid rgba(46,196,182,0.15)',
      background: 'linear-gradient(180deg, rgba(13,115,119,0.08), rgba(8,8,15,0.95))',
      backdropFilter: 'blur(30px)',
      padding: inline ? '1.5rem' : '2rem',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      animation: 'fadeInUp 0.4s ease',
      marginTop: inline ? '0.5rem' : '0',
      marginBottom: inline ? '1rem' : '0',
      width: '100%',
      boxSizing: 'border-box',
      textAlign: 'left'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ fontSize: '0.55rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#2EC4B6', background: 'rgba(46,196,182,0.08)', padding: '4px 8px', borderRadius: '4px', border: '1px solid rgba(46,196,182,0.15)' }}>
            {selectedAgency.parentAgencyId ? 'Sub-Agency / Bureau' : 'Cabinet Level Office'}
          </span>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--cream)', marginTop: '0.5rem' }}>
            {selectedAgency.name}
          </h3>
          {selectedAgency.abbreviation && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: '#C9A94E', fontWeight: 700 }}>
              {selectedAgency.abbreviation}
            </span>
          )}
        </div>
        <button 
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--ash)', cursor: 'pointer', padding: '4px' }}
        >
          <X size={18} />
        </button>
      </div>

      <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.06)' }} />

      {/* Context Info */}
      <div>
        <h5 style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <BookOpen size={12} style={{ color: '#2EC4B6' }} /> Description
        </h5>
        <p style={{ fontSize: '0.85rem', color: 'rgba(240,237,230,0.6)', lineHeight: 1.6 }}>
          {selectedAgency.description}
        </p>
      </div>

      {selectedAgency.creationContext && (
        <div>
          <h5 style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FileText size={12} style={{ color: '#C9A94E' }} /> Historical Foundation Context
          </h5>
          <p style={{ fontSize: '0.82rem', color: 'var(--white-60)', fontStyle: 'italic', background: 'rgba(240,237,230,0.02)', padding: '0.75rem', borderRadius: '6px', borderLeft: '3px solid #C9A94E', lineHeight: 1.5 }}>
            {selectedAgency.creationContext}
          </p>
        </div>
      )}

      {/* Snapshots Stats */}
      <div>
        <h5 style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ash)', marginBottom: '0.75rem' }}>
          FY {selectedYear} Snapshot Details
        </h5>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          
          {/* Enacted Budget */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', padding: '0.75rem', borderRadius: '6px' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--ash)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Enacted Budget</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--cream)' }}>
              {formatCurrency(selectedAgency.snapshots[selectedYear]?.budgetEnacted || 0)}
            </span>
          </div>

          {/* Actual Outlays */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', padding: '0.75rem', borderRadius: '6px' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--ash)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actual Outlays</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 700, color: '#C9A94E' }}>
              {formatCurrency(selectedAgency.snapshots[selectedYear]?.budgetOutlay || 0)}
            </span>
          </div>

          {/* Personnel count */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', padding: '0.75rem', borderRadius: '6px' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--ash)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Personnel Count</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--cream)' }}>
              {new Intl.NumberFormat('en-US').format(selectedAgency.snapshots[selectedYear]?.civilianCount || 0)}
            </span>
          </div>

          {/* Timeline status */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', padding: '0.75rem', borderRadius: '6px' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--ash)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lifespan Status</span>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: selectedAgency.dissolvedYear ? '#EF4444' : '#2EC4B6' }}>
              {selectedAgency.dissolvedYear ? `Dissolved ${selectedAgency.dissolvedYear}` : 'Active'}
            </span>
          </div>

        </div>
      </div>

      {/* Audit Card */}
      {selectedAgency.snapshots[selectedYear] && (() => {
        const audit = getAuditDetails(selectedAgency.snapshots[selectedYear].auditStatus);
        return (
          <div style={{
            borderRadius: '6px',
            border: `1px solid ${audit.color}25`,
            background: `${audit.color}05`,
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {selectedAgency.snapshots[selectedYear].auditStatus === 'CLEAN' ? (
                <CheckCircle size={16} style={{ color: audit.color }} />
              ) : (
                <ShieldAlert size={16} style={{ color: audit.color }} />
              )}
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', color: '#F0EDE6' }}>
                {audit.label}
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--white-60)', margin: 0, lineHeight: 1.5 }}>
              {audit.desc}
            </p>
          </div>
        );
      })()}

      {selectedAgency.websiteUrl && (
        <a 
          href={selectedAgency.websiteUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-ghost"
          style={{ fontSize: '0.75rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
        >
          <ExternalLink size={14} /> Visit Official Portal
        </a>
      )}
    </div>
  );
}

// Sub-Component: Dynamic Tree Row
interface TreeRowProps {
  node: GovernmentAgency & { children?: any[], resolvedSnapshot?: AgencySnapshot, isExpanded?: boolean };
  selectedYear: number;
  selectedAgency: GovernmentAgency | null;
  onSelect: (agency: GovernmentAgency) => void;
  getAuditDetails: (status: AuditStatus) => { label: string; color: string; desc: string };
  onCloseDetails: () => void;
}

function TreeRow({ node, selectedYear, selectedAgency, onSelect, getAuditDetails, onCloseDetails }: TreeRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedAgency?.id === node.id;

  // Auto-expand row if search matches a child node
  useEffect(() => {
    if (node.isExpanded) {
      setIsOpen(true);
    }
  }, [node.isExpanded]);

  const snap = node.resolvedSnapshot || {
    budgetEnacted: 0,
    budgetOutlay: 0,
    civilianCount: 0,
    auditStatus: 'UNAUDITED'
  };

  const getAuditColor = (status: AuditStatus) => {
    switch (status) {
      case 'CLEAN': return '#2EC4B6';
      case 'FAILED_DISCLAIMER': return '#EF4444';
      case 'ADVERSE': return '#F59E0B';
      case 'QUALIFIED': return '#F59E0B';
      default: return 'rgba(255,255,255,0.15)';
    }
  };

  const formatCurrency = (valInBillions: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(valInBillions * 1e9);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 1rem',
          borderRadius: '8px',
          background: isSelected ? 'rgba(46,196,182,0.12)' : 'rgba(8, 8, 12, 0.65)',
          border: isSelected ? '1px solid rgba(46,196,182,0.25)' : '1px solid rgba(255,255,255,0.04)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          marginBottom: '0.25rem'
        }}
        onClick={(e) => {
          onSelect(node);
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 0 }}>
          {hasChildren ? (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(!isOpen);
              }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                outline: 'none',
                color: isOpen ? '#2EC4B6' : 'var(--ash)'
              }}
            >
              {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <div style={{ width: 22 }} />
          )}

          <Landmark size={15} style={{ color: node.parentAgencyId === null ? '#C9A94E' : 'var(--ash)', flexShrink: 0 }} />
          
          <div style={{ minWidth: 0, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--cream)' }}>
              {node.name}
            </span>
            {node.abbreviation && (
              <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--white-40)', marginLeft: '0.4rem' }}>
                {node.abbreviation}
              </span>
            )}
          </div>
        </div>

        {/* Data Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.75rem', flexShrink: 0 }}>
          
          {/* Budget */}
          <div style={{ width: '65px', textAlign: 'right' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--cream)' }}>
              {formatCurrency(snap.budgetEnacted)}
            </span>
          </div>

          {/* Audit indicator */}
          <div 
            style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              background: getAuditColor(snap.auditStatus),
              boxShadow: snap.auditStatus !== 'UNAUDITED' ? `0 0 8px ${getAuditColor(snap.auditStatus)}` : 'none'
            }}
            title={`CFO Audit Opinion: ${snap.auditStatus.replace('_', ' ')}`}
          />

        </div>
      </div>

      {isSelected && (
        <div style={{ padding: '0 0.5rem' }}>
          <AgencyDetailsPane 
            selectedAgency={node}
            selectedYear={selectedYear}
            formatCurrency={formatCurrency}
            getAuditDetails={getAuditDetails}
            onClose={onCloseDetails}
            inline={true}
          />
        </div>
      )}

      {isOpen && hasChildren && (
        <div style={{ 
          marginLeft: '1.25rem', 
          borderLeft: '1px dashed rgba(255,255,255,0.06)',
          paddingLeft: '0.5rem',
          display: 'flex', 
          flexDirection: 'column' 
        }}>
          {node.children!.map((child) => (
            <TreeRow 
              key={child.id} 
              node={child} 
              selectedYear={selectedYear}
              selectedAgency={selectedAgency}
              onSelect={onSelect} 
              getAuditDetails={getAuditDetails}
              onCloseDetails={onCloseDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
}
