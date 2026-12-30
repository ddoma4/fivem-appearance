interface Texts {
  notFound: string;
  opened: string;
  usage: string;
}

function loadTexts(locale: string): Texts | undefined {
  try {
    return JSON.parse(LoadResourceFile(GetCurrentResourceName(), `locales/${locale}.json`)).command;
  } catch {
    return undefined;
  }
}

const texts = loadTexts(GetConvar('fivem-appearance:locale', 'en')) ?? loadTexts('en');

function reply(source: number, type: 'success' | 'error', message: string): void {
  if (source === 0) {
    console.log(message);
  } else if (GetResourceState('ox_lib') === 'started') {
    emitNet('ox_lib:notify', source, { type, description: message });
  } else {
    emitNet('chat:addMessage', source, { args: [message] });
  }
}

// Restricted: only for those with the `command.skin` permission, which group.admin has by default.
RegisterCommand(
  'skin',
  (source: number, args: string[]) => {
    if (source === 0 && !args[0]) {
      reply(source, 'error', texts.usage);
      return;
    }

    const target = args[0] ? Number(args[0]) : source;
    const name = Number.isInteger(target) && target > 0 ? GetPlayerName(String(target)) : null;

    if (!name) {
      reply(source, 'error', texts.notFound.replace('%s', args[0]));
      return;
    }

    emitNet('fivem-appearance:open', target);

    if (target !== source) reply(source, 'success', texts.opened.replace('%s', () => name));
  },
  true,
);
