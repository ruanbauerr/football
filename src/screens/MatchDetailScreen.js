// src/screens/MatchDetailScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, MATCH_STATUS } from '../constants/theme';
import { getFixtureEvents, getFixtureStatistics, getFixtureDetails } from '../services/footballApi';
import dayjs from 'dayjs';

function StatBar({ label, home, away, max }) {
  const homeWidth = max > 0 ? (home / max) * 100 : 0;
  const awayWidth = max > 0 ? (away / max) * 100 : 0;

  return (
    <View style={statStyles.row}>
      <Text style={statStyles.value}>{home}</Text>
      <View style={statStyles.bars}>
        <Text style={statStyles.label}>{label}</Text>
        <View style={statStyles.barContainer}>
          <View style={[statStyles.barHome, { width: `${homeWidth}%` }]} />
          <View style={[statStyles.barAway, { width: `${awayWidth}%` }]} />
        </View>
      </View>
      <Text style={[statStyles.value, { textAlign: 'right' }]}>{away}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    gap: SPACING.sm,
  },
  value: {
    width: 30,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'left',
  },
  bars: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  label: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  barContainer: {
    width: '100%',
    height: 4,
    flexDirection: 'row',
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  barHome: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 2,
  },
  barAway: {
    height: '100%',
    backgroundColor: COLORS.scheduled,
    borderRadius: 2,
    alignSelf: 'flex-end',
  },
});

function EventIcon({ type }) {
  switch (type) {
    case 'Goal': return <Text style={{ fontSize: 16 }}>⚽</Text>;
    case 'Card':  return <Text style={{ fontSize: 16 }}>🟨</Text>;
    case 'subst': return <Text style={{ fontSize: 16 }}>🔄</Text>;
    default: return <Text style={{ fontSize: 16 }}>•</Text>;
  }
}

