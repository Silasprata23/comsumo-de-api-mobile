import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { fetchPokemonDetail } from '../services/pokemonService';
import TypeBadge from './TypeBadge';
import { COLORS } from '../styles/colors';
import { TYPOGRAPHY } from '../styles/typography';
import { SPACING, RADIUS } from '../styles/spacing';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - SPACING.base * 2 - SPACING.md) / 2;

export default function PokemonCard({ pokemon, onPress }) {
  const [types, setTypes] = useState(pokemon.types || []);

  // Carrega os tipos se não vieram na listagem básica
  useEffect(() => {
    if (!pokemon.types || pokemon.types.length === 0) {
      fetchPokemonDetail(pokemon.id)
        .then((detail) => setTypes(detail.types))
        .catch(() => {});
    }
  }, [pokemon.id]);

  const bgColor = types[0] ? COLORS.types[types[0]] || COLORS.primary : COLORS.primary;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: bgColor }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Círculo decorativo */}
      <View style={styles.circle} />

      <View style={styles.info}>
        <Text style={styles.number}>#{pokemon.number}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
        </Text>
        <View style={styles.badges}>
          {types.slice(0, 2).map((type) => (
            <TypeBadge key={type} type={type} small />
          ))}
        </View>
      </View>

      <Image
        source={{ uri: pokemon.sprite }}
        style={styles.sprite}
        contentFit="contain"
        cachePolicy="memory-disk"
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-end',
    overflow: 'hidden',
    position: 'relative',
    minHeight: 120,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  circle: {
    position: 'absolute',
    right: -20,
    bottom: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  info: {
    flex: 1,
    zIndex: 2,
  },
  number: {
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontSize: TYPOGRAPHY.sizes.xs,
    color: 'rgba(0,0,0,0.3)',
    marginBottom: 2,
  },
  name: {
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontSize: TYPOGRAPHY.sizes.base,
    color: '#fff',
    marginBottom: SPACING.xs,
    textTransform: 'capitalize',
  },
  badges: {
    flexDirection: 'column',
    gap: 3,
  },
  sprite: {
    width: 80,
    height: 80,
    position: 'absolute',
    right: -4,
    bottom: -4,
    zIndex: 1,
  },
});
