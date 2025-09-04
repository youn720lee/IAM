import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Play, Square, BarChart3, Activity, Settings, AlertCircle } from 'lucide-react';
import apiService from '../services/api';

const Container = styled.div`
  padding: 24px;
  background-color: #0a0a0a;
  color: #ffffff;
  min-height: 100vh;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: #2a2a2a;
    border-color: #444;
  }
`;

const ProjectInfo = styled.div`
  flex: 1;
`;

const ProjectName = styled.h1`
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #ffffff;
`;

const ProjectMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  color: #9ca3af;
  font-size: 14px;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const StatusBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  background-color: ${props => {
    switch (props.status) {
      case 'training': return 'rgba(59, 130, 246, 0.1)';
      case 'completed': return 'rgba(16, 185, 129, 0.1)';
      case 'failed': return 'rgba(239, 68, 68, 0.1)';
      default: return 'rgba(107, 114, 128, 0.1)';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'training': return '#3b82f6';
      case 'completed': return '#10b981';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  }};
`;

const StatusDot = styled.div`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: currentColor;
`;

const MainContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
  height: calc(100vh - 200px);
`;

const TrainingPanel = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
`;

const SidePanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Card = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 20px;
`;

const CardTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ControlButtons = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background-color: ${props => props.variant === 'primary' ? '#3b82f6' : props.variant === 'danger' ? '#ef4444' : '#1a1a1a'};
  border: 1px solid ${props => props.variant === 'primary' ? '#3b82f6' : props.variant === 'danger' ? '#ef4444' : '#333'};
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: ${props => props.variant === 'primary' ? '#2563eb' : props.variant === 'danger' ? '#dc2626' : '#2a2a2a'};
    border-color: ${props => props.variant === 'primary' ? '#2563eb' : props.variant === 'danger' ? '#dc2626' : '#444'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LogContainer = styled.div`
  flex: 1;
  background-color: #0a0a0a;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 16px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
  overflow-y: auto;
  max-height: 400px;
`;

const LogLine = styled.div`
  color: #e5e7eb;
  margin-bottom: 2px;
  white-space: pre-wrap;
`;

const MetricItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #333;

  &:last-child {
    border-bottom: none;
  }
`;

const MetricLabel = styled.span`
  color: #9ca3af;
  font-size: 14px;
`;

const MetricValue = styled.span`
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background-color: #333;
  border-radius: 4px;
  overflow: hidden;
  margin: 16px 0;
`;

const ProgressFill = styled.div`
  height: 100%;
  background-color: #3b82f6;
  border-radius: 4px;
  transition: width 0.3s ease;
  width: ${props => props.progress}%;
`;

const AlertMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  border-radius: 8px;
  color: #ef4444;
  font-size: 14px;
  margin-bottom: 16px;
`;

function TrainMonitor() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [trainingStatus, setTrainingStatus] = useState('not_started');
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [metrics, setMetrics] = useState({
    currentEpoch: 0,
    totalEpochs: 100,
    loss: null,
    accuracy: null,
    progress: 0
  });

  useEffect(() => {
    if (projectId) {
      fetchProject();
      // Immediately check training status when component mounts
      pollTrainingStatus();
      // Start polling for training status
      const interval = setInterval(pollTrainingStatus, 2000);
      return () => clearInterval(interval);
    }
  }, [projectId]);

  const fetchProject = async () => {
    try {
      // 프로젝트 정보는 처음 한 번만 로딩 상태를 표시
      if (!project) {
        setLoading(true);
      }
      const response = await apiService.getProject(projectId);
      setProject(response);
    } catch (error) {
      console.error('Failed to fetch project:', error);
    } finally {
      if (!project) {
        setLoading(false);
      }
    }
  };

  const pollTrainingStatus = async () => {
    try {
      console.log('[DEBUG] Polling training status for project:', projectId);
      const response = await apiService.getTrainingStatus(projectId);
      console.log('[DEBUG] Training status response:', response);
      setTrainingStatus(response.status);
      setTrainingLogs(response.logs || []);

      if (response.metrics) {
        setMetrics({
          currentEpoch: response.metrics.current_epoch || 0,
          totalEpochs: response.metrics.total_epochs || 100,
          loss: response.metrics.loss,
          accuracy: response.metrics.accuracy,
          progress: response.metrics.progress || 0
        });
      }
    } catch (error) {
      console.error('Failed to get training status:', error);
    }
  };

  const startTraining = async () => {
    try {
      console.log('[TRAINMONITOR] Starting training for project:', projectId);
      const response = await apiService.startTraining(projectId);
      console.log('[DEBUG] Start training response:', response);
      setTrainingStatus('training');
      // 훈련 시작 후 즉시 상태 폴링 시작
      pollTrainingStatus();
    } catch (error) {
      console.error('Failed to start training:', error);
      alert('Failed to start training: ' + (error.response?.data?.detail || error.message));
    }
  };

  const stopTraining = async () => {
    try {
      await apiService.stopTraining(projectId);
      setTrainingStatus('stopped');
    } catch (error) {
      console.error('Failed to stop training:', error);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'training': return 'Training';
      case 'running': return 'Training';  // Backward compatibility
      case 'completed': return 'Completed';
      case 'failed': return 'Failed';
      case 'stopped': return 'Stopped';
      default: return 'Ready';
    }
  };

  if (loading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', marginTop: '100px' }}>
          <div style={{ color: '#9ca3af' }}>Loading project...</div>
        </div>
      </Container>
    );
  }

  if (!project) {
    return (
      <Container>
        <div style={{ textAlign: 'center', marginTop: '100px' }}>
          <AlertMessage>
            <AlertCircle size={16} />
            Project not found or not configured for training
          </AlertMessage>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate(`/projects/${projectId}`)}>
          <ArrowLeft size={20} />
        </BackButton>
        <ProjectInfo>
          <ProjectName>{project.name} - Training Monitor</ProjectName>
          <ProjectMeta>
            <MetaItem>
              <Settings size={16} />
              {project.model_type}
            </MetaItem>
            <MetaItem>
              <StatusBadge status={trainingStatus}>
                <StatusDot />
                {getStatusText(trainingStatus)}
              </StatusBadge>
            </MetaItem>
          </ProjectMeta>
        </ProjectInfo>
      </Header>

      <MainContent>
        <TrainingPanel>
          <ControlButtons>
            <ActionButton
              variant="primary"
              onClick={startTraining}
              disabled={trainingStatus === 'training' || trainingStatus === 'running'}
            >
              <Play size={16} />
              {(trainingStatus === 'training' || trainingStatus === 'running') ? 'Training...' : 'Start Training'}
            </ActionButton>
            {(trainingStatus === 'training' || trainingStatus === 'running') && (
              <ActionButton variant="danger" onClick={stopTraining}>
                <Square size={16} />
                Stop Training
              </ActionButton>
            )}
          </ControlButtons>

          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#9ca3af', fontSize: '14px' }}>Training Progress</span>
              <span style={{ color: '#ffffff', fontSize: '14px' }}>
                Epoch {metrics.currentEpoch} / {metrics.totalEpochs}
              </span>
            </div>
            <ProgressBar>
              <ProgressFill progress={metrics.progress} />
            </ProgressBar>
          </div>

          <LogContainer>
            {trainingLogs.length > 0 ? (
              trainingLogs.map((log, index) => (
                <LogLine key={index}>{log}</LogLine>
              ))
            ) : (
              <LogLine style={{ color: '#6b7280', textAlign: 'center', marginTop: '50px' }}>
                No training logs available. Start training to see logs.
              </LogLine>
            )}
          </LogContainer>
        </TrainingPanel>

        <SidePanel>
          <Card>
            <CardTitle>
              <BarChart3 size={16} />
              Training Metrics
            </CardTitle>
            <MetricItem>
              <MetricLabel>Current Epoch</MetricLabel>
              <MetricValue>{metrics.currentEpoch}</MetricValue>
            </MetricItem>
            <MetricItem>
              <MetricLabel>Loss</MetricLabel>
              <MetricValue>{metrics.loss ? metrics.loss.toFixed(4) : 'N/A'}</MetricValue>
            </MetricItem>
            <MetricItem>
              <MetricLabel>Accuracy</MetricLabel>
              <MetricValue>{metrics.accuracy ? `${(metrics.accuracy * 100).toFixed(2)}%` : 'N/A'}</MetricValue>
            </MetricItem>
            <MetricItem>
              <MetricLabel>Progress</MetricLabel>
              <MetricValue>{metrics.progress.toFixed(1)}%</MetricValue>
            </MetricItem>
          </Card>

          <Card>
            <CardTitle>
              <Activity size={16} />
              System Status
            </CardTitle>
            <MetricItem>
              <MetricLabel>Status</MetricLabel>
              <MetricValue>{getStatusText(trainingStatus)}</MetricValue>
            </MetricItem>
            <MetricItem>
              <MetricLabel>Model</MetricLabel>
              <MetricValue>{project.model_type}</MetricValue>
            </MetricItem>
            <MetricItem>
              <MetricLabel>Dataset</MetricLabel>
              <MetricValue>{project.dataset_id ? `Dataset ${project.dataset_id}` : 'Not set'}</MetricValue>
            </MetricItem>
          </Card>
        </SidePanel>
      </MainContent>
    </Container>
  );
}

export default TrainMonitor;