export default function MatchDetailScreen({ route, navigation }) {
  const { fixture: initialFixture } = route.params;
  const [fixture, setFixture] = useState(initialFixture);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('events');

  const { teams, goals, league } = fixture;
  const isLive = MATCH_STATUS.LIVE.includes(fixture.fixture.status.short);

  useEffect(() => {
    async function load() {
      try {
        const fixtureId = fixture.fixture.id;
        const [evts, sts, fresh] = await Promise.all([
          getFixtureEvents(fixtureId),
          getFixtureStatistics(fixtureId),
          getFixtureDetails(fixtureId),
        ]);
        setEvents(evts);
        setStats(sts);
        if (fresh) setFixture(fresh);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const homeStats = stats[0]?.statistics || [];
  const awayStats = stats[1]?.statistics || [];

  const getStatValue = (statsArr, type) => {
    const s = statsArr.find((s) => s.type === type);
    return s?.value ?? 0;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Nav */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>
          {league.name}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Score Header */}
        <View style={styles.scoreHeader}>
          <View style={styles.scoreTeam}>
            {teams.home.logo && (
              <Image source={{ uri: teams.home.logo }} style={styles.bigLogo} resizeMode="contain" />
            )}
            <Text style={styles.scoreTeamName}>{teams.home.name}</Text>
          </View>

          <View style={styles.scoreCenterBlock}>
            {isLive ? (
              <View style={styles.liveChip}>
                <View style={styles.liveDot} />
                <Text style={styles.liveChipText}>
                  {fixture.fixture.status.elapsed}'
                </Text>
              </View>
            ) : (
              <Text style={styles.scoreTime}>
                {MATCH_STATUS.FINISHED.includes(fixture.fixture.status.short)
                  ? 'Encerrado'
                  : dayjs(fixture.fixture.date).format('HH:mm')}
              </Text>
            )}
            <View style={styles.bigScoreRow}>
              <Text style={[styles.bigScore, isLive && { color: COLORS.live }]}>
                {goals?.home ?? '-'}
              </Text>
              <Text style={styles.bigScoreSep}>–</Text>
              <Text style={[styles.bigScore, isLive && { color: COLORS.live }]}>
                {goals?.away ?? '-'}
              </Text>
            </View>
          </View>

          <View style={styles.scoreTeam}>
            {teams.away.logo && (
              <Image source={{ uri: teams.away.logo }} style={styles.bigLogo} resizeMode="contain" />
            )}
            <Text style={styles.scoreTeamName}>{teams.away.name}</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {['events', 'stats'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'events' ? 'Eventos' : 'Estatísticas'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <View style={styles.loadingBlock}>
            <ActivityIndicator color={COLORS.accent} />
          </View>
        ) : activeTab === 'events' ? (
          <View style={styles.section}>
            {events.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum evento ainda</Text>
            ) : (
              events.map((evt, i) => {
                const isHome = evt.team.id === teams.home.id;
                return (
                  <View key={i} style={[styles.eventRow, !isHome && styles.eventRowAway]}>
                    {isHome && (
                      <>
                        <EventIcon type={evt.type} />
                        <View style={styles.eventInfo}>
                          <Text style={styles.eventPlayer}>{evt.player.name}</Text>
                          {evt.assist?.name && (
                            <Text style={styles.eventAssist}>Assistência: {evt.assist.name}</Text>
                          )}
                          {evt.detail && <Text style={styles.eventDetail}>{evt.detail}</Text>}
                        </View>
                        <Text style={styles.eventTime}>{evt.time.elapsed}'</Text>
                      </>
                    )}
                    {!isHome && (
                      <>
                        <Text style={styles.eventTime}>{evt.time.elapsed}'</Text>
                        <View style={[styles.eventInfo, { alignItems: 'flex-end' }]}>
                          <Text style={styles.eventPlayer}>{evt.player.name}</Text>
                          {evt.assist?.name && (
                            <Text style={styles.eventAssist}>Assistência: {evt.assist.name}</Text>
                          )}
                          {evt.detail && <Text style={styles.eventDetail}>{evt.detail}</Text>}
                        </View>
                        <EventIcon type={evt.type} />
                      </>
                    )}
                  </View>
                );
              })
            )}
          </View>
        ) : (
          <View style={styles.section}>
            {homeStats.length === 0 ? (
              <Text style={styles.emptyText}>Estatísticas indisponíveis</Text>
            ) : (
              <>
                <View style={styles.statsHeader}>
                  <Text style={styles.statsTeamLabel}>{teams.home.name}</Text>
                  <Text style={styles.statsTeamLabel}>{teams.away.name}</Text>
                </View>
                {[
                  'Ball Possession',
                  'Total Shots',
                  'Shots on Goal',
                  'Corner Kicks',
                  'Fouls',
                  'Yellow Cards',
                  'Red Cards',
                  'Offsides',
                  'Passes accurate',
                ].map((statType) => {
                  const hv = getStatValue(homeStats, statType);
                  const av = getStatValue(awayStats, statType);
                  const max = Math.max(
                    parseInt(String(hv).replace('%', '')) || 0,
                    parseInt(String(av).replace('%', '')) || 0
                  );

                  const LABELS = {
                    'Ball Possession': 'Posse de bola',
                    'Total Shots': 'Total de chutes',
                    'Shots on Goal': 'Chutes no gol',
                    'Corner Kicks': 'Escanteios',
                    Fouls: 'Faltas',
                    'Yellow Cards': 'Cartões amarelos',
                    'Red Cards': 'Cartões vermelhos',
                    Offsides: 'Impedimentos',
                    'Passes accurate': 'Passes certos',
                  };

                  return (
                    <StatBar
                      key={statType}
                      label={LABELS[statType] || statType}
                      home={hv ?? 0}
                      away={av ?? 0}
                      max={max}
                    />
                  );
                })}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  scoreTeam: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  bigLogo: { width: 56, height: 56 },
  scoreTeamName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  scoreCenterBlock: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.liveDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.live,
  },
  liveChipText: {
    color: COLORS.live,
    fontSize: 12,
    fontWeight: '700',
  },
  scoreTime: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  bigScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  bigScore: {
    fontSize: 48,
    fontWeight: '900',
    color: COLORS.text,
    minWidth: 44,
    textAlign: 'center',
  },
  bigScoreSep: {
    fontSize: 32,
    color: COLORS.textDim,
    fontWeight: '300',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.accent,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDim,
  },
  tabTextActive: {
    color: COLORS.accent,
  },
  section: {
    padding: SPACING.md,
  },
  loadingBlock: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textMuted,
    fontSize: 14,
    paddingVertical: SPACING.xl,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  eventRowAway: {
    justifyContent: 'flex-end',
  },
  eventInfo: {
    flex: 1,
  },
  eventPlayer: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  eventAssist: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  eventDetail: {
    fontSize: 11,
    color: COLORS.textDim,
    marginTop: 1,
  },
  eventTime: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
    minWidth: 28,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  statsTeamLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    maxWidth: 100,
    textAlign: 'center',
  },
});
