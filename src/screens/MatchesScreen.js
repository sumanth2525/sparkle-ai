import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function MatchesScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'liked', 'super'

  const matches = [
    {
      id: '1',
      name: 'Sarah Johnson',
      age: 28,
      location: 'New York, USA',
      matchDate: '2 days ago',
      isSuperLike: false,
      lastMessage: 'Hey! How are you?',
      unreadCount: 2,
      photo: 'photo1',
    },
    {
      id: '2',
      name: 'Emily Chen',
      age: 26,
      location: 'San Francisco, USA',
      matchDate: '5 days ago',
      isSuperLike: true,
      lastMessage: 'Thanks for the super like! 😊',
      unreadCount: 0,
      photo: 'photo2',
    },
    {
      id: '3',
      name: 'Priya Sharma',
      age: 29,
      location: 'Mumbai, India',
      matchDate: '1 week ago',
      isSuperLike: false,
      lastMessage: 'Looking forward to chatting!',
      unreadCount: 0,
      photo: 'photo3',
    },
  ];

  const renderMatchCard = ({ item }) => (
    <TouchableOpacity
      style={styles.matchCard}
      onPress={() => navigation?.navigate('Chat', { matchId: item.id })}
      activeOpacity={0.7}
    >
      <View style={styles.matchCardContent}>
        <View style={styles.matchAvatarContainer}>
          <LinearGradient
            colors={['#FF6B35', '#F7931E']}
            style={styles.matchAvatar}
          >
            <Ionicons name="person" size={40} color="#FFFFFF" />
          </LinearGradient>
          {item.isSuperLike && (
            <View style={styles.superLikeBadge}>
              <Ionicons name="star" size={16} color="#FFFFFF" />
            </View>
          )}
          {item.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
        <View style={styles.matchInfo}>
          <View style={styles.matchHeader}>
            <Text style={styles.matchName}>{item.name}</Text>
            <Text style={styles.matchAge}>, {item.age}</Text>
            {item.isSuperLike && (
              <Ionicons name="star" size={16} color="#FFB84D" style={styles.superLikeIcon} />
            )}
          </View>
          <View style={styles.matchLocation}>
            <Ionicons name="location" size={14} color="#999999" />
            <Text style={styles.matchLocationText}>{item.location}</Text>
          </View>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage}
          </Text>
          <Text style={styles.matchDate}>{item.matchDate}</Text>
        </View>
        <TouchableOpacity style={styles.matchMenuButton}>
          <Ionicons name="ellipsis-vertical" size={20} color="#999999" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.tabActive]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>
            All Matches
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'liked' && styles.tabActive]}
          onPress={() => setActiveTab('liked')}
        >
          <Text style={[styles.tabText, activeTab === 'liked' && styles.tabTextActive]}>
            Liked You
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'super' && styles.tabActive]}
          onPress={() => setActiveTab('super')}
        >
          <Ionicons
            name="star"
            size={16}
            color={activeTab === 'super' ? '#FF6B35' : '#999999'}
            style={styles.tabIcon}
          />
          <Text style={[styles.tabText, activeTab === 'super' && styles.tabTextActive]}>
            Super Likes
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {matches.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={64} color="#CCCCCC" />
            <Text style={styles.emptyTitle}>No Matches Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start discovering profiles to find your perfect match!
            </Text>
            <TouchableOpacity
              style={styles.discoverButton}
              onPress={() => navigation?.navigate('Profiles')}
            >
              <LinearGradient
                colors={['#FF6B35', '#F7931E']}
                style={styles.discoverButtonGradient}
              >
                <Text style={styles.discoverButtonText}>Start Discovering</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={matches}
            renderItem={renderMatchCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 107, 53, 0.1)',
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  tabActive: {
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999999',
  },
  tabTextActive: {
    color: '#FF6B35',
  },
  tabIcon: {
    marginRight: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 20,
  },
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
  },
  matchCardContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  matchAvatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  matchAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  superLikeBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFB84D',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  matchInfo: {
    flex: 1,
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  matchName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  matchAge: {
    fontSize: 16,
    color: '#666666',
  },
  superLikeIcon: {
    marginLeft: 6,
  },
  matchLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  matchLocationText: {
    fontSize: 12,
    color: '#999999',
    marginLeft: 4,
  },
  lastMessage: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  matchDate: {
    fontSize: 12,
    color: '#999999',
  },
  matchMenuButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 32,
  },
  discoverButton: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  discoverButtonGradient: {
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  discoverButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

