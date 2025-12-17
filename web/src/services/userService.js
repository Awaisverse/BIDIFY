// User service - abstracts Firestore user operations
// Low coupling: Components use this service, not Firestore directly

import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  Timestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';

class UserService {
  // Get user profile
  async getUserProfile(userId) {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { success: true, data: { id: userDoc.id, ...userDoc.data() } };
      }
      return { success: false, error: 'User not found' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Create or update user profile
  async saveUserProfile(userId, userData) {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        ...userData,
        updatedAt: new Date(),
      }, { merge: true });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Upload profile image
  async uploadProfileImage(userId, file) {
    try {
      const imageRef = ref(storage, `users/${userId}/profile/${file.name}`);
      await uploadBytes(imageRef, file);
      const downloadURL = await getDownloadURL(imageRef);
      return { success: true, url: downloadURL };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Check if CNIC is already verified
  async checkCNICVerified(cnic) {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('cnic', '==', cnic), where('cnicVerified', '==', true));
      const querySnapshot = await getDocs(q);
      return { success: true, exists: !querySnapshot.empty };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new UserService();

