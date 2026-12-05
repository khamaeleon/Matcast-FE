import { useColorScheme } from 'react-native';

const light = { bg: '#FFFFFF', card: '#FFFFFF', text: '#14141A', sub: '#6B6B76', line: '#ECECF0', accent: '#FF6B3D', danger: '#D93838' };
const dark = { bg: '#0E0E12', card: '#1A1A21', text: '#F4F4F6', sub: '#A0A0AB', line: '#2A2A33', accent: '#FF7A50', danger: '#FF6B6B' };

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
