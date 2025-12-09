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
 * FILE: app/(tabs)/info.tsx
 * DESKRIPSI: Halaman informasi developer dan aplikasi
 * 
 * Halaman ini menampilkan informasi tentang developer game dan fitur-fitur aplikasi.
 * Menyediakan link email dan GitHub yang dapat diklik.
 */

// Import MaterialIcons dari @expo/vector-icons untuk menampilkan icon di halaman
import { MaterialIcons } from '@expo/vector-icons';
// Import StatusBar dari expo-status-bar untuk mengatur tampilan status bar
import { StatusBar } from 'expo-status-bar';
// Import React untuk membuat komponen
import React from 'react';
// Import komponen React Native untuk UI dan navigasi
import {
  Linking, // Untuk membuka URL eksternal (email, browser, dll)
  ScrollView, // Komponen untuk scrollable content
  StyleSheet, // Untuk membuat style sheet
  Text, // Komponen untuk menampilkan teks
  TouchableOpacity, // Komponen button yang bisa ditekan
  View, // Komponen container/view
} from 'react-native';
// Import hook untuk mendapatkan safe area insets (untuk notch/status bar)
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Komponen InfoScreen - Halaman informasi developer dan aplikasi
 * 
 * Halaman ini menampilkan:
 * - Informasi tentang game (judul, deskripsi)
 * - Informasi developer (nama, email, GitHub)
 * - Fitur-fitur aplikasi
 * - Footer dengan copyright
 * 
 * Fitur interaktif:
 * - Email dapat diklik untuk membuka email client
 * - GitHub dapat diklik untuk membuka profil GitHub di browser
 * 
 * @returns JSX.Element - Komponen halaman info dengan semua informasi developer dan aplikasi
 */
