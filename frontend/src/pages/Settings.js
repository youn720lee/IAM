import React from 'react';
import styled from 'styled-components';
import { Settings as SettingsIcon } from 'lucide-react';

const SettingsContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 32px;
`;

const Content = styled.div`
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  padding: 40px;
  text-align: center;
`;

const Icon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  color: #94a3b8;
`;

function Settings() {
  return (
    <SettingsContainer>
      <Title>Settings</Title>
      
      <Content>
        <Icon>
          <SettingsIcon size={32} />
        </Icon>
        <h2 style={{ marginBottom: '12px', color: '#374151' }}>Settings Page</h2>
        <p style={{ color: '#64748b' }}>Configuration options coming soon!</p>
      </Content>
    </SettingsContainer>
  );
}

export default Settings;
