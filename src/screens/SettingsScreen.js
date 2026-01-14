import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { authAPI } from '../services/api';

const { width } = Dimensions.get('window');

export default function SettingsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Mock user profile data - Replace with actual API call
  const [userProfile] = useState({
    name: 'Alexandra Smith',
    age: 28,
    location: 'New York, USA',
    profession: 'Software Engineer',
    bio: 'Passionate about technology, travel, and making meaningful connections. Love coffee, books, and weekend adventures.',
    verified: true,
    profileCompletion: 85,
    photos: 4,
    interests: ['Technology', 'Travel', 'Reading', 'Yoga', 'Cooking'],
    education: 'Masters in Computer Science',
    height: "5'7\"",
    religion: 'Christian',
    lookingFor: 'Marriage',
    memberSince: '2024',
  });

  const [stats] = useState({
    matches: 42,
    likes: 128,
    views: 356,
    superLikes: 8,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch actual profile data
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await authAPI.logout();
              navigation?.getParent()?.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              console.error('Logout error:', error);
              navigation?.getParent()?.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const StatCard = ({ icon, value, label, color }) => (
    <View style={styles.statCard}>
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const MenuItem = ({ icon, label, onPress, badge, rightIcon = 'chevron-forward' }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuItemLeft}>
        <View style={styles.menuIconContainer}>
          <Ionicons name={icon} size={22} color="#FF6B35" />
        </View>
        <Text style={styles.menuLabel}>{label}</Text>
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Ionicons name={rightIcon} size={20} color="#CCCCCC" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF6B35" />
        }
      >
        {/* Hero Profile Section */}
        <LinearGradient
          colors={['#FF6B35', '#F7931E', '#FFB84D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <View style={styles.heroContent}>
            {/* Profile Photo */}
            <TouchableOpacity style={styles.profilePhotoContainer} activeOpacity={0.8}>
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.1)']}
                style={styles.profilePhoto}
              >
                <Ionicons name="person" size={60} color="#FFFFFF" />
              </LinearGradient>
              <View style={styles.editPhotoButton}>
                <Ionicons name="camera" size={16} color="#FFFFFF" />
              </View>
              {userProfile.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={24} color="#4ECDC4" />
                </View>
              )}
            </TouchableOpacity>

            {/* Profile Info */}
            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.profileName}>{userProfile.name}</Text>
                <Text style={styles.profileAge}>, {userProfile.age}</Text>
              </View>
              <View style={styles.locationRow}>
                <Ionicons name="location" size={14} color="rgba(255, 255, 255, 0.9)" />
                <Text style={styles.profileLocation}>{userProfile.location}</Text>
              </View>
              <Text style={styles.profileProfession}>{userProfile.profession}</Text>
            </View>

            {/* Profile Completion */}
            <View style={styles.completionContainer}>
              <View style={styles.completionHeader}>
                <Text style={styles.completionLabel}>Profile Completion</Text>
                <Text style={styles.completionPercent}>{userProfile.profileCompletion}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${userProfile.profileCompletion}%` },
                  ]}
                />
              </View>
              <TouchableOpacity style={styles.completeButton}>
                <Text style={styles.completeButtonText}>Complete Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.statsSection}>
          <StatCard icon="heart" value={stats.matches} label="Matches" color="#FF6B35" />
          <StatCard icon="people" value={stats.likes} label="Likes" color="#F7931E" />
          <StatCard icon="eye" value={stats.views} label="Views" color="#FFB84D" />
          <StatCard icon="star" value={stats.superLikes} label="Super Likes" color="#4ECDC4" />
        </View>

        {/* Profile Details Card */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>About Me</Text>
              <TouchableOpacity>
                <Ionicons name="create-outline" size={20} color="#FF6B35" />
              </TouchableOpacity>
            </View>
            <Text style={styles.bioText}>{userProfile.bio}</Text>

            <View style={styles.detailsGrid}>
              <View style={styles.detailRow}>
                <Ionicons name="school-outline" size={18} color="#666666" />
                <Text style={styles.detailText}>{userProfile.education}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="resize-outline" size={18} color="#666666" />
                <Text style={styles.detailText}>{userProfile.height}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="heart-outline" size={18} color="#666666" />
                <Text style={styles.detailText}>{userProfile.religion}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="diamond-outline" size={18} color="#666666" />
                <Text style={styles.detailText}>{userProfile.lookingFor}</Text>
              </View>
            </View>

            {/* Interests */}
            <View style={styles.interestsSection}>
              <Text style={styles.interestsTitle}>Interests</Text>
              <View style={styles.interestsList}>
                {userProfile.interests.map((interest, index) => (
                  <View key={index} style={styles.interestTag}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Account Menu */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Account</Text>
            <MenuItem
              icon="person-outline"
              label="Edit Profile"
              onPress={() => {}}
            />
            <MenuItem
              icon="analytics-outline"
              label="Profile Insights"
              onPress={() => navigation?.getParent()?.navigate('ProfilesInsights')}
            />
            <MenuItem
              icon="lock-closed-outline"
              label="Privacy & Security"
              onPress={() => {}}
            />
            <MenuItem
              icon="notifications-outline"
              label="Notifications"
              onPress={() => {}}
              rightIcon={notifications ? 'toggle' : 'toggle-outline'}
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <View style={styles.switchItem}>
              <View style={styles.switchLeft}>
                <Ionicons name="notifications-outline" size={22} color="#FF6B35" />
                <Text style={styles.switchLabel}>Push Notifications</Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.switchItem}>
              <View style={styles.switchLeft}>
                <Ionicons name="moon-outline" size={22} color="#FF6B35" />
                <Text style={styles.switchLabel}>Dark Mode</Text>
              </View>
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Support & About */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Support</Text>
            <MenuItem icon="help-circle-outline" label="Help & Support" onPress={() => {}} />
            <MenuItem icon="information-circle-outline" label="About Sparkle.Ai" onPress={() => {}} />
            <MenuItem icon="document-text-outline" label="Terms & Privacy" onPress={() => {}} />
            <View style={styles.versionContainer}>
              <Text style={styles.versionText}>Version 1.0.0</Text>
              <Text style={styles.memberText}>Member since {userProfile.memberSince}</Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            <Text style={styles.logoutButtonText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  heroSection: {
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  heroContent: {
    alignItems: 'center',
  },
  profilePhotoContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  editPhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  verifiedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 2,
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  profileName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileAge: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  profileLocation: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginLeft: 4,
  },
  profileProfession: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  completionContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  completionLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  completionPercent: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
  },
  completeButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
  },
  completeButtonText: {
    color: '#FF6B35',
    fontSize: 14,
    fontWeight: '600',
  },
  statsSection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#666666',
    fontWeight: '500',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 16,
  },
  bioText: {
    fontSize: 15,
    color: '#666666',
    lineHeight: 22,
    marginBottom: 20,
  },
  detailsGrid: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#666666',
    flex: 1,
  },
  interestsSection: {
    marginTop: 8,
  },
  interestsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  interestsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestTag: {
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
  },
  interestText: {
    fontSize: 13,
    color: '#FF6B35',
    fontWeight: '500',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 107, 53, 0.05)',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '500',
    flex: 1,
  },
  badge: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  switchItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 107, 53, 0.05)',
  },
  switchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  switchLabel: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '500',
    marginLeft: 12,
  },
  versionContainer: {
    paddingTop: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 107, 53, 0.05)',
    marginTop: 8,
  },
  versionText: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 4,
  },
  memberText: {
    fontSize: 12,
    color: '#999999',
  },
  logoutSection: {
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
