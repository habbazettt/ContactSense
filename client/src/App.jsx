import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import DocsPage from './pages/DocsPage';
import SidebarChat from './components/SidebarChat';
import Toast from './components/Toast';
import OnboardingModal from './components/OnboardingModal';
import Footer from './components/Footer';
import FeedbackModal from './components/FeedbackModal';
import { generatePDFReport } from './services/api';

function App() {
  const [sessionFile, setSessionFile] = useState(null);

  // Initialize Vanta.js 3D Neural Net backdrop effect
  useEffect(() => {
    let effect = null;
    if (window.VANTA && window.VANTA.NET) {
      effect = window.VANTA.NET({
        el: "#vanta-bg",
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.0,
        minWidth: 200.0,
        scale: 1.0,
        scaleMobile: 1.0,
        color: 0x6366f1,          // Electric Indigo connections
        backgroundColor: 0x05070f, // Sleek deep obsidian background #05070f
        points: 9.0,              // Grid node density
        maxDistance: 19.0,        // Cyber line length
        spacing: 16.0             // Dots spacing
      });
    }
    return () => {
      if (effect) effect.destroy();
    };
  }, []);
  
  // Monorepo Handshake State Payloads
  const [auditPayload, setAuditPayload] = useState(null);
  const [financialPayload, setFinancialPayload] = useState(null);

  // Global Toast Alerts State
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('error');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const triggerToast = (msg, type = 'error') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const handleExportReport = async () => {
    if (!auditPayload) return;
    
    try {
      triggerToast('Compiling executive report PDF... Please wait.', 'success');
      
      // Hit the actual stateless Report Compiler endpoint on backend
      const blob = await generatePDFReport(
        auditPayload.audit_result,
        financialPayload || auditPayload.audit_result.financial_parameters,
        auditPayload.document_meta
      );

      // Create download trigger
      const element = document.createElement('a');
      element.href = URL.createObjectURL(blob);
      
      const fileBase = sessionFile.name.split('.').slice(0, -1).join('.') || 'Contract';
      element.download = `${fileBase}_Audit_Report.pdf`;
      
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      
      triggerToast('Report downloaded successfully!', 'success');
    } catch (err) {
      triggerToast(err.message, 'error');
    }
  };

  return (
    <Router>
      {/* Vanta.js 3D Neural Net backdrop underlay */}
      <div id="vanta-bg" className="fixed inset-0 -z-20 pointer-events-none" />
      {/* Semi-translucent obsidian dark overlay with a soft backdrop blur to make the 3D net subtle and glowing */}
      <div className="fixed inset-0 -z-15 backdrop-blur-[6px] bg-[#05070f]/50 pointer-events-none" />
      {/* Premium ambient backdrop fixed across all views - blended on top with opacity for 3D depth */}
      <div className="ambient-bg !bg-transparent opacity-50 pointer-events-none" />
      
      <div className="min-h-screen flex flex-col relative z-10">
        
        {/* Navigation Bar - Export becomes active only when real audit payload is available */}
        <Navbar 
          onExport={handleExportReport} 
          isExportReady={!!auditPayload} 
        />

        {/* Dynamic Page Views */}
        <div className="flex-1 flex flex-col">
          <Routes>
            <Route 
              path="/" 
              element={
                <LandingPage 
                  setSessionFile={setSessionFile} 
                  setAuditPayload={setAuditPayload}
                  triggerToast={triggerToast}
                />
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <DashboardPage 
                  file={sessionFile} 
                  auditPayload={auditPayload}
                  setFinancialPayload={setFinancialPayload}
                  triggerToast={triggerToast}
                />
              } 
            />
            <Route 
              path="/docs" 
              element={<DocsPage />} 
            />
          </Routes>
        </div>

        {/* Global Negotiation Counsel Advisor FAB */}
        <SidebarChat />

        {/* Global floating toast notification overlay */}
        <Toast 
          message={toastMsg}
          type={toastType}
          onClose={() => setToastMsg('')}
        />

        {/* Enterprise-grade Multi-slide Onboarding Walkthrough */}
        <OnboardingModal />

        {/* Global bottom sticky copyright footer */}
        <Footer onOpenFeedback={() => setIsFeedbackOpen(true)} />

        {/* User Feedback Collection Modal */}
        <FeedbackModal
          isOpen={isFeedbackOpen}
          onClose={() => setIsFeedbackOpen(false)}
          triggerToast={triggerToast}
        />

      </div>
    </Router>
  );
}

export default App;
