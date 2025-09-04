import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Settings, BarChart3, Sliders, Activity } from 'lucide-react';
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

const HeaderActions = styled.div`
  display: flex;
  gap: 12px;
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

const TabContainer = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  overflow: hidden;
`;

const TabHeader = styled.div`
  display: flex;
  border-bottom: 1px solid #333;
`;

const Tab = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  background: none;
  border: none;
  color: ${props => props.active ? '#ffffff' : '#9ca3af'};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 2px solid ${props => props.active ? '#3b82f6' : 'transparent'};

  &:hover {
    color: #ffffff;
    background-color: rgba(255, 255, 255, 0.05);
  }
`;

const TabContent = styled.div`
  padding: 24px;
`;

const Section = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 16px 0;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
`;

const Input = styled.input`
  padding: 12px 16px;
  background-color: #2a2a2a;
  border: 1px solid #444;
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;

  &::placeholder {
    color: #6b7280;
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const Select = styled.select`
  padding: 12px 16px;
  background-color: #2a2a2a;
  border: 1px solid #444;
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }

  option {
    background-color: #2a2a2a;
    color: #ffffff;
  }
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background-color: ${props => props.variant === 'primary' ? '#3b82f6' : '#1a1a1a'};
  border: 1px solid ${props => props.variant === 'primary' ? '#3b82f6' : '#333'};
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: ${props => props.variant === 'primary' ? '#2563eb' : '#2a2a2a'};
    border-color: ${props => props.variant === 'primary' ? '#2563eb' : '#444'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 24px;
`;

function ProjectDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [datasets, setDatasets] = useState([]);
  const [trainConfig, setTrainConfig] = useState({
    dataset_id: '',
    epochs: 100,
    batch_size: 16,
    image_size: 640
  });

  useEffect(() => {
    fetchProject();
    fetchDatasets();
  }, [id]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await apiService.getProject(id);
      setProject(response);

      // Initialize training config with project data
      if (response) {
        setTrainConfig({
          dataset_id: response.dataset_id || '',
          epochs: response.epochs || 100,
          batch_size: response.batch_size || 16,
          image_size: response.image_size || 640
        });
      }
    } catch (error) {
      console.error('Failed to fetch project:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDatasets = async () => {
    try {
      const response = await apiService.getDatasets();
      setDatasets(response || []);
    } catch (error) {
      console.error('Failed to fetch datasets:', error);
    }
  };

  const handleTrainConfigChange = (e) => {
    const { name, value } = e.target;
    setTrainConfig(prev => ({
      ...prev,
      [name]: value // Keep as string for form inputs, convert when saving
    }));
  };

  const saveTrainConfig = async () => {
    try {
      // Convert string values to appropriate types
      const configToSave = {
        ...trainConfig,
        dataset_id: trainConfig.dataset_id ? parseInt(trainConfig.dataset_id) : null,
        epochs: parseInt(trainConfig.epochs),
        batch_size: parseInt(trainConfig.batch_size),
        image_size: parseInt(trainConfig.image_size)
      };

      await apiService.updateProject(id, configToSave);
      await fetchProject(); // Refresh project data
      alert('Training configuration saved successfully!');
    } catch (error) {
      console.error('Failed to save training config:', error);
      alert('Failed to save training configuration');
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
          <div style={{ color: '#ef4444' }}>Project not found</div>
        </div>
      </Container>
    );
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'training': return 'Training';
      case 'completed': return 'Completed';
      case 'failed': return 'Failed';
      case 'paused': return 'Paused';
      default: return 'Ready';
    }
  };

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/projects')}>
          <ArrowLeft size={20} />
        </BackButton>
        <ProjectInfo>
          <ProjectName>{project.name}</ProjectName>
          <ProjectMeta>
            <MetaItem>
              <Settings size={16} />
              {project.model_type}
            </MetaItem>
            <MetaItem>
              <StatusBadge status={project.status}>
                <StatusDot />
                {getStatusText(project.status)}
              </StatusBadge>
            </MetaItem>
          </ProjectMeta>
        </ProjectInfo>
        <HeaderActions>
          <ActionButton onClick={() => navigate(`/projects/${id}/train-monitor`)}>
            <Activity size={16} />
            Train & Monitor
          </ActionButton>
        </HeaderActions>
      </Header>

      <TabContainer>
        <TabHeader>
          <Tab active={activeTab === 'overview'} onClick={() => setActiveTab('overview')}>
            <BarChart3 size={16} />
            Overview
          </Tab>
          <Tab active={activeTab === 'train'} onClick={() => setActiveTab('train')}>
            <Sliders size={16} />
            Configuration
          </Tab>
        </TabHeader>

        <TabContent>
          {activeTab === 'overview' && (
            <div>
              <Section>
                <SectionTitle>Project Information</SectionTitle>
                <FormGrid>
                  <FormGroup>
                    <Label>Project Name</Label>
                    <Input value={project.name} readOnly />
                  </FormGroup>
                  <FormGroup>
                    <Label>Model Type</Label>
                    <Input value={project.model_type} readOnly />
                  </FormGroup>
                  <FormGroup>
                    <Label>Status</Label>
                    <Input value={getStatusText(project.status)} readOnly />
                  </FormGroup>
                  <FormGroup>
                    <Label>Created</Label>
                    <Input value={new Date(project.created_at).toLocaleDateString()} readOnly />
                  </FormGroup>
                </FormGrid>
                {project.description && (
                  <FormGroup style={{ marginTop: '16px' }}>
                    <Label>Description</Label>
                    <Input value={project.description} readOnly />
                  </FormGroup>
                )}
              </Section>
            </div>
          )}

          {activeTab === 'train' && (
            <div>
              <Section>
                <SectionTitle>Training Configuration</SectionTitle>
                <FormGrid>
                  <FormGroup>
                    <Label>Dataset</Label>
                    <Select
                      name="dataset_id"
                      value={trainConfig.dataset_id}
                      onChange={handleTrainConfigChange}
                    >
                      <option value="">Select a dataset</option>
                      {datasets.map(dataset => (
                        <option key={dataset.id} value={dataset.id}>
                          {dataset.name}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label>Training Epochs</Label>
                    <Input
                      type="number"
                      name="epochs"
                      value={trainConfig.epochs}
                      onChange={handleTrainConfigChange}
                      min="1"
                      max="1000"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label>Batch Size</Label>
                    <Input
                      type="number"
                      name="batch_size"
                      value={trainConfig.batch_size}
                      onChange={handleTrainConfigChange}
                      min="1"
                      max="128"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label>Image Size</Label>
                    <Select
                      name="image_size"
                      value={trainConfig.image_size}
                      onChange={handleTrainConfigChange}
                    >
                      <option value="320">320x320</option>
                      <option value="416">416x416</option>
                      <option value="512">512x512</option>
                      <option value="640">640x640</option>
                      <option value="832">832x832</option>
                      <option value="1024">1024x1024</option>
                    </Select>
                  </FormGroup>
                </FormGrid>

                <ButtonGroup>
                  <ActionButton onClick={saveTrainConfig}>
                    Save Configuration
                  </ActionButton>
                </ButtonGroup>
              </Section>
            </div>
          )}
        </TabContent>
      </TabContainer>
    </Container>
  );
}

export default ProjectDetail;
