import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronRight, CircleAlert, FileCheck2, FileText, GitCompareArrows, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { documentTypes, mainCase } from './data';
import { Brand, Launch } from './ui';
import { HeroScene, IntakeScene, ComparisonScene, ResolutionScene } from './product-scenes';
import { LineReveal, ScrollReveal } from './motion/reveal';
import { usePublicScroll } from './motion/scroll';

const sections = [
  { text: 'Product', url: '/#product' },
  { text: 'Workflow', url: '/#workflow' },
  { text: 'Compliance', url: '/#compliance' },
];

function PublicHeader() {
  const [open, setOpen] = useState(false);
  const { active, scrolled } = usePublicScroll();
  return <header className={'public-header' + (scrolled ? ' scrolled' : '')} onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          document.getElementById('public-menu')?.focus();
        }
      }}>
    <div className="public-nav frame"><Brand />
      <nav className={open ? 'public-links open' : 'public-links'} id="public-navigation" aria-label="Product">
        {sections.map(({ text, url }) => <Link to={url} key={url} aria-current={url === '/#' + active ? 'location' : undefined} onClick={() => setOpen(false)}>{text}</Link>)}
        <Link to="/about" aria-current={active === 'about' ? 'page' : undefined} onClick={() => setOpen(false)}>About</Link>
      </nav>
      <div className="public-actions">
        <Link className="button ice" to="/demo">Launch demo <ArrowUpRight size={13} /></Link>
        <button type="button" id="public-menu" className="public-menu icon-button" aria-controls="public-navigation" aria-expanded={open} aria-label={open ? 'Close product navigation' : 'Open product navigation'} onClick={() => setOpen(!open)}>{open ? <X size={19} /> : <Menu size={19} />}</button>
      </div>
    </div>
  </header>;
}

function PublicFooter() {
  return <footer className="public-footer frame">
    <div><Brand /><p>Pre-bank document review for export teams.</p></div>
    <nav aria-label="Footer"><Link to="/#workflow">Workflow</Link><Link to="/about">About</Link><a href="https://github.com/safnur007/CleanLC">GitHub <ArrowUpRight size={13} /></a></nav>
    <p className="footer-disclosure">AetherMind 2026 · Preliminary prototype<br />Fictional data and simulated findings.</p>
  </footer>;
}

function PrincipleDiagram() {
  return <div className="principles">
    <svg className="principle-track" viewBox="0 0 1100 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M30 61H1070M182 24V98M550 24V98M918 24V98" fill="none" stroke="currentColor" strokeDasharray="3 5" />
      <path d="M182 61H918" fill="none" className="travel-line" stroke="currentColor" pathLength="1" />
    </svg>
    <article><div className="principle-symbol"><svg viewBox="0 0 88 58" aria-hidden="true"><path d="M8 5h27l8 8v39H8zM45 5h27l8 8v39H45zM15 19h21m-21 7h14m-14 7h21m16-14h21m-21 7h14m-14 7h21M15 42h17m21 0h21" /><path className="signal" d="M15 33h19m18 9h21m-39-9 18 9" /></svg></div><h3>Catch inconsistencies early</h3><p>Compare the values a bank submission depends on while there’s still time to correct them.</p></article>
    <article><div className="principle-symbol"><svg viewBox="0 0 88 58" aria-hidden="true"><path d="M16 8h41l11 11v31H16zM25 19h22m-22 9h16m-16 9h36m-36 7h26" /><path className="signal" d="M21 33h44v9H21zM72 26h9m-4-4v8m-12 7h12v-7" /></svg></div><h3>See where the finding comes from</h3><p>Open the related documents and check the exact fields side by side.</p></article>
    <article><div className="principle-symbol"><svg viewBox="0 0 88 58" aria-hidden="true"><path d="M15 12h40l9 9v31H15zM22 5h40l9 9v31M24 24h29m-29 8h20m-20 8h14" /><path className="signal" d="m47 37 5 5 10-12M66 46h12m-6-6v12" /></svg></div><h3>Keep review in human hands</h3><p>Record the commercial team’s decision and carry it into the internal report.</p></article>
  </div>;
}

function Feature({ id, label, title, children, description }: { id: string; label: string; title: string; children: ReactNode; description: string }) {
  return <section className="feature frame" id={id} tabIndex={-1}>
    <div className="feature-heading"><ScrollReveal className="feature-title"><span className="section-label mono">{label}</span><h2><LineReveal>{title}</LineReveal></h2></ScrollReveal><ScrollReveal as="p" className="feature-description">{description}</ScrollReveal></div>
    <ScrollReveal className="feature-scene">{children}</ScrollReveal>
  </section>;
}

