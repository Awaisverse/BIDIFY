import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Button, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import auctionService from '../services/auctionService';
import bidService from '../services/bidService';

const AuctionDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { auctionId } = route.params;
  const { user } = useAuth();
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuction = auctionService.subscribeToAuction(auctionId, (updatedAuction) => {
      setAuction(updatedAuction);
      setLoading(false);
    });

    const unsubscribeBids = bidService.subscribeToAuctionBids(auctionId, (updatedBids) => {
      setBids(updatedBids);
    });

    return () => {
      unsubscribeAuction();
      unsubscribeBids();
    };
  }, [auctionId]);

  const handlePlaceBid = async () => {
    if (!user) {
      Alert.alert('Error', 'Please login to place a bid');
      return;
    }

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= auction.currentPrice) {
      Alert.alert('Error', 'Bid must be higher than current price');
      return;
    }

    const result = await bidService.placeBid(auctionId, user.uid, amount);
    if (result.success) {
      setBidAmount('');
      Alert.alert('Success', 'Bid placed successfully!');
    } else {
      Alert.alert('Error', result.error);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
    }).format(price);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1976d2" />
      </View>
    );
  }

  if (!auction) {
    return (
      <View style={styles.center}>
        <Text>Auction not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{auction.title}</Text>
      <Text style={styles.description}>{auction.description}</Text>
      
      <View style={styles.priceContainer}>
        <Text style={styles.priceLabel}>Current Price</Text>
        <Text style={styles.price}>{formatPrice(auction.currentPrice || auction.startingPrice)}</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.info}>Type: {auction.type}</Text>
        <Text style={styles.info}>Category: {auction.category}</Text>
        <Text style={styles.info}>Starting Price: {formatPrice(auction.startingPrice)}</Text>
      </View>

      <View style={styles.bidSection}>
        <Text style={styles.sectionTitle}>Place a Bid</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter bid amount"
          value={bidAmount}
          onChangeText={setBidAmount}
          keyboardType="numeric"
        />
        <Button title="Place Bid" onPress={handlePlaceBid} />
      </View>

      <View style={styles.bidsSection}>
        <Text style={styles.sectionTitle}>Recent Bids</Text>
        {bids.length === 0 ? (
          <Text>No bids yet</Text>
        ) : (
          bids.map((bid) => (
            <View key={bid.id} style={styles.bidItem}>
              <Text style={styles.bidAmount}>{formatPrice(bid.amount)}</Text>
              <Text style={styles.bidTime}>
                {bid.timestamp?.toDate?.().toLocaleString() || 'N/A'}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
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
    marginBottom: 8,
    color: '#1976d2',
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  priceContainer: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  infoContainer: {
    marginBottom: 16,
  },
  info: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  bidSection: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 12,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  bidsSection: {
    marginBottom: 16,
  },
  bidItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    marginBottom: 8,
  },
  bidAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  bidTime: {
    fontSize: 12,
    color: '#666',
  },
});

export default AuctionDetailScreen;


