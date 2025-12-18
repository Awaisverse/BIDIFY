import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Button, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import verificationService from '../services/verificationService';

const ProfileScreen = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadProfile();
      loadVerificationStatus();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    const result = await userService.getUserProfile(user.uid);
    if (result.success) {
      setProfile(result.data);
    }
    setLoading(false);
  };

  const loadVerificationStatus = async () => {
    if (!user) return;
    const result = await verificationService.getVerificationStatus(user.uid);
    if (result.success) {
      setVerificationStatus(result);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1976d2" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      
      <View style={styles.section}>
        <Text style={styles.label}>Email:</Text>
        <Text style={styles.value}>{user?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Display Name:</Text>
        <Text style={styles.value}>{user?.displayName || 'Not set'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>CNIC Verification:</Text>
        <Text style={[styles.value, verificationStatus?.cnicVerified ? styles.verified : styles.notVerified]}>
          {verificationStatus?.cnicVerified ? '✓ Verified' : '✗ Not Verified'}
        </Text>
      </View>

      <Button title="Sign Out" onPress={signOut} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: 'white',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#1976d2',
  },
  section: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  verified: {
    color: 'green',
  },
  notVerified: {
    color: 'orange',
  },
});

export default ProfileScreen;


