import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { ArrowLeft, Copy, MoreVertical, Grid, List, Filter, RefreshCw } from 'lucide-react';
import apiService from '../services/api';

// Animations
const pulse = keyframes`
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
`;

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
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    color: #ffffff;
    background-color: #374151;
  }
`;

const DatasetTitle = styled.div`
  flex: 1;
`;

const DatasetName = styled.h1`
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #ffffff;
`;

const DatasetId = styled.div`
  font-size: 14px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusBadge = styled.div`
  background-color: ${props =>
    props.status === 'ready' ? '#10b981' :
    props.status === 'processing' ? '#f59e0b' : '#6b7280'
  };
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
`;

const ActionButton = styled.button`
  background-color: #1a1a1a;
  border: 1px solid #333;
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;

  &:hover {
    background-color: #2a2a2a;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 32px;
`;

const StatCard = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TabContainer = styled.div`
  margin-bottom: 32px;
`;

const TabList = styled.div`
  display: flex;
  border-bottom: 1px solid #333;
  margin-bottom: 24px;
`;

const Tab = styled.button`
  background: none;
  border: none;
  color: ${props => props.active ? '#3b82f6' : '#9ca3af'};
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid ${props => props.active ? '#3b82f6' : 'transparent'};
  transition: all 0.2s;

  &:hover {
    color: #ffffff;
  }
`;

const TabContent = styled.div`
  min-height: 400px;
`;

const SpecsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 32px;
`;

const SpecCard = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 16px;
`;

const SpecLabel = styled.div`
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const SpecValue = styled.div`
  font-size: 16px;
  color: #ffffff;
  font-weight: 500;
`;

const ImagesSection = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 24px;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const SectionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #ffffff;
`;

const ViewControls = styled.div`
  display: flex;
  gap: 8px;
`;

const ViewButton = styled.button`
  background: ${props => props.active ? '#3b82f6' : 'none'};
  border: 1px solid #333;
  color: ${props => props.active ? '#ffffff' : '#9ca3af'};
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    color: #ffffff;
    background-color: ${props => props.active ? '#3b82f6' : '#374151'};
  }
`;

const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
`;

const ImageCard = styled.div`
  aspect-ratio: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.05);
  }
`;

const ImagePlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  background: #1a1a1a;
  text-align: center;
  border-radius: 8px;
`;

const ImageThumbnail = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
  background: #1a1a1a;
`;

const SplitControls = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
`;

const SplitButton = styled.button`
  background-color: ${props => props.active ? '#3b82f6' : '#1a1a1a'};
  border: 1px solid ${props => props.active ? '#3b82f6' : '#333'};
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: ${props => props.active ? '#2563eb' : '#2a2a2a'};
  }
`;

const DataTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: var(--bg-secondary);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-primary);
`;

const TableHeader = styled.thead`
  background: var(--bg-tertiary);
`;

const TableRow = styled.tr`
  border-bottom: 1px solid var(--border-primary);
  cursor: pointer;
  user-select: none;
  background: ${props => props.selected ? 'rgba(59, 130, 246, 0.1)' : 'transparent'};

  &:hover {
    background: ${props => props.selected ? 'rgba(59, 130, 246, 0.2)' : 'var(--bg-tertiary)'};
  }

  &:last-child {
    border-bottom: none;
  }
`;

const TableHeaderCell = styled.th`
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: var(--text-primary);
  font-size: 14px;
  border-right: 1px solid var(--border-primary);

  &:last-child {
    border-right: none;
  }
`;

const TableCell = styled.td`
  padding: 12px 16px;
  color: var(--text-secondary);
  font-size: 14px;
  border-right: 1px solid var(--border-primary);

  &:last-child {
    border-right: none;
  }
`;

const SplitSelect = styled.select`
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  color: var(--text-primary);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }
`;

const FileIcon = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;

  &::before {
    content: "📄";
    font-size: 16px;
  }
`;

const LabelBadge = styled.span`
  background: var(--accent-primary);
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  margin-right: 4px;

  &:last-child {
    margin-right: 0;
  }
`;

const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const SearchInput = styled.input`
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  color: var(--text-primary);
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 14px;
  width: 300px;

  &:focus {
    outline: none;
    border-color: var(--accent-primary);
  }

  &::placeholder {
    color: var(--text-tertiary);
  }
`;