export default function InfoScreen() {
  // ============================================
  // HOOKS
  // ============================================
  /**
   * Hook untuk mendapatkan safe area insets
   * insets.top memberikan tinggi area yang aman dari atas (untuk notch/status bar)
   * Digunakan untuk padding top agar konten tidak tertutup oleh notch atau status bar
   */
  const insets = useSafeAreaInsets();

  // ============================================
  // EVENT HANDLERS
  // ============================================
  /**
   * Handler untuk membuka aplikasi email saat email diklik
   * 
   * Fungsi ini menggunakan Linking.openURL dengan protocol 'mailto:' untuk:
   * - Membuka aplikasi email default di perangkat
   * - Pre-fill alamat email developer
   * - Memungkinkan user langsung mengirim email tanpa copy-paste
   * 
   * Protocol 'mailto:' adalah standar untuk membuka email client
   */
  const handleEmailPress = () => {
    // Membuka email client dengan alamat email developer yang sudah diisi
    Linking.openURL('mailto:edisuherlan@gmail.com');
  };

  /**
   * Handler untuk membuka GitHub di browser saat GitHub diklik
   * 
   * Fungsi ini menggunakan Linking.openURL dengan URL GitHub untuk:
   * - Membuka browser default di perangkat
   * - Menampilkan profil GitHub developer
   * - Memungkinkan user melihat portfolio dan project developer
   */
  const handleGithubPress = () => {
    // Membuka profil GitHub developer di browser
    Linking.openURL('https://github.com/edisuherlan');
  };

  // ============================================
  // RENDER UI
  // ============================================
  /**
   * Render utama komponen halaman info
   * Menampilkan semua informasi developer dan aplikasi dalam layout scrollable
   */
  return (
    /* Container utama dengan padding top untuk safe area (notch/status bar) */
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Status bar dengan style light (teks putih) untuk kontras dengan background gelap */}
      <StatusBar style="light" />
      
      {/* ============================================
          HEADER SECTION
          ============================================ */}
      {/* Header dengan judul halaman */}
      <View style={styles.header}>
        <Text style={styles.title}>Tentang Game</Text>
      </View>

      {/* ============================================
          SCROLLABLE CONTENT
          ============================================ */}
      {/* ScrollView untuk konten yang bisa di-scroll jika terlalu panjang */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* ============================================
            SECTION 1: GAME INFO
            ============================================ */}
        {/* Section untuk menampilkan informasi game */}
        <View style={styles.section}>
          {/* Container untuk icon game di tengah */}
          <View style={styles.iconContainer}>
            {/* Icon game controller dengan ukuran besar (80px) */}
            <MaterialIcons name="videogame-asset" size={80} color="rgba(255,40,40,0.8)" />
          </View>
          
          {/* Judul game dengan ukuran besar dan bold */}
          <Text style={styles.gameTitle}>Pemecah Bata</Text>
          {/* Subtitle game dengan ukuran lebih kecil dan warna abu-abu */}
          <Text style={styles.gameSubtitle}>Game Breakout Sederhana</Text>
          
          {/* Divider untuk memisahkan section */}
          <View style={styles.divider} />
        </View>

        {/* ============================================
            SECTION 2: DEVELOPER INFO
            ============================================ */}
        {/* Section untuk menampilkan informasi developer */}
        <View style={styles.section}>
          {/* Judul section dengan emoji developer */}
          <Text style={styles.sectionTitle}>👨‍💻 Developer</Text>
          
          {/* Card untuk menampilkan informasi developer */}
          <View style={styles.infoCard}>
            {/* Row untuk nama developer */}
            <View style={styles.infoRow}>
              {/* Icon person untuk nama */}
              <MaterialIcons name="person" size={24} color="#ffbd09ff" />
              {/* Container untuk konten informasi */}
              <View style={styles.infoContent}>
                {/* Label untuk nama */}
                <Text style={styles.infoLabel}>Nama</Text>
                {/* Value nama developer */}
                <Text style={styles.infoValue}>Nurhidayat</Text>
              </View>
            </View>

            {/* Row untuk email developer */}
            <View style={styles.infoRow}>
              {/* Icon email */}
              <MaterialIcons name="email" size={24} color="#ffbd09ff" />
              {/* Container untuk konten informasi */}
              <View style={styles.infoContent}>
                {/* Label untuk email */}
                <Text style={styles.infoLabel}>Email</Text>
                {/* TouchableOpacity untuk membuat email bisa diklik */}
                <TouchableOpacity onPress={handleEmailPress}>
                  {/* Teks email dengan style link (warna cyan dan underline) */}
                  <Text style={[styles.infoValue, styles.linkText]}>
                    yayatnurhidayat462@gmail.com
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Row untuk GitHub developer */}
            <View style={styles.infoRow}>
              {/* Icon code untuk GitHub */}
              <MaterialIcons name="code" size={24} color="#ffbd09ff" />
              {/* Container untuk konten informasi */}
              <View style={styles.infoContent}>
                {/* Label untuk GitHub */}
                <Text style={styles.infoLabel}>GitHub</Text>
                {/* TouchableOpacity untuk membuat GitHub bisa diklik */}
                <TouchableOpacity onPress={handleGithubPress}>
                  {/* Teks GitHub dengan style link (warna cyan dan underline) */}
                  <Text style={[styles.infoValue, styles.linkText]}>
                    https://github.com/Nurhidayat27
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* ============================================
            SECTION 3: APP INFO
            ============================================ */}
        {/* Section untuk menampilkan informasi tentang aplikasi */}
        <View style={styles.section}>
          {/* Judul section dengan emoji mobile */}
          <Text style={styles.sectionTitle}>📱 Tentang Aplikasi</Text>
          
          {/* Card untuk menampilkan informasi aplikasi */}
          <View style={styles.infoCard}>
            {/* Deskripsi aplikasi dengan line height yang nyaman untuk dibaca */}
            <Text style={styles.appDescription}>
              Pemecah Bata adalah game breakout sederhana yang dibuat dengan React Native dan Expo. 
              Game ini menampilkan fitur-fitur seperti leaderboard, pengaturan tingkat kesulitan, 
              dan penyimpanan data pemain secara lokal.
            </Text>
            
            {/* List fitur-fitur aplikasi */}
            <View style={styles.featureList}>
              {/* Fitur 1: Leaderboard */}
              <View style={styles.featureItem}>
                {/* Icon check circle untuk menandakan fitur tersedia */}
                <MaterialIcons name="check-circle" size={20} color="#ffbd09ff" />
                {/* Teks deskripsi fitur */}
                <Text style={styles.featureText}>Leaderboard dengan database lokal</Text>
              </View>
              
              {/* Fitur 2: Pengaturan kesulitan */}
              <View style={styles.featureItem}>
                <MaterialIcons name="check-circle" size={20} color="#ffbd09ff" />
                <Text style={styles.featureText}>Pengaturan tingkat kesulitan</Text>
              </View>
              
              {/* Fitur 3: Riwayat permainan */}
              <View style={styles.featureItem}>
                <MaterialIcons name="check-circle" size={20} color="#ffbd09ff" />
                <Text style={styles.featureText}>Riwayat permainan pemain</Text>
              </View>
              
              {/* Fitur 4: Ganti nama pemain */}
              <View style={styles.featureItem}>
                <MaterialIcons name="check-circle" size={20} color="#ffbd09ff" />
                <Text style={styles.featureText}>Ganti nama pemain</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ============================================
            FOOTER SECTION
            ============================================ */}
        {/* Footer dengan copyright dan credit */}
        <View style={styles.footer}>
          {/* Copyright text */}
          <Text style={styles.footerText}>© 2025 Nurhidayat</Text>
          {/* Credit text dengan emoji heart */}
          <Text style={styles.footerText}>Made with ❤️ using React Native & Expo</Text>
        </View>
      </ScrollView>
    </View>
  );
}

