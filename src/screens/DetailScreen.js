import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { fetchPokemonDetail } from '../services/pokemonService';
import TypeBadge from '../components/TypeBadge';
import StatBar from '../components/StatBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { COLORS } from '../styles/colors';
import { TYPOGRAPHY } from '../styles/typography';
import { SPACING, RADIUS } from '../styles/spacing';

const { width } = Dimensions.get('window');
const FAVORITES_KEY = '@pokedex_favorites';

export default function DetailScreen({ route, navigation }) {
  const { id, name } = route.params;

  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    loadDetail();
    checkFavorite();
  }, [id]);

  async function loadDetail() {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchPokemonDetail(id);
      setPokemon(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function checkFavorite() {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const favorites = stored ? JSON.parse(stored) : [];
      setIsFavorite(favorites.some((f) => f.id === id));
    } catch {}
  }

  async function toggleFavorite() {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      let favorites = stored ? JSON.parse(stored) : [];

      if (isFavorite) {
        favorites = favorites.filter((f) => f.id !== id);
      } else {
        favorites.push({
          id: pokemon.id,
          name: pokemon.name,
          number: pokemon.number,
          sprite: pokemon.sprite,
          types: pokemon.types,
        });
      }

      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      setIsFavorite(!isFavorite);
    } catch (err) {
      console.warn('Erro ao salvar favorito:', err);
    }
  }

  const typeColor = pokemon?.types?.[0]
    ? COLORS.types[pokemon.types[0]] || COLORS.primary
    : COLORS.primary;

  const stats = pokemon
    ? [
        { label: 'HP', value: pokemon.stats.hp, color: '#FF5959' },
        { label: 'ATK', value: pokemon.stats.attack, color: '#F5AC78' },
        { label: 'DEF', value: pokemon.stats.defense, color: '#FAE078' },
        { label: 'SP.ATK', value: pokemon.stats.specialAttack, color: '#9DB7F5' },
        { label: 'SP.DEF', value: pokemon.stats.specialDefense, color: '#A7DB8D' },
        { label: 'VEL', value: pokemon.stats.speed, color: '#FA92B2' },
      ]
    : [];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header com cor do tipo */}
      <View style={[styles.topBar, { backgroundColor: typeColor }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerName} numberOfLines={1}>
          {name.charAt(0).toUpperCase() + name.slice(1)}
        </Text>
        <TouchableOpacity onPress={toggleFavorite} style={styles.favBtn} disabled={!pokemon}>
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={24}
            color="#fff"
          />
        </TouchableOpacity>
      </View>

      {loading && <LoadingSpinner />}

      {error && (
        <ErrorMessage message={error} onRetry={loadDetail} />
      )}

      {!loading && pokemon && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Sprite */}
          <View style={[styles.spriteContainer, { backgroundColor: typeColor }]}>
            <Text style={styles.numberText}>#{pokemon.number}</Text>
            <Image
              source={{ uri: pokemon.sprite }}
              style={styles.sprite}
              contentFit="contain"
              cachePolicy="memory-disk"
              placeholder="🔴"
            />
          </View>

          {/* Card de informações */}
          <View style={styles.infoCard}>
            {/* Tipos */}
            <View style={styles.typesRow}>
              {pokemon.types.map((type) => (
                <TypeBadge key={type} type={type} />
              ))}
            </View>

            {/* Sobre */}
            <Text style={[styles.sectionTitle, { color: typeColor }]}>Sobre</Text>
            <View style={styles.aboutRow}>
              <View style={styles.aboutItem}>
                <Ionicons name="scale-outline" size={20} color={COLORS.textSecondary} />
                <Text style={styles.aboutValue}>{pokemon.weight} kg</Text>
                <Text style={styles.aboutLabel}>Peso</Text>
              </View>
              <View style={styles.aboutDivider} />
              <View style={styles.aboutItem}>
                <Ionicons name="resize-outline" size={20} color={COLORS.textSecondary} />
                <Text style={styles.aboutValue}>{pokemon.height} m</Text>
                <Text style={styles.aboutLabel}>Altura</Text>
              </View>
              <View style={styles.aboutDivider} />
              <View style={styles.aboutItem}>
                <Ionicons name="flash-outline" size={20} color={COLORS.textSecondary} />
                <Text style={styles.aboutValue} numberOfLines={2}>
                  {pokemon.abilities.slice(0, 2).join('\n')}
                </Text>
                <Text style={styles.aboutLabel}>Habilidades</Text>
              </View>
            </View>

            {/* Stats */}
            <Text style={[styles.sectionTitle, { color: typeColor }]}>Stats Base</Text>
            {stats.map((stat) => (
              <StatBar
                key={stat.label}
                label={stat.label}
                value={stat.value}
                color={stat.color}
                accentColor={typeColor}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
  },
  backBtn: {
    padding: SPACING.sm,
  },
  headerName: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontSize: TYPOGRAPHY.sizes.xl,
    color: '#fff',
    marginLeft: SPACING.sm,
    textTransform: 'capitalize',
  },
  favBtn: {
    padding: SPACING.sm,
  },
  spriteContainer: {
    alignItems: 'center',
    paddingBottom: SPACING.xxxl,
    paddingTop: SPACING.sm,
  },
  numberText: {
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontSize: TYPOGRAPHY.sizes.lg,
    color: 'rgba(255,255,255,0.7)',
    alignSelf: 'flex-start',
    marginLeft: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  sprite: {
    width: width * 0.55,
    height: width * 0.55,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxxl,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    marginTop: -SPACING.xxxl,
    paddingTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxxl,
    minHeight: 400,
  },
  typesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontSize: TYPOGRAPHY.sizes.lg,
    marginBottom: SPACING.md,
    marginTop: SPACING.lg,
    textAlign: 'center',
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    paddingVertical: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  aboutItem: {
    alignItems: 'center',
    flex: 1,
    gap: SPACING.xs,
  },
  aboutValue: {
    fontFamily: TYPOGRAPHY.fonts.semibold,
    fontSize: TYPOGRAPHY.sizes.base,
    color: COLORS.textPrimary,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  aboutLabel: {
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },
  aboutDivider: {
    width: 1,
    height: '80%',
    backgroundColor: COLORS.border,
    alignSelf: 'center',
  },
});