const ToggleButton = styled.button`
  background: ${props => props.active ? 'var(--accent-primary)' : 'var(--bg-tertiary)'};
  border: 1px solid ${props => props.active ? 'var(--accent-primary)' : 'var(--border-primary)'};
  color: ${props => props.active ? 'white' : 'var(--text-secondary)'};
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.active ? 'var(--accent-primary)' : 'var(--bg-secondary)'};
  }
`;

const BulkActionsBar = styled.div`
  background: var(--accent-primary);
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const BulkSelect = styled.select`
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;

  option {
    background: var(--bg-secondary);
    color: var(--text-primary);
  }
`;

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
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: 12px;
  padding: 24px;
  width: 400px;
  max-width: 90vw;
`;

const ModalTitle = styled.h3`
  color: var(--text-primary);
  margin: 0 0 16px 0;
  font-size: 18px;
`;

const SliderContainer = styled.div`
  margin: 16px 0;
`;

const SliderLabel = styled.label`
  display: block;
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 8px;
`;

const Slider = styled.input`
  width: 100%;
  margin: 8px 0;
`;

const SliderValue = styled.div`
  color: var(--text-primary);
  font-weight: 600;
  text-align: center;
  margin-top: 8px;
`;

const ModalButtons = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
`;

// Summary Tab Component
const SummaryTab = ({ dataset }) => (
  <>
    <SpecsGrid>
      <SpecCard>
        <SpecLabel>Dataset Path</SpecLabel>
        <SpecValue style={{ fontSize: '12px', wordBreak: 'break-all' }}>
          {dataset.path || 'N/A'}
        </SpecValue>
      </SpecCard>
      <SpecCard>
        <SpecLabel>Created</SpecLabel>
        <SpecValue>{new Date(dataset.created_at).toLocaleDateString()}</SpecValue>
      </SpecCard>
      <SpecCard>
        <SpecLabel>Last Updated</SpecLabel>
        <SpecValue>{new Date(dataset.last_updated).toLocaleDateString()}</SpecValue>
      </SpecCard>
      <SpecCard>
        <SpecLabel>Status</SpecLabel>
        <SpecValue>{dataset.status}</SpecValue>
      </SpecCard>
      <SpecCard>
        <SpecLabel>Total Images</SpecLabel>
        <SpecValue>{dataset.total_images || 0}</SpecValue>
      </SpecCard>
      <SpecCard>
        <SpecLabel>Total Labels</SpecLabel>
        <SpecValue>{dataset.total_labels || 0}</SpecValue>
      </SpecCard>
      <SpecCard>
        <SpecLabel>Label Coverage</SpecLabel>
        <SpecValue>{Math.round(dataset.statistics?.label_coverage || 0)}%</SpecValue>
      </SpecCard>
      <SpecCard>
        <SpecLabel>Classes Found</SpecLabel>
        <SpecValue>{dataset.classes?.length || 0}</SpecValue>
      </SpecCard>
    </SpecsGrid>

    {dataset.classes && dataset.classes.length > 0 && (
      <ImagesSection style={{ marginBottom: '24px' }}>
        <SectionHeader>
          <SectionTitle>Classes</SectionTitle>
          <div style={{ color: '#9ca3af', fontSize: '14px' }}>
            Found in JSON label files
          </div>
        </SectionHeader>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {dataset.classes.map((className, index) => (
            <div key={index} style={{
              background: 'var(--accent-primary)',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '16px',
              fontSize: '12px',
              fontWeight: '500'
            }}>
              {className}
            </div>
          ))}
        </div>
      </ImagesSection>
    )}

    <ImagesSection>
      <SectionHeader>
        <SectionTitle>Sample Images</SectionTitle>
        <div style={{ color: '#9ca3af', fontSize: '14px' }}>
          From dataset folder
        </div>
      </SectionHeader>

      <ImageGrid>
        {dataset.sample_images && dataset.sample_images.length > 0 ? (
          dataset.sample_images.map((image, i) => (
            <ImageCard key={i}>
              <ImageThumbnail
                src={`file://${image.path}`}
                alt={image.name}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <ImagePlaceholder style={{ display: 'none' }}>
                {image.name}
                <br />
                <small style={{ fontSize: '10px' }}>
                  {image.width}×{image.height}
                </small>
              </ImagePlaceholder>
            </ImageCard>
          ))
        ) : (
          Array.from({ length: 8 }, (_, i) => (
            <ImageCard key={i}>
              <ImagePlaceholder>
                No images found
              </ImagePlaceholder>
            </ImageCard>
          ))
        )}
      </ImageGrid>
    </ImagesSection>
  </>
);

