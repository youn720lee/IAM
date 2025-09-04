import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Plus, FolderOpen, Database, Activity, TrendingUp } from 'lucide-react';
import apiService from '../services/api';
import { Link } from 'react-router-dom';

const Container = styled.div`
  padding: 32px;
  background: transparent;
  min-height: 100vh;
`;

const DashboardHeader = styled.div`
  margin-bottom: 48px;
  text-align: center;
  position: relative;
`;

const WelcomeText = styled.h1`
  font-size: 56px;
  font-weight: 800;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
  line-height: 1.1;
`;

const SubText = styled.p`
  font-size: 20px;
  color: var(--text-tertiary);
  margin: 0;
  font-weight: 500;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 48px;
`;

const StatCard = styled.div`
  background: var(--bg-secondary);
  padding: 32px;
  border-radius: 20px;
  border: 1px solid var(--border-primary);
  box-shadow: var(--shadow-large);
  backdrop-filter: blur(20px);
  position: relative;
  overflow: hidden;
  transition: var(--transition-normal);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: var(--gradient-primary);
    opacity: 0.7;
  }

  &:hover {
    transform: translateY(-8px);
    box-shadow: var(--shadow-large), var(--shadow-glow);
    border-color: var(--border-hover);
  }
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const StatTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0;
`;

const StatIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--gradient-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--shadow-glow);
  transition: var(--transition-normal);

  &:hover {
    transform: scale(1.1) rotate(5deg);
  }
`;

const StatValue = styled.div`
  font-size: 40px;
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 12px;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const StatChange = styled.div`
  font-size: 14px;
  color: var(--text-tertiary);
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;

  svg {
    opacity: 0.7;
  }
`;

const SectionGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
`;

const Section = styled.div`
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: between;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
`;

const SectionTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  flex: 1;
`;

const CreateButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #3b82f6;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s ease;

  &:hover {
    background: #2563eb;
  }
`;

const SectionContent = styled.div`
  padding: 24px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #64748b;
`;

const EmptyIcon = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  color: #94a3b8;
`;

const EmptyTitle = styled.h3`
  font-size: 16px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
`;

const EmptyText = styled.p`
  font-size: 14px;
  color: #64748b;
  margin-bottom: 16px;
`;

function Dashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    datasets: 0,
    activeTraining: 0,
    completedModels: 0,
    projectsStatus: 'Loading...',
    datasetsStatus: 'Loading...',
    trainingStatus: 'Loading...',
    modelsStatus: 'Loading...'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      console.log('[DASHBOARD] Setting loading to true');
      setLoading(true);

      // Load real data from API
      const [projects, datasets] = await Promise.all([
        apiService.getProjects(),
        apiService.getDatasets()
      ]);

      // Count active training projects
      const activeTraining = projects.filter(p => p.status === 'training').length;
      const completedModels = projects.filter(p => p.status === 'completed').length;

      setStats({
        projects: projects.length,
        datasets: datasets.length,
        activeTraining,
        completedModels,
        // Add real status information
        projectsStatus: projects.length === 0 ? 'No projects yet' : `${projects.length} total`,
        datasetsStatus: datasets.length === 0 ? 'No datasets yet' : `${datasets.length} total`,
        trainingStatus: activeTraining === 0 ? 'No active training' : `${activeTraining} running`,
        modelsStatus: completedModels === 0 ? 'No models completed' : `${completedModels} completed`
      });
    } catch (err) {
      console.error('Error loading stats:', err);
      setError('Failed to load dashboard data');
      // Set to 0 if API fails
      setStats({
        projects: 0,
        datasets: 0,
        activeTraining: 0,
        completedModels: 0,
        projectsStatus: 'Failed to load',
        datasetsStatus: 'Failed to load',
        trainingStatus: 'Failed to load',
        modelsStatus: 'Failed to load'
      });
    } finally {
      console.log('[DASHBOARD] Setting loading to false');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <DashboardHeader>
          <WelcomeText>IAM Studio</WelcomeText>
          <SubText>Loading dashboard data...</SubText>
        </DashboardHeader>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <div className="loading"></div>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <DashboardHeader>
          <WelcomeText>IAM Studio</WelcomeText>
          <SubText style={{ color: 'var(--accent-error)' }}>{error}</SubText>
        </DashboardHeader>
      </Container>
    );
  }

  return (
    <Container>
      <DashboardHeader>
        <WelcomeText>IAM Studio</WelcomeText>
        <SubText>Next-generation AI model training and dataset management platform</SubText>
      </DashboardHeader>

      <StatsGrid>
        <StatCard>
          <StatHeader>
            <StatTitle>Total Projects</StatTitle>
            <StatIcon>
              <FolderOpen size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.projects}</StatValue>
          <StatChange>
            <FolderOpen size={16} />
            {stats.projectsStatus}
          </StatChange>
        </StatCard>

        <StatCard>
          <StatHeader>
            <StatTitle>Datasets</StatTitle>
            <StatIcon>
              <Database size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.datasets}</StatValue>
          <StatChange>
            <Database size={16} />
            {stats.datasetsStatus}
          </StatChange>
        </StatCard>

        <StatCard>
          <StatHeader>
            <StatTitle>Active Training</StatTitle>
            <StatIcon>
              <Activity size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.activeTraining}</StatValue>
          <StatChange>
            <Activity size={16} />
            {stats.trainingStatus}
          </StatChange>
        </StatCard>

        <StatCard>
          <StatHeader>
            <StatTitle>Completed Models</StatTitle>
            <StatIcon>
              <TrendingUp size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.completedModels}</StatValue>
          <StatChange>
            <TrendingUp size={16} />
            {stats.modelsStatus}
          </StatChange>
        </StatCard>
      </StatsGrid>

      <SectionGrid>
        <Section>
          <SectionHeader>
            <SectionTitle>Recent Projects</SectionTitle>
            <CreateButton to="/projects?new=true">
              <Plus size={16} />
              New Project
            </CreateButton>
          </SectionHeader>
          <SectionContent>
            <EmptyState>
              <EmptyIcon>
                <FolderOpen size={24} />
              </EmptyIcon>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyText>Create your first project to get started</EmptyText>
              <CreateButton to="/projects?new=true">
                <Plus size={16} />
                Create Project
              </CreateButton>
            </EmptyState>
          </SectionContent>
        </Section>

        <Section>
          <SectionHeader>
            <SectionTitle>Recent Datasets</SectionTitle>
            <CreateButton to="/datasets?new=true">
              <Plus size={16} />
              New Dataset
            </CreateButton>
          </SectionHeader>
          <SectionContent>
            <EmptyState>
              <EmptyIcon>
                <Database size={24} />
              </EmptyIcon>
              <EmptyTitle>No datasets yet</EmptyTitle>
              <EmptyText>Upload your first dataset to begin training</EmptyText>
              <CreateButton to="/datasets?new=true">
                <Plus size={16} />
                Upload Dataset
              </CreateButton>
            </EmptyState>
          </SectionContent>
        </Section>
      </SectionGrid>
    </Container>
  );
}

export default Dashboard;
