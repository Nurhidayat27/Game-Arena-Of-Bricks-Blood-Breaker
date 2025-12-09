import { View, Text, StyleSheet, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  // Contoh data user (bisa diganti dari database / AsyncStorage)
  const user = {
    username: "Nurhidayat",
    email: "yayatnurhidayat462@gmail.com",
    avatar:
      "https://cdn-icons-png.flaticon.com/512/2922/2922510.png", // avatar default
    totalGames: 42,
    highestScore: 9800,
    averageScore: 7250,
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Profil User</Text>

      {/* ===================== */}
      {/* BAGIAN PROFIL USER */}
      {/* ===================== */}
      <View style={styles.profileCard}>
        <Image source={{ uri: user.avatar }} style={styles.avatar} />

        <Text style={styles.username}>{user.username}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>

      {/* ===================== */}
      {/* BAGIAN STATISTIK USER */}
      {/* ===================== */}
      <View style={styles.statsCard}>
        <Text style={styles.sectionTitle}>Statistik Pengguna</Text>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Total Permainan:</Text>
          <Text style={styles.statValue}>{user.totalGames}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Skor Tertinggi:</Text>
          <Text style={styles.statValue}>{user.highestScore}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Rata-rata Skor:</Text>
          <Text style={styles.statValue}>{user.averageScore}</Text>
        </View>
      </View>

      {/* Watermark Developer */}
      <Text style={styles.footer}>* Profil User - Nurhidayat *</Text>
    </View>
  );
}

// =========================
// STYLE SHEET
// =========================
const styles = StyleSheet.create({
  // 🔥 BACKGROUND ARENA
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    paddingHorizontal: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FF4F4F',
    marginTop: 10,
    marginBottom: 20,
    textAlign: 'center',
    textShadowColor: 'rgba(255,50,50,0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },

  /* ===== PROFILE CARD ===== */
  profileCard: {
    backgroundColor: '#1A0000',
    padding: 20,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#320000',
    shadowColor: '#FF0000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 50,
    marginBottom: 12,
    borderWidth: 3,
    borderColor: '#FF3B3B',
    shadowColor: '#FF3B3B',
    shadowOpacity: 0.7,
    shadowRadius: 12,
  },

  username: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFDCDC',
    marginBottom: 4,
  },

  email: {
    fontSize: 14,
    color: '#C08A8A',
    marginBottom: 5,
  },

  /* ===== STATISTICS CARD ===== */
  statsCard: {
    backgroundColor: '#180000',
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#320000',
    shadowColor: 'rgba(255,0,0,0.25)',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FF6B6B',
    marginBottom: 15,
    textAlign: 'center',
    textShadowColor: 'rgba(255,40,40,0.5)',
    textShadowRadius: 6,
  },

  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#2A0000',
  },

  statLabel: {
    color: '#C08A8A',
    fontSize: 16,
  },

  statValue: {
    color: '#FFDADA',
    fontSize: 16,
    fontWeight: 'bold',
  },

  /* ===== Footer ===== */
  footer: {
    fontSize: 12,
    color: '#B06666',
    textAlign: 'center',
    marginBottom: 10,
  },
});
