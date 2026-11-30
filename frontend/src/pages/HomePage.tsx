import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Avatar } from '../components/Avatar';
import { LinkButton } from '../components/Button';
import { CategoryLogo } from '../components/CategoryLogo';
import { ArrowRightIcon, PlayIcon } from '../components/Icons';
import { usePlayer } from '../hooks/PlayerContext';
import { api } from '../lib/api';
import { formatNumber } from '../lib/format';
import type { GlobalStats } from '../lib/types';

/** Les six jeux couverts par le quiz (mêmes slugs que les catégories en base). */
const GAMES = [
  { slug: 'minecraft', name: 'Minecraft' },
  { slug: 'league-of-legends', name: 'League of Legends' },
  { slug: 'counter-strike', name: 'Counter-Strike' },
  { slug: 'fortnite', name: 'Fortnite' },
  { slug: 'pokemon', name: 'Pokémon' },
  { slug: 'world-of-warcraft', name: 'World of Warcraft' },
];

/** Modes de jeu, présentés comme dans un launcher : un numéro et un titre, pas d'icône. */
const MODES = [
  {
    to: '/solo',
    tag: 'Solo',
    title: 'Entraînement',
    text: '10 questions, 15 secondes chacune. Plus tu réponds vite, plus tu marques.',
  },
  {
    to: '/multi/create',
    tag: 'Multijoueur',
    title: 'Créer une partie',
    text: 'Nomme ta salle, discute avec les joueurs qui arrivent et défie jusqu’à 29 adversaires.',
  },
  {
    to: '/multi/join',
    tag: 'Multijoueur',
    title: 'Rejoindre une partie',
    text: 'Choisis une salle dans la liste des parties en attente, ou entre son code.',
  },
];

export function HomePage() {
  const { player } = usePlayer();
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .stats()
        .then((s) => {
          if (!alive) return;
          setStats(s);
          setStatsError(false);
        })
        .catch(() => alive && setStatsError(true));
    void load();
    const id = setInterval(load, 15_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const value = (n: number | undefined) => (n !== undefined ? formatNumber(n) : statsError ? '—' : '…');

  return (
    <div className="space-y-16">
      {/* --- Bandeau principal : centré, comme l'écran titre d'un jeu ------------- */}
      <section className="flex animate-fade-up flex-col items-center pt-6 text-center sm:pt-12">
        <p className="text-sm font-medium text-slate-400">Quiz gaming en temps réel</p>
        <h1 className="mt-4 font-display text-6xl font-semibold uppercase leading-[0.88] text-white sm:text-8xl">
          Gaming Quiz
          <span className="block text-neon-cyan">Battle</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-slate-300">
          Des questions chronométrées sur six jeux, en solo ou jusqu’à 30 joueurs dans la même salle.
        </p>

        {/* Les jeux au programme, comme un écran de sélection */}
        <ul className="mt-8 grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-6 sm:gap-x-6" aria-label="Jeux au programme">
          {GAMES.map((g) => (
            <li key={g.slug} className="flex w-20 flex-col items-center gap-2">
              <CategoryLogo slug={g.slug} name={g.name} size="lg" />
              <span className="text-xs leading-tight text-slate-400">{g.name}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <LinkButton to="/solo" size="lg">
            <PlayIcon className="h-4 w-4" />
            Jouer en solo
          </LinkButton>
          <LinkButton to="/multi/join" variant="secondary" size="lg">
            Multijoueur
          </LinkButton>
        </div>

        {/* Joueur connecté (ou invitation à choisir un pseudo) */}
        {player ? (
          <Link to="/profile" className="mt-5 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white">
            <Avatar id={player.avatar} size="xs" />
            Connecté en tant que <span className="font-medium text-slate-100">{player.pseudo}</span>
          </Link>
        ) : (
          <Link to="/profile" className="mt-5 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white">
            Pas encore de pseudo ? <span className="font-medium text-slate-100">Choisir mon pseudo</span>
            <ArrowRightIcon />
          </Link>
        )}

        {/* Chiffres en direct, dans une barre façon tableau de score */}
        <dl className="mt-12 grid w-full max-w-2xl grid-cols-3 divide-x divide-white/[0.08] rounded-xl border border-white/[0.08] bg-ink-900 py-5">
          <div className="px-2">
            <dt className="flex items-center justify-center gap-2 text-sm text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-neon-green" aria-hidden="true" />
              En ligne
            </dt>
            <dd className="mt-2 font-display text-3xl font-semibold leading-none tabular-nums text-white">{value(stats?.onlinePlayers)}</dd>
          </div>
          <div className="px-2">
            <dt className="text-sm text-slate-400">Questions</dt>
            <dd className="mt-2 font-display text-3xl font-semibold leading-none tabular-nums text-white">{value(stats?.questionCount)}</dd>
          </div>
          <div className="px-2">
            <dt className="text-sm text-slate-400">Parties jouées</dt>
            <dd className="mt-2 font-display text-3xl font-semibold leading-none tabular-nums text-white">{value(stats?.finishedGames)}</dd>
          </div>
        </dl>
      </section>

      {/* --- Modes de jeu ------------------------------------------------------ */}
      <section aria-labelledby="modes-title">
        <h2 id="modes-title" className="mb-4 text-sm font-medium text-slate-400">
          Modes de jeu
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {MODES.map((m, i) => (
            <Link
              key={m.to}
              to={m.to}
              className="card group flex min-h-52 flex-col p-6 transition-colors duration-150 hover:border-white/15 hover:bg-ink-850"
            >
              <span className="flex items-baseline justify-between text-sm text-slate-400">
                {m.tag}
                <span className="font-mono text-xs tabular-nums text-slate-500">0{i + 1}</span>
              </span>
              <h3 className="mt-2 font-display text-3xl font-semibold leading-none text-white">{m.title}</h3>
              <p className="mt-3 text-sm text-slate-400">{m.text}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-slate-300 transition-colors group-hover:text-neon-cyan">
                C’est parti <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* --- Classement et infrastructure ------------------------------------- */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link to="/leaderboard" className="card group flex items-center gap-4 p-5 transition-colors hover:border-white/15 hover:bg-ink-850">
          <span className="min-w-0">
            <span className="block text-sm text-neon-amber">Hall of fame</span>
            <span className="block font-display text-2xl font-semibold leading-tight text-white">Classement général</span>
            <span className="text-sm text-slate-400">Les meilleurs joueurs, au global et par catégorie</span>
          </span>
          <ArrowRightIcon className="ml-auto h-5 w-5 shrink-0 text-slate-500 transition-colors group-hover:text-slate-200" />
        </Link>
        <Link to="/cloud-dashboard" className="card group flex items-center gap-4 p-5 transition-colors hover:border-white/15 hover:bg-ink-850">
          <span className="min-w-0">
            <span className="block text-sm text-slate-400">Infrastructure</span>
            <span className="block font-display text-2xl font-semibold leading-tight text-white">Tableau de bord Cloud</span>
            <span className="text-sm text-slate-400">Quelle instance répond ? Observe le load balancing en direct</span>
          </span>
          <ArrowRightIcon className="ml-auto h-5 w-5 shrink-0 text-slate-500 transition-colors group-hover:text-slate-200" />
        </Link>
      </section>
    </div>
  );
}
