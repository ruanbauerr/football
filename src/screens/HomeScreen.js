// src/screens/HomeScreen.js
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFixtures } from '../hooks/useFixtures';
import { COLORS, SPACING } from '../constants/theme';
import DateSelector from '../components/DateSelector';
import LeagueSection from '../components/LeagueSection';
import LiveBanner from '../components/LiveBanner';

export default function HomeScreen({ navigation }) {
  const {
    groupedFixtures,
    loading,
    refreshing,
    error,
    selectedDate,
    lastUpdated,
    totalLive,
    refresh,
    changeDate,
  } = useFixtures();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Filter fixtures by search
  const filteredFixtures = useMemo(() => {
    if (!searchQuery.trim()) return groupedFixtures;
    const q = searchQuery.toLowerCase();
    return groupedFixtures
      .map((league) => ({
        ...league,
        fixtures: league.fixtures.filter(
          (f) =>
            f.teams.home.name.toLowerCase().includes(q) ||
            f.teams.away.name.toLowerCase().includes(q) ||
            league.name.toLowerCase().includes(q)
        ),
      }))
      .filter((league) => league.fixtures.length > 0);
  }, [groupedFixtures, searchQuery]);

  const handleMatchPress = (fixture) => {
    navigation.navigate('MatchDetail', { fixture });
  };

  const renderLeague = ({ item }) => (
    <LeagueSection league={item} onMatchPress={handleMatchPress} />
  );

  const renderHeader = () => (
    <>
      <DateSelector selectedDate={selectedDate} onDateChange={changeDate} />
      <LiveBanner count={totalLive} lastUpdated={lastUpdated} />
      {showSearch && (
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={16} color={COLORS.textDim} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar time ou liga..."
            placeholderTextColor={COLORS.textDim}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textDim} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </>
  );

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>⚽</Text>
        <Text style={styles.emptyTitle}>
          {error ? 'Ops, algo deu errado' : 'Sem jogos neste dia'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {error || 'Nenhum jogo encontrado para a data selecionada.'}
        </Text>
        {error && (
          <TouchableOpacity style={styles.retryBtn} onPress={refresh}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Football</Text>
          <Text style={styles.headerAccent}>Live</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.iconBtn, showSearch && styles.iconBtnActive]}
            onPress={() => {
              setShowSearch((v) => !v);
              if (showSearch) setSearchQuery('');
            }}
          >
            <Ionicons
              name={showSearch ? 'close' : 'search'}
              size={20}
              color={showSearch ? COLORS.accent : COLORS.textMuted}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={refresh}>
            <Ionicons name="refresh" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <>
          {renderHeader()}
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.loadingText}>Carregando jogos...</Text>
          </View>
        </>
      ) : (
        <FlatList
          data={filteredFixtures}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderLeague}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerAccent: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.accent,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconBtnActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentDim,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: COLORS.text,
    fontSize: 14,
  },
  listContent: {
    paddingBottom: SPACING.xl,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  empty: {
    alignItems: 'center',
    paddingTop: SPACING.xl * 2,
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.accent,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.bg,
    fontWeight: '700',
    fontSize: 14,
  },
});
