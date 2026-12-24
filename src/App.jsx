import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const SNAKES = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 };
const LADDERS = { 2: 23, 4: 14, 8: 30, 21: 42, 28: 76, 50: 67, 71: 92, 80: 99 };
const COLORS = ["coral", "blue"];

function createBoard() {
  return Array.from({ length: 100 }, (_, index) => {
    const row = Math.floor(index / 10);
    const col = index % 10;
    const base = (9 - row) * 10 + 1;
    return row % 2 === 0 ? base + col : base + (9 - col);
  });
}

const BOARD = createBoard();

function PipDice({ value, rolling }) {
  return (
    <div className={`dice-face ${rolling ? "is-rolling" : ""}`} aria-label={`Dice shows ${value}`}>
      {Array.from({ length: value }, (_, i) => <span className="pip" key={i} />)}
    </div>
  );
}

export default function App() {
  const [names, setNames] = useState(["Player 1", "Player 2"]);
  const [players, setPlayers] = useState([
    { name: "Player 1", position: 0, color: COLORS[0] },
    { name: "Player 2", position: 0, color: COLORS[1] },
  ]);
  const [started, setStarted] = useState(false);
  const [turn, setTurn] = useState(0);
  const [dice, setDice] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [winner, setWinner] = useState(null);
  const [message, setMessage] = useState("Roll the dice to begin your journey.");
  const [lastMove, setLastMove] = useState(null);
  const rollTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(rollTimer.current), []);

  const occupied = useMemo(() => {
    const map = {};
    players.forEach((player, index) => {
      if (player.position > 0) (map[player.position] ||= []).push(index);
    });
    return map;
  }, [players]);

  function startGame(event) {
    event.preventDefault();
    window.clearTimeout(rollTimer.current);
    const cleanNames = names.map((name, index) => name.trim() || `Player ${index + 1}`);
    setNames(cleanNames);
    setPlayers(cleanNames.map((name, index) => ({ name, position: 0, color: COLORS[index] })));
    setTurn(0);
    setDice(1);
    setWinner(null);
    setLastMove(null);
    setMessage("Game on! " + cleanNames[0] + " rolls first.");
    setStarted(true);
  }

  function resetGame() {
    window.clearTimeout(rollTimer.current);
    setPlayers(names.map((name, index) => ({ name, position: 0, color: COLORS[index] })));
    setTurn(0);
    setDice(1);
    setWinner(null);
    setRolling(false);
    setLastMove(null);
    setMessage("New round! " + names[0] + " rolls first.");
  }

  function rollDice() {
    if (!started || rolling || winner !== null) return;
    setRolling(true);
    const value = Math.floor(Math.random() * 6) + 1;
    rollTimer.current = window.setTimeout(() => {
      setDice(value);
      const active = players[turn];
      const previous = active.position;
      const attempted = previous + value;
      if (attempted > 100) {
        setMessage(`${active.name} rolled a ${value}. Need an exact roll to reach 100!`);
        setLastMove({ type: "wait", from: previous, to: previous, value });
        setTurn((turn + 1) % 2);
        setRolling(false);
        return;
      }

      let destination = attempted;
      let eventType = "move";
      if (SNAKES[destination]) {
        destination = SNAKES[destination];
        eventType = "snake";
      } else if (LADDERS[destination]) {
        destination = LADDERS[destination];
        eventType = "ladder";
      }

      const nextPlayers = players.map((player, index) =>
        index === turn ? { ...player, position: destination } : player
      );
      setPlayers(nextPlayers);
      setLastMove({ type: eventType, from: attempted, to: destination, value });

      if (destination === 100) {
        setWinner(turn);
        setMessage(`🎉 ${active.name} wins the game! What a climb!`);
      } else if (eventType === "snake") {
        setMessage(`Oh no! ${active.name} landed on ${attempted} and slid down to ${destination}.`);
        setTurn((turn + 1) % 2);
      } else if (eventType === "ladder") {
        setMessage(`Wonderful! ${active.name} climbed from ${attempted} to ${destination}.`);
        setTurn((turn + 1) % 2);
      } else {
        setMessage(`${active.name} moved to square ${destination}.`);
        setTurn((turn + 1) % 2);
      }
      setRolling(false);
    }, 650);
  }

  return (
    <main className="game-page">
      <header className="topbar">
        <a className="wordmark" href="#" aria-label="Playroom home"><span className="wordmark-icon">✳</span> PLAYROOM<span className="wordmark-dot">.</span></a>
        <div className="topbar-note"><span className="online-dot" /> THE CLASSIC, TOGETHER</div>
        <button className="text-button" onClick={() => { setStarted(false); resetGame(); }}>New game ↗</button>
      </header>

      <section className="intro">
        <div className="intro-copy">
          <p className="eyebrow">A LITTLE LUCK. A LOT OF FUN.</p>
          <h1>Snakes <em>&</em><br/>Ladders<span>.</span></h1>
          <p className="intro-description">Climb a little higher. Watch your step. The finish line is just around the corner.</p>
          <div className="game-facts"><span>↗ 2 players</span><span>100 squares</span><span>1 lucky dice</span></div>
        </div>
        <aside className="rules-card">
          <span className="rules-number">HOW TO PLAY / 01</span>
          <div className="rule-line"><span className="rule-icon ladder-icon">↗</span><p><strong>Find a ladder</strong><br/>Climb up and get ahead.</p></div>
          <div className="rule-line"><span className="rule-icon snake-icon">↘</span><p><strong>Watch for snakes</strong><br/>They'll send you sliding back.</p></div>
          <div className="rule-line"><span className="rule-icon finish-icon">★</span><p><strong>Reach square 100</strong><br/>You need the exact number to win.</p></div>
        </aside>
      </section>

      {!started ? (
        <section className="setup-card">
          <div><p className="eyebrow">BEFORE WE BEGIN</p><h2>Who's playing today?</h2><p className="setup-copy">Pick your names, then let the good times roll.</p></div>
          <form className="setup-form" onSubmit={startGame}>
            <label>PLAYER ONE<input maxLength={18} value={names[0]} onChange={e => setNames([e.target.value, names[1]])} placeholder="Enter first name"/></label>
            <label>PLAYER TWO<input maxLength={18} value={names[1]} onChange={e => setNames([names[0], e.target.value])} placeholder="Enter second name"/></label>
            <button className="primary-button" type="submit">Start the game <span>→</span></button>
          </form>
        </section>
      ) : (
        <section className="play-layout">
          <div className="board-wrap">
            <div className="board-heading"><div><p className="eyebrow">THE GAME BOARD</p><h2>Make your move.</h2></div><span className="board-count">01 — 100</span></div>
            <div className="board-grid" role="grid" aria-label="Snakes and ladders game board">
              {BOARD.map((number) => {
                const isSnake = Boolean(SNAKES[number]);
                const isLadder = Boolean(LADDERS[number]);
                const tokens = occupied[number] || [];
                return <div className={`board-cell tone-${Math.floor((number - 1) / 10) % 2} ${isSnake ? "has-snake" : ""} ${isLadder ? "has-ladder" : ""} `} key={number} role="gridcell" aria-label={`Square ${number}`}>
                  <span className="cell-number">{number}</span>
                  {isSnake && <span className="cell-mark snake-mark" title={`Snake to ${SNAKES[number]}`}>↘</span>}
                  {isLadder && <span className="cell-mark ladder-mark" title={`Ladder to ${LADDERS[number]}`}>↗</span>}
                  {tokens.length > 0 && <span className="tokens">{tokens.map(index => <i className={`player-token ${players[index].color}`} key={index} title={players[index].name}>{players[index].name.slice(0, 1).toUpperCase()}</i>)}</span>}
                  {number === 100 && <span className="finish-flag">★</span>}
                </div>;
              })}
            </div>
            <div className="board-legend"><span><i className="legend-dot coral"/> {players[0].name}</span><span><i className="legend-dot blue"/> {players[1].name}</span><span><b className="legend-up">↗</b> Ladder</span><span><b className="legend-down">↘</b> Snake</span></div>
          </div>

          <aside className="game-sidebar">
            <div className="turn-card">
              <p className="eyebrow">CURRENT TURN</p>
              <div className="turn-player"><i className={`legend-dot ${players[turn].color}`}/><strong>{winner !== null ? "Game over" : players[turn].name}</strong></div>
              <div className="dice-area"><PipDice value={dice} rolling={rolling}/><span>{rolling ? "Rolling…" : "Your lucky number"}</span></div>
              <button className="roll-button" onClick={rollDice} disabled={rolling || winner !== null}>{rolling ? "Rolling the dice…" : winner !== null ? "Winner!" : "Roll the dice"} <span>↗</span></button>
              <p className="turn-message" aria-live="polite">{message}</p>
            </div>
            <div className="score-card">
              <div className="score-heading"><span>PLAYER STANDINGS</span><span>POSITION</span></div>
              {players.map((player, index) => <div className={`score-player ${turn === index && winner === null ? "is-active" : ""}`} key={player.color}>
                <div className="score-name"><i className={`legend-dot ${player.color}`}/><span>{player.name}</span>{winner === index && <b>WINNER</b>}</div>
                <strong>{player.position || "START"}</strong>
                <div className="progress-track"><i style={{ width: `${player.position}%` }} /></div>
              </div>)}
              <button className="reset-button" onClick={resetGame}>↻ Restart round</button>
            </div>
            {lastMove && <div className="last-move"><span className="eyebrow">LAST MOVE</span><strong>{lastMove.type === "snake" ? "Slid down" : lastMove.type === "ladder" ? "Climbed up" : lastMove.type === "wait" ? "Not quite" : "Moved forward"}</strong><span>Rolled {lastMove.value} · {lastMove.from === lastMove.to ? `Stayed at ${lastMove.to || "start"}` : `${lastMove.from} → ${lastMove.to}`}</span></div>}
          </aside>
        </section>
      )}

      <footer className="page-footer"><span>GOOD GAMES ARE BETTER TOGETHER.</span><span>Take turns. Have fun. Be kind. ✳</span></footer>
    </main>
  );
}
