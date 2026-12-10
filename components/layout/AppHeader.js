import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../constants/theme';

/**
 * AppHeader — in-content header for TAB screens (no native header).
 * Overline greeting + title + one supporting line, full width.
 *
 * NO PROFILE AVATAR. Both workspaces already carry a Profile tab in the
 * bottom bar, so an avatar in the header is a second door to the same room.
 * Instagram, Slack, Discord, WhatsApp and Telegram all put the profile in the
 * last tab and none of them also puts an avatar shortcut on the home screen;
 * in those codebases a duplicate profile entry point gets filed as a bug and
 * removed. A header avatar earns its place only when the bottom bar has no
 * Profile tab — which is not the case here.
 *
 * Avatars stay where they mean identity rather than navigation: the profile
 * screen head, and rows in a people directory.
 *
 * The parent screen owns horizontal padding, so this component adds none —
 * that keeps the title flush with the search field and list rows below it.
 */
export default function AppHeader({ greeting, name, subtitle, testID }) {
  return (
    <View style={styles.container} testID={testID || 'app-header'}>
      {greeting ? (
        <Text style={styles.greeting} numberOfLines={1}>
          {greeting}
        </Text>
      ) : null}
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.xl,
  },
  greeting: {
    ...Typography.overline,
    color: Colors.accentDark,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  name: {
    ...Typography.heading,
    fontSize: 26,
    lineHeight: 32,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    lineHeight: 18,
  },
});