// Listing Tab Component
const ListingTab = ({
  dataset,
  activeSplit,
  setActiveSplit,
  viewMode,
  setViewMode,
  fileSplits,
  handleSplitChange,
  selectedFiles,
  handleFileSelect,
  handleBulkSplitChange,
  searchQuery,
  setSearchQuery,
  showFullPath,
  setShowFullPath,
  setShowSplitModal,
  getFilteredFiles
}) => {
  const filteredFiles = getFilteredFiles().filter(file => {
    if (activeSplit === 'all') return true;
    if (activeSplit === 'train') return file.split === 'train';
    if (activeSplit === 'val') return file.split === 'val';
    return true;
  });

  return (
    <ImagesSection>
      <SectionHeader>
        <SectionTitle>Dataset Files</SectionTitle>
        <ViewControls>
          <ViewButton active={viewMode === 'grid'} onClick={() => setViewMode('grid')}>
            <Grid size={16} />
          </ViewButton>
          <ViewButton active={viewMode === 'list'} onClick={() => setViewMode('list')}>
            <List size={16} />
          </ViewButton>
          <ActionButton onClick={() => setShowSplitModal(true)}>
            <RefreshCw size={16} />
            Random Split
          </ActionButton>
        </ViewControls>
      </SectionHeader>

      <SearchContainer>
        <SearchInput
          type="text"
          placeholder="Search files..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <ToggleButton
          active={showFullPath}
          onClick={() => setShowFullPath(!showFullPath)}
        >
          {showFullPath ? 'Show Name Only' : 'Show Full Path'}
        </ToggleButton>
      </SearchContainer>

      {selectedFiles.size > 0 && (
        <BulkActionsBar>
          <div>
            {selectedFiles.size} file{selectedFiles.size > 1 ? 's' : ''} selected
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Set split to:</span>
            <BulkSelect onChange={(e) => handleBulkSplitChange(e.target.value)}>
              <option value="">Choose...</option>
              <option value="train">Train</option>
              <option value="val">Val</option>
            </BulkSelect>
          </div>
        </BulkActionsBar>
      )}

      <SplitControls>
        <SplitButton active={activeSplit === 'all'} onClick={() => setActiveSplit('all')}>
          All Files ({getFilteredFiles().length})
        </SplitButton>
        <SplitButton active={activeSplit === 'train'} onClick={() => setActiveSplit('train')}>
          Train ({getFilteredFiles().filter(f => f.split === 'train').length})
        </SplitButton>
        <SplitButton active={activeSplit === 'val'} onClick={() => setActiveSplit('val')}>
          Val ({getFilteredFiles().filter(f => f.split === 'val').length})
        </SplitButton>
      </SplitControls>

      {viewMode === 'list' ? (
        <DataTable>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Index</TableHeaderCell>
              <TableHeaderCell>File Path</TableHeaderCell>
              <TableHeaderCell>Labels</TableHeaderCell>
              <TableHeaderCell>Split</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <tbody>
            {filteredFiles.map((file, i) => (
              <TableRow
                key={i}
                selected={selectedFiles.has(file.index)}
                onClick={(e) => handleFileSelect(file.index, e)}
              >
                <TableCell>{file.index}</TableCell>
                <TableCell>
                  <FileIcon>
                    {showFullPath ? file.path : file.name}
                  </FileIcon>
                </TableCell>
                <TableCell>
                  {file.labels.length > 0 ? (
                    file.labels.map((label, idx) => (
                      <LabelBadge key={idx}>{label}</LabelBadge>
                    ))
                  ) : (
                    <span style={{ color: '#666', fontStyle: 'italic' }}>No labels</span>
                  )}
                </TableCell>
                <TableCell>
                  <SplitSelect
                    value={file.split}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleSplitChange(file.index - 1, e.target.value);
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <option value="train">Train</option>
                    <option value="val">Val</option>
                  </SplitSelect>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </DataTable>
      ) : (
        <ImageGrid>
          {filteredFiles.length > 0 ? (
            filteredFiles.slice(0, 20).map((file, i) => (
              <ImageCard key={i}>
                <ImagePlaceholder>
                  {file.name}
                  <br />
                  <small style={{ fontSize: '10px' }}>
                    {file.format} • {Math.round(file.size_bytes / 1024)}KB
                  </small>
                </ImagePlaceholder>
              </ImageCard>
            ))
          ) : (
            Array.from({ length: 8 }, (_, i) => (
              <ImageCard key={i}>
                <ImagePlaceholder>
                  No files found
                </ImagePlaceholder>
              </ImageCard>
            ))
          )}
        </ImageGrid>
      )}
    </ImagesSection>
  );
};

// Random Split Modal Component
const RandomSplitModal = ({ show, onClose, trainRatio, setTrainRatio, onApply }) => {
  if (!show) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalTitle>Random Split Configuration</ModalTitle>

        <SliderContainer>
          <SliderLabel>Train/Validation Split Ratio</SliderLabel>
          <Slider
            type="range"
            min="10"
            max="90"
            value={trainRatio}
            onChange={(e) => setTrainRatio(parseInt(e.target.value))}
          />
          <SliderValue>
            Train: {trainRatio}% | Val: {100 - trainRatio}%
          </SliderValue>
        </SliderContainer>

        <ModalButtons>
          <ActionButton onClick={onClose}>
            Cancel
          </ActionButton>
          <ActionButton onClick={onApply} style={{ background: 'var(--accent-primary)' }}>
            Apply Random Split
          </ActionButton>
        </ModalButtons>
      </ModalContent>
    </ModalOverlay>
  );
};

// Training Modal Component
const TrainingModal = ({ show, onClose, status, logs, onStop }) => {
  if (!show) return null;

  const getStatusColor = () => {
    switch (status) {
      case 'running': return '#3b82f6';
      case 'completed': return '#10b981';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'running': return '🏋️ Training in Progress...';
      case 'completed': return '🎉 Training Completed!';
      case 'failed': return '❌ Training Failed';
      default: return '⏸️ Training Stopped';
    }
  };

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()} style={{ width: '800px', maxWidth: '90vw' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <ModalTitle>YOLOv8 Training Monitor</ModalTitle>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: getStatusColor(),
              animation: status === 'running' ? 'pulse 2s infinite' : 'none'
            }}></div>
            <span style={{ color: getStatusColor(), fontWeight: '600' }}>
              {getStatusText()}
            </span>
          </div>
        </div>

        <div style={{
          background: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          padding: '16px',
          height: '400px',
          overflowY: 'auto',
          fontFamily: 'monospace',
          fontSize: '12px',
          lineHeight: '1.4'
        }}>
          {logs.length > 0 ? (
            logs.map((log, index) => (
              <div key={index} style={{ color: '#e5e7eb', marginBottom: '2px' }}>
                {log}
              </div>
            ))
          ) : (
            <div style={{ color: '#6b7280', textAlign: 'center', marginTop: '50px' }}>
              Waiting for training logs...
            </div>
          )}
        </div>

        <ModalButtons style={{ marginTop: '16px' }}>
          {status === 'running' && (
            <ActionButton onClick={onStop} style={{ background: '#ef4444' }}>
              Stop Training
            </ActionButton>
          )}
          <ActionButton onClick={onClose}>
            {status === 'running' ? 'Hide' : 'Close'}
          </ActionButton>
        </ModalButtons>
      </ModalContent>
    </ModalOverlay>
  );
};

function DatasetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dataset, setDataset] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [viewMode, setViewMode] = useState('grid');
  const [activeSplit, setActiveSplit] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fileSplits, setFileSplits] = useState({});
  const [selectedFiles, setSelectedFiles] = useState(new Set());
  const [lastSelectedIndex, setLastSelectedIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFullPath, setShowFullPath] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [trainRatio, setTrainRatio] = useState(80);
  const [trainingStatus, setTrainingStatus] = useState('not_started');
  const [trainingLogs, setTrainingLogs] = useState([]);
  const [showTrainingModal, setShowTrainingModal] = useState(false);

  // Load dataset data from API
  useEffect(() => {
    loadDataset();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadDataset = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load actual dataset data from API
      const datasetData = await apiService.getDataset(id);
      setDataset(datasetData);
    } catch (err) {
      setError('Failed to load dataset');
      console.error('Error loading dataset:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/datasets');
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(dataset?.id?.toString() || '');
  };

  // Load saved splits from backend
  const loadSavedSplits = async () => {
    console.log('Loading saved splits for dataset:', id);
    try {
      const response = await apiService.getDatasetSplits(id);
      console.log('Splits response:', response);
      const savedSplits = response.image_splits;

      if (Object.keys(savedSplits).length > 0) {
        // Use saved splits
        setFileSplits(savedSplits);
      } else {
        // Generate initial random splits if no saved splits exist
        const newSplits = {};
        dataset.scan_results.images.forEach((image, index) => {
          // 80% train, 20% val
          const random = Math.random();
          newSplits[index] = random < 0.8 ? 'train' : 'val';
        });
        setFileSplits(newSplits);
        // Save the initial splits
        await saveSplits(newSplits);
      }
    } catch (error) {
      console.error('Failed to load saved splits:', error);
      // Fallback to random splits
      const newSplits = {};
      dataset.scan_results.images.forEach((image, index) => {
        const random = Math.random();
        newSplits[index] = random < 0.8 ? 'train' : 'val';
      });
      setFileSplits(newSplits);
    }
  };

  // Save splits to backend
  const saveSplits = async (splits) => {
    try {
      await apiService.saveDatasetSplits(id, splits);
      console.log('Splits saved successfully');
    } catch (error) {
      console.error('Failed to save splits:', error);
    }
  };

  // Load saved splits when dataset loads
  useEffect(() => {
    console.log('useEffect triggered, dataset:', dataset?.scan_results?.images?.length, 'images');
    if (dataset?.scan_results?.images) {
      loadSavedSplits();
    }
  }, [dataset, id]);

  const handleSplitChange = async (fileIndex, newSplit) => {
    const newSplits = {
      ...fileSplits,
      [fileIndex]: newSplit
    };
    setFileSplits(newSplits);
    // Auto-save splits when changed
    await saveSplits(newSplits);
  };

  const getFilteredFiles = () => {
    if (!dataset?.scan_results?.images) return [];

    let files = dataset.scan_results.images.map((image, index) => ({
      ...image,
      index: index + 1,
      split: fileSplits[index] || 'train',
      labels: image.labels || []
    }));

    // Apply search filter
    if (searchQuery.trim()) {
      files = files.filter(file =>
        file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.path.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return files;
  };

  // Handle file selection
  const handleFileSelect = (fileIndex, event) => {
    const newSelected = new Set(selectedFiles);

    if (event.shiftKey && lastSelectedIndex !== null) {
      // Range selection
      const start = Math.min(lastSelectedIndex, fileIndex);
      const end = Math.max(lastSelectedIndex, fileIndex);
      for (let i = start; i <= end; i++) {
        newSelected.add(i);
      }
    } else if (event.ctrlKey || event.metaKey) {
      // Toggle selection
      if (newSelected.has(fileIndex)) {
        newSelected.delete(fileIndex);
      } else {
        newSelected.add(fileIndex);
      }
    } else {
      // Single selection
      newSelected.clear();
      newSelected.add(fileIndex);
    }

    setSelectedFiles(newSelected);
    setLastSelectedIndex(fileIndex);
  };

  // Handle bulk split change
  const handleBulkSplitChange = async (newSplit) => {
    const newSplits = { ...fileSplits };
    selectedFiles.forEach(fileIndex => {
      newSplits[fileIndex - 1] = newSplit;
    });
    setFileSplits(newSplits);
    // Auto-save splits when changed
    await saveSplits(newSplits);
  };

  // Apply random split
  const applyRandomSplit = async () => {
    if (!dataset?.scan_results?.images) return;

    const newSplits = {};
    dataset.scan_results.images.forEach((image, index) => {
      const random = Math.random() * 100;
      newSplits[index] = random < trainRatio ? 'train' : 'val';
    });
    setFileSplits(newSplits);
    setShowSplitModal(false);
    // Auto-save splits when applied
    await saveSplits(newSplits);
  };

  // Start training
  const startTraining = async () => {
    try {
      const response = await apiService.post(`/training/start/${id}`);
      if (response.data) {
        setTrainingStatus('running');
        setShowTrainingModal(true);
        // Start polling for logs
        pollTrainingStatus();
      }
    } catch (error) {
      console.error('Failed to start training:', error);
      alert('Failed to start training: ' + (error.response?.data?.detail || error.message));
    }
  };

  // Stop training
  const stopTraining = async () => {
    try {
      await apiService.post(`/training/stop/${id}`);
      setTrainingStatus('stopped');
    } catch (error) {
      console.error('Failed to stop training:', error);
    }
  };

  // Poll training status and logs
  const pollTrainingStatus = () => {
    const interval = setInterval(async () => {
      try {
        const response = await apiService.get(`/training/status/${id}`);
        const status = response.data.status;
        const logs = response.data.logs || [];

        setTrainingStatus(status);
        setTrainingLogs(logs);

        if (status === 'completed' || status === 'failed' || status === 'not_started') {
          clearInterval(interval);
        }
      } catch (error) {
        console.error('Failed to get training status:', error);
        clearInterval(interval);
      }
    }, 1000); // Poll every second
  };

  const handleRescan = async () => {
    try {
      setLoading(true);
      await apiService.rescanDataset(id);
      await loadDataset(); // Reload data after rescan
    } catch (err) {
      setError('Failed to rescan dataset');
      console.error('Error rescanning dataset:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <div style={{ color: '#9ca3af', fontSize: '18px' }}>Loading dataset...</div>
        </div>
      </Container>
    );
  }

  if (error || !dataset) {
    return (
      <Container>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <div style={{ color: '#ef4444', fontSize: '18px' }}>{error || 'Dataset not found'}</div>
        </div>
      </Container>
    );
  }

  return (
    <>
    <Container>
      <Header>
        <BackButton onClick={handleBack}>
          <ArrowLeft size={20} />
        </BackButton>
        <DatasetTitle>
          <DatasetName>{dataset.name}</DatasetName>
          <DatasetId>
            Datasets / ID: {dataset.id}
            <Copy size={14} style={{ cursor: 'pointer' }} onClick={handleCopyId} />
          </DatasetId>
        </DatasetTitle>
        <StatusBadge status={dataset.status}>
          {dataset.status}
        </StatusBadge>
        <div style={{ display: 'flex', gap: '8px' }}>
          <ActionButton onClick={handleRescan} disabled={loading}>
            <RefreshCw size={16} />
            {loading ? 'Rescanning...' : 'Rescan'}
          </ActionButton>
          <ActionButton
            onClick={startTraining}
            disabled={trainingStatus === 'running'}
            style={{
              background: trainingStatus === 'running' ? '#6b7280' : '#10b981',
              cursor: trainingStatus === 'running' ? 'not-allowed' : 'pointer'
            }}
          >
            {trainingStatus === 'running' ? '🏋️ Training...' : '🚀 Train Start'}
          </ActionButton>
          <ActionButton>
            <MoreVertical size={16} />
          </ActionButton>
        </div>
      </Header>

      <StatsGrid>
        <StatCard>
          <StatValue>{dataset.classes?.length || 0}</StatValue>
          <StatLabel>Number of Classes</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{(dataset.total_images || 0).toLocaleString()}</StatValue>
          <StatLabel>Dataset Images</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{(dataset.total_labels || 0).toLocaleString()}</StatValue>
          <StatLabel>Label Files</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{Math.round(dataset.statistics?.label_coverage || 0)}%</StatValue>
          <StatLabel>Label Coverage</StatLabel>
        </StatCard>
      </StatsGrid>

      <TabContainer>
        <TabList>
          <Tab active={activeTab === 'summary'} onClick={() => setActiveTab('summary')}>
            Summary
          </Tab>
          <Tab active={activeTab === 'listing'} onClick={() => setActiveTab('listing')}>
            Listing
          </Tab>
        </TabList>

        <TabContent>
          {activeTab === 'summary' && <SummaryTab dataset={dataset} />}
          {activeTab === 'listing' && (
            <ListingTab
              dataset={dataset}
              activeSplit={activeSplit}
              setActiveSplit={setActiveSplit}
              viewMode={viewMode}
              setViewMode={setViewMode}
              fileSplits={fileSplits}
              handleSplitChange={handleSplitChange}
              selectedFiles={selectedFiles}
              handleFileSelect={handleFileSelect}
              handleBulkSplitChange={handleBulkSplitChange}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              showFullPath={showFullPath}
              setShowFullPath={setShowFullPath}
              setShowSplitModal={setShowSplitModal}
              getFilteredFiles={getFilteredFiles}
            />
          )}
        </TabContent>
      </TabContainer>
    </Container>

    <RandomSplitModal
      show={showSplitModal}
      onClose={() => setShowSplitModal(false)}
      trainRatio={trainRatio}
      setTrainRatio={setTrainRatio}
      onApply={applyRandomSplit}
    />

    <TrainingModal
      show={showTrainingModal}
      onClose={() => setShowTrainingModal(false)}
      status={trainingStatus}
      logs={trainingLogs}
      onStop={stopTraining}
    />
    </>
  );
}

export default DatasetDetail;
