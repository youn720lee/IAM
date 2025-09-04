import React, { useState } from 'react';
import styled from 'styled-components';
import { X, Folder, Upload } from 'lucide-react';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background-color: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  width: 500px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #333;
`;

const ModalTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  color: #ffffff;
`;

const CloseButton = styled.button`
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

const ModalBody = styled.div`
  padding: 24px;
`;

const FormGroup = styled.div`
  margin-bottom: 24px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  background-color: #0a0a0a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  transition: border-color 0.2s;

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
  background-color: #0a0a0a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  min-height: 80px;
  resize: vertical;
  transition: border-color 0.2s;

  &::placeholder {
    color: #6b7280;
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const PathInputContainer = styled.div`
  position: relative;
`;

const PathInput = styled(Input)`
  padding-right: 48px;
`;

const BrowseButton = styled.button`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: ${props => props.disabled ? 'var(--bg-quaternary)' : 'var(--accent-primary)'};
  border: 1px solid ${props => props.disabled ? 'var(--border-primary)' : 'var(--accent-primary)'};
  border-radius: 8px;
  color: ${props => props.disabled ? 'var(--text-quaternary)' : 'white'};
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-normal);
  backdrop-filter: blur(10px);

  &:hover {
    background: ${props => props.disabled ? 'var(--bg-quaternary)' : 'var(--accent-secondary)'};
    transform: translateY(-50%) ${props => props.disabled ? '' : 'scale(1.05)'};
  }

  &:disabled {
    opacity: 0.6;
  }
`;

const UploadArea = styled.div`
  border: 2px dashed #333;
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  background-color: #0a0a0a;
  transition: all 0.2s;
  cursor: pointer;

  &:hover {
    border-color: #3b82f6;
    background-color: #1a1a1a;
  }

  &.dragover {
    border-color: #3b82f6;
    background-color: #1a1a1a;
  }
`;

const UploadIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #374151;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  color: #9ca3af;
`;

const UploadText = styled.div`
  color: #ffffff;
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
`;

const UploadSubtext = styled.div`
  color: #6b7280;
  font-size: 14px;
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid #333;
`;

const Button = styled.button`
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;

  ${props => props.primary ? `
    background-color: #3b82f6;
    color: #ffffff;
    
    &:hover {
      background-color: #2563eb;
    }
    
    &:disabled {
      background-color: #6b7280;
      cursor: not-allowed;
    }
  ` : `
    background-color: #374151;
    color: #ffffff;
    
    &:hover {
      background-color: #4b5563;
    }
  `}
`;

const AddDatasetModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    path: ''
  });
  const [dragOver, setDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBrowseFolder = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Use Electron's folder selection API if available
      if (window.electronAPI && window.electronAPI.selectFolder) {
        const result = await window.electronAPI.selectFolder();

        console.log('Folder selection result:', result);

        if (result && !result.canceled && result.filePath) {
          setFormData(prev => ({
            ...prev,
            path: result.filePath
          }));
          setError('');
        } else if (result && result.error) {
          setError(`Error selecting folder: ${result.error}`);
        } else if (result && result.canceled) {
          // User cancelled - no error needed
          console.log('User cancelled folder selection');
        }
      } else {
        // Fallback for web browsers - show helpful message
        setError('Folder browsing is only available in the desktop app. Please enter the folder path manually in the text field above.');
      }
    } catch (error) {
      console.error('Error browsing folder:', error);
      setError('Error selecting folder. Please try again or enter the path manually.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    // Handle dropped files/folders
    const items = e.dataTransfer.items;
    if (items && items.length > 0) {
      const item = items[0];
      if (item.kind === 'file') {
        const entry = item.webkitGetAsEntry();
        if (entry && entry.isDirectory) {
          setFormData(prev => ({
            ...prev,
            path: entry.fullPath
          }));
        }
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.path.trim()) {
      alert('Please fill in all required fields.');
      return;
    }

    try {
      setLoading(true);
      await onSubmit(formData);
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        path: ''
      });
      
      onClose();
    } catch (error) {
      console.error('Error creating dataset:', error);
      alert('Failed to create dataset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      description: '',
      path: ''
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={handleCancel}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Add New Dataset</ModalTitle>
          <CloseButton onClick={handleCancel}>
            <X size={20} />
          </CloseButton>
        </ModalHeader>

        <form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label htmlFor="name">Dataset name *</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="A name for your Dataset"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="description">Note</Label>
              <TextArea
                id="description"
                name="description"
                placeholder="Some notes for your dataset"
                value={formData.description}
                onChange={handleInputChange}
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="path">Local Dataset Path *</Label>
              <PathInputContainer>
                <PathInput
                  id="path"
                  name="path"
                  type="text"
                  placeholder={window.electronAPI ? "Click browse button or enter path manually" : "Enter dataset folder path (e.g., C:\\Users\\YourName\\datasets\\my-dataset)"}
                  value={formData.path}
                  onChange={handleInputChange}
                  required
                />
                <BrowseButton
                  type="button"
                  onClick={handleBrowseFolder}
                  disabled={isLoading}
                  title={window.electronAPI ? "Browse for folder" : "Folder browsing only available in desktop app"}
                >
                  {isLoading ? <div className="loading" style={{width: '16px', height: '16px'}}></div> : <Folder size={16} />}
                </BrowseButton>
              </PathInputContainer>
              {!window.electronAPI && (
                <div style={{
                  fontSize: '12px',
                  color: 'var(--text-quaternary)',
                  marginTop: '8px',
                  fontStyle: 'italic'
                }}>
                  💡 Tip: Use the desktop app for easy folder browsing, or enter the full path manually above.
                </div>
              )}
              {error && (
                <div style={{
                  fontSize: '14px',
                  color: 'var(--accent-error)',
                  marginTop: '8px',
                  padding: '8px 12px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '8px'
                }}>
                  {error}
                </div>
              )}
            </FormGroup>

            <FormGroup>
              <Label>Or drag and drop a folder</Label>
              <UploadArea
                className={dragOver ? 'dragover' : ''}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleBrowseFolder}
              >
                <UploadIcon>
                  <Upload size={24} />
                </UploadIcon>
                <UploadText>Drop your dataset folder here</UploadText>
                <UploadSubtext>or click to browse</UploadSubtext>
              </UploadArea>
            </FormGroup>
          </ModalBody>

          <ModalFooter>
            <Button type="button" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" primary disabled={loading}>
              {loading ? 'Creating...' : 'Create'}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default AddDatasetModal;
