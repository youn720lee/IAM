import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Plus, FolderOpen, Search, Filter, MoreVertical, Eye, Download, Trash2, Settings } from 'lucide-react';
import apiService from '../services/api';

const Container = styled.div`
  padding: 24px;
  background-color: #0a0a0a;
  color: #ffffff;
  min-height: 100vh;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  color: #ffffff;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const SearchBar = styled.div`
  position: relative;
  width: 300px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 16px 12px 40px;
  background-color: #1a1a1a;
  border: 1px solid #333;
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

const SearchIcon = styled(Search)`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
  width: 16px;
  height: 16px;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: #2a2a2a;
    border-color: #444;
  }
`;

const CreateButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #3b82f6;
  border: none;
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: #2563eb;
  }
`;

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const ProjectCard = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #3b82f6;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  }
`;

const ProjectHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const ProjectIcon = styled.div`
  width: 48px;
  height: 48px;
  background-color: #3b82f6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
`;

const ProjectMenu = styled.button`
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;

  &:hover {
    background-color: #2a2a2a;
    color: #ffffff;
  }
`;

const ProjectName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 8px 0;
`;

const ProjectDescription = styled.p`
  font-size: 14px;
  color: #9ca3af;
  margin: 0 0 16px 0;
  line-height: 1.5;
`;

const ProjectStats = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
`;

const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const StatLabel = styled.span`
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
`;

const StatValue = styled.span`
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
`;

const ProjectStatus = styled.div`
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

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 20px;
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
`;

const EmptyIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #2a2a2a;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  color: #6b7280;
`;

const EmptyTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 12px;
`;

const EmptyText = styled.p`
  font-size: 16px;
  color: #9ca3af;
  margin-bottom: 32px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
`;

// Modal Components
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 24px;
  width: 500px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalTitle = styled.h3`
  color: #ffffff;
  margin: 0 0 24px 0;
  font-size: 20px;
  font-weight: 600;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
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

const TextArea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  background-color: #2a2a2a;
  border: 1px solid #444;
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  resize: vertical;
  min-height: 80px;

  &::placeholder {
    color: #6b7280;
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const Select = styled.select`
  width: 100%;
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

const ModalButtons = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
`;

const Button = styled.button`
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;

  ${props => props.variant === 'primary' ? `
    background-color: #3b82f6;
    color: #ffffff;

    &:hover {
      background-color: #2563eb;
    }
  ` : `
    background-color: #2a2a2a;
    color: #ffffff;
    border: 1px solid #444;

    &:hover {
      background-color: #3a3a3a;
    }
  `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// Create Project Modal Component
const CreateProjectModal = ({ show, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    model_type: 'vfm-v1'
  });
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show) {
      fetchDatasets();
    }
  }, [show]);

  const fetchDatasets = async () => {
    try {
      const response = await apiService.getDatasets();
      setDatasets(response || []);
    } catch (error) {
      console.error('Failed to fetch datasets:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      setFormData({
        name: '',
        description: '',
        model_type: 'vfm-v1'
      });
      onClose();
    } catch (error) {
      console.error('Failed to create project:', error);
      alert('Failed to create project: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!show) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalTitle>Create New Project</ModalTitle>

        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Project Name *</Label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter project name"
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Description</Label>
            <TextArea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your project..."
            />
          </FormGroup>

          <FormGroup>
            <Label>Model Type *</Label>
            <Select
              name="model_type"
              value={formData.model_type}
              onChange={handleChange}
              required
            >
              <option value="vfm-v1">VFM-v1</option>
              <option value="vfm-v2">VFM-v2</option>
            </Select>
          </FormGroup>

          <ModalButtons>
            <Button type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading || !formData.name}>
              {loading ? 'Creating...' : 'Create Project'}
            </Button>
          </ModalButtons>
        </form>
      </ModalContent>
    </ModalOverlay>
  );
};

function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      console.log('[PROJECTS] Setting loading to true');
      setLoading(true);
      const response = await apiService.getProjects();
      setProjects(response || []);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      setProjects([]);
    } finally {
      console.log('[PROJECTS] Setting loading to false');
      setLoading(false);
    }
  };

  const handleCreateProject = async (projectData) => {
    try {
      console.log('Creating project with data:', projectData);
      const response = await apiService.createProject(projectData);
      console.log('Project creation response:', response);
      if (response) {
        await fetchProjects(); // Refresh the list
        alert('Project created successfully!');
        return response;
      }
    } catch (error) {
      console.error('Failed to create project:', error);
      console.error('Error details:', error.response?.data);
      throw error;
    }
  };

  const handleProjectClick = (projectId) => {
    navigate(`/projects/${projectId}`);
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <Title>Projects</Title>
        <HeaderActions>
          <SearchBar>
            <SearchIcon />
            <SearchInput
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </SearchBar>
          <ActionButton>
            <Filter size={16} />
            Filter
          </ActionButton>
          <CreateButton onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            New Project
          </CreateButton>
        </HeaderActions>
      </Header>

      {loading ? (
        <EmptyState>
          <EmptyIcon>
            <FolderOpen size={32} />
          </EmptyIcon>
          <EmptyTitle>Loading projects...</EmptyTitle>
        </EmptyState>
      ) : filteredProjects.length === 0 ? (
        <EmptyState>
          <EmptyIcon>
            <FolderOpen size={32} />
          </EmptyIcon>
          <EmptyTitle>
            {searchQuery ? 'No projects found' : 'No projects yet'}
          </EmptyTitle>
          <EmptyText>
            {searchQuery
              ? `No projects match "${searchQuery}". Try adjusting your search.`
              : 'Create your first project to start training YOLO models. You can configure model settings, load datasets, and monitor training progress.'
            }
          </EmptyText>
          {!searchQuery && (
            <CreateButton onClick={() => setShowCreateModal(true)}>
              <Plus size={16} />
              Create Your First Project
            </CreateButton>
          )}
        </EmptyState>
      ) : (
        <ProjectsGrid>
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} onClick={() => handleProjectClick(project.id)}>
              <ProjectHeader>
                <ProjectIcon>
                  <Settings size={24} />
                </ProjectIcon>
                <ProjectMenu onClick={(e) => e.stopPropagation()}>
                  <MoreVertical size={16} />
                </ProjectMenu>
              </ProjectHeader>

              <ProjectName>{project.name}</ProjectName>
              <ProjectDescription>
                {project.description || 'No description provided'}
              </ProjectDescription>

              <ProjectStats>
                <StatItem>
                  <StatLabel>Model</StatLabel>
                  <StatValue>{project.model_type || 'VFM-v1'}</StatValue>
                </StatItem>
                <StatItem>
                  <StatLabel>Epochs</StatLabel>
                  <StatValue>{project.epochs || 100}</StatValue>
                </StatItem>
                <StatItem>
                  <StatLabel>Status</StatLabel>
                  <ProjectStatus status={project.status}>
                    <StatusDot />
                    {getStatusText(project.status)}
                  </ProjectStatus>
                </StatItem>
              </ProjectStats>
            </ProjectCard>
          ))}
        </ProjectsGrid>
      )}

      <CreateProjectModal
        show={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateProject}
      />
    </Container>
  );
}

export default Projects;
