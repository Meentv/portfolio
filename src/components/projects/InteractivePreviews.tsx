import React, { useState } from 'react';
import { ExternalLink, RotateCcw, Globe } from 'lucide-react';
import type { ProjectCaseStudy } from '../../data/portfolioData';

/**
 * Interactive 90 FALL Chess encounter snippet for the case study view.
 * Allows visitors to make opening moves on an antique ivory/obsidian board
 * or toggle the actual live Vercel site embed.
 */
const INITIAL_BOARD: string[][] = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
];

const PIECE_UNICODE: Record<string, string> = {
  K: '♔',
  Q: '♕',
  R: '♖',
  B: '♗',
  N: '♘',
  P: '♙',
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

export const ChessInteractivePreview: React.FC<{ liveUrl?: string }> = ({ liveUrl }) => {
  const [board, setBoard] = useState<string[][]>(() => INITIAL_BOARD.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [turn, setTurn] = useState<'white' | 'black'>('white');
  const [moves, setMoves] = useState<string[]>([]);

  const files = 'abcdefgh';

  const isWhite = (p: string) => p !== '' && p === p.toUpperCase();

  const handleSquareClick = (r: number, c: number) => {
    const piece = board[r][c];

    if (!selected) {
      if (!piece) return;
      if (turn === 'white' && !isWhite(piece)) return;
      if (turn === 'black' && isWhite(piece)) return;
      setSelected([r, c]);
      return;
    }

    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }

    const movingPiece = board[sr][sc];
    // Prevent capturing own piece
    if (piece && isWhite(piece) === isWhite(movingPiece)) {
      setSelected([r, c]);
      return;
    }

    const next = board.map((row) => [...row]);
    next[r][c] = movingPiece;
    next[sr][sc] = '';
    setBoard(next);
    setSelected(null);
    setTurn(turn === 'white' ? 'black' : 'white');

    const notation = `${movingPiece.toUpperCase() === 'P' ? '' : movingPiece.toUpperCase()}${files[sc]}${8 - sr} → ${files[c]}${8 - r}`;
    setMoves((prev) => [...prev.slice(-5), notation]);
  };

  const resetBoard = () => {
    setBoard(INITIAL_BOARD.map((r) => [...r]));
    setSelected(null);
    setTurn('white');
    setMoves([]);
  };

  return (
    <div className="rounded-xl border border-[#B8955A]/30 bg-[#15130F] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B8955A] uppercase">
            90 FALL · Interactive Board Study
          </div>
          <div className="text-xs text-[#E8DFCC]/70 mt-0.5">
            Select a piece and square to test the encounter board ({turn} to move)
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetBoard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#B8955A]/30 text-xs text-[#E8DFCC] hover:bg-[#B8955A]/15 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B8955A] text-[#15130F] text-xs font-semibold hover:bg-[#d2ad6e] transition-colors"
            >
              <span>Play Full Stockfish Match</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 flex justify-center">
          <div className="grid grid-cols-8 w-full max-w-[320px] aspect-square border border-[#B8955A]/45 rounded overflow-hidden">
            {board.map((row, r) =>
              row.map((cell, c) => {
                const dark = (r + c) % 2 === 1;
                const isSel = selected?.[0] === r && selected?.[1] === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleSquareClick(r, c)}
                    aria-label={`Square ${files[c]}${8 - r}`}
                    className={`flex items-center justify-center text-xl sm:text-2xl transition-colors ${
                      isSel
                        ? 'bg-[#B8955A]/55'
                        : dark
                          ? 'bg-[#1D1A14] hover:bg-[#2A251C]'
                          : 'bg-[#3A3327] hover:bg-[#494032]'
                    }`}
                  >
                    <span className={isWhite(cell) ? 'text-[#F6F1E6]' : 'text-[#C5A46D]'}>
                      {cell ? PIECE_UNICODE[cell] : ''}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="md:col-span-5 space-y-3 text-xs text-[#E8DFCC]/80">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#B8955A]">
            Engine Architecture
          </div>
          <p className="leading-relaxed">
            The full live deployment runs Stockfish 19 WebAssembly (NNUE) directly in the
            browser alongside chess.js state validation and a narrative match flow.
          </p>
          <div className="pt-2 border-t border-white/10">
            <div className="font-mono-tech text-[11px] text-[#9D9DA6] mb-1.5">
              Recent Board Moves
            </div>
            {moves.length === 0 ? (
              <div className="text-[#9D9DA6]">Click any white piece to open.</div>
            ) : (
              <div className="flex flex-wrap gap-2 font-mono-tech text-[11px] text-[#E8DFCC]">
                {moves.map((m, i) => (
                  <span key={`${m}-${i}`}>{m}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive orbital explorer preview for Meen Cosmos.
 */
const PLANETS = [
  { name: 'Mercury', orbit: 42, size: 7, speed: 4.5, color: '#B5B2A8', distance: '0.39 AU' },
  { name: 'Venus', orbit: 64, size: 10, speed: 7.2, color: '#E3C38D', distance: '0.72 AU' },
  { name: 'Earth', orbit: 88, size: 11, speed: 10, color: '#78B6E8', distance: '1.00 AU' },
  { name: 'Mars', orbit: 112, size: 8, speed: 14, color: '#D47B5B', distance: '1.52 AU' },
  { name: 'Jupiter', orbit: 142, size: 18, speed: 22, color: '#D7B996', distance: '5.20 AU' },
];

export const CosmosInteractivePreview: React.FC = () => {
  const [selectedPlanet, setSelectedPlanet] = useState(PLANETS[2]);
  const [paused, setPaused] = useState(false);

  return (
    <div className="rounded-xl border border-[#A7DDE1]/25 bg-[#090A0F] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono-tech text-[11px] tracking-[0.22em] text-[#A7DDE1] uppercase">
            Meen Cosmos · Interactive Orbital View
          </div>
          <div className="text-xs text-[#E8E7E2]/70 mt-0.5">
            Select a planet to inspect its orbital distance around the solar core
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="px-3 py-1.5 rounded-lg border border-[#A7DDE1]/30 text-xs text-[#E8E7E2] hover:bg-[#A7DDE1]/10 transition-colors"
        >
          {paused ? 'Resume Orbits' : 'Pause Orbits'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 flex items-center justify-center py-4">
          <svg
            viewBox="-165 -165 330 330"
            className="w-full max-w-[300px] aspect-square"
            role="img"
            aria-label="Interactive Solar System Orbital Diagram"
          >
            {/* Sun */}
            <circle cx="0" cy="0" r="18" fill="#F6D57A" />
            <circle cx="0" cy="0" r="25" fill="#F6D57A" opacity="0.18" />

            {PLANETS.map((planet, i) => {
              const angle = (i * 1.15) - 0.6;
              const x = Math.cos(angle) * planet.orbit;
              const y = Math.sin(angle) * planet.orbit;
              const active = selectedPlanet.name === planet.name;
              return (
                <g key={planet.name}>
                  <circle
                    cx="0"
                    cy="0"
                    r={planet.orbit}
                    fill="none"
                    stroke={active ? '#A7DDE1' : 'rgba(232,231,226,0.14)'}
                    strokeWidth={active ? 1.4 : 0.8}
                  />
                  <g
                    style={{
                      transformOrigin: '0px 0px',
                      animation: paused
                        ? 'none'
                        : `spin ${planet.speed}s linear infinite`,
                    }}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={planet.size}
                      fill={planet.color}
                      stroke={active ? '#E8E7E2' : 'none'}
                      strokeWidth="1.5"
                      className="cursor-pointer"
                      onClick={() => setSelectedPlanet(planet)}
                    />
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {PLANETS.map((planet) => (
              <button
                key={planet.name}
                type="button"
                onClick={() => setSelectedPlanet(planet)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  selectedPlanet.name === planet.name
                    ? 'border-[#A7DDE1] bg-[#A7DDE1]/15 text-[#E8E7E2]'
                    : 'border-white/10 text-[#9D9DA6] hover:text-[#E8E7E2]'
                }`}
              >
                {planet.name}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-lg border border-white/10 bg-[#10121B] space-y-1.5">
            <div className="font-display text-lg font-bold text-[#E8E7E2]">
              {selectedPlanet.name}
            </div>
            <div className="font-mono-tech text-xs text-[#A7DDE1]">
              Mean Solar Distance: {selectedPlanet.distance}
            </div>
            <p className="text-xs text-[#9D9DA6] leading-relaxed">
              Orbital exploration study inspired by the Meen Cosmos space interface.
            </p>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export const LiveWebsitePreview: React.FC<{ project: ProjectCaseStudy }> = ({ project }) => {
  if (!project.liveUrl) return null;

  return (
    <div className="rounded-xl border border-white/15 bg-[#090A0F] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-white/10 bg-[#10121B]">
        <div className="flex items-center gap-2 text-xs font-mono-tech text-[#9D9DA6] truncate">
          <Globe className="w-3.5 h-3.5 text-[#A7DDE1] shrink-0" />
          <span className="truncate">{project.liveUrl}</span>
        </div>
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A7DDE1] hover:underline whitespace-nowrap shrink-0"
        >
          <span>Open Full Tab</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
      <iframe
        src={project.liveUrl}
        title={`${project.title} live website preview`}
        className="w-full h-[420px] bg-white"
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
      />
    </div>
  );
};
