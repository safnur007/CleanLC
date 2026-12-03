import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/geist-mono/wght.css';
import './styles/base.css';
import './styles/landing.css';
import './styles/workspace.css';
import './styles/workbench.css';
import './styles/motion.css';
import { RouteScroll } from './motion/scroll';
import { Landing, About } from './landing';
import { DemoShell, Missing } from './shell';
import { Dashboard, Cases } from './operations';
import { Bundle } from './bundle';
import { Audit } from './audit';
import { Report } from './report';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <RouteScroll />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/demo" element={<DemoShell />}>
          <Route index element={<Dashboard />} />
          <Route path="cases" element={<Cases />} />
          <Route path="cases/:id" element={<Bundle />} />
          <Route path="cases/:id/audit" element={<Audit />} />
          <Route path="cases/:id/report" element={<Report />} />
          <Route path="*" element={<Missing insideWorkspace />} />
        </Route>
        <Route path="*" element={<Missing />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
