import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { Home, FolderOpen, Database, Activity, Settings } from 'lucide-react';

const SidebarContainer = styled.aside`
  width: 280px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-primary);
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: relative;
  backdrop-filter: blur(20px);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--gradient-primary);
    opacity: 0.5;
  }
`;

const SidebarHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid var(--border-primary);
  background: var(--gradient-glow);
  position: relative;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: var(--transition-normal);

  &:hover {
    transform: translateX(4px);
  }
`;

const LogoIcon = styled.div`
  width: 40px;
  height: 40px;
  background: var(--gradient-primary);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 800;
  font-size: 18px;
  box-shadow: var(--shadow-glow);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset: -2px;
    background: var(--gradient-primary);
    border-radius: 14px;
    z-index: -1;
    opacity: 0;
    transition: var(--transition-normal);
  }

  &:hover::after {
    opacity: 0.3;
  }
`;

const LogoText = styled.span`
  font-size: 20px;
  font-weight: 800;
  color: var(--text-primary);
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const SidebarNav = styled.nav`
  flex: 1;
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const NavItem = styled(Link)`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  margin: 0 16px;
  color: ${props => props.$active ? 'var(--text-primary)' : 'var(--text-tertiary)'};
  background: ${props => props.$active ? 'var(--gradient-glow)' : 'transparent'};
  text-decoration: none;
  font-size: 15px;
  font-weight: ${props => props.$active ? '600' : '500'};
  border-radius: 12px;
  transition: var(--transition-normal);
  position: relative;
  border: 1px solid ${props => props.$active ? 'var(--border-accent)' : 'transparent'};

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 20px;
    background: var(--gradient-primary);
    border-radius: 0 2px 2px 0;
    opacity: ${props => props.$active ? '1' : '0'};
    transition: var(--transition-normal);
  }

  &:hover {
    background: ${props => props.$active ? 'var(--gradient-glow)' : 'var(--bg-quaternary)'};
    color: var(--text-primary);
    transform: translateX(4px);
    border-color: var(--border-hover);
  }

  &:hover::before {
    opacity: 0.5;
  }

  svg {
    width: 20px;
    height: 20px;
    transition: var(--transition-normal);
  }

  &:hover svg {
    transform: scale(1.1);
    color: var(--accent-primary);
  }
`;

const SidebarFooter = styled.div`
  padding: 20px 24px;
  border-top: 1px solid var(--border-primary);
  font-size: 12px;
  color: var(--text-quaternary);
  text-align: center;
  background: var(--gradient-glow);
  font-weight: 500;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

function Sidebar() {
  const location = useLocation();

  const navItems = [
    {
      path: '/',
      label: 'Dashboard',
      icon: Home,
      exact: true
    },
    {
      path: '/projects',
      label: 'Projects',
      icon: FolderOpen,
      exact: false
    },
    {
      path: '/datasets',
      label: 'Datasets',
      icon: Database,
      exact: false
    },
    {
      path: '/settings',
      label: 'Settings',
      icon: Settings,
      exact: true
    }
  ];

  const isActive = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  };

  return (
    <SidebarContainer>
      <SidebarHeader>
        <Logo>
          <LogoIcon>I</LogoIcon>
          <LogoText>IAM</LogoText>
        </Logo>
      </SidebarHeader>

      <SidebarNav>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavItem
              key={item.path}
              to={item.path}
              $active={isActive(item)}
            >
              <Icon />
              {item.label}
            </NavItem>
          );
        })}
      </SidebarNav>

      <SidebarFooter>
        IAM v0.1.0
      </SidebarFooter>
    </SidebarContainer>
  );
}

export default Sidebar;
