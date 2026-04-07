// src/constants/theme.js
export const Colors = {
  primary:          '#1565C0',
  primaryDark:      '#003c8f',
  primaryLight:     '#5e92f3',
  primaryUltraLight:'#E3F2FD',
  accent:           '#29B6F6',
  secondary:        '#0288D1',

  white:      '#FFFFFF',
  offWhite:   '#F8FAFF',
  background: '#F0F4FF',

  text:           '#1A2340',
  textSecondary:  '#546E8A',
  textLight:      '#8FA8C0',

  cardBg:   '#FFFFFF',
  border:   '#E1EAF4',

  success: '#2E7D32',
  warning: '#F57F17',
  error:   '#C62828',

  shadow:  'rgba(21,101,192,0.12)',
};

export const Spacing = { xs:4, sm:8, md:16, lg:24, xl:32, xxl:48 };

export const BorderRadius = { sm:8, md:12, lg:16, xl:24, full:9999 };

export const Shadow = {
  small: {
    shadowColor:'#1565C0', shadowOffset:{width:0,height:2},
    shadowOpacity:0.08, shadowRadius:8, elevation:3,
  },
  medium: {
    shadowColor:'#1565C0', shadowOffset:{width:0,height:4},
    shadowOpacity:0.12, shadowRadius:16, elevation:6,
  },
  large: {
    shadowColor:'#1565C0', shadowOffset:{width:0,height:8},
    shadowOpacity:0.16, shadowRadius:24, elevation:10,
  },
};
