import { PokeCache } from "./pokecache.js";
import { Pokemon } from "./state.js";

export class PokeAPI {
  private static readonly baseURL = "https://pokeapi.co/api/v2";
  private static pokeCache: PokeCache = new PokeCache(60000);

  constructor() {
  }

  async fetchLocations(pageURL?: string): Promise<ShallowLocations> {
    const url = pageURL ? pageURL : PokeAPI.baseURL + "/location-area/";
    if (PokeAPI.pokeCache.get<ShallowLocations>(url)) {
        return PokeAPI.pokeCache.get<ShallowLocations>(url) as ShallowLocations;
    }
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        const result = await response.json();
        PokeAPI.pokeCache.add<ShallowLocations>(url, result as ShallowLocations);
        return result as ShallowLocations;
    } catch (error) {
        console.error(error);
        return {} as ShallowLocations;
    }
  }

  async fetchLocation(locationName: string): Promise<Location> {
    const url = `${PokeAPI.baseURL}/location-area/${locationName}`;
    if (PokeAPI.pokeCache.get<Location>(url)) {
        return PokeAPI.pokeCache.get<Location>(url) as Location;
    }
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        const result = await response.json();
        PokeAPI.pokeCache.add<Location>(url, result as Location);
        return result as Location;
    } catch (error) {
        console.error(error);
        return {} as Location;
    }
  }

  async fetchPokemon(pokemonName: string): Promise<Pokemon> {
    const url = `${PokeAPI.baseURL}/pokemon/${pokemonName}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        const result = await response.json();
        return result as Pokemon;
    } catch (error) {
        console.error(error);
        return {} as Pokemon;
    }
  }
}

export type ShallowLocations = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Array<{
    name: string;
    url: string;
  }>;
};

export type Location = {
  encounter_method_rates: Array<{
    encounter_method: {
      name: string;
      url: string;
    };
    version_details: Array<{
      rate: number;
      version: {
        name: string;
        url: string;
      };
    }>;
  }>;
  game_index: number;
  id: number;
  location: {
    name: string;
    url: string;
  };
  name: string;
  names: Array<{
    language: {
      name: string;
      url: string;
    };
    name: string;
  }>;
  pokemon_encounters: Array<{
    pokemon: {
      name: string;
      url: string;
    };
    version_details: Array<{
      encounter_details: Array<{
        chance: number;
        condition_values: Array<{
          name: string;
          url: string;
        }>;
        max_level: number;
        method: {
          name: string;
          url: string;
        };
        min_level: number;
      }>;
      max_chance: number;
      version: {
        name: string;
        url: string;
      };
    }>;
  }>;
};