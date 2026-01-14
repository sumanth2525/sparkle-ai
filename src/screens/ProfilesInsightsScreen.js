import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { insightsAPI } from '../services/api';
import { cacheStorage } from '../services/storage';

const { width } = Dimensions.get('window');

export default function ProfilesInsightsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('week'); // week, month, all

  // Insights data - Loaded from storage and API
  const [insights, setInsights] = useState({
    totalSwipes: 0,
    likes: 0,
    passes: 0,
    superLikes: 0,
    rejections: 0,
    viewedProfiles: 0,
    profileViews: 0,
    matchRate: 0,
    responseRate: 0,
  });

  const [weeklyData, setWeeklyData] = useState([
    { day: 'Mon', swipes: 0, likes: 0, passes: 0 },
    { day: 'Tue', swipes: 0, likes: 0, passes: 0 },
    { day: 'Wed', swipes: 0, likes: 0, passes: 0 },
    { day: 'Thu', swipes: 0, likes: 0, passes: 0 },
    { day: 'Fri', swipes: 0, likes: 0, passes: 0 },
    { day: 'Sat', swipes: 0, likes: 0, passes: 0 },
    { day: 'Sun', swipes: 0, likes: 0, passes: 0 },
  ]);

  useEffect(() => {
    fetchInsights();
  }, [selectedPeriod]);

  // Refresh insights when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchInsights();
    }, [selectedPeriod])
  );

  const fetchInsights = async () => {
    try {
      // Load insights from local storage
      const cachedInsights = await cacheStorage.getInsights();
      if (cachedInsights) {
        // Calculate match rate and response rate
        const matchRate = cachedInsights.totalSwipes > 0 
          ? ((cachedInsights.likes / cachedInsights.totalSwipes) * 100).toFixed(1)
          : 0;
        
        setInsights({
          ...cachedInsights,
          matchRate: parseFloat(matchRate),
          responseRate: cachedInsights.responseRate || 0,
          rejections: cachedInsights.rejections || 0,
          profileViews: cachedInsights.profileViews || 0,
        });
      } else {
        // If no cached insights, set to zero
        setInsights({
          totalSwipes: 0,
          likes: 0,
          passes: 0,
          superLikes: 0,
          rejections: 0,
          viewedProfiles: 0,
          profileViews: 0,
          matchRate: 0,
          responseRate: 0,
        });
      }
      
      // TODO: Replace with actual API calls when backend is ready
      // const data = await insightsAPI.getInsights(selectedPeriod);
      // const weeklyData = await insightsAPI.getWeeklyActivity();
      // setInsights(data);
      // setWeeklyData(weeklyData);
    } catch (error) {
      console.error('Error fetching insights:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchInsights();
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  };

  const getMaxValue = () => {
    return Math.max(...weeklyData.map(d => Math.max(d.swipes, d.likes, d.passes)));
  };

  const renderBarChart = () => {
    const maxValue = getMaxValue();
    return (
      <View style={styles.chartContainer}>
        <View style={styles.chartBars}>
          {weeklyData.map((data, index) => (
            <View key={index} style={styles.barGroup}>
              <View style={styles.barContainer}>
                {/* Passes Bar (Gray) */}
                <View
                  style={[
                    styles.bar,
                    styles.passBar,
                    { height: (data.passes / maxValue) * 120 },
                  ]}
                />
                {/* Likes Bar (Orange) */}
                <View
                  style={[
                    styles.bar,
                    styles.likeBar,
                    { height: (data.likes / maxValue) * 120 },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{data.day}</Text>
            </View>
          ))}
        </View>
        <View style={styles.chartLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#FF6B35' }]} />
            <Text style={styles.legendText}>Likes</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#CCCCCC' }]} />
            <Text style={styles.legendText}>Passes</Text>
          </View>
        </View>
      </View>
    );
  };

  const StatCard = ({ icon, iconName, label, value, color, gradient }) => (
    <View style={styles.statCard}>
      {gradient ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statCardGradient}
        >
          <View style={styles.statIconContainer}>
            {icon || <Ionicons name={iconName} size={28} color="#FFFFFF" />}
          </View>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statLabel}>{label}</Text>
        </LinearGradient>
      ) : (
        <>
          <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
            {icon || <Ionicons name={iconName} size={28} color={color} />}
          </View>
          <Text style={[styles.statValue, { color }]}>{value}</Text>
          <Text style={styles.statLabel}>{label}</Text>
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FF6B35" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile Insights</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF6B35" />
        }
      >
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === 'week' && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod('week')}
          >
            <Text
              style={[
                styles.periodButtonText,
                selectedPeriod === 'week' && styles.periodButtonTextActive,
              ]}
            >
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === 'month' && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod('month')}
          >
            <Text
              style={[
                styles.periodButtonText,
                selectedPeriod === 'month' && styles.periodButtonTextActive,
              ]}
            >
              Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === 'all' && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod('all')}
          >
            <Text
              style={[
                styles.periodButtonText,
                selectedPeriod === 'all' && styles.periodButtonTextActive,
              ]}
            >
              All Time
            </Text>
          </TouchableOpacity>
        </View>

        {/* Overview Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              iconName="swap-horizontal"
              label="Total Swipes"
              value={insights.totalSwipes.toLocaleString()}
              color="#FF6B35"
              gradient={['#FF6B35', '#F7931E']}
            />
            <StatCard
              iconName="heart"
              label="Likes Given"
              value={insights.likes.toLocaleString()}
              color="#FF6B35"
            />
            <StatCard
              iconName="close-circle"
              label="Passes"
              value={insights.passes.toLocaleString()}
              color="#999999"
            />
            <StatCard
              iconName="star"
              label="Super Likes"
              value={insights.superLikes.toLocaleString()}
              color="#4ECDC4"
            />
          </View>
        </View>

        {/* Activity Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weekly Activity</Text>
          <View style={styles.chartCard}>
            {renderBarChart()}
          </View>
        </View>

        {/* Engagement Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Engagement</Text>
          <View style={styles.engagementContainer}>
            <View style={styles.engagementCard}>
              <View style={styles.engagementHeader}>
                <Ionicons name="eye" size={24} color="#FF6B35" />
                <Text style={styles.engagementTitle}>Profiles Viewed</Text>
              </View>
              <Text style={styles.engagementValue}>{insights.viewedProfiles}</Text>
              <Text style={styles.engagementSubtext}>Total profiles you've viewed</Text>
            </View>

            <View style={styles.engagementCard}>
              <View style={styles.engagementHeader}>
                <Ionicons name="eye-outline" size={24} color="#FF6B35" />
                <Text style={styles.engagementTitle}>Profile Views</Text>
              </View>
              <Text style={styles.engagementValue}>{insights.profileViews}</Text>
              <Text style={styles.engagementSubtext}>Times your profile was viewed</Text>
            </View>
          </View>
        </View>

        {/* Match & Response Rates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Success Rates</Text>
          <View style={styles.ratesContainer}>
            <View style={styles.rateCard}>
              <View style={styles.rateHeader}>
                <Ionicons name="heart" size={28} color="#FF6B35" />
                <Text style={styles.rateLabel}>Match Rate</Text>
              </View>
              <View style={styles.rateCircle}>
                <Text style={styles.rateValue}>{insights.matchRate}%</Text>
              </View>
              <Text style={styles.rateDescription}>
                {insights.likes} likes out of {insights.totalSwipes} swipes
              </Text>
            </View>

            <View style={styles.rateCard}>
              <View style={styles.rateHeader}>
                <Ionicons name="chatbubbles" size={28} color="#4ECDC4" />
                <Text style={styles.rateLabel}>Response Rate</Text>
              </View>
              <View style={[styles.rateCircle, { borderColor: '#4ECDC4' }]}>
                <Text style={[styles.rateValue, { color: '#4ECDC4' }]}>
                  {insights.responseRate}%
                </Text>
              </View>
              <Text style={styles.rateDescription}>
                Messages responded to
              </Text>
            </View>
          </View>
        </View>

        {/* Rejections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rejections</Text>
          <View style={styles.rejectionCard}>
            <View style={styles.rejectionHeader}>
              <Ionicons name="close-circle" size={32} color="#FF6B35" />
              <View style={styles.rejectionInfo}>
                <Text style={styles.rejectionValue}>{insights.rejections}</Text>
                <Text style={styles.rejectionLabel}>Profiles that passed on you</Text>
              </View>
            </View>
            <Text style={styles.rejectionDescription}>
              Don't worry! This is normal. Keep swiping and improving your profile to increase your match rate.
            </Text>
          </View>
        </View>

        {/* Insights Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tips to Improve</Text>
          <View style={styles.tipsContainer}>
            <View style={styles.tipCard}>
              <Ionicons name="camera" size={24} color="#FF6B35" />
              <Text style={styles.tipText}>Add more photos to your profile</Text>
            </View>
            <View style={styles.tipCard}>
              <Ionicons name="create" size={24} color="#FF6B35" />
              <Text style={styles.tipText}>Complete your bio with interesting details</Text>
            </View>
            <View style={styles.tipCard}>
              <Ionicons name="time" size={24} color="#FF6B35" />
              <Text style={styles.tipText}>Be active daily to increase visibility</Text>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 107, 53, 0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  headerRight: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  periodSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: (width - 52) / 2,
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
  statCardGradient: {
    width: '100%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
    textAlign: 'center',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chartContainer: {
    marginTop: 8,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
    marginBottom: 16,
  },
  barGroup: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
    gap: 2,
    marginBottom: 8,
  },
  bar: {
    width: 12,
    borderRadius: 6,
    minHeight: 4,
  },
  likeBar: {
    backgroundColor: '#FF6B35',
  },
  passBar: {
    backgroundColor: '#CCCCCC',
  },
  barLabel: {
    fontSize: 11,
    color: '#666666',
    fontWeight: '500',
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
  },
  engagementContainer: {
    gap: 12,
  },
  engagementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  engagementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  engagementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  engagementValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 4,
  },
  engagementSubtext: {
    fontSize: 13,
    color: '#666666',
  },
  ratesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  rateCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  rateHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  rateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginTop: 8,
  },
  rateCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  rateValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  rateDescription: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  rejectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  rejectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
  },
  rejectionInfo: {
    flex: 1,
  },
  rejectionValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 4,
  },
  rejectionLabel: {
    fontSize: 14,
    color: '#666666',
  },
  rejectionDescription: {
    fontSize: 13,
    color: '#999999',
    lineHeight: 20,
  },
  tipsContainer: {
    gap: 12,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
    fontWeight: '500',
  },
});