/**
 * StyleSheet untuk semua komponen UI dalam halaman info
 * Menggunakan StyleSheet.create untuk optimasi performa React Native
 * 
 * Skema warna:
 * - Background utama: #1a1a2e (biru tua gelap)
 * - Background card: #2a2a3e (biru tua lebih terang)
 * - Warna accent: #4ecdc4 (cyan/hijau muda)
 * - Teks utama: #fff (putih)
 * - Teks sekunder: #ccc, #999, #666 (abu-abu dengan berbagai tingkat)
 */
const styles = StyleSheet.create({
  // ============================================
  // CONTAINER UTAMA – ARENA DARK FANTASY
  // ============================================
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A', // Hitam pekat
  },

  // ============================================
  // HEADER
  // ============================================
  header: {
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 2,
    borderBottomColor: '#2A0000',
    backgroundColor: '#110000',
    shadowColor: 'rgba(255,0,0,0.4)',
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FF6B6B',
    textShadowColor: 'rgba(255,40,40,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },

  // ============================================
  // SCROLLVIEW
  // ============================================
  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 24,
  },

  // ============================================
  // SECTION
  // ============================================
  section: {
    marginBottom: 35,
  },

  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },

  gameTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FF4F4F',
    textAlign: 'center',
    marginBottom: 5,
    textShadowColor: 'rgba(255,30,30,0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },

  gameSubtitle: {
    fontSize: 16,
    color: '#C08A8A',
    textAlign: 'center',
    marginBottom: 20,
  },

  divider: {
    height: 1,
    backgroundColor: '#2A0000',
    marginVertical: 25,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
    marginBottom: 15,
    textShadowColor: 'rgba(255,30,30,0.5)',
    textShadowRadius: 6,
  },

  // ============================================
  // INFO CARD (DEVELOPER / APP)
  // ============================================
  infoCard: {
    backgroundColor: '#180000',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#320000',
    shadowColor: 'rgba(255,0,0,0.25)',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  infoContent: {
    marginLeft: 15,
    flex: 1,
  },

  infoLabel: {
    fontSize: 12,
    color: '#B06666',
    marginBottom: 5,
  },

  infoValue: {
    fontSize: 16,
    color: '#FFDADA',
    fontWeight: '600',
  },

  linkText: {
    color: '#FF4F4F',
    textDecorationLine: 'underline',
  },

  // ============================================
  // DESKRIPSI APLIKASI
  // ============================================
  appDescription: {
    fontSize: 14,
    color: '#E8C7C7',
    lineHeight: 22,
    marginBottom: 20,
  },

  featureList: {
    marginTop: 10,
  },

  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  featureText: {
    fontSize: 14,
    color: '#E8C7C7',
    marginLeft: 10,
    flex: 1,
  },

  // ============================================
  // FOOTER
  // ============================================
  footer: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 40,
  },

  footerText: {
    fontSize: 12,
    color: '#A65A5A',
    marginBottom: 5,
  },
});
