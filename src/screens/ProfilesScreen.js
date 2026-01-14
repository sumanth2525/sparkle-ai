import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  FlatList,
  Modal,
  TextInput,
  Animated,
  PanResponder,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { cacheStorage } from '../services/storage';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width - 40;
const SWIPE_THRESHOLD = width * 0.2; // Reduced from 0.25 for easier swiping
const SWIPE_VELOCITY_THRESHOLD = 0.5; // Velocity threshold for quick swipes

export default function ProfilesScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({
    ageMin: '',
    ageMax: '',
    location: '',
    religion: '',
    lookingFor: '',
  });
  
  // Insights state
  const [insights, setInsights] = useState({
    totalSwipes: 0,
    likes: 0,
    passes: 0,
    superLikes: 0,
    viewedProfiles: 0,
  });

  // Animation values for swipe
  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ['-8deg', '0deg', '8deg'],
    extrapolate: 'clamp',
  });

  const scale = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: [0.95, 1, 0.95],
    extrapolate: 'clamp',
  });

  // Load insights on mount
  useEffect(() => {
    loadInsights();
  }, []);

  // Reset position when index changes
  useEffect(() => {
    position.setValue({ x: 0, y: 0 });
    // Track profile view
    if (profiles[currentIndex]) {
      updateInsights('view');
    }
  }, [currentIndex]);

  // Load insights from storage - Start fresh at zero
  const loadInsights = async () => {
    try {
      // Always start with zero values so user can see the app working
      // This resets insights each time the screen loads for testing
      const defaultInsights = {
        totalSwipes: 0,
        likes: 0,
        passes: 0,
        superLikes: 0,
        viewedProfiles: 0,
      };
      setInsights(defaultInsights);
      await cacheStorage.setInsights(defaultInsights);
    } catch (error) {
      console.error('Error loading insights:', error);
    }
  };

  // Update insights when user swipes
  const updateInsights = async (action) => {
    try {
      setInsights(prevInsights => {
        const updated = { ...prevInsights };
        
        switch (action) {
          case 'like':
            updated.totalSwipes += 1;
            updated.likes += 1;
            break;
          case 'pass':
            updated.totalSwipes += 1;
            updated.passes += 1;
            break;
          case 'superLike':
            updated.totalSwipes += 1;
            updated.superLikes += 1;
            updated.likes += 1; // Super like also counts as a like
            break;
          case 'view':
            updated.viewedProfiles += 1;
            break;
        }
        
        // Save to storage
        cacheStorage.setInsights(updated).catch(err => 
          console.error('Error saving insights:', err)
        );
        
        return updated;
      });
    } catch (error) {
      console.error('Error updating insights:', error);
    }
  };

  // Pan responder for swipe gestures - Improved for better responsiveness
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        // Always be ready to capture gestures
        return true;
      },
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Prioritize horizontal movement over vertical
        const isHorizontal = Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
        const hasEnoughMovement = Math.abs(gestureState.dx) > 5;
        return isHorizontal && hasEnoughMovement;
      },
      onPanResponderGrant: () => {
        // Stop any ongoing animations
        position.stopAnimation();
      },
      onPanResponderMove: (evt, gestureState) => {
        // Smoothly follow finger movement - allow both directions
        const newX = gestureState.dx;
        const newY = gestureState.dy * 0.3; // Reduce vertical movement
        
        // Allow movement in both directions
        position.setValue({ 
          x: newX, 
          y: newY
        });
      },
      onPanResponderRelease: (evt, gestureState) => {
        const { dx, vx } = gestureState;
        const absDx = Math.abs(dx);
        const absVx = Math.abs(vx);
        
        // Check if swipe is significant enough (distance or velocity)
        const isSwipe = absDx > SWIPE_THRESHOLD || absVx > SWIPE_VELOCITY_THRESHOLD;
        
        if (isSwipe) {
          // Swipe left (pass) - dx is negative
          if (dx < 0 && currentIndex < profiles.length - 1) {
            // Track pass action
            updateInsights('pass');
            Animated.spring(position, {
              toValue: { x: -width * 1.5, y: 0 },
              velocity: vx || -0.5,
              tension: 65,
              friction: 8,
              useNativeDriver: true,
            }).start(() => {
              setCurrentIndex(currentIndex + 1);
              position.setValue({ x: 0, y: 0 });
            });
          }
          // Swipe right (like) - dx is positive
          else if (dx > 0 && currentIndex < profiles.length - 1) {
            // Track like action
            updateInsights('like');
            Animated.spring(position, {
              toValue: { x: width * 1.5, y: 0 },
              velocity: vx || 0.5,
              tension: 65,
              friction: 8,
              useNativeDriver: true,
            }).start(() => {
              setCurrentIndex(currentIndex + 1);
              position.setValue({ x: 0, y: 0 });
            });
          } else {
            // At boundaries - bounce back with visual feedback
            Animated.spring(position, {
              toValue: { x: 0, y: 0 },
              tension: 50,
              friction: 7,
              useNativeDriver: true,
            }).start();
          }
        } else {
          // Small swipe - spring back smoothly
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        // Reset if gesture is cancelled
        Animated.spring(position, {
          toValue: { x: 0, y: 0 },
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  const profiles = [
    {
      id: '1',
      name: 'Sarah Johnson',
      age: 28,
      location: 'New York, USA',
      profession: 'Software Engineer',
      bio: 'Love traveling, reading, and exploring new places. Looking for someone to share adventures with.',
      photos: ['photo1', 'photo2'],
      interests: ['Travel', 'Reading', 'Yoga', 'Cooking'],
      education: 'Masters in Computer Science',
      height: "5'6\"",
      religion: 'Christian',
      lookingFor: 'Marriage',
      verified: true,
    },
    {
      id: '2',
      name: 'Emily Chen',
      age: 26,
      location: 'San Francisco, USA',
      profession: 'Marketing Manager',
      bio: 'Passionate about art, music, and good food. Seeking a meaningful connection.',
      photos: ['photo1', 'photo2'],
      interests: ['Art', 'Music', 'Food', 'Photography'],
      education: 'MBA',
      height: "5'4\"",
      religion: 'Buddhist',
      lookingFor: 'Serious Relationship',
      verified: true,
    },
    {
      id: '3',
      name: 'Priya Sharma',
      age: 29,
      location: 'Mumbai, India',
      profession: 'Doctor',
      bio: 'Dedicated to helping others. Love family time and traditional values.',
      photos: ['photo1', 'photo2'],
      interests: ['Medicine', 'Family', 'Dancing', 'Movies'],
      education: 'MBBS, MD',
      height: "5'5\"",
      religion: 'Hindu',
      lookingFor: 'Marriage',
      verified: true,
    },
    {
      id: '4',
      name: 'Jessica Martinez',
      age: 27,
      location: 'Los Angeles, USA',
      profession: 'Graphic Designer',
      bio: 'Creative soul who loves design, coffee, and weekend adventures. Looking for someone who shares my passion for life.',
      photos: ['photo1', 'photo2'],
      interests: ['Design', 'Coffee', 'Hiking', 'Photography'],
      education: 'BFA in Graphic Design',
      height: "5'7\"",
      religion: 'Catholic',
      lookingFor: 'Serious Relationship',
      verified: false,
    },
    {
      id: '5',
      name: 'Aisha Khan',
      age: 30,
      location: 'London, UK',
      profession: 'Lawyer',
      bio: 'Passionate about justice and equality. Love reading, traveling, and trying new cuisines.',
      photos: ['photo1', 'photo2'],
      interests: ['Law', 'Reading', 'Travel', 'Food'],
      education: 'LLB, LLM',
      height: "5'5\"",
      religion: 'Muslim',
      lookingFor: 'Marriage',
      verified: true,
    },
    {
      id: '6',
      name: 'Sophie Anderson',
      age: 25,
      location: 'Sydney, Australia',
      profession: 'Teacher',
      bio: 'Dedicated educator who loves children and making a difference. Enjoy outdoor activities and music.',
      photos: ['photo1', 'photo2'],
      interests: ['Education', 'Music', 'Outdoor', 'Reading'],
      education: 'B.Ed, M.Ed',
      height: "5'4\"",
      religion: 'Christian',
      lookingFor: 'Serious Relationship',
      verified: false,
    },
    {
      id: '7',
      name: 'Meera Patel',
      age: 31,
      location: 'Delhi, India',
      profession: 'Engineer',
      bio: 'Tech enthusiast who loves coding and innovation. Looking for someone who shares my intellectual curiosity.',
      photos: ['photo1', 'photo2'],
      interests: ['Technology', 'Coding', 'Reading', 'Movies'],
      education: 'B.Tech, M.Tech',
      height: "5'6\"",
      religion: 'Hindu',
      lookingFor: 'Marriage',
      verified: true,
    },
    {
      id: '8',
      name: 'Isabella Rodriguez',
      age: 28,
      location: 'Barcelona, Spain',
      profession: 'Chef',
      bio: 'Culinary artist passionate about food and culture. Love cooking, traveling, and sharing meals with loved ones.',
      photos: ['photo1', 'photo2'],
      interests: ['Cooking', 'Travel', 'Culture', 'Wine'],
      education: 'Culinary Arts Degree',
      height: "5'5\"",
      religion: 'Catholic',
      lookingFor: 'Serious Relationship',
      verified: true,
    },
    {
      id: '9',
      name: 'Yuki Tanaka',
      age: 26,
      location: 'Tokyo, Japan',
      profession: 'Architect',
      bio: 'Designing spaces that inspire. Love art, architecture, and exploring new cities.',
      photos: ['photo1', 'photo2'],
      interests: ['Architecture', 'Art', 'Travel', 'Design'],
      education: 'M.Arch',
      height: "5'3\"",
      religion: 'Buddhist',
      lookingFor: 'Marriage',
      verified: false,
    },
    {
      id: '10',
      name: 'Rachel Green',
      age: 29,
      location: 'Toronto, Canada',
      profession: 'Psychologist',
      bio: 'Helping people understand themselves better. Love psychology, yoga, and mindfulness practices.',
      photos: ['photo1', 'photo2'],
      interests: ['Psychology', 'Yoga', 'Mindfulness', 'Reading'],
      education: 'Ph.D in Psychology',
      height: "5'6\"",
      religion: 'Jewish',
      lookingFor: 'Serious Relationship',
      verified: true,
    },
  ];

  const renderProfileCard = () => {
    const currentProfile = profiles[currentIndex];
    if (!currentProfile) return null;

    const cardStyle = {
      transform: [
        { translateX: position.x },
        { translateY: position.y },
        { rotate: rotate },
        { scale: scale },
      ],
      opacity: position.x.interpolate({
        inputRange: [-width / 2, 0, width / 2],
        outputRange: [0.3, 1, 0.3],
        extrapolate: 'clamp',
      }),
    };

    // Swipe direction indicators
    const likeOpacity = position.x.interpolate({
      inputRange: [0, SWIPE_THRESHOLD],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });

    const passOpacity = position.x.interpolate({
      inputRange: [-SWIPE_THRESHOLD, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <View style={styles.cardWrapper}>
        {/* Swipe Indicators */}
        <Animated.View
          style={[
            styles.swipeIndicator,
            styles.likeIndicator,
            { opacity: likeOpacity },
          ]}
          pointerEvents="none"
        >
          <View style={styles.indicatorBadge}>
            <Ionicons name="heart" size={40} color="#4CAF50" />
            <Text style={styles.indicatorText}>LIKE</Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.swipeIndicator,
            styles.passIndicator,
            { opacity: passOpacity },
          ]}
          pointerEvents="none"
        >
          <View style={styles.indicatorBadge}>
            <Ionicons name="close" size={40} color="#FF6B6B" />
            <Text style={styles.indicatorText}>PASS</Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[styles.cardContainer, cardStyle]}
          {...panResponder.panHandlers}
          collapsable={false}
        >
          <LinearGradient
            colors={['#FFFFFF', '#FFF8F5']}
            style={styles.profileCard}
            pointerEvents="box-none"
          >
          {/* Profile Image Placeholder */}
          <View style={styles.profileImageContainer}>
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.profileImagePlaceholder}
            >
              <Ionicons name="person" size={Math.min(width * 0.2, 64)} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.onlineIndicator} />
          </View>

          {/* Profile Info */}
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.profileName}>{currentProfile.name}</Text>
              <Text style={styles.profileAge}>, {currentProfile.age}</Text>
              {currentProfile.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={20} color="#4ECDC4" />
                </View>
              )}
            </View>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={16} color="#FF6B35" />
              <Text style={styles.profileLocation}>{currentProfile.location}</Text>
            </View>
            <Text style={styles.profileProfession}>{currentProfile.profession}</Text>
            <Text style={styles.profileBio}>{currentProfile.bio}</Text>

            {/* Details Grid */}
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Ionicons name="school" size={18} color="#FF6B35" />
                <Text style={styles.detailText}>{currentProfile.education}</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="resize" size={18} color="#FF6B35" />
                <Text style={styles.detailText}>{currentProfile.height}</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="heart" size={18} color="#FF6B35" />
                <Text style={styles.detailText}>{currentProfile.religion}</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="diamond" size={18} color="#FF6B35" />
                <Text style={styles.detailText}>{currentProfile.lookingFor}</Text>
              </View>
            </View>

            {/* Interests */}
            <View style={styles.interestsContainer}>
              <Text style={styles.interestsTitle}>Interests</Text>
              <View style={styles.interestsList}>
                {currentProfile.interests.map((interest, idx) => (
                  <View key={idx} style={styles.interestTag}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons} pointerEvents="box-none">
            <TouchableOpacity 
              style={styles.passButton} 
              activeOpacity={0.7}
              onPress={() => {
                if (currentIndex < profiles.length - 1) {
                  // Track pass action
                  updateInsights('pass');
                  Animated.spring(position, {
                    toValue: { x: -width * 1.5, y: 0 },
                    tension: 65,
                    friction: 8,
                    useNativeDriver: true,
                  }).start(() => {
                    setCurrentIndex(currentIndex + 1);
                    position.setValue({ x: 0, y: 0 });
                  });
                }
              }}
            >
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.superLikeButton} 
              activeOpacity={0.7}
              onPress={() => {
                if (currentIndex < profiles.length - 1) {
                  // Track super like action
                  updateInsights('superLike');
                  Animated.spring(position, {
                    toValue: { x: -width * 1.5, y: 0 },
                    tension: 65,
                    friction: 8,
                    useNativeDriver: true,
                  }).start(() => {
                    setCurrentIndex(currentIndex + 1);
                    position.setValue({ x: 0, y: 0 });
                  });
                }
              }}
            >
              <Ionicons name="star" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.likeButton} 
              activeOpacity={0.7}
              onPress={() => {
                if (currentIndex < profiles.length - 1) {
                  // Track like action
                  updateInsights('like');
                  Animated.spring(position, {
                    toValue: { x: -width * 1.5, y: 0 },
                    tension: 65,
                    friction: 8,
                    useNativeDriver: true,
                  }).start(() => {
                    setCurrentIndex(currentIndex + 1);
                    position.setValue({ x: 0, y: 0 });
                  });
                }
              }}
            >
              <Ionicons name="heart" size={28} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

        </LinearGradient>
        </Animated.View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="search" size={24} color="#FF6B35" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Discover</Text>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => setShowFilter(true)}
        >
          <Ionicons name="filter" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        {/* Profile Cards - Swipeable */}
        <View style={styles.cardsContainer}>
          {renderProfileCard()}
          
          {/* Swipe Instructions */}
          <View style={styles.swipeHint}>
            <Ionicons name="swap-horizontal" size={18} color="#999999" />
            <Text style={styles.swipeHintText}>Swipe left or right to browse</Text>
          </View>
        </View>

        {/* Profile Counter */}
        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>
            {currentIndex + 1} of {profiles.length}
          </Text>
        </View>

        {/* Quick Stats - Connected to Insights */}
        <View style={styles.statsSection}>
          <View style={styles.statCard}>
            <Ionicons name="swap-horizontal" size={24} color="#FF6B35" />
            <Text style={styles.statNumber}>{insights.totalSwipes}</Text>
            <Text style={styles.statLabel}>Total Swipes</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="heart" size={24} color="#FF6B35" />
            <Text style={styles.statNumber}>{insights.likes}</Text>
            <Text style={styles.statLabel}>Likes Given</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="star" size={24} color="#FF6B35" />
            <Text style={styles.statNumber}>{insights.superLikes}</Text>
            <Text style={styles.statLabel}>Super Likes</Text>
          </View>
        </View>
        
        {/* Insights Link */}
        <TouchableOpacity 
          style={styles.insightsLink}
          onPress={() => navigation?.getParent()?.navigate('ProfilesInsights')}
        >
          <LinearGradient
            colors={['#FF6B35', '#F7931E']}
            style={styles.insightsLinkGradient}
          >
            <Ionicons name="analytics" size={20} color="#FFFFFF" />
            <Text style={styles.insightsLinkText}>View Full Insights</Text>
            <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={showFilter}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilter(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Profiles</Text>
              <TouchableOpacity
                onPress={() => setShowFilter(false)}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color="#333333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Age Range */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Age Range</Text>
                <View style={styles.ageInputContainer}>
                  <TextInput
                    style={styles.filterInput}
                    placeholder="Min"
                    value={filters.ageMin}
                    onChangeText={(text) => setFilters({ ...filters, ageMin: text })}
                    keyboardType="numeric"
                  />
                  <Text style={styles.ageSeparator}>-</Text>
                  <TextInput
                    style={styles.filterInput}
                    placeholder="Max"
                    value={filters.ageMax}
                    onChangeText={(text) => setFilters({ ...filters, ageMax: text })}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Location */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Location</Text>
                <TextInput
                  style={styles.filterInput}
                  placeholder="Enter location"
                  value={filters.location}
                  onChangeText={(text) => setFilters({ ...filters, location: text })}
                />
              </View>

              {/* Religion */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Religion</Text>
                <View style={styles.filterOptions}>
                  {['Any', 'Christian', 'Hindu', 'Muslim', 'Buddhist', 'Jewish', 'Catholic'].map((religion) => (
                    <TouchableOpacity
                      key={religion}
                      style={[
                        styles.filterOption,
                        filters.religion === religion && styles.filterOptionActive,
                      ]}
                      onPress={() => setFilters({ ...filters, religion: filters.religion === religion ? '' : religion })}
                    >
                      <Text
                        style={[
                          styles.filterOptionText,
                          filters.religion === religion && styles.filterOptionTextActive,
                        ]}
                      >
                        {religion}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Looking For */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Looking For</Text>
                <View style={styles.filterOptions}>
                  {['Any', 'Marriage', 'Serious Relationship', 'Dating'].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.filterOption,
                        filters.lookingFor === option && styles.filterOptionActive,
                      ]}
                      onPress={() => setFilters({ ...filters, lookingFor: filters.lookingFor === option ? '' : option })}
                    >
                      <Text
                        style={[
                          styles.filterOptionText,
                          filters.lookingFor === option && styles.filterOptionTextActive,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  setFilters({
                    ageMin: '',
                    ageMax: '',
                    location: '',
                    religion: '',
                    lookingFor: '',
                  });
                }}
              >
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => {
                  // TODO: Apply filters to profiles
                  setShowFilter(false);
                }}
              >
                <LinearGradient
                  colors={['#FF6B35', '#F7931E']}
                  style={styles.applyButtonGradient}
                >
                  <Text style={styles.applyButtonText}>Apply Filters</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 107, 53, 0.1)',
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  contentContainer: {
    flex: 1,
    paddingBottom: 10,
  },
  cardsContainer: {
    flex: 1,
    minHeight: height * 0.6,
    maxHeight: height * 0.75,
    marginTop: 10,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cardWrapper: {
    width: CARD_WIDTH,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cardContainer: {
    width: CARD_WIDTH,
    flex: 1,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    // Ensure the card can receive touch events
    backgroundColor: 'transparent',
    maxHeight: '100%',
  },
  swipeIndicator: {
    position: 'absolute',
    top: '30%',
    zIndex: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeIndicator: {
    right: 20,
  },
  passIndicator: {
    left: 20,
  },
  indicatorBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  indicatorText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
    color: '#333333',
  },
  swipeHint: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
  },
  swipeHintText: {
    fontSize: 12,
    color: '#999999',
    fontWeight: '500',
  },
  profileCard: {
    borderRadius: 24,
    padding: Math.min(width * 0.05, 16),
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    // Ensure card can receive touches
    overflow: 'hidden',
    maxHeight: '100%',
    width: '100%',
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  profileImagePlaceholder: {
    width: Math.min(width * 0.4, 160),
    height: Math.min(width * 0.4, 160),
    borderRadius: Math.min(width * 0.2, 80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 8,
    right: Math.min(width * 0.25, 80),
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#4CAF50',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    marginBottom: 12,
    flexShrink: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  profileName: {
    fontSize: Math.min(width * 0.07, 24),
    fontWeight: 'bold',
    color: '#333333',
  },
  verifiedBadge: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAge: {
    fontSize: Math.min(width * 0.06, 20),
    color: '#666666',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  profileLocation: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 6,
  },
  profileProfession: {
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: '600',
    marginBottom: 12,
  },
  profileBio: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 12,
    flexShrink: 1,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 5,
    flex: 1,
    minWidth: '45%',
  },
  detailText: {
    fontSize: 11,
    color: '#666666',
    fontWeight: '500',
    flexShrink: 1,
  },
  interestsContainer: {
    marginTop: 4,
    flexShrink: 1,
  },
  interestsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 6,
  },
  interestsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestTag: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  interestText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  passButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  superLikeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  likeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  counterContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  counterText: {
    fontSize: 14,
    color: '#999999',
    fontWeight: '500',
  },
  statsSection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginTop: 8,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginTop: 6,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 107, 53, 0.1)',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333333',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  ageInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.3)',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#333333',
    backgroundColor: '#F8F9FA',
  },
  ageSeparator: {
    fontSize: 18,
    color: '#666666',
    fontWeight: '600',
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
  },
  filterOptionActive: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  filterOptionTextActive: {
    color: '#FFFFFF',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 107, 53, 0.1)',
  },
  resetButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  applyButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  applyButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  navigationArrows: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 12,
  },
  navArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  navArrowDisabled: {
    opacity: 0.5,
  },
  insightsLink: {
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 10,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  insightsLinkGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 10,
  },
  insightsLinkText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
});

