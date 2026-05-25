import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/theme/tokens';

type Props = {
  name: keyof typeof MaterialIcons.glyphMap;
  size?: number;
  color?: string;
  filled?: boolean;
};

export function MaterialIcon({ name, size = 24, color = colors.onSurface, filled }: Props) {
  return <MaterialIcons name={name} size={size} color={color} />;
}
