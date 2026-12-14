import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Chess } from 'chess.js';
import confetti from 'canvas-confetti';
import {
  BoardState,
  BoardPiece,
  GameMode,
  BoardTheme,
  PieceType,
  PieceColor,
  WipeoutAnimationState,
  MoveRecord,
} from './types';
import { getInitialBoardState, getEmptyBoardState, createPiece, boardStateToFen } from './utils/boardUtils';
import { chooseEasyBotMove } from './utils/chessBot';
import { sound } from './utils/sound';
import { ChessBoard } from './components/ChessBoard';
import { ControlsHeader } from './components/ControlsHeader';
import { PiecePalette } from './components/PiecePalette';
import { GamePanel } from './components/GamePanel';
import { PromotionModal } from './components/PromotionModal';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  // Global states
  const [gameMode, setGameMode] = useState<GameMode>('sandbox');
  const [theme, setTheme] = useState<BoardTheme>('walnut');
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [mirrorTopPieces, setMirrorTopPieces] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Board & History State
  const [board, setBoard] = useState<BoardState>(getInitialBoardState);
  const [historyStack, setHistoryStack] = useState<BoardState[]>([]);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  // Sandbox Palette State
  const [selectedSpawnPiece, setSelectedSpawnPiece] = useState<{
    type: PieceType;
    color: PieceColor;
  } | null>(null);

  // Wipeout Animation State
  const [wipeoutState, setWipeoutState] = useState<WipeoutAnimationState | null>(null);

  // Regular Play Chess Engine State
  const [chessInstance] = useState<Chess>(() => new Chess());
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);
  const [capturedWhite, setCapturedWhite] = useState<PieceType[]>([]);
  const [capturedBlack, setCapturedBlack] = useState<PieceType[]>([]);
  const [turn, setTurn] = useState<PieceColor>('w');
  const [isCheck, setIsCheck] = useState<boolean>(false);
  const [isCheckmate, setIsCheckmate] = useState<boolean>(false);
  const [isDraw, setIsDraw] = useState<boolean>(false);
  const [isStalemate, setIsStalemate] = useState<boolean>(false);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
    color: PieceColor;
  } | null>(null);

  // Play vs. Bot (Easy) State
  const [vsBot, setVsBot] = useState<boolean>(false);
  const [humanColor, setHumanColor] = useState<PieceColor>('w');
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);
  const [botGameId, setBotGameId] = useState<number>(0);

  // Sound toggle sync
  useEffect(() => {
    sound.enabled = soundEnabled;
  }, [soundEnabled]);

  // Sync board from chess instance
  const syncFromChessInstance = useCallback(() => {
    const rawBoard = chessInstance.board();

    setBoard((prevBoard) => {
      const newBoard: BoardState = {};
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const file = String.fromCharCode('a'.charCodeAt(0) + c);
          const rank = (8 - r).toString();
          const sq = `${file}${rank}`;
          const item = rawBoard[r][c];

          if (item) {
            const existing = prevBoard[sq];
            if (existing && existing.type === item.type && existing.color === item.color) {
              newBoard[sq] = existing;
            } else {
              newBoard[sq] = createPiece(item.type as PieceType, item.color as PieceColor);
            }
          } else {
            newBoard[sq] = null;
          }
        }
      }
      return newBoard;
    });

    setTurn(chessInstance.turn() as PieceColor);
    setIsCheck(chessInstance.isCheck());
    const mate = chessInstance.isCheckmate();
    setIsCheckmate(mate);
    if (mate) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
    setIsDraw(chessInstance.isDraw());
    setIsStalemate(chessInstance.isStalemate());
  }, [chessInstance]);

  // Calculate King in check square
  const checkSquare = useMemo(() => {
    if (!isCheck) return null;
    for (const [sq, piece] of Object.entries(board)) {
      if (piece && piece.type === 'k' && piece.color === turn) {
        return sq;
      }
    }
    return null;
  }, [isCheck, board, turn]);

  // Calculate valid moves for selected square in Regular Play
  const validMoves = useMemo(() => {
    if (gameMode !== 'regular' || !selectedSquare) return [];
    try {
      const moves = chessInstance.moves({
        square: selectedSquare as unknown as any,
        verbose: true,
      });
      return moves.map((m: any) => m.to);
    } catch {
      return [];
    }
  }, [gameMode, selectedSquare, chessInstance]);

  // Push state to history before modifications
  const pushHistory = useCallback((current: BoardState) => {
    setHistoryStack((prev) => [...prev.slice(-30), { ...current }]);
  }, []);

  // 1. Wipe Out Action
  const handleWipeout = () => {
    if (wipeoutState?.isWiping) return;

    pushHistory(board);
    sound.playWipeout();

    const activeSquares = Object.entries(board).filter(([_, piece]) => piece !== null);
    if (activeSquares.length === 0) return;

    // Generate dynamic radial fling trajectories
    const wipePieces = activeSquares.map(([sq, piece]) => {
      const colIdx = sq.charCodeAt(0) - 97; // 0-7
      const rowIdx = parseInt(sq[1], 10) - 1; // 0-7
      const centerOffsetX = colIdx - 3.5;
      const centerOffsetY = rowIdx - 3.5;

      const angle = Math.atan2(centerOffsetY, centerOffsetX) + (Math.random() - 0.5) * 0.8;
      const distance = 400 + Math.random() * 350;

      return {
        id: piece!.id,
        type: piece!.type,
        color: piece!.color,
        fromSquare: sq,
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        rotate: (Math.random() - 0.5) * 540,
        delay: Math.random() * 140,
      };
    });

    setWipeoutState({ isWiping: true, wipePieces });

    setTimeout(() => {
      setBoard(getEmptyBoardState());
      setWipeoutState(null);
      setSelectedSquare(null);
      if (gameMode === 'regular') {
        chessInstance.clear();
        setMoveHistory([]);
        setCapturedWhite([]);
        setCapturedBlack([]);
      }
    }, 650);
  };

  // 2. Clear Board Action
  const handleClearBoard = () => {
    pushHistory(board);
    sound.playLift();
    setBoard(getEmptyBoardState());
    setSelectedSquare(null);
    if (gameMode === 'regular') {
      chessInstance.clear();
      setMoveHistory([]);
      setCapturedWhite([]);
      setCapturedBlack([]);
      setIsCheck(false);
      setIsCheckmate(false);
      setIsDraw(false);
      setIsStalemate(false);
    }
  };

  // Launch Play vs. Bot (Easy) with random White or Black assignment
  const startBotGame = useCallback(() => {
    const assignedColor: PieceColor = Math.random() < 0.5 ? 'w' : 'b';
    sound.playReset();
    chessInstance.reset();
    setGameMode('regular');
    setVsBot(true);
    setHumanColor(assignedColor);
    setIsFlipped(assignedColor === 'b');
    setMirrorTopPieces(false);
    setIsBotThinking(false);
    setBotGameId((prev) => prev + 1);
    setBoard(getInitialBoardState());
    setHistoryStack([]);
    setSelectedSquare(null);
    setSelectedSpawnPiece(null);
    setPendingPromotion(null);
    setWipeoutState(null);
    setMoveHistory([]);
    setCapturedWhite([]);
    setCapturedBlack([]);
    setTurn('w');
    setIsCheck(false);
    setIsCheckmate(false);
    setIsDraw(false);
    setIsStalemate(false);
  }, [chessInstance]);

  // 3. Reset Board Action
  const handleResetBoard = () => {
    if (gameMode === 'regular' && vsBot) {
      startBotGame();
      return;
    }

    pushHistory(board);
    sound.playReset();
    const initial = getInitialBoardState();
    setBoard(initial);
    setSelectedSquare(null);

    chessInstance.reset();
    setMoveHistory([]);
    setCapturedWhite([]);
    setCapturedBlack([]);
    setTurn('w');
    setIsCheck(false);
    setIsCheckmate(false);
    setIsDraw(false);
    setIsStalemate(false);
  };

  // 4. Revert Board: Turn the chess set upside down display (180° perspective flip)
  const handleRevertBoard = useCallback(() => {
    sound.playSnap();
    setIsFlipped((prev) => !prev);
  }, []);

  // Derived game status helpers
  const isGameOver = isCheckmate || isDraw || isStalemate;
  const canTakeMoveBack = useMemo(() => {
    if (gameMode !== 'regular') return false;
    if (!vsBot) return moveHistory.length > 0;
    return humanColor === 'w' ? moveHistory.length > 0 : moveHistory.length > 1;
  }, [gameMode, vsBot, humanColor, moveHistory.length]);

  const lastMove = useMemo(() => {
    if (moveHistory.length === 0) return null;
    const last = moveHistory[moveHistory.length - 1];
    return { from: last.from, to: last.to };
  }, [moveHistory]);

  // 5. Take Move Back in Regular Play mode
  const handleTakeMoveBack = useCallback(() => {
    if (gameMode !== 'regular') return;

    if (vsBot) {
      if (!canTakeMoveBack) return;
      const pliesToUndo = chessInstance.turn() === humanColor ? 2 : 1;
      let undoneCount = 0;
      const undoneMoves: Array<ReturnType<Chess['undo']>> = [];

      for (let i = 0; i < pliesToUndo; i++) {
        const undone = chessInstance.undo();
        if (undone) {
          undoneCount++;
          undoneMoves.push(undone);
        }
      }

      if (undoneCount > 0) {
        sound.playSnap();
        setIsBotThinking(false);
        for (const u of undoneMoves) {
          if (u && u.captured) {
            if (u.color === 'w') {
              setCapturedBlack((prev) => prev.slice(0, -1));
            } else {
              setCapturedWhite((prev) => prev.slice(0, -1));
            }
          }
        }
        setMoveHistory((prev) => prev.slice(0, -undoneCount));
        syncFromChessInstance();
        setSelectedSquare(null);
      }
      return;
    }

    const undone = chessInstance.undo();
    if (undone) {
      sound.playSnap();
      if (undone.captured) {
        if (undone.color === 'w') {
          setCapturedBlack((prev) => prev.slice(0, -1));
        } else {
          setCapturedWhite((prev) => prev.slice(0, -1));
        }
      }
      setMoveHistory((prev) => prev.slice(0, -1));
      syncFromChessInstance();
      setSelectedSquare(null);
    }
  }, [gameMode, vsBot, canTakeMoveBack, humanColor, chessInstance, syncFromChessInstance]);

  // Automated Easy Bot turn loop
  useEffect(() => {
    if (gameMode !== 'regular' || !vsBot || isGameOver || pendingPromotion) {
      setIsBotThinking(false);
      return;
    }

    if (turn === humanColor) {
      setIsBotThinking(false);
      return;
    }

    setIsBotThinking(true);
    const timer = window.setTimeout(() => {
      const botMove = chooseEasyBotMove(chessInstance);
      if (!botMove) {
        setIsBotThinking(false);
        return;
      }

      try {
        const result = chessInstance.move({
          from: botMove.from,
          to: botMove.to,
          promotion: botMove.promotion || 'q',
        });

        if (result) {
          sound.playSnap(!!result.captured);

          if (result.captured) {
            const capType = result.captured as PieceType;
            if (result.color === 'w') {
              setCapturedBlack((prev) => [...prev, capType]);
            } else {
              setCapturedWhite((prev) => [...prev, capType]);
            }
          }

          setMoveHistory((prev) => [
            ...prev,
            {
              san: result.san,
              from: result.from,
              to: result.to,
              piece: result.piece as PieceType,
              color: result.color as PieceColor,
              captured: result.captured as PieceType | undefined,
            },
          ]);

          syncFromChessInstance();
          setSelectedSquare(null);
        }
      } catch (e) {
        console.error('Bot move failed', e);
      } finally {
        setIsBotThinking(false);
      }
    }, 480);

    return () => {
      window.clearTimeout(timer);
    };
  }, [gameMode, vsBot, isGameOver, pendingPromotion, turn, humanColor, botGameId, chessInstance, syncFromChessInstance]);

  // Keyboard shortcut: In Manual Sandbox mode, pressing 'W' triggers the Wipe Out physics fling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (gameMode === 'sandbox' && (e.key === 'w' || e.key === 'W')) {
        handleWipeout();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameMode, handleWipeout]);

  // Mode change handler
  const handleModeChange = (newMode: GameMode) => {
    if (newMode === gameMode && !(newMode === 'regular' && vsBot)) return;
    sound.playSnap();
    setSelectedSquare(null);
    setSelectedSpawnPiece(null);
    setPendingPromotion(null);
    setIsBotThinking(false);

    if (newMode === 'sandbox') {
      setVsBot(false);
      setGameMode('sandbox');
      return;
    }

    // Switching to 2-Player Regular Play
    if (gameMode === 'regular' && vsBot) {
      setVsBot(false);
      return;
    }

    setVsBot(false);
    setGameMode('regular');

    // Attempt to load current board into chess.js if valid, or reset to standard game
    try {
      const fen = boardStateToFen(board, turn);
      chessInstance.load(fen);
      syncFromChessInstance();
    } catch {
      // Fallback to standard starting board if current sandbox position is illegal
      chessInstance.reset();
      syncFromChessInstance();
    }
  };

  // Square Click Handler
  const handleSquareClick = (square: string) => {
    if (gameMode === 'sandbox') {
      // If a spawn piece is armed
      if (selectedSpawnPiece) {
        handlePlacePiece(square, selectedSpawnPiece.type, selectedSpawnPiece.color);
        return;
      }

      // If already selected a piece, move it there
      if (selectedSquare) {
        if (selectedSquare === square) {
          setSelectedSquare(null);
        } else {
          handleMovePiece(selectedSquare, square);
          setSelectedSquare(null);
        }
      } else if (board[square]) {
        setSelectedSquare(square);
        sound.playLift();
      }
    } else {
      // Regular Play Mode
      if (vsBot && (turn !== humanColor || isGameOver)) return;
      const piece = board[square];
      if (selectedSquare) {
        if (selectedSquare === square) {
          setSelectedSquare(null);
        } else if (validMoves.includes(square)) {
          handleRegularMove(selectedSquare, square);
        } else if (piece && piece.color === turn) {
          setSelectedSquare(square);
          sound.playLift();
        } else {
          setSelectedSquare(null);
        }
      } else if (piece && piece.color === turn) {
        setSelectedSquare(square);
        sound.playLift();
      }
    }
  };

  // Move Piece in Sandbox Mode (free movement, swaps/replaces)
  const handleMovePiece = (from: string, to: string) => {
    pushHistory(board);
    const movingPiece = board[from];
    if (!movingPiece) return;

    const targetPiece = board[to];
    sound.playSnap(!!targetPiece);

    setBoard((prev) => ({
      ...prev,
      [from]: null,
      [to]: movingPiece,
    }));
    setSelectedSquare(null);
  };

  // Place Piece (from Palette or click)
  const handlePlacePiece = (square: string, type: PieceType, color: PieceColor) => {
    pushHistory(board);
    sound.playSnap();
    const newPiece = createPiece(type, color);
    setBoard((prev) => ({
      ...prev,
      [square]: newPiece,
    }));
  };

  // Remove Piece (dragged off or dropped in trash)
  const handleRemovePiece = (square: string) => {
    pushHistory(board);
    sound.playSnap();
    setBoard((prev) => ({
      ...prev,
      [square]: null,
    }));
  };

  // Preset setups for sandbox analysis
  const handlePresetSetup = (preset: string) => {
    pushHistory(board);
    sound.playReset();
    const state = getEmptyBoardState();

    if (preset === 'endgame_kq') {
      state['e1'] = createPiece('k', 'w');
      state['d1'] = createPiece('q', 'w');
      state['e8'] = createPiece('k', 'b');
    } else if (preset === 'pawns_race') {
      state['e1'] = createPiece('k', 'w');
      state['a2'] = createPiece('p', 'w');
      state['e8'] = createPiece('k', 'b');
      state['h7'] = createPiece('p', 'b');
    }
    setBoard(state);
    setSelectedSquare(null);
  };

  // Execute move in Regular Play mode
  const handleRegularMove = (from: string, to: string, promoChoice?: PieceType) => {
    if (vsBot && (chessInstance.turn() !== humanColor || isGameOver)) return;
    // Check if move is pawn promotion
    const movingPiece = board[from];
    const isPawnPromotion =
      movingPiece?.type === 'p' &&
      ((movingPiece.color === 'w' && to[1] === '8') ||
        (movingPiece.color === 'b' && to[1] === '1'));

    if (isPawnPromotion && !promoChoice) {
      setPendingPromotion({ from, to, color: movingPiece.color });
      return;
    }

    try {
      pushHistory(board);
      const isCapture = !!board[to];

      const result = chessInstance.move({
        from,
        to,
        promotion: promoChoice || 'q',
      });

      if (result) {
        sound.playSnap(isCapture || !!result.captured);

        // Record captured piece
        if (result.captured) {
          const capType = result.captured as PieceType;
          if (result.color === 'w') {
            setCapturedBlack((prev) => [...prev, capType]);
          } else {
            setCapturedWhite((prev) => [...prev, capType]);
          }
        }

        // Add to history
        setMoveHistory((prev) => [
          ...prev,
          {
            san: result.san,
            from: result.from,
            to: result.to,
            piece: result.piece as PieceType,
            color: result.color as PieceColor,
            captured: result.captured as PieceType | undefined,
          },
        ]);

        syncFromChessInstance();
        setSelectedSquare(null);
        setPendingPromotion(null);
      }
    } catch (e) {
      console.error('Illegal move attempt', e);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e1117] text-zinc-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-600/10 rounded-full blur-[128px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-sky-600/10 rounded-full blur-[128px]" />
      </div>

      <main className="relative z-10 flex-1 flex flex-col p-1.5 sm:p-6 lg:p-8 gap-1.5 sm:gap-5 max-w-7xl mx-auto w-full">
        {/* Controls Header & Top Bar */}
        <ControlsHeader
          gameMode={gameMode}
          vsBot={vsBot}
          onModeChange={handleModeChange}
          onStartBotGame={startBotGame}
          mirrorTopPieces={mirrorTopPieces}
          onToggleMirror={() => setMirrorTopPieces((prev) => !prev)}
          onClearBoard={handleClearBoard}
          onResetBoard={handleResetBoard}
          onRevertBoard={handleRevertBoard}
          onTakeMoveBack={handleTakeMoveBack}
          canTakeMoveBack={canTakeMoveBack}
          isFlipped={isFlipped}
          theme={theme}
          onThemeChange={setTheme}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
        />

        {/* Center Arena: Board + Side Drawer/Panel */}
        <div className="flex-1 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-1.5 sm:gap-6 lg:gap-8">
          {/* The Physical-Feel Magnetic Chessboard */}
          <div className="flex flex-col items-center w-full">
            <ChessBoard
              board={board}
              gameMode={gameMode}
              theme={theme}
              isFlipped={isFlipped}
              mirrorTopPieces={mirrorTopPieces}
              wipeoutState={wipeoutState}
              selectedSquare={selectedSquare}
              validMoves={validMoves}
              checkSquare={checkSquare}
              onSquareClick={handleSquareClick}
              onMovePiece={(from, to) => {
                if (gameMode === 'sandbox') {
                  handleMovePiece(from, to);
                } else {
                  handleRegularMove(from, to);
                }
              }}
              onPlacePiece={handlePlacePiece}
              onRemovePiece={handleRemovePiece}
              selectedSpawnPiece={selectedSpawnPiece}
              interactionLocked={gameMode === 'regular' && vsBot && (turn !== humanColor || isGameOver)}
              movableColor={gameMode === 'regular' && vsBot ? humanColor : null}
              lastMove={gameMode === 'regular' ? lastMove : null}
            />

            {/* Quick status bar below board */}
            <div className="mt-1 sm:mt-2 flex items-center justify-between w-full max-w-[min(calc(100vw-1rem),calc(64vh-30px),480px)] px-2 py-0.5 sm:px-3 sm:py-1 rounded-lg bg-black/30 border border-white/5 text-[10px] sm:text-xs text-zinc-400">
              <span className="flex items-center gap-1 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate">
                  {gameMode === 'sandbox'
                    ? 'Sandbox Mode'
                    : vsBot
                      ? `vs Bot (Easy) · You: ${humanColor === 'w' ? 'White' : 'Black'} · ${
                          isGameOver
                            ? 'Game Over'
                            : isBotThinking || turn !== humanColor
                              ? 'Bot thinking...'
                              : 'Your turn'
                        }`
                      : `Turn: ${turn === 'w' ? 'White' : 'Black'}`}
                </span>
              </span>
              <span className="font-mono text-[9px] sm:text-[11px] text-zinc-500 shrink-0">
                {mirrorTopPieces ? 'Opponent 180°' : 'Upright'}
              </span>
            </div>
          </div>

          {/* Side Panel: Either Sandbox Piece Palette OR Regular Play Move Log & Captures */}
          <div className="w-full max-w-[420px] lg:w-[360px] xl:w-[400px]">
            {gameMode === 'sandbox' ? (
              <PiecePalette
                onSpawnPiece={(type, color) => {
                  setSelectedSpawnPiece({ type, color });
                }}
                selectedSpawnPiece={selectedSpawnPiece}
                onSelectSpawnPiece={setSelectedSpawnPiece}
              />
            ) : (
              <GamePanel
                turn={turn}
                isCheck={isCheck}
                isCheckmate={isCheckmate}
                isDraw={isDraw}
                isStalemate={isStalemate}
                moveHistory={moveHistory}
                capturedWhite={capturedWhite}
                capturedBlack={capturedBlack}
                fen={chessInstance.fen()}
                onReset={handleResetBoard}
                onTakeMoveBack={handleTakeMoveBack}
                canTakeMoveBack={canTakeMoveBack}
                vsBot={vsBot}
                humanColor={humanColor}
                isBotThinking={isBotThinking}
              />
            )}
          </div>
        </div>
      </main>

      {/* Pawn Promotion Dialog */}
      {pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          onSelect={(pieceType) => {
            handleRegularMove(pendingPromotion.from, pendingPromotion.to, pieceType);
          }}
          onCancel={() => setPendingPromotion(null)}
        />
      )}
      {/* Offline Connectivity Banner */}
      <OfflineIndicator />
    </div>
  );
}
