import React from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  TouchableOpacity, Dimensions, ScrollView
} from 'react-native';

const { width } = Dimensions.get('window');
const ORANGE = '#FF4D00';
const BLACK = '#0A0A0A';
const WHITE = '#F5F0E8';
const GRAY = '#1A1A1A';
const MUTED = '#555';

export default function AboutScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BLACK} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}> BACK</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Big ticket card style */}
        <View style={styles.bigTicket}>
          {/* Top Section */}
          <View style={styles.bigTicketTop}>
            <View style={styles.cornerTag}>
              <Text style={styles.cornerTagText}>INFO3141</Text>
            </View>
            <Text style={styles.bigAppName}>VAULT</Text>
            <Text style={styles.bigAppSub}>ALBUM MANAGER</Text>
            <View style={styles.accentBar} />
          </View>

          {/* Perforated divider */}
          <View style={styles.perforated}>
            <View style={styles.leftNotch} />
            <View style={styles.dashedLine} />
            <View style={styles.rightNotch} />
          </View>

          {/* Bottom section */}
          <View style={styles.bigTicketBottom}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>STUDENT</Text>
              <Text style={styles.infoValue}>RAHUL K.A</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>APP</Text>
              <Text style={styles.infoValue}>VAULT — ALBUM MANAGER</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>VERSION</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>BUILT WITH</Text>
              <Text style={styles.infoValue}>EXPO + REACT NATIVE</Text>
            </View>

            
            <Text style={styles.barcodeLabel}>■ VALID FOR ALL SESSIONS</Text>
          </View>
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>FEATURES</Text>
          {[
            ['V', 'CREATE ALBUMS', 'Group your photos into named albums with covers and descriptions'],
            ['A', 'PHOTO LIBRARY', 'Pick multiple photos from your device and add them to any album'],
            ['U', 'PERSISTENT DATA', 'All albums and photos saved locally with SQLite'],
            ['L', 'EXPORT TO GALLERY', 'Save any photo or album cover directly to your device gallery'],
            ['T', 'EDIT ANYTIME', 'Update album title, description, and cover at any time'],
          ].map(([icon, title, desc]) => (
            <View key={title} style={styles.featureCard}>
              <Text style={styles.featureIcon}>{icon}</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{title}</Text>
                <Text style={styles.featureDesc}>{desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BLACK },
  header: {
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 12,
  },
  backBtn: { paddingVertical: 6 },
  backBtnText: { color: ORANGE, fontWeight: '900', letterSpacing: 2, fontSize: 12 },

  content: { paddingHorizontal: 20, paddingTop: 8 },

  bigTicket: {
    backgroundColor: GRAY,
    borderRadius: 4, overflow: 'hidden',
    borderWidth: 1, borderColor: '#2A2A2A',
    marginBottom: 24,
  },
  bigTicketTop: {
    backgroundColor: '#111', padding: 28,
    alignItems: 'flex-start', minHeight: 200,
    justifyContent: 'flex-end',
  },
  cornerTag: {
    position: 'absolute', top: 16, left: 16,
    backgroundColor: ORANGE, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 2,
  },
  cornerTagText: { color: BLACK, fontSize: 9, fontWeight: '900', letterSpacing: 3 },
  bigAppName: {
    color: WHITE, fontSize: 64, fontWeight: '900',
    letterSpacing: -2, lineHeight: 60,
  },
  bigAppSub: { color: ORANGE, fontSize: 13, fontWeight: '700', letterSpacing: 6, marginTop: 4 },
  accentBar: {
    width: 60, height: 4, backgroundColor: ORANGE,
    borderRadius: 2, marginTop: 16,
  },

  perforated: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: BLACK,
  },
  leftNotch: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: BLACK, marginLeft: -8,
  },
  dashedLine: {
    flex: 1, height: 1, borderWidth: 1,
    borderColor: '#333', borderStyle: 'dashed', marginHorizontal: 4,
  },
  rightNotch: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: BLACK, marginRight: -8,
  },

  bigTicketBottom: { padding: 24 },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 10,
  },
  infoLabel: { color: MUTED, fontSize: 10, fontWeight: '700', letterSpacing: 3 },
  infoValue: { color: WHITE, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  divider: { height: 1, backgroundColor: '#2A2A2A' },

  barcode: {
    flexDirection: 'row', alignItems: 'flex-end',
    gap: 1.5, height: 30, marginTop: 20, marginBottom: 6,
  },
  bar: {},
  barcodeLabel: { color: MUTED, fontSize: 9, letterSpacing: 3, fontWeight: '700' },

  featuresSection: { gap: 2 },
  featuresTitle: {
    color: MUTED, fontSize: 10, fontWeight: '900',
    letterSpacing: 4, marginBottom: 12,
  },
  featureCard: {
    flexDirection: 'row', gap: 14,
    backgroundColor: GRAY, padding: 16, borderRadius: 4,
    marginBottom: 4, borderWidth: 1, borderColor: '#1E1E1E',
  },
  featureIcon: { fontSize: 20 },
  featureText: { flex: 1 },
  featureTitle: { color: WHITE, fontSize: 12, fontWeight: '900', letterSpacing: 2, marginBottom: 3 },
  featureDesc: { color: MUTED, fontSize: 12, lineHeight: 18 },
});
