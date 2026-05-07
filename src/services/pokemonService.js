import api from './api';

const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';

/**
 * Busca lista paginada de pokémons.
 * @param {number} limit - Quantidade por página (default 20)
 * @param {number} offset - Offset para paginação
 * @returns {Promise<{results: Array, count: number, next: string|null}>}
 */
export async function fetchPokemonList(limit = 20, offset = 0) {
  const response = await api.get(`/pokemon?limit=${limit}&offset=${offset}`);
  return response.data;
}

/**
 * Busca detalhes completos de um Pokémon por nome ou ID.
 * @param {string|number} nameOrId
 * @returns {Promise<Object>} Dados detalhados do Pokémon
 */
export async function fetchPokemonDetail(nameOrId) {
  const response = await api.get(`/pokemon/${nameOrId}`);
  const data = response.data;

  return {
    id: data.id,
    name: data.name,
    number: String(data.id).padStart(3, '0'),
    types: data.types.map((t) => t.type.name),
    height: data.height / 10, // dm → metros
    weight: data.weight / 10, // hg → kg
    sprite: `${SPRITE_BASE}/${data.id}.png`,
    spriteFront: data.sprites.front_default,
    stats: {
      hp: data.stats.find((s) => s.stat.name === 'hp')?.base_stat ?? 0,
      attack: data.stats.find((s) => s.stat.name === 'attack')?.base_stat ?? 0,
      defense: data.stats.find((s) => s.stat.name === 'defense')?.base_stat ?? 0,
      specialAttack: data.stats.find((s) => s.stat.name === 'special-attack')?.base_stat ?? 0,
      specialDefense: data.stats.find((s) => s.stat.name === 'special-defense')?.base_stat ?? 0,
      speed: data.stats.find((s) => s.stat.name === 'speed')?.base_stat ?? 0,
    },
    abilities: data.abilities.map((a) => a.ability.name),
  };
}

/**
 * Busca Pokémons por nome (usa endpoint de busca direta).
 * Retorna array de 1 elemento ou array vazio se não encontrado.
 */
export async function searchPokemon(query) {
  try {
    const data = await fetchPokemonDetail(query.toLowerCase().trim());
    return [data];
  } catch {
    return [];
  }
}

/**
 * Retorna a URL do sprite para um ID numérico.
 */
export function getSpriteUrl(id) {
  return `${SPRITE_BASE}/${id}.png`;
}

/**
 * Extrai o ID numérico da URL de um recurso da PokéAPI.
 * Ex: "https://pokeapi.co/api/v2/pokemon/25/" → 25
 */
export function extractIdFromUrl(url) {
  const parts = url.split('/').filter(Boolean);
  return parseInt(parts[parts.length - 1], 10);
}
