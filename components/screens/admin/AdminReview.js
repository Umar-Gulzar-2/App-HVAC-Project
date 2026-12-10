import React, { useState } from 'react';
import { pluralize } from '../../../utils/format';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import { useData } from '../../../context/DataContext';
import AppHeader from '../../layout/AppHeader';
import Badge from '../../ui/Badge';
import EmptyState from '../../ui/EmptyState';

/**
 * Compliance Attention — ADMIN review queue.
 *
 * Cases flagged by predefined regulatory checks. Only the
 * administrator resolves or closes a case, with a recorded reason.
 * Clean queue with severity, reason, and action. Full review
 * arrives in Chunk 8; this screen shows the structure.
 */
export default function AdminReview() {
  const { cases: allCases } = useData();
  const [filter, setFilter] = useState('open');

  const cases = allCases.filter((c) => filter === 'all' || c.status === filter);

  return (
    <View style={styles.flex}>
      <FlatList
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <AppHeader
              greeting="Review"
              name="Compliance Attention"
              subtitle={pluralize(cases.length, 'case')}
            />
            <View style={styles.chips}>
              <FilterChip label="Open" selected={filter === 'open'} onPress={() => setFilter('open')} testID="filter-open" />
              <FilterChip label="Resolved" selected={filter === 'resolved'} onPress={() => setFilter('resolved')} testID="filter-resolved" />
              <FilterChip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} testID="filter-all" />
            </View>
          </>
        }
        data={cases}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={[styles.case, index > 0 ? styles.divider : null]} testID={`case-${item.id}`}>
            <View style={styles.caseIcon}>
              <Ionicons name="alert-circle" size={20} color={Colors.warning} />
            </View>
            <View style={styles.caseMain}>
              <Text style={styles.caseTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.caseMeta} numberOfLines={1}>
                {item.unitId} · {item.projectName}
              </Text>
              <Text style={styles.caseReason} numberOfLines={2}>
                {item.reason}
              </Text>
              <Text style={styles.caseFooter}>
                {item.technician} · {item.date}
              </Text>
            </View>
            <View style={styles.caseRight}>
              <Badge
                label={item.status === 'open' ? 'Open' : 'Resolved'}
                tone={item.status === 'open' ? 'warning' : 'success'}
              />
              {item.status === 'open' ? (
                <Pressable
                  onPress={() => {}}
                  accessibilityRole="button"
                  style={styles.reviewBtn}
                  testID={`review-${item.id}`}
                >
                  <Text style={styles.reviewBtnText}>Review</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="checkmark-circle-outline"
            title="Nothing to review"
            message={
              filter === 'open'
                ? 'All clear. New cases flagged by regulatory checks will appear here.'
                : 'No cases match this filter.'
            }
          />
        }
      />
    </View>
  );
}

function FilterChip({ label, selected, onPress, testID }) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected ? styles.chipSelected : null]}
    >
      <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.xl, paddingBottom: Spacing.xxxxl },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xl },
  chip: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
    minHeight: 40,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: Colors.primary },
  chipText: { ...Typography.buttonSmall, color: Colors.textSecondary },
  chipTextSelected: { color: Colors.textInverse },
  case: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
  },
  divider: { borderTopWidth: 1, borderTopColor: Colors.border },
  caseIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caseMain: { flex: 1 },
  caseTitle: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 14 },
  caseMeta: { ...Typography.caption, color: Colors.textSecondary, marginTop: 3 },
  caseReason: { ...Typography.caption, color: Colors.textSecondary, marginTop: 4, lineHeight: 18 },
  caseFooter: { ...Typography.caption, color: Colors.textTertiary, marginTop: 4 },
  caseRight: { alignItems: 'flex-end', gap: Spacing.sm },
  reviewBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    minHeight: 38,
    justifyContent: 'center',
  },
  reviewBtnText: { ...Typography.buttonSmall, color: Colors.textInverse, fontSize: 12 },
});
