import { StyleSheet, Text, type TextProps } from 'react-native';

import { ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  /** A style from the `Typography` ramp in constants/theme.ts. Defaults to `body`. */
  type?: 'largeTitle' | 'title' | 'headline' | 'body' | 'callout' | 'caption' | 'stat';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'body', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  largeTitle: Typography.largeTitle,
  title: Typography.title,
  headline: Typography.headline,
  body: Typography.body,
  callout: Typography.callout,
  caption: Typography.caption,
  stat: { ...Typography.stat, fontVariant: ['tabular-nums'] },
});
