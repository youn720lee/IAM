import React, { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import styled from 'styled-components';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Datasets from './pages/Datasets';
import DatasetDetail from './pages/DatasetDetail';
import TrainMonitor from './pages/TrainMonitor';
import Settings from './pages/Settings';

const AppContainer = styled.div`
  display: flex;
  height: 100vh;
  background: var(--bg-primary);
  position: relative;

  &::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background:
      radial-gradient(circle at 20% 80%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(16, 185, 129, 0.05) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
  }
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  z-index: 1;
`;

const ContentArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0;
  background: transparent;

  /* Custom scrollbar for content area */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-primary);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: var(--border-hover);
  }
`;

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    // Listen for menu events from Electron
    if (window.electronAPI) {
      const handleMenuNavigate = (event, path) => {
        navigate(path);
      };

      const handleMenuNewProject = () => {
        navigate('/projects?new=true');
      };

      const handleMenuNewDataset = () => {
        navigate('/datasets?new=true');
      };

      const handleMenuSettings = () => {
        navigate('/settings');
      };

      // Add event listeners
      window.electronAPI.onMenuNavigate(handleMenuNavigate);
      window.electronAPI.onMenuNewProject(handleMenuNewProject);
      window.electronAPI.onMenuNewDataset(handleMenuNewDataset);
      window.electronAPI.onMenuSettings(handleMenuSettings);

      // Cleanup
      return () => {
        window.electronAPI.removeAllListeners('menu-navigate');
        window.electronAPI.removeAllListeners('menu-new-project');
        window.electronAPI.removeAllListeners('menu-new-dataset');
        window.electronAPI.removeAllListeners('menu-settings');
      };
    }
  }, [navigate]);

  return (
    <AppContainer>
      <Sidebar />
      <MainContent>
        <Navbar />
        <ContentArea>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/datasets" element={<Datasets />} />
            <Route path="/datasets/:id" element={<DatasetDetail />} />
            <Route path="/projects/:projectId/train-monitor" element={<TrainMonitor />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </ContentArea>
      </MainContent>
    </AppContainer>
  );
}

export default App;
