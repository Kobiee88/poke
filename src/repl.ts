import { type State } from './state.js';

export function cleanInput(input: string): string[] {
  const resultString: string[] = input.split(" ").map((s) => s.trim().toLowerCase()).filter((s) => s.length > 0);
  return resultString;
}

export function startREPL(state: State) {

  state.interface.prompt();

  state.interface.on('line', async (line: string) => {
    const cleaned = cleanInput(line);
    if (cleaned.length === 0) {
      state.interface.prompt();
      return;
    }
    const commands = state.commands;
    const commandName = cleaned[0];
    if (commandName in commands) {
      const command = commands[commandName];
      try {
        if (commandName === 'explore' || commandName === 'catch' || commandName === 'inspect') {
          await command.callback(state, ...cleaned.slice(1));
        } else {
          await command.callback(state);
        }
      } catch (error) {
        console.error(`Error executing command '${commandName}':`, error);
      }
    } else {
      console.log(`Unknown command: ${commandName}. Type 'help' for a list of commands.`);
    }
    //console.log(`Your command was: ${cleaned[0]}`);
    state.interface.prompt();
  }).on('close', () => {
    console.log('Exiting REPL. Goodbye!');
    process.exit(0);
  });
}