import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, Modal, TextInput, Alert, StatusBar,
  KeyboardAvoidingView, Platform, ScrollView, Dimensions
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import { getAllAlbums, createAlbum, deleteAlbum } from '../db/database';

const { width } = Dimensions.get('window');

const ORANGE = '#FF4D00';
const BLACK = '#0A0A0A';
const WHITE = '#F5F0E8';
const GRAY = '#1A1A1A';
const MUTED = '#555';

export default function HomeScreen({ navigation }) {
  const [albums, setAlbums] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUri, setCoverUri] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadAlbums();
    }, [])
  );

  const loadAlbums = async () => {
    const data = await getAllAlbums();
    setAlbums(data);
  };

  const pickCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Every album needs a name.');
      return;
    }
    await createAlbum(title.trim(), description.trim(), coverUri);
    setTitle('');
    setDescription('');
    setCoverUri(null);
    setModalVisible(false);
    loadAlbums();
  };

  const handleDelete = (album) => {
    Alert.alert(
      `Delete "${album.title}"?`,
      'This will permanently remove the album and all its photos.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await deleteAlbum(album.id);
            loadAlbums();
          }
        }
      ]
    );
  };

  const renderAlbum = ({ item, index }) => (
    <TouchableOpacity
      style={styles.ticketCard}
      onPress={() => navigation.navigate('AlbumDetail', { album: item })}
      onLongPress={() => handleDelete(item)}
      activeOpacity={0.85}
    >
      {/* Top half - cover image */}
      <View style={styles.ticketTop}>
        {item.cover_uri ? (
          <Image source={{ uri: item.cover_uri }} style={styles.coverImage} />
        ) : (
          <View style={styles.noCover}>
            <Text style={styles.noCoverText}>NO{'\n'}COVER</Text>
          </View>
        )}
        {/* Overlay strip */}
        <View style={styles.ticketOverlay}>
          <Text style={styles.ticketIndex}>{String(index + 1).padStart(4, '0')}</Text>
        </View>
        {/* Orange accent dot */}
        <View style={styles.accentDot} />
      </View>

      {/* Perforated divider */}
      <View style={styles.perforated}>
        <View style={styles.leftNotch} />
        <View style={styles.dashedLine} />
        <View style={styles.rightNotch} />
      </View>

      {/* Bottom half - info */}
      <View style={styles.ticketBottom}>
        <Text style={styles.albumTitle} numberOfLines={1}>{item.title.toUpperCase()}</Text>
        {item.description ? (
          <Text style={styles.albumDesc} numberOfLines={2}>{item.description}</Text>
        ) : null}
        <View style={styles.ticketMeta}>
          <Text style={styles.metaText}>■ TICKET</Text>
          <Text style={styles.photoCount}>{item.photo_count} PHOTOS</Text>
        </View>      
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BLACK} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSub}>YOUR COLLECTION</Text>
          <Text style={styles.headerTitle}>VAULT</Text>
        </View>
        <View style={styles.headerBtns}>
          <TouchableOpacity style={styles.aboutBtn} onPress={() => navigation.navigate('About')}>
            <Text style={styles.aboutBtnText}>INFO</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.addBtnText}>+ NEW</Text>
          </TouchableOpacity>
        </View>
      </View>

      {albums.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>NO ALBUMS</Text>
          <Text style={styles.emptyText}>Tap + NEW to create your first album</Text>
        </View>
      ) : (
        <FlatList
          data={albums}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderAlbum}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Create Album Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>NEW ALBUM</Text>

            <TouchableOpacity style={styles.coverPicker} onPress={pickCover}>
              {coverUri ? (
                <Image source={{ uri: coverUri }} style={styles.coverPreview} />
              ) : (
                <View style={styles.coverPlaceholder}>
                  <Text style={styles.coverPlaceholderText}>TAP TO SET COVER</Text>
                </View>
              )}
              <View style={styles.coverBadge}>
                <Text style={styles.coverBadgeText}>COVER</Text>
              </View>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="ALBUM TITLE"
              placeholderTextColor={MUTED}
              value={title}
              onChangeText={setTitle}
              maxLength={40}
            />
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="DESCRIPTION (OPTIONAL)"
              placeholderTextColor={MUTED}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              maxLength={120}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setTitle(''); setDescription(''); setCoverUri(null);
                  setModalVisible(false);
                }}
              >
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
                <Text style={styles.createBtnText}>CREATE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BLACK },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20,
    borderBottomWidth: 1, borderBottomColor: '#222',
  },
  headerSub: { color: ORANGE, fontSize: 10, letterSpacing: 4, fontWeight: '700' },
  headerTitle: {
    color: WHITE, fontSize: 42, fontWeight: '900',
    letterSpacing: -1, lineHeight: 44,
  },
  headerBtns: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  aboutBtn: {
    borderWidth: 1, borderColor: '#333',
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: 2,
  },
  aboutBtnText: { color: MUTED, fontWeight: '900', fontSize: 11, letterSpacing: 2 },
  addBtn: {
    backgroundColor: ORANGE, paddingHorizontal: 16,
    paddingVertical: 10, borderRadius: 2,
  },
  addBtnText: { color: BLACK, fontWeight: '900', fontSize: 12, letterSpacing: 2 },

  list: { padding: 16, gap: 16, paddingBottom: 40 },

  ticketCard: {
    backgroundColor: GRAY,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  ticketTop: { height: 200, position: 'relative' },
  coverImage: { width: '100%', height: '100%' },
  noCover: {
    flex: 1, backgroundColor: '#111',
    alignItems: 'center', justifyContent: 'center',
  },
  noCoverText: {
    color: '#333', fontSize: 32, fontWeight: '900',
    letterSpacing: 8, textAlign: 'center',
  },
  ticketOverlay: {
    position: 'absolute', bottom: 0, left: 0,
    backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 4,
  },
  ticketIndex: { color: ORANGE, fontSize: 10, fontWeight: '900', letterSpacing: 3 },
  accentDot: {
    position: 'absolute', top: 12, right: 12,
    width: 16, height: 16, borderRadius: 8, backgroundColor: ORANGE,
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
    borderColor: '#333', borderStyle: 'dashed',
    marginHorizontal: 4,
  },
  rightNotch: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: BLACK, marginRight: -8,
  },

  ticketBottom: { padding: 16 },
  albumTitle: {
    color: WHITE, fontSize: 22, fontWeight: '900',
    letterSpacing: 1, marginBottom: 4,
  },
  albumDesc: { color: '#888', fontSize: 12, lineHeight: 18, marginBottom: 12 },
  ticketMeta: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  metaText: { color: ORANGE, fontSize: 10, fontWeight: '700', letterSpacing: 3 },
  photoCount: { color: MUTED, fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  barcode: { flexDirection: 'row', alignItems: 'flex-end', gap: 1.5, height: 20 },
  bar: { backgroundColor: WHITE },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyTitle: { color: '#222', fontSize: 48, fontWeight: '900', letterSpacing: 4 },
  emptyText: { color: MUTED, fontSize: 13, letterSpacing: 1 },

  // Modal
  modalOverlay: {
    flex: 1, justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.85)',
  },
  modalSheet: {
    backgroundColor: GRAY,
    borderTopLeftRadius: 16, borderTopRightRadius: 16,
    padding: 24, paddingBottom: 40,
  },
  modalHandle: {
    width: 40, height: 4, backgroundColor: '#444',
    borderRadius: 2, alignSelf: 'center', marginBottom: 20,
  },
  modalTitle: {
    color: WHITE, fontSize: 24, fontWeight: '900',
    letterSpacing: 4, marginBottom: 20,
  },

  coverPicker: { marginBottom: 16, position: 'relative' },
  coverPreview: { width: '100%', height: 160, borderRadius: 4 },
  coverPlaceholder: {
    width: '100%', height: 160, borderRadius: 4,
    backgroundColor: '#111', borderWidth: 1,
    borderColor: '#333', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center',
  },
  coverPlaceholderText: { color: MUTED, fontSize: 12, letterSpacing: 3, fontWeight: '700' },
  coverBadge: {
    position: 'absolute', bottom: 8, left: 8,
    backgroundColor: ORANGE, paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 2,
  },
  coverBadgeText: { color: BLACK, fontSize: 9, fontWeight: '900', letterSpacing: 2 },

  input: {
    backgroundColor: '#111', color: WHITE,
    borderWidth: 1, borderColor: '#2A2A2A',
    borderRadius: 2, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 13, fontWeight: '700', letterSpacing: 2,
    marginBottom: 12,
  },
  inputMulti: { height: 80, textAlignVertical: 'top' },

  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1, paddingVertical: 14,
    borderWidth: 1, borderColor: '#333', borderRadius: 2,
    alignItems: 'center',
  },
  cancelBtnText: { color: MUTED, fontWeight: '900', letterSpacing: 3, fontSize: 12 },
  createBtn: {
    flex: 1, paddingVertical: 14,
    backgroundColor: ORANGE, borderRadius: 2,
    alignItems: 'center',
  },
  createBtnText: { color: BLACK, fontWeight: '900', letterSpacing: 3, fontSize: 12 },
});
