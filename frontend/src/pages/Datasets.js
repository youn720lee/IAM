import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Plus, Database, Search, Filter, MoreVertical, Eye, Download, Trash2 } from 'lucide-react';
import AddDatasetModal from '../components/AddDatasetModal';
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

const SearchIcon = styled.div`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
`;

const FilterButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: #2a2a2a;
  }
`;

const CreateButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: #2563eb;
  }
`;

const DatasetGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const DatasetCard = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s;
  cursor: pointer;

  &:hover {
    border-color: #3b82f6;
    transform: translateY(-2px);
  }
`;

const DatasetImage = styled.div`
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const DatasetImagePlaceholder = styled.div`
  color: rgba(255, 255, 255, 0.7);
  font-size: 48px;
`;

const DatasetContent = styled.div`
  padding: 20px;
`;

const DatasetName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #ffffff;
`;

const DatasetDescription = styled.p`
  color: #9ca3af;
  font-size: 14px;
  margin: 0 0 16px 0;
  line-height: 1.5;
`;

const DatasetStats = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const DatasetActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const StatusBadge = styled.div`
  background-color: ${props =>
    props.status === 'ready' ? '#10b981' :
    props.status === 'processing' ? '#f59e0b' : '#6b7280'
  };
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;

  &:hover {
    color: #ffffff;
    background-color: #374151;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 20px;
  background-color: #1a1a1a;
  border-radius: 12px;
  border: 1px solid #333;
`;

const EmptyIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #374151;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  color: #9ca3af;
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

function Datasets() {
  const navigate = useNavigate();

  const [datasets, setDatasets] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filteredDatasets, setFilteredDatasets] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDatasets();
  }, []);

  useEffect(() => {
    const filtered = datasets.filter(dataset =>
      dataset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dataset.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredDatasets(filtered);
  }, [searchTerm, datasets]);

  const loadDatasets = async () => {
    try {
      setLoading(true);
      setError(null);

      const datasetsData = await apiService.getDatasets();
      setDatasets(datasetsData || []);
    } catch (err) {
      console.error('Error loading datasets:', err);
      setError('Failed to load datasets');
      setDatasets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDataset = () => {
    setShowAddModal(true);
  };



  const handleAddDataset = async (datasetData) => {
    try {
      // Create new dataset via API
      const newDataset = await apiService.createDataset(datasetData);

      // Reload datasets to get updated list
      await loadDatasets();

      console.log('Dataset created successfully:', newDataset);
    } catch (error) {
      console.error('Error creating dataset:', error);
      throw error;
    }
  };

  const handleDatasetAction = (action, datasetId) => {
    if (action === 'view') {
      navigate(`/datasets/${datasetId}`);
    } else if (action === 'delete') {
      handleDeleteDataset(datasetId);
    } else {
      console.log(`${action} dataset ${datasetId}`);
    }
  };

  const handleDeleteDataset = async (datasetId) => {
    if (window.confirm('Are you sure you want to delete this dataset?')) {
      try {
        await apiService.deleteDataset(datasetId);
        await loadDatasets(); // Reload datasets
      } catch (error) {
        console.error('Error deleting dataset:', error);
        setError('Failed to delete dataset');
      }
    }
  };

  if (loading) {
    return (
      <Container>
        <Header>
          <Title>Datasets</Title>
          <div style={{ color: 'var(--text-tertiary)', fontSize: '16px' }}>Loading datasets...</div>
        </Header>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <div className="loading"></div>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Header>
          <Title>Datasets</Title>
          <div style={{ color: 'var(--accent-error)', fontSize: '16px' }}>{error}</div>
        </Header>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CreateButton onClick={handleCreateDataset}>
            <Plus size={16} />
            New Dataset
          </CreateButton>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Datasets</Title>
        <HeaderActions>
          <SearchBar>
            <SearchIcon>
              <Search size={16} />
            </SearchIcon>
            <SearchInput
              placeholder="Search datasets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchBar>
          <FilterButton>
            <Filter size={16} />
            Filter
          </FilterButton>
          <CreateButton onClick={handleCreateDataset}>
            <Plus size={16} />
            New Dataset
          </CreateButton>
        </HeaderActions>
      </Header>

      {filteredDatasets.length > 0 ? (
        <DatasetGrid>
          {filteredDatasets.map((dataset) => (
            <DatasetCard key={dataset.id} onClick={() => handleDatasetAction('view', dataset.id)}>
              <DatasetImage>
                <DatasetImagePlaceholder>
                  <Database size={48} />
                </DatasetImagePlaceholder>
              </DatasetImage>
              <DatasetContent>
                <DatasetName>{dataset.name}</DatasetName>
                <DatasetDescription>{dataset.description}</DatasetDescription>
                <DatasetStats>
                  <StatItem>
                    <StatValue>{dataset.images}</StatValue>
                    <StatLabel>Images</StatLabel>
                  </StatItem>
                  <StatItem>
                    <StatValue>{dataset.classes}</StatValue>
                    <StatLabel>Classes</StatLabel>
                  </StatItem>
                  <StatItem>
                    <StatValue>{dataset.size}</StatValue>
                    <StatLabel>Size</StatLabel>
                  </StatItem>
                </DatasetStats>
                <DatasetActions>
                  <StatusBadge status={dataset.status}>
                    {dataset.status}
                  </StatusBadge>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <ActionButton onClick={(e) => {
                      e.stopPropagation();
                      handleDatasetAction('view', dataset.id);
                    }}>
                      <Eye size={16} />
                    </ActionButton>
                    <ActionButton onClick={(e) => {
                      e.stopPropagation();
                      handleDatasetAction('download', dataset.id);
                    }}>
                      <Download size={16} />
                    </ActionButton>
                    <ActionButton onClick={(e) => {
                      e.stopPropagation();
                      handleDatasetAction('delete', dataset.id);
                    }}>
                      <Trash2 size={16} />
                    </ActionButton>
                    <ActionButton onClick={(e) => {
                      e.stopPropagation();
                      handleDatasetAction('more', dataset.id);
                    }}>
                      <MoreVertical size={16} />
                    </ActionButton>
                  </div>
                </DatasetActions>
              </DatasetContent>
            </DatasetCard>
          ))}
        </DatasetGrid>
      ) : (
        <EmptyState>
          <EmptyIcon>
            <Database size={32} />
          </EmptyIcon>
          <EmptyTitle>No datasets found</EmptyTitle>
          <EmptyText>
            {searchTerm ?
              `No datasets match "${searchTerm}". Try adjusting your search.` :
              'Upload your first dataset to start training models. You can organize images, create splits, and manage annotations.'
            }
          </EmptyText>
          {!searchTerm && (
            <CreateButton onClick={handleCreateDataset}>
              <Plus size={16} />
              Upload Your First Dataset
            </CreateButton>
          )}
        </EmptyState>
      )}

      <AddDatasetModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddDataset}
      />


    </Container>
  );
}

export default Datasets;
