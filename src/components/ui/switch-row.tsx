import { Switch } from 'react-native';

import { ListRow } from '@/components/ui/card';
import { useTheme } from '@/hooks/use-theme';

/** A `ListRow` with a trailing switch. The switch carries the label, so the row reads as one toggle. */
export function SwitchRow({
  label,
  hint,
  value,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  const theme = useTheme();
  return (
    <ListRow
      title={label}
      subtitle={hint}
      trailing={
        <Switch
          value={value}
          onValueChange={onChange}
          disabled={disabled}
          accessibilityLabel={label}
          trackColor={{ true: theme.success }}
        />
      }
    />
  );
}
