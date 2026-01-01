import { CLICommand } from "./state.js";
import { State } from "./state.js";

export function getCommands(): Record<string, CLICommand> {
  return {
    exit: {
      name: "exit",
      description: "Exits the pokedex",
      callback: commandExit,
    },
    help: {
      name: "help",
      description: "Displays a help message",
      callback: commandHelp,
    },
    map: {
      name: "map",
      description: "Displays the next 20 locations in the Pokemon world",
      callback: commandMap,
    },
    mapb: {
      name: "mapb",
      description: "Displays the previous 20 locations in the Pokemon world",
      callback: commandMapBack,
    },
    explore: {
      name: "explore",
      description: "Explore a location to find Pokemon. Usage: explore <location_name>",
      callback: commandExplore,
    },
    catch: {
      name: "catch",
      description: "Attempt to catch a Pokemon. Usage: catch <pokemon_name>",
      callback: commandCatch,
    },
    inspect: {
      name: "inspect",
      description: "Inspect a caught Pokemon. Usage: inspect <pokemon_name>",
      callback: commandInspect,
    },
    pokedex: {
      name: "pokedex",
      description: "List all caught Pokemon in your Pokedex",
      callback: commandPokedex,
    },
  };
}

export async function commandExit() {
  console.log('Closing the Pokedex... Goodbye!');
  process.exit(0);
}

export async function commandHelp(state: State) {
  console.log("Welcome to the Pokedex!\nUsage:\n");
  for (const cmdName in state.commands) {
    const cmd = state.commands[cmdName];
    console.log(`- ${cmd.name}: ${cmd.description}`);
  }
}

export async function commandMap(state: State) {
  const pokeAPI = state.pokeAPI;
  const locations = await pokeAPI.fetchLocations(state.nextLocationsURL);
  for (let item of locations.results) {
      console.log(`- ${item.name}`);
  }
  state.nextLocationsURL = locations.next || undefined;
  state.prevLocationsURL = locations.previous || undefined;
}

export async function commandMapBack(state: State) {
  const pokeAPI = state.pokeAPI;
  const locations = await pokeAPI.fetchLocations(state.prevLocationsURL);
  for (let item of locations.results) {
      console.log(`- ${item.name}`);
  }
  state.nextLocationsURL = locations.next || undefined;
  state.prevLocationsURL = locations.previous || undefined;
}

export async function commandExplore(state: State, ...args: string[]) {
  const pokeAPI = state.pokeAPI;
  if (args.length === 0) {
    console.log("Please provide a location name to explore.");
    return;
  }
  const locationName = args[0];
  const location = await pokeAPI.fetchLocation(locationName);
  console.log(`Exploring ${locationName}...`);
  console.log("Found Pokemon:");
  for (const encounter of location.pokemon_encounters) {
    console.log(`- ${encounter.pokemon.name}`);
  }
}

export async function commandCatch(state: State, ...args: string[]) {
  if (args.length === 0) {
    console.log("Please provide a Pokemon name to catch.");
    return;
  }
  console.log("Throwing a Pokeball at " + args[0] + "...");
  const pokemonName = args[0];
  const pokeAPI = state.pokeAPI;
  const pokemon = await pokeAPI.fetchPokemon(pokemonName);
  if (!pokemon || !pokemon.name) {
    console.log(`Could not find Pokemon with name: ${pokemonName}`);
    return;
  }
  if (Math.random() < 0.6) {
    console.log(`${pokemon.name} escaped!`);
    return;
  }
  state.pokedex = state.pokedex || {};
  state.pokedex[pokemon.name] = pokemon;
  console.log(`${pokemon.name} was caught!`);
}

export async function commandInspect(state: State, ...args: string[]) {
  if (args.length === 0) {
    console.log("Please provide a Pokemon name to inspect.");
    return;
  }
  const pokemonName = args[0];
  state.pokedex = state.pokedex || {};
  const pokemon = state.pokedex[pokemonName];
  if (!pokemon) {
    console.log(`You do not have a Pokemon with the name: ${pokemonName}`);
    return;
  }
  console.log(`Name: ${pokemon.name}`);
  console.log(`Height: ${pokemon.height}`);
  console.log(`Weight: ${pokemon.weight}`);
  console.log(`Stats:`);
  for (const stat of pokemon.stats) {
    console.log(`- ${stat.stat.name}: ${stat.base_stat}`);
  }
  console.log(`Types:`);
  for (const type of pokemon.types) {
    console.log(`- ${type.type.name}`);
  }
}

export async function commandPokedex(state: State) {
  state.pokedex = state.pokedex || {};
  const pokemonNames = Object.keys(state.pokedex);
  if (pokemonNames.length === 0) {
    console.log("Your Pokedex is empty. Catch some Pokemon first!");
    return;
  }
  console.log("Your Pokedex contains the following Pokemon:");
  for (const name of pokemonNames) {
    console.log(`- ${name}`);
  }
}