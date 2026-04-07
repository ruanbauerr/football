// src/components/MatchCard.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { COLORS, SPACING, MATCH_STATUS } from '../constants/theme';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

function getStatusInfo(fixture) {
  const { short, elapsed } = fixture.status;

  if (MATCH_STATUS.LIVE.includes(short)) {
    const label = short === 'HT' ? 'Intervalo' : short === 'ET' ? 'Prorrogação' : `${elapsed}'`;
    return { type: 'live', label, color: COLORS.live };
  }

  if (MATCH_STATUS.FINISHED.includes(short)) {
    const label = short === 'AET' ? 'Prorr.' : short === 'PEN' ? 'Pênaltis' : 'Encerrado';
    return { type: 'finished', label, color: COLORS.finished };
  }

  if (MATCH_STATUS.POSTPONED.includes(short)) {
    return { type: 'postponed', label: 'Cancelado', color: COLORS.textDim };
  }

  // Scheduled - show time
  const time = dayjs(fixture.date).tz('America/Sao_Paulo').format('HH:mm');
  return { type: 'scheduled', label: time, color: COLORS.scheduled };
}

export default function MatchCard({ fixture, onPress }) {
  const { teams, goals, score } = fixture;
  const statusInfo = getStatusInfo(fixture.fixture);
  const isLive = statusInfo.type === 'live';
  const isFinished = statusInfo.type === 'finished';

  return (
    <TouchableOpacity
      style={[styles.card, isLive && styles.cardLive]}
      onPress={() => onPress && onPress(fixture)}
      activeOpacity={0.75}
    >
      {/* Live indicator bar */}
      {isLive && <View style={styles.liveBar} />}

      {/* Status */}
      <View style={styles.statusContainer}>
        {isLive && <View style={styles.liveDot} />}
        <Text style={[styles.statusText, { color: statusInfo.color }]}>
          {statusInfo.label}
        </Text>
      </View>

      {/* Teams & Score */}
      <View style={styles.matchRow}>
        {/* Home Team */}
        <View style={styles.teamContainer}>
          {teams.home.logo ? (
            <Image
              source={{ uri: teams.home.logo }}
              style={styles.teamLogo}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.teamLogoPlaceholder} />
          )}
          <Text
            style={[
              styles.teamName,
              isFinished && goals.home > goals.away && styles.teamNameWinner,
            ]}
            numberOfLines={1}
          >
            {teams.home.name}
          </Text>
        </View>

        {/* Score */}
        <View style={styles.scoreContainer}>
          {isLive || isFinished ? (
            <>
              <Text style={[styles.score, isLive && styles.scoreLive]}>
                {goals.home ?? 0}
              </Text>
              <Text style={styles.scoreSeparator}>–</Text>
              <Text style={[styles.score, isLive && styles.scoreLive]}>
                {goals.away ?? 0}
              </Text>
            </>
          ) : (
            <Text style={styles.scoreVS}>VS</Text>
          )}
        </View>

        {/* Away Team */}
        <View style={[styles.teamContainer, styles.teamContainerRight]}>
          <Text
            style={[
              styles.teamName,
              styles.teamNameRight,
              isFinished && goals.away > goals.home && styles.teamNameWinner,
            ]}
            numberOfLines={1}
          >
            {teams.away.name}
          </Text>
          {teams.away.logo ? (
            <Image
              source={{ uri: teams.away.logo }}
              style={styles.teamLogo}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.teamLogoPlaceholder} />
          )}
        </View>
      </View>

      {/* Penalty scores if applicable */}
      {score?.penalty?.home !== null && score?.penalty?.away !== null && (
        <Text style={styles.penaltyText}>
          Pênaltis: {score.penalty.home} – {score.penalty.away}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 12,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  cardLive: {
    borderColor: COLORS.live + '50',
    backgroundColor: '#1A1015',
  },
  liveBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: COLORS.live,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.live,
    marginRight: SPACING.xs,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teamContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  teamContainerRight: {
    justifyContent: 'flex-end',
  },
  teamLogo: {
    width: 28,
    height: 28,
  },
  teamLogoPlaceholder: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.border,
  },
  teamName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  teamNameRight: {
    textAlign: 'right',
  },
  teamNameWinner: {
    color: COLORS.text,
    fontWeight: '700',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    gap: 4,
    minWidth: 70,
    justifyContent: 'center',
  },
  score: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    minWidth: 20,
    textAlign: 'center',
  },
  scoreLive: {
    color: COLORS.live,
  },
  scoreSeparator: {
    fontSize: 18,
    fontWeight: '300',
    color: COLORS.textDim,
  },
  scoreVS: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDim,
    letterSpacing: 1,
  },
  penaltyText: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
});
