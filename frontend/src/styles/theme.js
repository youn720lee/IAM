// Global theme configuration for consistent styling
export const theme = {
  colors: {
    // Background colors
    background: {
      primary: '#0a0a0a',      // Main background
      secondary: '#111111',     // Card backgrounds
      tertiary: '#1a1a1a',     // Elevated elements
      quaternary: '#222222',    // Hover states
    },
    
    // Text colors
    text: {
      primary: '#ffffff',       // Main text
      secondary: '#e5e5e5',     // Secondary text
      tertiary: '#b3b3b3',      // Muted text
      quaternary: '#888888',    // Disabled text
    },
    
    // Accent colors
    accent: {
      primary: '#6366f1',       // Indigo - main brand color
      secondary: '#8b5cf6',     // Purple - secondary actions
      success: '#10b981',       // Green - success states
      warning: '#f59e0b',       // Amber - warning states
      error: '#ef4444',         // Red - error states
      info: '#3b82f6',          // Blue - info states
    },
    
    // Gradient colors
    gradients: {
      primary: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      secondary: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      tertiary: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
      quaternary: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      dark: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
      glow: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
    },
    
    // Border colors
    border: {
      primary: '#333333',       // Main borders
      secondary: '#444444',     // Elevated borders
      accent: '#6366f1',        // Accent borders
      hover: '#555555',         // Hover borders
    },
    
    // Shadow colors
    shadow: {
      small: '0 1px 3px rgba(0, 0, 0, 0.5)',
      medium: '0 4px 6px rgba(0, 0, 0, 0.3)',
      large: '0 10px 15px rgba(0, 0, 0, 0.2)',
      glow: '0 0 20px rgba(99, 102, 241, 0.3)',
      glowHover: '0 0 30px rgba(99, 102, 241, 0.5)',
    }
  },
  
  // Typography
  typography: {
    fontFamily: {
      primary: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      mono: '"JetBrains Mono", "Fira Code", Consolas, monospace',
    },
    fontSize: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem', // 36px
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    }
  },
  
  // Spacing
  spacing: {
    xs: '0.25rem',    // 4px
    sm: '0.5rem',     // 8px
    md: '0.75rem',    // 12px
    lg: '1rem',       // 16px
    xl: '1.5rem',     // 24px
    '2xl': '2rem',    // 32px
    '3xl': '3rem',    // 48px
    '4xl': '4rem',    // 64px
  },
  
  // Border radius
  borderRadius: {
    sm: '0.25rem',    // 4px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.5rem',  // 24px
    full: '9999px',   // Full rounded
  },
  
  // Transitions
  transition: {
    fast: '0.15s ease',
    normal: '0.2s ease',
    slow: '0.3s ease',
    bounce: '0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  
  // Z-index layers
  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modal: 1040,
    popover: 1050,
    tooltip: 1060,
  },
  
  // Breakpoints
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  }
};

// Helper functions for theme usage
export const getColor = (path) => {
  return path.split('.').reduce((obj, key) => obj?.[key], theme.colors);
};

export const getGradient = (name) => {
  return theme.colors.gradients[name] || theme.colors.gradients.primary;
};

export const getShadow = (name) => {
  return theme.colors.shadow[name] || theme.colors.shadow.medium;
};

// CSS custom properties for global usage
export const cssVariables = `
  :root {
    --bg-primary: ${theme.colors.background.primary};
    --bg-secondary: ${theme.colors.background.secondary};
    --bg-tertiary: ${theme.colors.background.tertiary};
    --bg-quaternary: ${theme.colors.background.quaternary};
    
    --text-primary: ${theme.colors.text.primary};
    --text-secondary: ${theme.colors.text.secondary};
    --text-tertiary: ${theme.colors.text.tertiary};
    --text-quaternary: ${theme.colors.text.quaternary};
    
    --accent-primary: ${theme.colors.accent.primary};
    --accent-secondary: ${theme.colors.accent.secondary};
    --accent-success: ${theme.colors.accent.success};
    --accent-warning: ${theme.colors.accent.warning};
    --accent-error: ${theme.colors.accent.error};
    --accent-info: ${theme.colors.accent.info};
    
    --border-primary: ${theme.colors.border.primary};
    --border-secondary: ${theme.colors.border.secondary};
    --border-accent: ${theme.colors.border.accent};
    --border-hover: ${theme.colors.border.hover};
    
    --gradient-primary: ${theme.colors.gradients.primary};
    --gradient-secondary: ${theme.colors.gradients.secondary};
    --gradient-tertiary: ${theme.colors.gradients.tertiary};
    --gradient-dark: ${theme.colors.gradients.dark};
    --gradient-glow: ${theme.colors.gradients.glow};
    
    --shadow-small: ${theme.colors.shadow.small};
    --shadow-medium: ${theme.colors.shadow.medium};
    --shadow-large: ${theme.colors.shadow.large};
    --shadow-glow: ${theme.colors.shadow.glow};
    --shadow-glow-hover: ${theme.colors.shadow.glowHover};
    
    --font-family: ${theme.typography.fontFamily.primary};
    --font-mono: ${theme.typography.fontFamily.mono};
    
    --transition-fast: ${theme.transition.fast};
    --transition-normal: ${theme.transition.normal};
    --transition-slow: ${theme.transition.slow};
    --transition-bounce: ${theme.transition.bounce};
  }
`;

export default theme;
