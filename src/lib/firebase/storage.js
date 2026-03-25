// src/lib/firebase/storage.js
// Firebase Storage helper functions for image uploads

import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './config';

/**
 * Upload a file to Firebase Storage and return its public download URL.
 * @param {File} file - The file object to upload.
 * @param {string} path - Storage path, e.g. 'barbers/uid.jpg' or 'services/abc.png'
 * @returns {Promise<string>} - The public download URL of the uploaded file.
 */
export async function uploadImage(file, path) {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
}

/**
 * Delete a file from Firebase Storage using its full storage path.
 * @param {string} path - Storage path of the file to delete.
 */
export async function deleteImage(path) {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error) {
    // Ignore "file not found" errors (e.g. if it was already removed)
    if (error.code !== 'storage/object-not-found') throw error;
  }
}

/**
 * A convenience function used when uploading barber photos.
 * Saves to: barbers/{barberId}/{filename}
 */
export async function uploadBarberPhoto(barberId, file) {
  const ext = file.name.split('.').pop();
  const path = `barbers/${barberId}/profile.${ext}`;
  return uploadImage(file, path);
}

/**
 * A convenience function used when uploading service/catalog photos.
 * Saves to: services/{serviceId}/{filename}
 */
export async function uploadServicePhoto(serviceId, file) {
  const ext = file.name.split('.').pop();
  const path = `services/${serviceId}/${Date.now()}.${ext}`;
  return uploadImage(file, path);
}

/**
 * A convenience function for hairstyle / lookbook catalog photos.
 * Saves to: hairstyles/{timestamp}_{filename}
 */
export async function uploadHairstylePhoto(file) {
  const ext = file.name.split('.').pop();
  const path = `hairstyles/${Date.now()}.${ext}`;
  return uploadImage(file, path);
}
