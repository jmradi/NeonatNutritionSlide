export interface ChartData {
  name: string;
  value: number;
  color: string;
  darkColor: string;
  id: 'amm' | 'standard' | 'carte';
}

export interface NavigationItem {
  label: string;
  active?: boolean;
}