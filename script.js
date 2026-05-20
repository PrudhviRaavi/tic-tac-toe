const { useEffect, useMemo, useRef, useState } = React;

const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

const defaultPlayers = {
    X: "Player X",
    O: "Player O",
};

function findWinner(board) {
    for (const line of winningLines) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { mark: board[a], line };
        }
    }

    if (board.every(Boolean)) {
        return { mark: "draw", line: [] };
    }

    return null;
}

function getBestMove(board, computerMark) {
    const humanMark = computerMark === "X" ? "O" : "X";
    const emptySquares = board
        .map((value, index) => (value ? null : index))
        .filter((value) => value !== null);

    const findFinishingMove = (mark) => {
        for (const index of emptySquares) {
            const testBoard = [...board];
            testBoard[index] = mark;
            if (findWinner(testBoard)?.mark === mark) {
                return index;
            }
        }
        return null;
    };

    const winningMove = findFinishingMove(computerMark);
    if (winningMove !== null) return winningMove;

    const blockingMove = findFinishingMove(humanMark);
    if (blockingMove !== null) return blockingMove;

    if (!board[4]) return 4;

    const corners = [0, 2, 6, 8].filter((index) => !board[index]);
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

    const sides = [1, 3, 5, 7].filter((index) => !board[index]);
    return sides[Math.floor(Math.random() * sides.length)];
}