export function Landing() {
  useEffect(() => { document.title = 'CleanLC · Pre-bank export document review'; }, []);

  return <div className="public-site">
    <a href="#product-content" className="skip-link">Skip to product information</a>
    <PublicHeader />
    <main id="product-content" tabIndex={-1}>
      <section className="hero" id="product" tabIndex={-1}>
        <div className="hero-grid-art" aria-hidden="true"><svg viewBox="0 0 1400 620" preserveAspectRatio="xMidYMid slice"><path d="M0 430H1400M0 510H1400M220 620L700 72M1180 620L700 72M75 620L700 22M1325 620L700 22M700 0V620"/></svg></div>
        <div className="hero-copy frame">
          <h1><LineReveal>Clean documents.</LineReveal>{' '}<LineReveal>Confident exports.</LineReveal></h1>
          <p>Review export documents, trace discrepancies to the source, and prepare a cleaner bank submission.</p>
          <div className="actions"><Launch /><Link to="/#workflow" className="button secondary">Explore the workflow <ArrowDown size={14} /></Link></div>
        </div>
        <div className="hero-showcase frame">
          <div className="hero-travel"><HeroScene tilt /></div>
          <div className="hero-caption"><span className="mono"><span className="edition-dot" /> INTERACTIVE SAMPLE · FICTIONAL DATA</span><Link to={'/demo/cases/' + mainCase.id + '?sample=1'} className="text-link">Open sample bundle <ArrowUpRight size={14} /></Link></div>
        </div>
      </section>
      <section className="principles-section frame" aria-label="Product principles"><ScrollReveal className="feature-title"><h2><LineReveal>Evidence at every step.</LineReveal></h2></ScrollReveal><ScrollReveal className="feature-scene"><PrincipleDiagram /></ScrollReveal></section>
      <Feature id="workflow" label="DOCUMENT INTAKE" title="Start with the full export file." description="Stage six export documents against a single LC reference. A complete bundle gives the review team the context it needs.">
        <IntakeScene />
      </Feature>
      <Feature id="comparison" label="CROSS-DOCUMENT COMPARISON" title="Find the field that changed." description="Select a sample discrepancy to see both source values and the difference between them.">
        <ComparisonScene />
      </Feature>
      <Feature id="review" label="AUDIT REVIEW" title="Every finding has a source." description="Move between the sample documents or select a finding. Record a temporary decision when you’ve inspected the evidence.">
        <HeroScene interactiveReview />
      </Feature>
      <Feature id="compliance" label="RESOLUTION AND REPORTING" title="Leave an audit trail the team can use." description="Step through a fictional review and see what the resulting internal report captures. Compliance findings remain simulated.">
        <ResolutionScene />
      </Feature>
      <section className="closing frame"><ScrollReveal className="feature-title"><div className="closing-mark" aria-hidden="true"><img src="/brand/mark.svg" alt="" /><span></span></div><h2><LineReveal>Review with clarity.</LineReveal>{' '}<LineReveal>Export with confidence.</LineReveal></h2><Link className="button ice" to="/demo">Launch CleanLC demo <ArrowRight size={16} /></Link></ScrollReveal></section>
    </main>
    <PublicFooter />
  </div>;
}

export function About() {
  useEffect(() => { document.title = 'About the prototype · CleanLC'; }, []);
  return <div className="public-site">
    <PublicHeader />
    <main className="about frame" tabIndex={-1}>
      <Link to="/" className="text-link">Product overview <ArrowUpRight size={15} /></Link>
      <h1>About the prototype</h1>
      <p className="about-lead">CleanLC proposes a pre-bank document review workspace for Bangladesh’s garment exporters and commercial departments.</p>
      <div className="about-grid">
        <article><GitCompareArrows size={21} /><h2>Proposed workflow</h2><p>Intake would lead to structured field extraction, document comparison and a human decision before reporting.</p></article>
        <article><FileText size={21} /><h2>Compliance scope</h2><p>Future design would consider UCP 600, ISBP 821 and Bangladesh Bank EXP requirements with qualified domain review. Examples describe fictional LC terms.</p></article>
        <article><FileCheck2 size={21} /><h2>Human oversight</h2><p>Commercial staff own the correction decision. Recommendation, note and review status are recorded separately.</p></article>
        <article><CircleAlert size={21} /><h2>Preliminary limits</h2><p>Document previews, comparisons and findings are predefined. Local selection displays the filename. All review state is temporary.</p></article>
      </div>
      <div className="scope-files"><strong>Supported document examples</strong><ul>{documentTypes.map(({ id, label }) => <li key={id}><Check size={14} />{label}</li>)}</ul></div>
      <Launch /><Link className="text-link about-workflow" to="/#workflow">See the workflow <ChevronRight size={14} /></Link>
    </main>
    <PublicFooter />
  </div>;
}
