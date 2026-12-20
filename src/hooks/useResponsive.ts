import { useWindowDimensions } from 'react-native';

export type Layout = 'phone' | 'tablet' | 'desktop';

export interface Responsive {
  width: number;
  height: number;
  layout: Layout;
  isWide: boolean;
  /** Max width for centered content columns on large screens. */
  contentMaxWidth: number;
  columns: number;
}

export function useResponsive(): Responsive {
  const { width, height } = useWindowDimensions();
  const layout: Layout = width >= 1100 ? 'desktop' : width >= 720 ? 'tablet' : 'phone';
  const isWide = layout !== 'phone';
  const contentMaxWidth = layout === 'desktop' ? 1180 : layout === 'tablet' ? 820 : 620;
  const columns = layout === 'desktop' ? 3 : layout === 'tablet' ? 2 : 1;
  return { width, height, layout, isWide, contentMaxWidth, columns };
}
