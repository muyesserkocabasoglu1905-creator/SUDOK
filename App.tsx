import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import SudokuBoard from './components/SudokuBoard';
import Button from './components/Button';
import NumberPad from './components/NumberPad';
import { generateSudoku } from './utils/sudokuLogic';

type Grid = (number | null)[][];
type SelectedCell = { row: number; col: number } | null;
type GameState = 'start' | 'selecting_difficulty' | 'entering_name' | 'playing' | 'solved' | 'high_scores';
type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

type HighScore = {
    name: string;
    score: number;
    difficulty: Difficulty;
};

const App = () => {
    const [gameState, setGameState] = useState<GameState>('start');
    const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
    const [grid, setGrid] = useState<Grid>([]);
    const [initialGrid, setInitialGrid] = useState<Grid | null>(null);
    const [solution, setSolution] = useState<Grid | null>(null);
    const [selectedCell, setSelectedCell] = useState<SelectedCell>(null);
    const [incorrectCells, setIncorrectCells] = useState<boolean[][]>([]);
    const [showTryAgain, setShowTryAgain] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const pendingAction = useRef<(() => void) | null>(null);

    // New state for scoring and leaderboard
    const [playerName, setPlayerName] = useState('');
    const [score, setScore] = useState(0);
    const [highScores, setHighScores] = useState<HighScore[]>([]);

    const difficultyLevels: { [key in Difficulty]: number } = {
        Easy: 35,
        Medium: 45,
        Hard: 50,
        Expert: 55,
    };
    
    const difficultyCompletionScores: { [key in Difficulty]: number } = {
        Easy: 20,
        Medium: 30,
        Hard: 40,
        Expert: 50,
    };

    useEffect(() => {
        try {
            const savedScores = localStorage.getItem('sudokuHighScores');
            if (savedScores) {
                setHighScores(JSON.parse(savedScores));
            }
        } catch (error) {
            console.error("Failed to load high scores from localStorage", error);
        }
    }, []);

    const handleAnimatedClick = (action: () => void) => {
        pendingAction.current = action;
        setIsAnimating(true);
    };

    useEffect(() => {
        if (isAnimating) {
            const timer = setTimeout(() => {
                if (pendingAction.current) {
                    pendingAction.current();
                }
                setIsAnimating(false);
                pendingAction.current = null;
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [isAnimating]);

    const startGame = useCallback((level: Difficulty) => {
        const holes = difficultyLevels[level];
        const { puzzle, solution: newSolution } = generateSudoku(holes);
        setGrid(puzzle);
        setInitialGrid(puzzle.map(row => [...row]));
        setSolution(newSolution);
        setSelectedCell(null);
        setIncorrectCells(Array(9).fill(null).map(() => Array(9).fill(false)));
        setShowTryAgain(false);
        setGameState('playing');
        setDifficulty(level);
        setScore(0);
    }, []);

    const handleCellClick = useCallback((row: number, col: number) => {
        setSelectedCell({ row, col });
        if (showTryAgain) {
            setShowTryAgain(false);
            setIncorrectCells(Array(9).fill(null).map(() => Array(9).fill(false)));
        }
    }, [showTryAgain]);
    
    const updateCellValue = useCallback((value: number | null) => {
        if (!selectedCell || gameState !== 'playing') return;

        const { row, col } = selectedCell;
        if (initialGrid && initialGrid[row][col] !== null) return;

        const newGrid = grid.map(r => [...r]);
        newGrid[row][col] = value;
        setGrid(newGrid);

        if (showTryAgain) {
            setShowTryAgain(false);
            setIncorrectCells(Array(9).fill(null).map(() => Array(9).fill(false)));
        }
    }, [selectedCell, grid, initialGrid, gameState, showTryAgain]);


    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (!selectedCell || gameState !== 'playing' || isAnimating) return;

        if (event.key.startsWith('Arrow')) {
            event.preventDefault();
            let { row, col } = selectedCell;
            if (event.key === 'ArrowUp') row = Math.max(0, row - 1);
            if (event.key === 'ArrowDown') row = Math.min(8, row + 1);
            if (event.key === 'ArrowLeft') col = Math.max(0, col - 1);
            if (event.key === 'ArrowRight') col = Math.min(8, col + 1);
            setSelectedCell({ row, col });
            return;
        }

        if (event.key >= '1' && event.key <= '9') {
            updateCellValue(parseInt(event.key, 10));
        } else if (event.key === 'Backspace' || event.key === 'Delete') {
            updateCellValue(null);
        }
    }, [selectedCell, gameState, isAnimating, updateCellValue]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
    
    const handleSolveClick = useCallback(() => {
        if (!solution || !initialGrid) return;
        const newIncorrectCells = Array(9).fill(null).map(() => Array(9).fill(false));
        let isCorrect = true;
        let isComplete = true;

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (grid[r][c] === null) {
                    isComplete = false;
                } else if (grid[r][c] !== solution[r][c]) {
                    isCorrect = false;
                    newIncorrectCells[r][c] = true;
                }
            }
        }

        if (isComplete && isCorrect) {
            const finalScore = difficultyCompletionScores[difficulty];
            setScore(finalScore);

            const newHighScores = [...highScores, { name: playerName, score: finalScore, difficulty }];
            newHighScores.sort((a, b) => b.score - a.score);
            const topScores = newHighScores.slice(0, 10);
            setHighScores(topScores);
            localStorage.setItem('sudokuHighScores', JSON.stringify(topScores));

            setGameState('solved');
        } else {
            setIncorrectCells(newIncorrectCells);
            setShowTryAgain(true);
        }
    }, [grid, solution, initialGrid, difficulty, playerName, highScores, difficultyCompletionScores]);
    
    const handleBack = useCallback(() => {
        if (gameState === 'playing' || gameState === 'solved') {
            setGameState('selecting_difficulty');
        } else if (gameState === 'selecting_difficulty') {
            setGameState('start');
        } else if (gameState === 'entering_name') {
            setGameState('selecting_difficulty');
        } else if (gameState === 'high_scores') {
            setGameState('start');
        }
    }, [gameState]);
    
     const handleRevealSolution = useCallback(() => {
        if (solution) {
            setGrid(solution);
            setGameState('solved');
        }
    }, [solution]);

    const handleClearHighScores = useCallback(() => {
        setHighScores([]);
        localStorage.removeItem('sudokuHighScores');
    }, []);

    const renderContent = () => {
        switch (gameState) {
            case 'start':
                return (
                    <div className="text-center">
                        <h1 className="text-5xl sm:text-6xl font-bold text-sky-400 mb-8 animate-pulse">
                            vortexXProject
                        </h1>
                        <div className="flex flex-col sm:flex-row gap-6 justify-center">
                             <Button
                                onClick={() => handleAnimatedClick(() => setGameState('selecting_difficulty'))}
                                variant="primary"
                                className="px-10 py-4 text-2xl"
                            >
                                Start Game
                            </Button>
                             <Button
                                onClick={() => handleAnimatedClick(() => setGameState('high_scores'))}
                                variant="secondary"
                                className="px-10 py-4 text-2xl"
                            >
                                High Scores
                            </Button>
                        </div>
                    </div>
                );
            case 'selecting_difficulty':
                return (
                    <div className="flex flex-col items-center space-y-8">
                        <h2 className="text-4xl font-bold text-slate-100">Select Difficulty</h2>
                        <div className="grid grid-cols-2 gap-6">
                            {(Object.keys(difficultyLevels) as Difficulty[]).map(level => (
                                <Button key={level} variant="primary" onClick={() => handleAnimatedClick(() => {
                                    setDifficulty(level);
                                    setGameState('entering_name');
                                })}>
                                    {level}
                                </Button>
                            ))}
                        </div>
                        <Button onClick={() => handleAnimatedClick(handleBack)} variant="secondary" className="mt-8">
                            Back
                        </Button>
                    </div>
                );
            case 'entering_name':
                return (
                    <div className="flex flex-col items-center space-y-8 w-full animate-fade-in-custom">
                        <h2 className="text-4xl font-bold text-slate-100">Enter Your Name</h2>
                        <form onSubmit={(e) => { e.preventDefault(); if (playerName.trim()) { handleAnimatedClick(() => startGame(difficulty)); } }} className="flex flex-col items-center gap-8">
                            <input
                                type="text"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                className="bg-slate-700 text-white text-center text-2xl p-4 rounded-lg w-80 focus:ring-2 focus:ring-sky-400 focus:outline-none"
                                placeholder="Player Name"
                                maxLength={15}
                                required
                                autoFocus
                            />
                             <div className="flex justify-center gap-4">
                                <Button onClick={() => handleAnimatedClick(handleBack)} variant="secondary" type="button">
                                    Back
                                </Button>
                                 <Button type="submit" variant="primary" disabled={!playerName.trim()}>
                                    Play
                                </Button>
                             </div>
                        </form>
                    </div>
                );
            case 'high_scores':
                return (
                    <div className="flex flex-col items-center space-y-8 w-full max-w-lg animate-fade-in-custom">
                        <h2 className="text-4xl font-bold text-slate-100">High Scores</h2>
                        <div className="w-full bg-slate-800 p-6 rounded-lg shadow-lg">
                            {highScores.length > 0 ? (
                                <ol className="space-y-4">
                                    {highScores.map((s, index) => (
                                        <li key={index} className="flex justify-between items-baseline text-xl border-b border-slate-700 pb-2 gap-4">
                                            <span className="font-bold text-sky-400 w-8">#{index + 1}</span>
                                            <span className="text-slate-200 flex-1 truncate" title={s.name}>{s.name}</span>
                                            <span className="text-slate-400 text-base w-16 text-center">{s.difficulty}</span>
                                            <span className="font-semibold text-green-400 w-24 text-right">{s.score} pts</span>
                                        </li>
                                    ))}
                                </ol>
                            ) : (
                                <p className="text-center text-slate-400">No high scores yet. Be the first!</p>
                            )}
                        </div>
                         <div className="flex justify-center gap-4 mt-4">
                            <Button onClick={() => handleAnimatedClick(handleBack)} variant="secondary">
                                Back
                            </Button>
                            {highScores.length > 0 && (
                                <Button
                                    onClick={() => handleAnimatedClick(handleClearHighScores)}
                                    variant="danger"
                                    title="Clear all high scores"
                                >
                                    Clear High Scores
                                </Button>
                            )}
                        </div>
                    </div>
                );
            case 'playing':
            case 'solved':
                return (
                    <>
                        <div className="flex justify-between w-full max-w-sm sm:max-w-md mb-4 text-lg">
                            <span className="font-semibold text-slate-300">Player: <span className="text-sky-400">{playerName}</span></span>
                            <span className="font-semibold text-slate-300">Difficulty: <span className="text-sky-400">{difficulty}</span></span>
                        </div>
                        <SudokuBoard
                            grid={grid}
                            initialGrid={initialGrid}
                            onCellClick={handleCellClick}
                            selectedCell={selectedCell}
                            incorrectCells={incorrectCells}
                        />
                         <div className="flex flex-wrap justify-center items-center gap-4 mt-6">
                            <Button onClick={() => handleAnimatedClick(handleBack)} variant="secondary">
                                Back
                            </Button>
                            <Button onClick={() => handleAnimatedClick(() => setGameState('entering_name'))} variant="primary">
                                New Game
                            </Button>
                            {showTryAgain ? (
                                <Button
                                    onClick={() => handleAnimatedClick(() => {
                                        setShowTryAgain(false);
                                        setIncorrectCells(Array(9).fill(null).map(() => Array(9).fill(false)));
                                    })}
                                    variant="danger"
                                    className="animate-pulse"
                                >
                                    Try Again
                                </Button>
                            ) : (
                                <Button onClick={() => handleAnimatedClick(handleSolveClick)} variant="success" disabled={gameState === 'solved'}>
                                    Check Solution
                                </Button>
                            )}
                             <Button onClick={() => handleAnimatedClick(handleRevealSolution)} variant="special" disabled={gameState === 'solved'}>
                                Solve
                            </Button>
                        </div>
                        {gameState === 'playing' && (
                            <NumberPad onNumberClick={updateCellValue} />
                        )}
                        {gameState === 'solved' && (
                            <div className="mt-8 text-center text-2xl sm:text-3xl font-bold text-green-400 animate-pulse">
                                Congratulations, {playerName}!<br/> You scored {score} points!
                            </div>
                        )}
                    </>
                );
            default:
                return null;
        }
    };
    
    return (
        <div className="bg-slate-900 text-slate-100 min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 font-sans">
            <Header />
            <main className="flex flex-col items-center justify-center w-full max-w-3xl mx-auto mt-12 flex-grow">
                {renderContent()}
            </main>
            {isAnimating && (
                <div
                    className="fixed inset-0 flex items-center justify-center z-50 animate-overlay-fade-in"
                    style={{
                        backgroundImage: `url('https://i.pinimg.com/originals/1b/45/6c/1b456c527e45131e33a414af3145b2f2.gif')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
                    <h1 className="relative z-10 text-5xl md:text-7xl font-bold text-sky-400 animate-vip-glow">
                        vortexXProject
                    </h1>
                </div>
            )}
        </div>
    );
};

export default App;