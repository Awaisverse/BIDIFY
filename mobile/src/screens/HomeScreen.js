import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { useAuth } from '../context/AuthContext';

const HomeScreen = ({ navigation }) => {
  const { user, signOut, isAuthenticated } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to BIDIFY</Text>
      <Text style={styles.subtitle}>Celebrate, Bid, Own Unique</Text>
      
      {isAuthenticated ? (
        <View>
          <Text>Welcome, {user?.displayName || user?.email}!</Text>
          <Button title="Sign Out" onPress={signOut} />
          <Button title="View Auctions" onPress={() => navigation.navigate('Auctions')} />
          <Button title="Profile" onPress={() => navigation.navigate('Profile')} />
        </View>
      ) : (
        <View>
          <Button title="Login" onPress={() => navigation.navigate('Login')} />
          <Button title="Sign Up" onPress={() => navigation.navigate('Signup')} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
  },
});

export default HomeScreen;


