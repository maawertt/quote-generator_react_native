import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  SafeAreaView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function App() {
  const [quote, setQuote] = useState('');
  const [author, setAuthor] = useState('');
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchAuthor, setSearchAuthor] = useState('');
  const [authorQuotes, setAuthorQuotes] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [authorImage, setAuthorImage] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState('');

  const getFallbackAvatar = (authorName) => {
    const encodedName = encodeURIComponent(authorName || 'Unknown Author');
    return `https://ui-avatars.com/api/?name=${encodedName}&background=667eea&color=fff&size=300&bold=true&length=2&rounded=true`;
  };

  const fetchAuthorImage = async (authorName) => {
    if (!authorName) {
      setAuthorImage('');
      return;
    }

    try {
      setImageLoading(true);

      const encodedName = encodeURIComponent(authorName);
      const wikiResponse = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedName}`
      );

      if (!wikiResponse.ok) {
        setAuthorImage(getFallbackAvatar(authorName));
        return;
      }

      const wikiData = await wikiResponse.json();

      if (wikiData?.thumbnail?.source) {
        setAuthorImage(wikiData.thumbnail.source);
        return;
      }

      setAuthorImage(getFallbackAvatar(authorName));
    } catch (err) {
      setAuthorImage(getFallbackAvatar(authorName));
    } finally {
      setImageLoading(false);
    }
  };

  const getQuote = async () => {
    try {
      setLoading(true);
      setError('');
      setShowSearchResults(false);

      const response = await fetch('https://dummyjson.com/quotes/random');

      if (!response.ok) {
        throw new Error('Ошибка ответа сервера');
      }

      const data = await response.json();

      setQuote(data.quote || 'Цитата не найдена.');
      setAuthor(data.author || 'Неизвестный автор');
      await fetchAuthorImage(data.author);
    } catch (err) {
      setQuote('Не удалось загрузить цитату. Попробуйте позже.');
      setAuthor('');
      setAuthorImage('');
      setError('Проверьте подключение к интернету и попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  const searchQuotesByAuthor = async () => {
    const query = searchAuthor.trim();

    if (!query) {
      setError('Введите имя автора или часть цитаты для поиска.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `https://dummyjson.com/quotes/search?q=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error('Ошибка ответа сервера при поиске');
      }

      const data = await response.json();
      setAuthorQuotes(data.quotes || []);
      setShowSearchResults(true);
    } catch (err) {
      setAuthorQuotes([]);
      setShowSearchResults(false);
      setError('Не удалось выполнить поиск. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const selectQuoteFromSearch = (selectedQuote, selectedAuthor) => {
    setQuote(selectedQuote);
    setAuthor(selectedAuthor || 'Неизвестный автор');
    fetchAuthorImage(selectedAuthor);
    setShowSearchResults(false);
    setSearchAuthor('');
    setError('');
  };

  const shareQuote = async () => {
    if (!quote) {
      Alert.alert('Нет цитаты', 'Сначала загрузите цитату.');
      return;
    }

    try {
      await Share.share({
        message: `"${quote}" — ${author || 'Неизвестный автор'}`,
      });
    } catch (err) {
      Alert.alert('Ошибка', 'Не удалось поделиться цитатой.');
    }
  };

  useEffect(() => {
    getQuote();
  }, []);

  const theme = darkMode ? darkStyles : lightStyles;

  return (
    <SafeAreaView style={[styles.screen, theme.screen]}>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} />

      <TouchableOpacity
        style={[styles.themeButton, theme.themeButton]}
        onPress={() => setDarkMode(!darkMode)}
      >
        <Text style={styles.themeButtonText}>{darkMode ? '☀️' : '🌙'}</Text>
      </TouchableOpacity>

      <View style={[styles.card, theme.card]}>
        <View style={styles.quoteSection}>
          <Text style={styles.title}>Случайная цитата</Text>

          <View style={styles.searchBar}>
            <TextInput
              style={styles.searchInput}
              value={searchAuthor}
              onChangeText={setSearchAuthor}
              placeholder="Поиск автора или цитаты"
              placeholderTextColor="rgba(255,255,255,0.75)"
              returnKeyType="search"
              onSubmitEditing={searchQuotesByAuthor}
            />

            <TouchableOpacity style={styles.smallButton} onPress={searchQuotesByAuthor}>
              <Text style={styles.buttonText}>Найти</Text>
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {loading ? (
            <View style={styles.loadingBlock}>
              <ActivityIndicator size="large" color="#ffffff" />
              <Text style={styles.loadingText}>Загрузка...</Text>
            </View>
          ) : showSearchResults ? (
            <View style={styles.resultsBlock}>
              <Text style={styles.resultsTitle}>
                Найдено: {authorQuotes.length}
              </Text>

              <FlatList
                data={authorQuotes}
                keyExtractor={(item) => String(item.id)}
                style={styles.resultsList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.searchResult}
                    onPress={() => selectQuoteFromSearch(item.quote, item.author)}
                  >
                    <Text style={styles.searchResultText} numberOfLines={3}>
                      “{item.quote}”
                    </Text>
                    <Text style={styles.searchResultAuthor}>— {item.author}</Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>Ничего не найдено.</Text>
                }
              />
            </View>
          ) : (
            <>
              <Text style={styles.quote}>“{quote}”</Text>
              <Text style={styles.author}>— {author}</Text>
            </>
          )}

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, loading && styles.disabledButton]}
              onPress={getQuote}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Новая цитата</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={shareQuote}>
              <Text style={styles.buttonText}>Поделиться</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.authorSection, theme.authorSection]}>
          {imageLoading ? (
            <ActivityIndicator size="large" color="#667eea" />
          ) : authorImage ? (
            <Image source={{ uri: authorImage }} style={styles.authorImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>?</Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 18,
    justifyContent: 'center',
  },
  themeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 5,
  },
  themeButtonText: {
    fontSize: 22,
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
  },
  quoteSection: {
    backgroundColor: '#667eea',
    padding: 26,
  },
  title: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 22,
  },
  searchBar: {
    gap: 10,
    marginBottom: 18,
  },
  searchInput: {
    color: '#ffffff',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
  },
  error: {
    color: '#ffffff',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  loadingBlock: {
    minHeight: 150,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 17,
  },
  quote: {
    color: '#ffffff',
    fontSize: 27,
    lineHeight: 38,
    fontStyle: 'italic',
    textAlign: 'center',
    marginVertical: 18,
  },
  author: {
    color: '#ffffff',
    opacity: 0.92,
    fontSize: 18,
    textAlign: 'right',
    marginBottom: 24,
  },
  buttons: {
    gap: 12,
  },
  button: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  smallButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 20,
  },
  disabledButton: {
    opacity: 0.55,
  },
  buttonText: {
    color: '#5d5fef',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  resultsBlock: {
    marginBottom: 20,
  },
  resultsTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  resultsList: {
    maxHeight: 260,
  },
  searchResult: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  searchResultText: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 23,
  },
  searchResultAuthor: {
    color: '#ffffff',
    opacity: 0.8,
    marginTop: 8,
  },
  emptyText: {
    color: '#ffffff',
    textAlign: 'center',
    padding: 20,
  },
  authorSection: {
    minHeight: 260,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorImage: {
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  imagePlaceholder: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    color: '#667eea',
    fontSize: 58,
    fontWeight: '800',
  },
});

const lightStyles = StyleSheet.create({
  screen: {
    backgroundColor: '#c3cfe2',
  },
  card: {
    backgroundColor: '#ffffff',
  },
  authorSection: {
    backgroundColor: '#f5f7fa',
  },
  themeButton: {
    backgroundColor: '#ffffff',
  },
});

const darkStyles = StyleSheet.create({
  screen: {
    backgroundColor: '#1a1a2e',
  },
  card: {
    backgroundColor: '#16213e',
  },
  authorSection: {
    backgroundColor: '#16213e',
  },
  themeButton: {
    backgroundColor: '#ffffff',
  },
});
