import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ChatScreen({ navigation, route }) {
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);
  const [isTyping, setIsTyping] = useState(false);

  // Mock matches data - Replace with actual API call
  const [matches] = useState([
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
      verified: true,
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
      verified: true,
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
      verified: true,
    },
  ]);

  // Check if route params have a matchId (from MatchesScreen)
  useEffect(() => {
    if (route?.params?.matchId) {
      const match = matches.find(m => m.id === route.params.matchId);
      if (match) {
        setSelectedMatch(match);
        loadMessages(match.id);
      }
    }
  }, [route?.params?.matchId]);

  const loadMessages = (matchId) => {
    // TODO: Replace with actual API call
    // Mock messages for each match
    const mockMessages = {
      '1': [
        {
          id: '1',
          text: 'Hey! How are you?',
          isUser: false,
          time: '10:30 AM',
          date: 'Today',
          type: 'text',
        },
        {
          id: '2',
          text: "Hi Sarah! I'm doing great, thanks for asking! How about you?",
          isUser: true,
          time: '10:32 AM',
          type: 'text',
        },
        {
          id: '3',
          text: "I'm good too! Would you like to grab coffee sometime?",
          isUser: false,
          time: '10:35 AM',
          type: 'text',
        },
      ],
      '2': [
        {
          id: '1',
          text: 'Thanks for the super like! 😊',
          isUser: false,
          time: '2:15 PM',
          date: 'Yesterday',
          type: 'text',
        },
        {
          id: '2',
          text: "You're welcome! I really liked your profile.",
          isUser: true,
          time: '2:20 PM',
          type: 'text',
        },
      ],
      '3': [
        {
          id: '1',
          text: 'Looking forward to chatting!',
          isUser: false,
          time: '9:00 AM',
          date: '3 days ago',
          type: 'text',
        },
      ],
    };
    setMessages(mockMessages[matchId] || []);
  };

  useEffect(() => {
    if (selectedMatch) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, selectedMatch]);

  const openChat = (match) => {
    setSelectedMatch(match);
    loadMessages(match.id);
  };

  const goBackToList = () => {
    setSelectedMatch(null);
    setMessages([]);
  };

  const sendMessage = () => {
    if (inputText.trim() && selectedMatch) {
      const newMessage = {
        id: Date.now().toString(),
        text: inputText,
        isUser: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text',
      };
      setMessages([...messages, newMessage]);
      setInputText('');

      // Simulate match typing
      setIsTyping(true);
      setTimeout(() => {
        const matchResponse = {
          id: (Date.now() + 1).toString(),
          text: 'Thanks for your message! This is a placeholder response. Backend integration coming soon.',
          isUser: false,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'text',
        };
        setMessages((prev) => [...prev, matchResponse]);
        setIsTyping(false);
      }, 1500);
    }
  };

  const renderMessage = ({ item, index }) => {
    const showDate = index === 0 || messages[index - 1]?.date !== item.date;

    return (
      <View>
        {showDate && item.date && (
          <View style={styles.dateContainer}>
            <Text style={styles.dateText}>{item.date}</Text>
          </View>
        )}
        <View
          style={[
            styles.messageContainer,
            item.isUser ? styles.userMessageContainer : styles.matchMessageContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              item.isUser ? styles.userBubble : styles.matchBubble,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                item.isUser && styles.userMessageText,
              ]}
            >
              {item.text}
            </Text>
          </View>
          <Text
            style={[
              styles.messageTime,
              item.isUser && styles.userMessageTime,
            ]}
          >
            {item.time}
          </Text>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (!isTyping) return null;
    return (
      <View style={styles.matchMessageContainer}>
        <View style={styles.typingIndicator}>
          <View style={[styles.typingDot, { animationDelay: '0ms' }]} />
          <View style={[styles.typingDot, { animationDelay: '150ms' }]} />
          <View style={[styles.typingDot, { animationDelay: '300ms' }]} />
        </View>
      </View>
    );
  };

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.conversationItem}
      onPress={() => openChat(item)}
      activeOpacity={0.7}
    >
      <View style={styles.conversationAvatarContainer}>
        <LinearGradient
          colors={['#FF6B35', '#F7931E']}
          style={styles.conversationAvatar}
        >
          <Ionicons name="person" size={32} color="#FFFFFF" />
        </LinearGradient>
        {item.isSuperLike && (
          <View style={styles.superLikeBadge}>
            <Ionicons name="star" size={14} color="#FFFFFF" />
          </View>
        )}
        {item.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unreadCount}</Text>
          </View>
        )}
      </View>
      <View style={styles.conversationInfo}>
        <View style={styles.conversationHeader}>
          <View style={styles.conversationNameRow}>
            <Text style={styles.conversationName}>{item.name}</Text>
            {item.verified && (
              <Ionicons name="checkmark-circle" size={16} color="#4ECDC4" style={styles.verifiedIcon} />
            )}
          </View>
          <Text style={styles.conversationTime}>{item.matchDate}</Text>
        </View>
        <Text style={styles.conversationLastMessage} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // Show conversations list if no match is selected
  if (!selectedMatch) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Messages</Text>
            <Text style={styles.headerSubtitle}>Chat with your matches</Text>
          </View>
        </View>

        {matches.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={64} color="#CCCCCC" />
            <Text style={styles.emptyTitle}>No Matches Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start discovering profiles to find your perfect match and start chatting!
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
            renderItem={renderConversationItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.conversationsList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    );
  }

  // Show chat view when a match is selected
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={goBackToList}
        >
          <Ionicons name="arrow-back" size={24} color="#333333" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerAvatar}>
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.avatarGradient}
            >
              <Ionicons name="person" size={20} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <View style={styles.headerText}>
            <View style={styles.headerNameRow}>
              <Text style={styles.headerTitle}>{selectedMatch.name}</Text>
              {selectedMatch.verified && (
                <Ionicons name="checkmark-circle" size={16} color="#4ECDC4" style={styles.headerVerifiedIcon} />
              )}
            </View>
            <Text style={styles.headerStatus}>Matched {selectedMatch.matchDate}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="ellipsis-vertical" size={24} color="#333333" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={renderTypingIndicator}
        />

        {/* Input Container */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor="#999999"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />
            <TouchableOpacity style={styles.micButton}>
              <Ionicons name="mic" size={22} color="#FF6B35" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[
              styles.sendButton,
              !inputText.trim() && styles.sendButtonDisabled,
            ]}
            onPress={sendMessage}
            disabled={!inputText.trim()}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={
                inputText.trim()
                  ? ['#FF6B35', '#F7931E']
                  : ['#CCCCCC', '#AAAAAA']
              }
              style={styles.sendButtonGradient}
            >
              <Ionicons name="send" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 107, 53, 0.1)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#999999',
    marginTop: 2,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  headerAvatar: {
    marginRight: 12,
  },
  avatarGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    alignItems: 'flex-start',
  },
  headerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerVerifiedIcon: {
    marginLeft: 6,
  },
  headerStatus: {
    fontSize: 12,
    color: '#999999',
    marginTop: 2,
  },
  conversationsList: {
    padding: 16,
  },
  conversationItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
  },
  conversationAvatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  conversationAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  superLikeBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4ECDC4',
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
  conversationInfo: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conversationNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  conversationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  verifiedIcon: {
    marginLeft: 6,
  },
  conversationTime: {
    fontSize: 12,
    color: '#999999',
  },
  conversationLastMessage: {
    fontSize: 14,
    color: '#666666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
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
  keyboardView: {
    flex: 1,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 10,
  },
  dateContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  dateText: {
    fontSize: 12,
    color: '#999999',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  userMessageContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  matchMessageContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    maxWidth: '100%',
  },
  userBubble: {
    backgroundColor: '#FF6B35',
    borderBottomRightRadius: 4,
  },
  matchBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  messageText: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  messageTime: {
    fontSize: 11,
    color: '#999999',
    marginTop: 4,
    marginHorizontal: 4,
  },
  userMessageTime: {
    textAlign: 'right',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.1)',
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B35',
    marginHorizontal: 3,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 107, 53, 0.1)',
    alignItems: 'flex-end',
    gap: 8,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
    minHeight: 48,
    maxHeight: 100,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333333',
    paddingRight: 8,
    maxHeight: 80,
  },
  micButton: {
    padding: 4,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  sendButtonDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  sendButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
