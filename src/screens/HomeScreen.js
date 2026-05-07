import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchPokemonList, fetchPokemonDetail, extractIdFromUrl, getSpriteUrl } from '../services/pokemonService';
import PokemonCard from '../components/PokemonCard';
import SearchInput from '../components/SearchInput';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { COLORS } from '../styles/colors';
import { SPACING } from '../styles/spacing';
import { TYPOGRAPHY } from '../styles/typography';

const PAGE_SIZE = 20;

export default function HomeScreen({ navigation }) {
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const debounceRef = useRef(null);

  // --- Carregamento inicial ---
  useEffect(() => {
    loadPokemon(0, true);
  }, []);

  async function loadPokemon(currentOffset = 0, reset = false) {
    try {
      if (reset) setLoading(true);
      else setLoadingMore(true);
      setError(null);

      const data = await fetchPokemonList(PAGE_SIZE, currentOffset);

      const basicList = data.results.map((p) => {
        const id = extractIdFromUrl(p.url);
        return {
          id,
          name: p.name,
          number: String(id).padStart(3, '0'),
          sprite: getSpriteUrl(id),
          types: [], // preenchido lazy no card via detalhe
        };
      });

      setPokemonList((prev) => (reset ? basicList : [...prev, ...basicList]));
      setOffset(currentOffset + PAGE_SIZE);
      setHasMore(!!data.next);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }

  // --- Busca com debounce ---
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!searchQuery.trim()) {
      setSearchResult(null);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearchLoading(true);
      setSearchResult(null);
      try {
        const detail = await fetchPokemonDetail(searchQuery.toLowerCase().trim());
        setSearchResult(detail ? [detail] : []);
      } catch {
        setSearchResult([]);
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [searchQuery]);

  // --- Pull to refresh ---
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPokemon(0, true);
  }, []);

  // --- Paginação infinita ---
  const onEndReached = () => {
    if (!loadingMore && !loading && hasMore && !searchQuery) {
      loadPokemon(offset);
    }
  };

  const displayList = searchQuery.trim()
    ? searchResult ?? []
    : pokemonList;

  const isSearching = searchQuery.trim() && searchLoading;

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="PokéDex" />
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  if (error && pokemonList.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="PokéDex" />
        <ErrorMessage message={error} onRetry={() => loadPokemon(0, true)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="PokéDex" />
      <SearchInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Buscar Pokémon..."
        loading={isSearching}
      />

      {searchQuery.trim() && !searchLoading && searchResult?.length === 0 && (
        <View style={styles.emptySearch}>
          <Text style={styles.emptyText}>Nenhum Pokémon encontrado para "{searchQuery}".</Text>
        </View>
      )}

      <FlatList
        data={displayList}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <PokemonCard
            pokemon={item}
            onPress={() => navigation.navigate('Detail', { id: item.id, name: item.name })}
          />
        )}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        initialNumToRender={20}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              color={COLORS.primary}
              style={styles.footerLoader}
            />
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  list: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.xl,
    paddingTop: SPACING.sm,
  },
  row: {
    justifyContent: 'space-between',
  },
  footerLoader: {
    marginVertical: SPACING.lg,
  },
  emptySearch: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontSize: TYPOGRAPHY.sizes.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