function App() {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [currentPlayer, setCurrentPlayer] = useState("X");
    const [mode, setMode] = useState("friend");
    const [computerMark, setComputerMark] = useState("O");
    const [players, setPlayers] = useState(defaultPlayers);
    const [score, setScore] = useState({ X: 0, O: 0, draw: 0 });
    const [history, setHistory] = useState([]);
    const [soundOn, setSoundOn] = useState(true);
    const tingRef = useRef(null);
    const gameOverRef = useRef(null);

    const result = useMemo(() => findWinner(board), [board]);
    const winningCells = result?.line ?? [];
    const isComputerTurn = mode === "computer" && currentPlayer === computerMark && !result;

    const activeName = players[currentPlayer] || defaultPlayers[currentPlayer];
    const statusText = result
        ? result.mark === "draw"
            ? "Draw game"
            : `${players[result.mark] || defaultPlayers[result.mark]} wins`
        : isComputerTurn
            ? "Computer is thinking"
            : `${activeName}'s turn`;

    useEffect(() => {
        if (!result) return;

        setScore((currentScore) => ({
            ...currentScore,
            [result.mark]: currentScore[result.mark] + 1,
        }));

        if (soundOn && gameOverRef.current) {
            gameOverRef.current.currentTime = 0;
            gameOverRef.current.play().catch(() => {});
        }
    }, [result, soundOn]);

    useEffect(() => {
        if (!isComputerTurn) return;

        const timer = window.setTimeout(() => {
            makeMove(getBestMove(board, computerMark));
        }, 450);

        return () => window.clearTimeout(timer);
    }, [board, computerMark, isComputerTurn]);

    function playMoveSound() {
        if (!soundOn || !tingRef.current) return;
        tingRef.current.currentTime = 0;
        tingRef.current.play().catch(() => {});
    }

    function makeMove(index) {
        if (board[index] || result) return;

        const nextBoard = [...board];
        nextBoard[index] = currentPlayer;

        setBoard(nextBoard);
        setHistory((moves) => [
            ...moves,
            {
                square: index + 1,
                player: currentPlayer,
                label: players[currentPlayer] || defaultPlayers[currentPlayer],
            },
        ]);
        setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
        playMoveSound();
    }

    function startNewRound(starter = "X") {
        setBoard(Array(9).fill(null));
        setCurrentPlayer(starter);
        setHistory([]);
    }

    function resetMatch() {
        startNewRound("X");
        setScore({ X: 0, O: 0, draw: 0 });
    }

    function updateMode(nextMode) {
        setMode(nextMode);
        setPlayers((currentPlayers) => ({
            X: currentPlayers.X || defaultPlayers.X,
            O: nextMode === "computer" ? "Computer" : currentPlayers.O || defaultPlayers.O,
        }));
        startNewRound("X");
    }

    function updatePlayer(mark, value) {
        setPlayers((currentPlayers) => ({
            ...currentPlayers,
            [mark]: value,
        }));
    }

    function switchComputerMark(mark) {
        setComputerMark(mark);
        setPlayers((currentPlayers) => ({
            X: mark === "X" ? "Computer" : currentPlayers.X === "Computer" ? "Player X" : currentPlayers.X,
            O: mark === "O" ? "Computer" : currentPlayers.O === "Computer" ? "Player O" : currentPlayers.O,
        }));
        startNewRound("X");
    }

    return (
        <main className="app-shell">
            <audio ref={tingRef} src="ting.mp3" preload="auto"></audio>
            <audio ref={gameOverRef} src="gameover.mp3" preload="auto"></audio>

            <section className="game-stage" aria-label="Tic tac toe game">
                <div className="top-bar">
                    <div>
                        <p className="eyebrow">React game</p>
                        <h1>Tic Tac Toe</h1>
                    </div>
                    <button className="icon-button" type="button" onClick={() => setSoundOn(!soundOn)} aria-label="Toggle sound">
                        {soundOn ? "Sound on" : "Muted"}
                    </button>
                </div>

                <div className="status-strip">
                    <div>
                        <span className="label">Status</span>
                        <strong>{statusText}</strong>
                    </div>
                    <div className={`turn-token token-${currentPlayer}`}>{currentPlayer}</div>
                </div>

                <div className="board" role="grid" aria-label="Tic tac toe board">
                    {board.map((cell, index) => (
                        <button
                            className={`square ${cell ? "filled" : ""} ${winningCells.includes(index) ? "winner" : ""}`}
                            type="button"
                            key={index}
                            onClick={() => makeMove(index)}
                            disabled={Boolean(cell) || Boolean(result) || isComputerTurn}
                            aria-label={`Square ${index + 1}${cell ? `, ${cell}` : ""}`}
                        >
                            {cell}
                        </button>
                    ))}
                </div>

                <div className="actions">
                    <button type="button" onClick={() => startNewRound(result?.mark === "O" ? "O" : "X")}>
                        New round
                    </button>
                    <button type="button" className="secondary" onClick={resetMatch}>
                        Reset match
                    </button>
                </div>
            </section>

            <aside className="control-panel" aria-label="Game controls">
                <section className="panel-section">
                    <h2>Match</h2>
                    <div className="segmented-control" aria-label="Select game mode">
                        <button type="button" className={mode === "friend" ? "selected" : ""} onClick={() => updateMode("friend")}>
                            2 players
                        </button>
                        <button type="button" className={mode === "computer" ? "selected" : ""} onClick={() => updateMode("computer")}>
                            Computer
                        </button>
                    </div>
                </section>

                <section className="panel-section player-form">
                    <h2>Players</h2>
                    <label>
                        <span>X</span>
                        <input value={players.X} onChange={(event) => updatePlayer("X", event.target.value)} disabled={mode === "computer" && computerMark === "X"} />
                    </label>
                    <label>
                        <span>O</span>
                        <input value={players.O} onChange={(event) => updatePlayer("O", event.target.value)} disabled={mode === "computer" && computerMark === "O"} />
                    </label>
                    {mode === "computer" && (
                        <div className="mark-switcher">
                            <span>Computer plays</span>
                            <button type="button" className={computerMark === "X" ? "selected" : ""} onClick={() => switchComputerMark("X")}>
                                X
                            </button>
                            <button type="button" className={computerMark === "O" ? "selected" : ""} onClick={() => switchComputerMark("O")}>
                                O
                            </button>
                        </div>
                    )}
                </section>

                <section className="panel-section score-grid">
                    <h2>Score</h2>
                    <div>
                        <span>X</span>
                        <strong>{score.X}</strong>
                    </div>
                    <div>
                        <span>O</span>
                        <strong>{score.O}</strong>
                    </div>
                    <div>
                        <span>Draws</span>
                        <strong>{score.draw}</strong>
                    </div>
                </section>

                <section className="panel-section history">
                    <h2>Moves</h2>
                    {history.length ? (
                        <ol>
                            {history.map((move, index) => (
                                <li key={`${move.square}-${index}`}>
                                    <span>{move.player}</span>
                                    {move.label} to square {move.square}
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p>No moves yet</p>
                    )}
                </section>
            </aside>
        </main>
    );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
