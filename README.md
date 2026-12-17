# Sylve

An incremental game about a forest: grow bare ground into old-growth woodland, balance a living
food web, then let it burn and grow back stronger.

Un jeu incrémental sur une forêt : faire pousser une friche jusqu'à la forêt ancienne, équilibrer
un réseau vivant, puis la laisser brûler pour renaître plus forte.

**Status:** v1.0. A whole first forest takes about 40 hours, from bare ground to the Fire; each Fire keeps Ash and dormant seeds for permanent advantages and trials, and the next forest grows back faster. Nitrogen, weather, threats and a living food web shape every era. In English and in French, with a wiki built from the game data.

## Develop

Requires Node 22+.

```bash
npm install
npm run dev      # play locally, with the debug panel
npm run check    # types, lint, format, tests, simulation, build
```

- Wiki for players: `wiki.html` (linked from the game header), built from the game data
- Game design: [`docs/design.md`](docs/design.md)
- Decision log: [`docs/decisions.md`](docs/decisions.md)
- Working rules (for humans and AI assistants): [`CLAUDE.md`](CLAUDE.md)

URL options: `?lang=fr` for French (also in the settings, then remembered), `?debug` to show the debug panel in production.
