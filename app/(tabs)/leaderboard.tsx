/**
 * ============================================
 * WATERMARK DEVELOPER
 * ============================================
 * Nama        : Edi Suherlan
 * GitHub      : github/edisuherlan
 * Email       : audhighasu@gmail.com
 * Website     : audhighasu.com
 * ============================================
 * 
 * FILE: app/(tabs)/leaderboard.tsx
 * DESKRIPSI: Halaman leaderboard/papan peringkat
 * 
 * Halaman ini menampilkan daftar semua pemain beserta skor tertinggi mereka.
 * Pemain dapat melihat riwayat permainan mereka dan mengubah nama mereka.
 */

import PlayerForm from '@/components/PlayerForm';
import { GameSession, getAllPlayers, getPlayerSessions, initDatabase, Player, updatePlayerName } from '@/utils/database';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';


export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showChangeNameForm, setShowChangeNameForm] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  useEffect(() => {
    // Initialize database on mount
    const initDb = async () => {
      try {
        await initDatabase();
      } catch (error) {
        console.error('Error initializing database:', error);
      }
    };
    initDb();
    loadPlayers();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadPlayers();
    }, [])
  );

  const loadPlayers = async () => {
    try {
      setLoading(true);
      // Ensure database is initialized
      await initDatabase();
      const allPlayers = await getAllPlayers();
      console.log('Leaderboard - Loaded players:', allPlayers.length, allPlayers);
      
      if (allPlayers.length === 0) {
        console.log('Leaderboard - No players found, checking storage...');
        // Try to check storage directly
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const rawData = await AsyncStorage.getItem('@pemecah_bata:players');
        console.log('Leaderboard - Raw storage data:', rawData);
      }
      
      setPlayers(allPlayers);
    } catch (error) {
      console.error('Error loading players:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPlayerSessions = async (player: Player) => {
    try {
      const playerSessions = await getPlayerSessions(player.id, 10);
      setSessions(playerSessions);
      setSelectedPlayer(player);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleChangeName = async (newName: string) => {
    if (!editingPlayer) return;
    
    try {
      const updatedPlayer = await updatePlayerName(editingPlayer.id, newName);
      
      // Update in players list
      setPlayers(prev => prev.map(p => p.id === updatedPlayer.id ? updatedPlayer : p));
      
      // Update selected player if it's the same
      if (selectedPlayer?.id === updatedPlayer.id) {
        setSelectedPlayer(updatedPlayer);
      }
      
      setShowChangeNameForm(false);
      setEditingPlayer(null);
      alert('Nama berhasil diubah!');
    } catch (error: any) {
      console.error('Error changing name:', error);
      alert(error.message || 'Gagal mengubah nama. Silakan coba lagi.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Leaderboard</Text>
      </View>

      {showChangeNameForm && editingPlayer ? (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <PlayerForm 
              onSubmit={handleChangeName} 
              onCancel={() => {
                setShowChangeNameForm(false);
                setEditingPlayer(null);
              }}
              initialName={editingPlayer.name}
            />
          </View>
        </View>
      ) : loading ? (
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Memuat data...</Text>
        </View>
      ) : players.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Belum ada data pemain</Text>
          <Text style={styles.emptySubtext}>Mulai bermain untuk melihat skor!</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Top Players */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏆 Top Pemain</Text>
            {players.slice(0, 10).map((player, index) => (
              <TouchableOpacity
                key={player.id}
                style={[
                  styles.playerCard,
                  selectedPlayer?.id === player.id && styles.selectedCard,
                ]}
                onPress={() => loadPlayerSessions(player)}
              >
                <View style={styles.rankContainer}>
                  <Text style={styles.rankText}>
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                  </Text>
                </View>
                <View style={styles.playerInfo}>
                  <Text style={styles.playerName}>{player.name}</Text>
                  <Text style={styles.playerStats}>
                    Skor Tertinggi: {player.highScore} | Level: {player.bestLevel} | 
                    Total Permainan: {player.totalGames}
                  </Text>
                </View>
                <View style={styles.scoreContainer}>
                  <Text style={styles.scoreText}>{player.highScore}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Player Details */}
          {selectedPlayer && (
            <View style={styles.section}>
              <View style={styles.playerHeader}>
                <Text style={styles.sectionTitle}>
                  📊 Riwayat {selectedPlayer.name}
                </Text>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => {
                    setEditingPlayer(selectedPlayer);
                    setShowChangeNameForm(true);
                  }}
                >
                  <Text style={styles.editButtonText}>✏️ Ganti Nama</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.statsCard}>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Skor Tertinggi:</Text>
                  <Text style={styles.statValue}>{selectedPlayer.highScore}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Level Terbaik:</Text>
                  <Text style={styles.statValue}>{selectedPlayer.bestLevel}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Total Permainan:</Text>
                  <Text style={styles.statValue}>{selectedPlayer.totalGames}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Total Skor:</Text>
                  <Text style={styles.statValue}>{selectedPlayer.totalScore}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Rata-rata Skor:</Text>
                  <Text style={styles.statValue}>
                    {selectedPlayer.totalGames > 0
                      ? Math.round(selectedPlayer.totalScore / selectedPlayer.totalGames)
                      : 0}
                  </Text>
                </View>
              </View>

              {sessions.length > 0 && (
                <>
                  <Text style={styles.sectionSubtitle}>10 Permainan Terakhir</Text>
                  {sessions.map((session) => (
                    <View key={session.id} style={styles.sessionCard}>
                      <View style={styles.sessionInfo}>
                        <Text style={styles.sessionScore}>Skor: {session.score}</Text>
                        <Text style={styles.sessionLevel}>Level: {session.level}</Text>
                      </View>
                      <Text style={styles.sessionDate}>{formatDate(session.playedAt)}</Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // 🔥 LATAR BELAKANG ARENA
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A', // Hitam pekat neraka
  },

  // --- HEADER ---
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 2,
    borderBottomColor: '#2A0000', // Garis darah gelap
    backgroundColor: '#110000',
    shadowColor: 'rgba(255,0,0,0.3)',
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },

  backButton: {
    marginRight: 15,
  },

  backButtonText: {
    color: '#FF4F4F', // Lava merah terang
    fontSize: 16,
    fontWeight: '700',
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FF6B6B',
    textShadowColor: 'rgba(255,30,30,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },

  // --- LOADING / EMPTY ---
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: '#BB6666',
    fontSize: 16,
  },

  emptyText: {
    color: '#FF9E9E',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  emptySubtext: {
    color: '#B66666',
    fontSize: 14,
  },

  // --- SCROLL CONTENT ---
  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 24,
  },

  section: {
    marginBottom: 30,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
    marginBottom: 15,
    textShadowColor: 'rgba(255,30,30,0.4)',
    textShadowRadius: 6,
  },

  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF4F4F',
    marginTop: 20,
    marginBottom: 10,
  },

  // --- PLAYER CARD ---
  playerCard: {
    flexDirection: 'row',
    backgroundColor: '#1A0000', // Merah gelap iblis
    borderRadius: 12,
    padding: 18,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#320000',
    shadowColor: '#ffbd09ff',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },

  selectedCard: {
    backgroundColor: '#330000',
    borderWidth: 2,
    borderColor: '#ffbd09ff',
    shadowColor: '#FF3B3B',
    shadowOpacity: 0.9,
    shadowRadius: 12,
    elevation: 6,
  },

  rankContainer: {
    width: 40,
    alignItems: 'center',
  },

  rankText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD6D6',
  },

  playerInfo: {
    flex: 1,
    marginLeft: 15,
  },

  playerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFECEC',
    marginBottom: 5,
  },

  playerStats: {
    fontSize: 12,
    color: '#C08A8A',
  },

  scoreContainer: {
    alignItems: 'flex-end',
  },

  scoreText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FF4F4F',
  },

  // --- PLAYER DETAILS ---
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  editButton: {
    backgroundColor: '#260000',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF3B3B44',
  },

  editButtonText: {
    color: '#FFDADA',
    fontSize: 12,
    fontWeight: '700',
  },

  statsCard: {
    backgroundColor: '#1A0000',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#320000',
  },

  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2A0000',
  },

  statLabel: {
    fontSize: 14,
    color: '#C08A8A',
  },

  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF6B6B',
  },

  // --- SESSION CARDS ---
  sessionCard: {
    backgroundColor: '#180000',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#320000',
  },

  sessionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },

  sessionScore: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD0D0',
  },

  sessionLevel: {
    fontSize: 14,
    color: '#FF6B6B',
  },

  sessionDate: {
    fontSize: 12,
    color: '#B06666',
  },

  // --- MODAL ---
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },

  modalContent: {
    backgroundColor: '#FFDADA', // Soft pink darah
    borderRadius: 12,
    padding: 25,
    minWidth: 300,
    maxWidth: '90%',
    borderWidth: 2,
    borderColor: '#FF3B3B',
    shadowColor: '#FF0000',
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
});
