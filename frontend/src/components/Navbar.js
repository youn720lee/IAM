import React from 'react';
import styled from 'styled-components';
import { User, Settings, Bell } from 'lucide-react';

const NavbarContainer = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  height: 72px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-primary);
  backdrop-filter: blur(20px);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--gradient-primary);
    opacity: 0.3;
  }
`;

const NavbarLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;

const NavbarTitle = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const NavbarRight = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
  cursor: pointer;
  transition: var(--transition-normal);
  border: 1px solid var(--border-primary);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
    transition: left 0.5s;
  }

  &:hover {
    background: var(--bg-quaternary);
    color: var(--text-primary);
    border-color: var(--border-hover);
    transform: translateY(-1px);
    box-shadow: var(--shadow-medium);
  }

  &:hover::before {
    left: 100%;
  }

  svg {
    transition: var(--transition-normal);
  }

  &:hover svg {
    transform: scale(1.1);
    color: var(--accent-primary);
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: var(--transition-normal);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
    transition: left 0.5s;
  }

  &:hover {
    background: var(--bg-quaternary);
    border-color: var(--border-hover);
    transform: translateY(-1px);
    box-shadow: var(--shadow-medium);
  }

  &:hover::before {
    left: 100%;
  }

  svg {
    transition: var(--transition-normal);
  }

  &:hover svg {
    transform: scale(1.1);
    color: var(--accent-primary);
  }
`;

const UserName = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
`;

function Navbar() {
  const getPageTitle = () => {
    const path = window.location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/projects')) return 'Projects';
    if (path.startsWith('/datasets')) return 'Datasets';
    if (path.startsWith('/train-monitor')) return 'Train & Monitor';
    if (path.startsWith('/settings')) return 'Settings';
    return 'IAM Studio';
  };

  return (
    <NavbarContainer>
      <NavbarLeft>
        <NavbarTitle>{getPageTitle()}</NavbarTitle>
      </NavbarLeft>
      
      <NavbarRight>
        <IconButton title="Notifications">
          <Bell size={18} />
        </IconButton>
        
        <IconButton title="Settings">
          <Settings size={18} />
        </IconButton>
        
        <UserInfo>
          <User size={18} />
          <UserName>User</UserName>
        </UserInfo>
      </NavbarRight>
    </NavbarContainer>
  );
}

export default Navbar;
