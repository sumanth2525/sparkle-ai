import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const waveAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Water flow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Floating animation for logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const formatPhoneNumber = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 3) {
      return cleaned;
    } else if (cleaned.length <= 6) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
    } else {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
    }
  };

  const handlePhoneChange = (text) => {
    const formatted = formatPhoneNumber(text);
    setPhoneNumber(formatted);
  };

  const handleSendOTP = () => {
    const cleanedPhone = phoneNumber.replace(/\D/g, '');
    if (cleanedPhone.length >= 10) {
      navigation?.navigate('OTP', { phoneNumber: phoneNumber });
    } else {
      alert('Please enter a valid phone number (at least 10 digits)');
    }
  };

  const waveTranslateY = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const floatTranslateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  return (
    <View style={styles.container}>
      {/* White background with subtle orange accents */}
      <LinearGradient
        colors={['#FFFFFF', '#FFFFFF', '#FFF8F5', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBackground}
      >
        {/* Animated water flow shapes - Orange accents (15%) */}
        <Animated.View
          style={[
            styles.waveShape1,
            {
              transform: [{ translateY: waveTranslateY }],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(255, 107, 53, 0.15)', 'rgba(247, 147, 30, 0.1)', 'rgba(255, 255, 255, 0)']}
            style={styles.waveGradient}
          />
        </Animated.View>
        <Animated.View
          style={[
            styles.waveShape2,
            {
              transform: [{ translateY: waveTranslateY }],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(255, 184, 77, 0.12)', 'rgba(255, 107, 53, 0.08)', 'rgba(255, 255, 255, 0)']}
            style={styles.waveGradient}
          />
        </Animated.View>
        {/* Small orange accent shapes */}
        <Animated.View
          style={[
            styles.orangeAccent1,
            {
              transform: [{ translateY: waveTranslateY }],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(255, 107, 53, 0.2)', 'rgba(255, 107, 53, 0)']}
            style={styles.accentGradient}
          />
        </Animated.View>
      </LinearGradient>

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo Section with floating animation */}
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  transform: [{ translateY: floatTranslateY }],
                },
              ]}
            >
              <View style={styles.logoGlassContainer}>
                {Platform.OS === 'web' ? (
                  <View style={styles.logoGlass}>
                    <LinearGradient
                      colors={['rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.1)']}
                      style={styles.logoCircle}
                    >
                      <Text style={styles.logoText}>✨</Text>
                    </LinearGradient>
                  </View>
                ) : (
                  <BlurView intensity={80} style={styles.logoGlass}>
                    <LinearGradient
                      colors={['rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.1)']}
                      style={styles.logoCircle}
                    >
                      <Text style={styles.logoText}>✨</Text>
                    </LinearGradient>
                  </BlurView>
                )}
              </View>
              <Text style={styles.logoTitle}>Sparkle.Ai</Text>
            <Text style={styles.logoSubtitle}>Dating & Matrimony</Text>
            </Animated.View>

            {/* Glassy Login Card */}
            <View style={styles.glassCard}>
              {Platform.OS === 'web' ? (
                <View style={styles.blurCard}>
                  <LinearGradient
                    colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.9)']}
                    style={styles.cardGradient}
                  >
                    {/* Login Header */}
                    <View style={styles.headerContainer}>
                      <Text style={styles.loginTitle}>LOGIN</Text>
                      <Text style={styles.loginSubtitle}>
                        How to i get started lorem ipsum dolor at?
                      </Text>
                    </View>

                    {/* Phone Number Input with glassy effect */}
                    <View style={styles.inputGlassContainer}>
                      <View style={styles.inputGlass}>
                        <View style={styles.inputWrapper}>
                          <View style={styles.inputIcon}>
                            <Text style={styles.iconText}>📱</Text>
                          </View>
                          <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            placeholderTextColor="rgba(255, 107, 53, 0.6)"
                            value={phoneNumber}
                            onChangeText={handlePhoneChange}
                            keyboardType="phone-pad"
                            maxLength={14}
                          />
                        </View>
                      </View>
                    </View>

                    {/* Info Text */}
                    <View style={styles.infoGlassContainer}>
                      <View style={styles.infoGlass}>
                        <Text style={styles.infoText}>
                          💡 Enter any phone number to test. Mock OTP:{' '}
                          <Text style={styles.infoBold}>1234</Text>
                        </Text>
                      </View>
                    </View>

                    {/* Send OTP Button with gradient */}
                    <TouchableOpacity
                      style={[
                        styles.buttonContainer,
                        phoneNumber.replace(/\D/g, '').length < 10 && styles.buttonDisabled,
                      ]}
                      onPress={handleSendOTP}
                      activeOpacity={0.8}
                      disabled={phoneNumber.replace(/\D/g, '').length < 10}
                    >
                      <LinearGradient
                        colors={
                          phoneNumber.replace(/\D/g, '').length >= 10
                            ? ['#FF6B35', '#F7931E', '#FFB84D']
                            : ['#CCCCCC', '#AAAAAA']
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.loginButton}
                      >
                        <Text style={styles.loginButtonText}>Send OTP</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    {/* Social Login Section */}
                    <View style={styles.socialContainer}>
                      <View style={styles.separator}>
                        <View style={styles.separatorLine} />
                        <Text style={styles.separatorText}>Login with Others</Text>
                        <View style={styles.separatorLine} />
                      </View>

                      {/* Google Login Button */}
                      <TouchableOpacity
                        style={styles.socialGlassButton}
                        activeOpacity={0.8}
                      >
                        <View style={styles.socialBlur}>
                          <View style={styles.socialButtonContent}>
                            <View style={styles.googleIconContainer}>
                              <Text style={styles.googleIcon}>G</Text>
                            </View>
                            <Text style={styles.socialButtonText}>Login with Google</Text>
                          </View>
                        </View>
                      </TouchableOpacity>

                      {/* Facebook Login Button */}
                      <TouchableOpacity
                        style={styles.socialGlassButton}
                        activeOpacity={0.8}
                      >
                        <View style={styles.socialBlur}>
                          <View style={styles.socialButtonContent}>
                            <View style={styles.facebookIconContainer}>
                              <Text style={styles.facebookIcon}>f</Text>
                            </View>
                            <Text style={styles.socialButtonText}>Login with Facebook</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </View>
              ) : (
                <BlurView intensity={100} style={styles.blurCard}>
                  <LinearGradient
                    colors={['rgba(255, 255, 255, 0.25)', 'rgba(255, 255, 255, 0.15)']}
                    style={styles.cardGradient}
                  >
                    {/* Login Header */}
                    <View style={styles.headerContainer}>
                      <Text style={styles.loginTitle}>LOGIN</Text>
                      <Text style={styles.loginSubtitle}>
                        How to i get started lorem ipsum dolor at?
                      </Text>
                    </View>

                    {/* Phone Number Input with glassy effect */}
                    <View style={styles.inputGlassContainer}>
                      <BlurView intensity={60} style={styles.inputGlass}>
                        <View style={styles.inputWrapper}>
                          <View style={styles.inputIcon}>
                            <Text style={styles.iconText}>📱</Text>
                          </View>
                          <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            placeholderTextColor="rgba(255, 107, 53, 0.6)"
                            value={phoneNumber}
                            onChangeText={handlePhoneChange}
                            keyboardType="phone-pad"
                            maxLength={14}
                          />
                        </View>
                      </BlurView>
                    </View>

                    {/* Info Text */}
                    <View style={styles.infoGlassContainer}>
                      <BlurView intensity={40} style={styles.infoGlass}>
                        <Text style={styles.infoText}>
                          💡 Enter any phone number to test. Mock OTP:{' '}
                          <Text style={styles.infoBold}>1234</Text>
                        </Text>
                      </BlurView>
                    </View>

                    {/* Send OTP Button with gradient */}
                    <TouchableOpacity
                      style={[
                        styles.buttonContainer,
                        phoneNumber.replace(/\D/g, '').length < 10 && styles.buttonDisabled,
                      ]}
                      onPress={handleSendOTP}
                      activeOpacity={0.8}
                      disabled={phoneNumber.replace(/\D/g, '').length < 10}
                    >
                      <LinearGradient
                        colors={
                          phoneNumber.replace(/\D/g, '').length >= 10
                            ? ['#FF6B35', '#F7931E', '#FFB84D']
                            : ['#CCCCCC', '#AAAAAA']
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.loginButton}
                      >
                        <Text style={styles.loginButtonText}>Send OTP</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    {/* Social Login Section */}
                    <View style={styles.socialContainer}>
                      <View style={styles.separator}>
                        <View style={styles.separatorLine} />
                        <Text style={styles.separatorText}>Login with Others</Text>
                        <View style={styles.separatorLine} />
                      </View>

                      {/* Google Login Button */}
                      <TouchableOpacity
                        style={styles.socialGlassButton}
                        activeOpacity={0.8}
                      >
                        <BlurView intensity={80} style={styles.socialBlur}>
                          <View style={styles.socialButtonContent}>
                            <View style={styles.googleIconContainer}>
                              <Text style={styles.googleIcon}>G</Text>
                            </View>
                            <Text style={styles.socialButtonText}>Login with Google</Text>
                          </View>
                        </BlurView>
                      </TouchableOpacity>

                      {/* Facebook Login Button */}
                      <TouchableOpacity
                        style={styles.socialGlassButton}
                        activeOpacity={0.8}
                      >
                        <BlurView intensity={80} style={styles.socialBlur}>
                          <View style={styles.socialButtonContent}>
                            <View style={styles.facebookIconContainer}>
                              <Text style={styles.facebookIcon}>f</Text>
                            </View>
                            <Text style={styles.socialButtonText}>Login with Facebook</Text>
                          </View>
                        </BlurView>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </BlurView>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientBackground: {
    position: 'absolute',
    width: width,
    height: height,
  },
  waveShape1: {
    position: 'absolute',
    width: width * 1.5,
    height: 200,
    borderRadius: 200,
    top: -50,
    left: -width * 0.25,
    opacity: 0.6,
  },
  waveShape2: {
    position: 'absolute',
    width: width * 1.3,
    height: 180,
    borderRadius: 180,
    top: 100,
    right: -width * 0.15,
    opacity: 0.4,
  },
  waveGradient: {
    flex: 1,
    borderRadius: 200,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoGlassContainer: {
    marginBottom: 16,
  },
  logoGlass: {
    borderRadius: 60,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoText: {
    fontSize: 56,
  },
  logoTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FF6B35',
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 107, 53, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  logoSubtitle: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
    fontWeight: '500',
  },
  glassCard: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
  },
  blurCard: {
    borderRadius: 30,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  loginTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 8,
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 107, 53, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  inputGlassContainer: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  inputGlass: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 53, 0.3)',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  inputIcon: {
    marginRight: 12,
  },
  iconText: {
    fontSize: 22,
  },
  input: {
    flex: 1,
    height: 60,
    fontSize: 16,
    color: '#333333',
    fontWeight: '500',
  },
  infoGlassContainer: {
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  infoGlass: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  infoText: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    padding: 14,
    backgroundColor: 'rgba(255, 107, 53, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.15)',
  },
  infoBold: {
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  buttonContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  loginButton: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  socialContainer: {
    marginTop: 28,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
  },
  separatorText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#666666',
    fontWeight: '600',
  },
  socialGlassButton: {
    marginBottom: 14,
    borderRadius: 16,
    overflow: 'hidden',
  },
  socialBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  socialButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 107, 53, 0.2)',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  googleIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4285F4',
  },
  facebookIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1877F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  facebookIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  socialButtonText: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '600',
  },
  orangeAccent1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    top: height * 0.15,
    right: width * 0.1,
    opacity: 0.3,
  },
  accentGradient: {
    flex: 1,
    borderRadius: 60,
  },
});
