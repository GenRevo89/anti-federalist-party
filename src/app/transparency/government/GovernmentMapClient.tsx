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
  FileText
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SceneWrapper from '@/components/SceneWrapper';
import ScrollReveal from '@/components/ScrollReveal';
import { GovernmentAgency, AuditStatus, AgencySnapshot } from '@/types/government';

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
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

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

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(val);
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
    <SceneWrapper theme="chapters">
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
                  +{formatCurrency(dailySpendRef.current)} / day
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
              <div style={{ display: 'flex', justifycontent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: '#F0EDE6', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sliders size={16} style={{ color: '#2EC4B6' }} />
                  Temporal Year Travel
                </span>
                <span style={{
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

            {/* DUAL WORKSPACE LAYOUT (SEARCH, HIERARCHY TREE, DETAIL DRAWER) */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: selectedAgency ? '1.5fr 1fr' : '1fr',
              gap: '1.5rem',
              alignItems: 'start',
              transition: 'all 0.4s ease'
            }}>
              
              {/* TREE PANEL */}
              <div style={{
                borderRadius: '1rem',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(8, 8, 12, 0.92)',
                backdropFilter: 'blur(30px)',
                padding: '2rem',
                boxShadow: '0 4px 24px rgba(0,0,0,0.2)'
              }}>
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

                {/* Recursive Tree Viewer */}
                <div>
                  {activeTree.length === 0 ? (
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
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* DRAWER SIDEBAR PANEL */}
              {selectedAgency && (
                <div style={{
                  borderRadius: '1rem',
                  border: '1px solid rgba(46,196,182,0.15)',
                  background: 'linear-gradient(180deg, rgba(13,115,119,0.08), rgba(8,8,15,0.95))',
                  backdropFilter: 'blur(30px)',
                  padding: '2rem',
                  position: 'sticky',
                  top: '6rem',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                  animation: 'fadeInUp 0.4s ease'
                }}>
                  {/* Sidebar Header */}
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
                      onClick={() => setSelectedAgency(null)}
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
              )}

            </div>

          </div>
        )}

      </main>
      <Footer />
    </SceneWrapper>
  );
}

// Sub-Component: Dynamic Tree Row
interface TreeRowProps {
  node: GovernmentAgency & { children?: any[], resolvedSnapshot?: AgencySnapshot, isExpanded?: boolean };
  selectedYear: number;
  selectedAgency: GovernmentAgency | null;
  onSelect: (agency: GovernmentAgency) => void;
}

function TreeRow({ node, selectedYear, selectedAgency, onSelect }: TreeRowProps) {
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

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(val);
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
            />
          ))}
        </div>
      )}
    </div>
  );
}
