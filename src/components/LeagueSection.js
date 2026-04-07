// src/components/LeagueSection.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../constants/theme';
import MatchCard from './MatchCard';

export default function LeagueSection({ league, onMatchPress }) {
  const [expanded, setExpanded] = useState(true);

  const liveCount = league.fixtures.filter((f) =>
    ['1H', '2H', 'ET', 'BT', 'P', 'INT'].includes(f.fixture.status.short)
  ).length;

  return (
    <View style={styles.container}>
      {/* League Header */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded((v) => !v)}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          {league.logo ? (
            <Image
              source={{ uri: league.logo }}
              style={styles.leagueLogo}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.leagueLogoPlaceholder}>
              <Text style={styles.leagueLogoText}>⚽</Text>
            </View>
          )}
          <View style={styles.leagueInfo}>
            <Text style={styles.leagueName} numberOfLines={1}>
              {league.name}
            </Text>
            <Text style={styles.leagueCountry}>{league.country}</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {liveCount > 0 && (
            <View style={styles.liveBadge}>
              <View style={styles.liveBadgeDot} />
              <Text style={styles.liveBadgeText}>{liveCount} ao vivo</Text>
            </View>
          )}
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={COLORS.textDim}
          />
        </View>
      </TouchableOpacity>

      {/* Matches */}
      {expanded && (
        <View style={styles.matchesList}>
          {league.fixtures.map((fixture) => (
            <MatchCard
              key={fixture.fixture.id}
              fixture={fixture}
              onPress={onMatchPress}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    backgroundColor: COLORS.bgCardAlt,
    marginHorizontal: SPACING.md,
    borderRadius: 10,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.sm,
  },
  leagueLogo: {
    width: 24,
    height: 24,
  },
  leagueLogoPlaceholder: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leagueLogoText: {
    fontSize: 14,
  },
  leagueInfo: {
    flex: 1,
  },
  leagueName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  leagueCountry: {
    fontSize: 11,
    color: COLORS.textDim,
    marginTop: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.liveDim,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 4,
  },
  liveBadgeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.live,
  },
  liveBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.live,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  matchesList: {
    paddingBottom: 4,
  },
});
