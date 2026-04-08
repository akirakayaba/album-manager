import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, Modal, TextInput, Alert, StatusBar,
  Dimensions, ScrollView, ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { useFocusEffect } from '@react-navigation/native';
import {
  getPhotosForAlbum, addPhotoToAlbum, removePhotoFromAlbum,
  updateAlbum, deleteAlbum
} from '../db/database';

const { width } = Dimensions.get('window');
const PHOTO_SIZE = (width - 48) / 3;

const ORANGE = '#FF4D00';
const BLACK = '#0A0A0A';
const WHITE = '#F5F0E8';
const GRAY = '#1A1A1A';
const MUTED = '#555';

export default function AlbumDetailScreen({ navigation, route }) {
  const { album: initialAlbum } = route.params;
  const [album, setAlbum] = useState(initialAlbum);
  const [photos, setPhotos] = useState([]);
  const [editModal, setEditModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [viewedPhoto, setViewedPhoto] = useState(null);
  const [editTitle, setEditTitle] = useState(album.title);
  const [editDesc, setEditDesc] = useState(album.description || '');
  const [editCover, setEditCover] = useState(album.cover_uri);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [])
  );

  const loadPhotos = async () => {
    const data = await getPhotosForAlbum(album.id);
    setPhotos(data);
  };

  const pickPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.9,
    });
    if (!result.canceled) {
      for (const asset of result.assets) {
        await addPhotoToAlbum(album.id, asset.uri);
      }
      loadPhotos();
    }
  };

  const handleRemovePhoto = (photo) => {
    Alert.alert('Remove Photo', 'Remove this photo from the album?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          await removePhotoFromAlbum(photo.id);
          setViewModal(false);
          loadPhotos();
        }
      }
    ]);
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) {
      Alert.alert('Missing Title', 'Album needs a title.');
      return;
    }
    setSaving(true);
    await updateAlbum(album.id, editTitle.trim(), editDesc.trim(), editCover);
    const updated = { ...album, title: editTitle.trim(), description: editDesc.trim(), cover_uri: editCover };
    setAlbum(updated);
    navigation.setParams({ album: updated });
    setSaving(false);
    setEditModal(false);
  };

  const pickEditCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      setEditCover(result.assets[0].uri);
    }
  };

  const exportCoverToGallery = async () => {
    if (!album.cover_uri) {
      Alert.alert('No Cover', 'Set a cover image first to export.');
      return;
    }
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Allow media access to save to gallery.');
      return;
    }
    try {
      setExporting(true);
      await MediaLibrary.saveToLibraryAsync(album.cover_uri);
      Alert.alert('Saved!', 'Album cover saved to your gallery.');
    } catch (e) {
      Alert.alert('Error', 'Could not save image.');
    } finally {
      setExporting(false);
    }
  };

  const savePhotoToGallery = async (photo) => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Allow media access to save photos.');
      return;
    }
    try {
      await MediaLibrary.saveToLibraryAsync(photo.uri);
      Alert.alert('Saved!', 'Photo saved to your gallery.');
    } catch (e) {
      Alert.alert('Error', 'Could not save photo.');
    }
  };

  const renderPhoto = ({ item }) => (
    <TouchableOpacity
      style={styles.photoThumb}
      onPress={() => { setViewedPhoto(item); setViewModal(true); }}
      activeOpacity={0.8}
    >
      <Image source={{ uri: item.uri }} style={styles.thumbImage} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BLACK} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}> BACK</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.editBtn} onPress={() => {
          setEditTitle(album.title);
          setEditDesc(album.description || '');
          setEditCover(album.cover_uri);
          setEditModal(true);
        }}>
          <Text style={styles.editBtnText}>EDIT</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Album Hero */}
        <View style={styles.hero}>
          {album.cover_uri ? (
            <Image source={{ uri: album.cover_uri }} style={styles.heroCover} />
          ) : (
            <View style={styles.heroNoCover}>
              <Text style={styles.heroNoCoverText}>NO COVER</Text>
            </View>
          )}
          <View style={styles.heroOverlay}>
            <View style={styles.heroTag}>
              <Text style={styles.heroTagText}>■ ALBUM</Text>
            </View>
            <View style={styles.heroInfo}>
              <Text style={styles.heroTitle}>{album.title.toUpperCase()}</Text>
              {album.description ? (
                <Text style={styles.heroDesc}>{album.description}</Text>
              ) : null}
              <Text style={styles.heroCount}>{photos.length} PHOTOS</Text>
            </View>
          </View>
        </View>

        {/* Actions row */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={pickPhotos}>
            <Text style={styles.actionBtnText}>+ ADD PHOTOS</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtnOutline, exporting && styles.disabled]}
            onPress={exportCoverToGallery}
            disabled={exporting}
          >
            {exporting
              ? <ActivityIndicator size="small" color={ORANGE} />
              : <Text style={styles.actionBtnOutlineText}>↓ SAVE COVER</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>PHOTOS</Text>
          <View style={styles.sectionLine} />
        </View>

        {/* Photo Grid */}
        {photos.length === 0 ? (
          <View style={styles.emptyPhotos}>
            <Text style={styles.emptyPhotosText}>NO PHOTOS YET</Text>
            <Text style={styles.emptyPhotosSubText}>Tap + ADD PHOTOS to get started</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {photos.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.photoThumb}
                onPress={() => { setViewedPhoto(item); setViewModal(true); }}
                activeOpacity={0.8}
              >
                <Image source={{ uri: item.uri }} style={styles.thumbImage} />
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Photo Viewer Modal */}
      <Modal
        visible={viewModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setViewModal(false)}
      >
        <View style={styles.viewerOverlay}>
          <TouchableOpacity style={styles.viewerClose} onPress={() => setViewModal(false)}>
            <Text style={styles.viewerCloseText}>✕</Text>
          </TouchableOpacity>
          {viewedPhoto && (
            <Image
              source={{ uri: viewedPhoto.uri }}
              style={styles.viewerImage}
              resizeMode="contain"
            />
          )}
          <View style={styles.viewerActions}>
            <TouchableOpacity
              style={styles.viewerBtn}
              onPress={() => viewedPhoto && savePhotoToGallery(viewedPhoto)}
            >
              <Text style={styles.viewerBtnText}>↓ SAVE TO GALLERY</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewerBtn, styles.viewerBtnDanger]}
              onPress={() => viewedPhoto && handleRemovePhoto(viewedPhoto)}
            >
              <Text style={styles.viewerBtnDangerText}>REMOVE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal
        visible={editModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>EDIT — {album.title.toUpperCase()}</Text>

            <TouchableOpacity style={styles.coverPicker} onPress={pickEditCover}>
              {editCover ? (
                <Image source={{ uri: editCover }} style={styles.coverPreview} />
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
              value={editTitle}
              onChangeText={setEditTitle}
              maxLength={40}
            />
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="DESCRIPTION"
              placeholderTextColor={MUTED}
              value={editDesc}
              onChangeText={setEditDesc}
              multiline
              numberOfLines={3}
              maxLength={120}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditModal(false)}
              >
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.createBtn, saving && styles.disabled]}
                onPress={handleSaveEdit}
                disabled={saving}
              >
                {saving
                  ? <ActivityIndicator size="small" color={BLACK} />
                  : <Text style={styles.createBtnText}>SAVE</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BLACK },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 12,
  },
  backBtn: { paddingVertical: 6 },
  backBtnText: { color: ORANGE, fontWeight: '900', letterSpacing: 2, fontSize: 12 },
  editBtn: {
    borderWidth: 1, borderColor: ORANGE,
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 2,
  },
  editBtnText: { color: ORANGE, fontWeight: '900', letterSpacing: 3, fontSize: 11 },

  hero: { position: 'relative', height: 280 },
  heroCover: { width: '100%', height: '100%' },
  heroNoCover: {
    flex: 1, backgroundColor: '#111',
    alignItems: 'center', justifyContent: 'center',
    height: 280,
  },
  heroNoCoverText: { color: '#2A2A2A', fontSize: 36, fontWeight: '900', letterSpacing: 8 },
  heroOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    background: 'transparent',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  heroTag: {
    backgroundColor: ORANGE, alignSelf: 'flex-start',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 2, marginBottom: 8,
  },
  heroTagText: { color: BLACK, fontSize: 9, fontWeight: '900', letterSpacing: 3 },
  heroTitle: { color: WHITE, fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  heroDesc: { color: '#AAA', fontSize: 12, lineHeight: 18, marginTop: 4 },
  heroCount: { color: ORANGE, fontSize: 10, fontWeight: '700', letterSpacing: 3, marginTop: 6 },

  actions: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 16, paddingVertical: 16,
  },
  actionBtn: {
    flex: 1, backgroundColor: ORANGE,
    paddingVertical: 12, borderRadius: 2, alignItems: 'center',
  },
  actionBtnText: { color: BLACK, fontWeight: '900', letterSpacing: 2, fontSize: 11 },
  actionBtnOutline: {
    flex: 1, borderWidth: 1, borderColor: ORANGE,
    paddingVertical: 12, borderRadius: 2, alignItems: 'center',
  },
  actionBtnOutlineText: { color: ORANGE, fontWeight: '900', letterSpacing: 2, fontSize: 11 },
  disabled: { opacity: 0.5 },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, marginBottom: 12, gap: 12,
  },
  sectionTitle: { color: MUTED, fontSize: 10, fontWeight: '900', letterSpacing: 4 },
  sectionLine: { flex: 1, height: 1, backgroundColor: '#222' },

  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 16, gap: 4,
  },
  photoThumb: {
    width: PHOTO_SIZE, height: PHOTO_SIZE,
    backgroundColor: GRAY, borderRadius: 2, overflow: 'hidden',
  },
  thumbImage: { width: '100%', height: '100%' },

  emptyPhotos: {
    alignItems: 'center', justifyContent: 'center',
    paddingVertical: 60, gap: 8,
  },
  emptyPhotosText: { color: '#222', fontSize: 24, fontWeight: '900', letterSpacing: 4 },
  emptyPhotosSubText: { color: MUTED, fontSize: 12, letterSpacing: 1 },

  // Viewer
  viewerOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.97)',
    justifyContent: 'center', alignItems: 'center',
  },
  viewerClose: {
    position: 'absolute', top: 56, right: 20,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center',
    zIndex: 10,
  },
  viewerCloseText: { color: WHITE, fontSize: 16, fontWeight: '700' },
  viewerImage: { width: width, height: width * 1.2 },
  viewerActions: {
    position: 'absolute', bottom: 48,
    flexDirection: 'row', gap: 10, paddingHorizontal: 20,
  },
  viewerBtn: {
    flex: 1, backgroundColor: ORANGE,
    paddingVertical: 14, borderRadius: 2, alignItems: 'center',
  },
  viewerBtnText: { color: BLACK, fontWeight: '900', letterSpacing: 2, fontSize: 11 },
  viewerBtnDanger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#FF3B30' },
  viewerBtnDangerText: { color: '#FF3B30', fontWeight: '900', letterSpacing: 2, fontSize: 11 },

  // Edit Modal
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
    color: WHITE, fontSize: 18, fontWeight: '900',
    letterSpacing: 2, marginBottom: 20,
  },
  coverPicker: { marginBottom: 16, position: 'relative' },
  coverPreview: { width: '100%', height: 140, borderRadius: 4 },
  coverPlaceholder: {
    width: '100%', height: 140, borderRadius: 4,
    backgroundColor: '#111', borderWidth: 1,
    borderColor: '#333', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center',
  },
  coverPlaceholderText: { color: MUTED, fontSize: 12, letterSpacing: 3, fontWeight: '700' },
  coverBadge: {
    position: 'absolute', bottom: 8, left: 8,
    backgroundColor: ORANGE, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 2,
  },
  coverBadgeText: { color: BLACK, fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  input: {
    backgroundColor: '#111', color: WHITE,
    borderWidth: 1, borderColor: '#2A2A2A',
    borderRadius: 2, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 13, fontWeight: '700', letterSpacing: 2, marginBottom: 12,
  },
  inputMulti: { height: 80, textAlignVertical: 'top' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1, paddingVertical: 14,
    borderWidth: 1, borderColor: '#333', borderRadius: 2, alignItems: 'center',
  },
  cancelBtnText: { color: MUTED, fontWeight: '900', letterSpacing: 3, fontSize: 12 },
  createBtn: {
    flex: 1, paddingVertical: 14,
    backgroundColor: ORANGE, borderRadius: 2, alignItems: 'center',
  },
  createBtnText: { color: BLACK, fontWeight: '900', letterSpacing: 3, fontSize: 12 },
});
