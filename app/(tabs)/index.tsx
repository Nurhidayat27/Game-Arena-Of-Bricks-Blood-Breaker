/**
 * THEME D3 - Arena of Bricks: Blood Breaker
 * Perubahan tampilan: Dark Fantasy Boss Arena Total
 * File ini menggantikan styling visual (UI/UX) tanpa mengubah logika game dasar.
 * Fokus: background dramatic, boss visuals (veins + HP), paddle = weapon, bola = fireball,
 * effects: boss hit pulse, explosive flash, brick destruction animation (scale+fade),
 * screen shake on big explosions.
 *
 * NOTE:
 * - Menggunakan expo-linear-gradient untuk background gradien (pastikan sudah ter-install)
 *   If you don't have it: `expo install expo-linear-gradient`
 * - Code menambahkan Animated values untuk efek visual saja.
 */

import PlayerForm from '@/components/PlayerForm';
import { getAllPlayers, getOrCreatePlayer, initDatabase, Player, updatePlayerName, updatePlayerScore } from '@/utils/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// GAME CONSTANTS (same as sebelumnya, beberapa disesuaikan)
const BALL_SIZE = 22;
const PADDLE_WIDTH = 110;
const PADDLE_HEIGHT = 18;
const PADDLE_BOTTOM_MARGIN = 18;
const BRICK_WIDTH = 72;
const BRICK_HEIGHT = 34;
const BRICK_ROWS = 5;
const BRICK_COLS = 5;
const BRICK_SPACING = 6;
const DEFAULT_BALL_SPEED = 20;
const PADDLE_SPEED = 15;
const BOSS_LEVEL = 5;

const BRICK_TYPES = {
  NORMAL: 'NORMAL',
  SHIELDED: 'SHIELDED',
  EXPLOSIVE: 'EXPLOSIVE',
  BOSS: 'BOSS',
};

interface Brick {
  id: number;
  x: number;
  y: number;
  destroyed: boolean;
  type: string;
  hitsNeeded: number;
  initialHits: number;
}

export default function BreakoutGame() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // states
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [highScore, setHighScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [showPlayerForm, setShowPlayerForm] = useState(true);
  const [showChangeNameForm, setShowChangeNameForm] = useState(false);
  const [dbInitialized, setDbInitialized] = useState(false);
  const [ballSpeed, setBallSpeed] = useState(DEFAULT_BALL_SPEED);

  // Animated positions
  const ballX = useRef(new Animated.Value(SCREEN_WIDTH / 2 - BALL_SIZE / 2)).current;
  const ballY = useRef(new Animated.Value(SCREEN_HEIGHT * 0.6)).current;
  const ballXPos = useRef(SCREEN_WIDTH / 2 - BALL_SIZE / 2);
  const ballYPos = useRef(SCREEN_HEIGHT * 0.6);
  const velocityX = useRef(DEFAULT_BALL_SPEED);
  const velocityY = useRef(-DEFAULT_BALL_SPEED);

  const paddleX = useRef(new Animated.Value(SCREEN_WIDTH / 2 - PADDLE_WIDTH / 2)).current;
  const paddleXPos = useRef(SCREEN_WIDTH / 2 - PADDLE_WIDTH / 2);

  const [bricks, setBricks] = useState<Brick[]>([]);
  const gameLoopRef = useRef<any>(null);

  // Visual effect animated values
  const bossPulse = useRef(new Animated.Value(0)).current; // 0..1 pulse when boss hit
  const screenShake = useRef(new Animated.Value(0)).current; // small shake value
  const fireTrailRatio = useRef(new Animated.Value(0)).current; // used to animate ball glow

  // touch handlers
  const handleTouchStart = (evt: any) => {
    if (!gameStarted) {
      startGame();
      return;
    }
  };

  const handleTouchMove = (evt: any) => {
    if (!gameStarted || gameOver) return;
    const touchX = evt.nativeEvent.locationX;
    if (touchX === undefined || touchX === null) return;
    let newX = touchX - PADDLE_WIDTH / 2;
    newX = Math.max(0, Math.min(SCREEN_WIDTH - PADDLE_WIDTH, newX));
    paddleXPos.current = newX;
    paddleX.setValue(newX);
  };

  useEffect(() => {
    initializeBricks();
  }, [level]);

  useEffect(() => {
    const initDb = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 100));
        await initDatabase();
        setDbInitialized(true);
      } catch (error) {
        console.error('Failed to init DB:', error);
        setTimeout(async () => {
          try {
            await initDatabase();
            setDbInitialized(true);
          } catch (e) {
            console.error('Retry failed:', e);
          }
        }, 1000);
      }
    };
    initDb();
    loadGameSettings();
  }, []);

  const loadGameSettings = async () => {
    try {
      const settingsData = await AsyncStorage.getItem('@pemecah_bata:settings');
      if (settingsData) {
        const settings = JSON.parse(settingsData);
        setBallSpeed(settings.ballSpeed || DEFAULT_BALL_SPEED);
      } else {
        setBallSpeed(DEFAULT_BALL_SPEED);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const currentSpeed = Math.sqrt(velocityX.current ** 2 + velocityY.current ** 2);
      if (currentSpeed > 0) {
        const ratio = ballSpeed / currentSpeed;
        velocityX.current *= ratio;
        velocityY.current *= ratio;
      }
    }
  }, [ballSpeed, gameStarted, gameOver]);

  useFocusEffect(
    useCallback(() => {
      loadGameSettings();
    }, [gameStarted, gameOver])
  );

  const initializeBricks = () => {
    const newBricks: Brick[] = [];
    if (level === 1) {
      const totalBrickWidth = BRICK_COLS * BRICK_WIDTH + (BRICK_COLS - 1) * BRICK_SPACING;
      const startX = (SCREEN_WIDTH - totalBrickWidth) / 2;
      const startY = 110 + insets.top;
      for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
          newBricks.push({
            id: row * BRICK_COLS + col,
            x: startX + col * (BRICK_WIDTH + BRICK_SPACING),
            y: startY + row * (BRICK_HEIGHT + BRICK_SPACING),
            destroyed: false,
            type: BRICK_TYPES.NORMAL,
            hitsNeeded: 1,
            initialHits: 1,
          });
        }
      }
    } else if (level === 2) {
      // pyramid pattern
      const cols = 6; const rows = 5;
      const totalBrickWidth = cols * BRICK_WIDTH + (cols - 1) * BRICK_SPACING;
      const startX = (SCREEN_WIDTH - totalBrickWidth) / 2;
      const startY = 110 + insets.top;
      for (let row = 0; row < rows; row++) {
        const bricksInRow = cols - row;
        const rowStartX = startX + (cols - bricksInRow) * (BRICK_WIDTH + BRICK_SPACING) / 2;
        for (let col = 0; col < bricksInRow; col++) {
          const type = (row < 2 && Math.random() < 0.22) ? BRICK_TYPES.SHIELDED : BRICK_TYPES.NORMAL;
          const hits = type === BRICK_TYPES.SHIELDED ? 2 : 1;
          newBricks.push({ id: row * 100 + col, x: rowStartX + col * (BRICK_WIDTH + BRICK_SPACING), y: startY + row * (BRICK_HEIGHT + BRICK_SPACING), destroyed: false, type, hitsNeeded: hits, initialHits: hits });
        }
      }
    } else if (level === 3) {
      const cols = 7; const rows = 6;
      const totalBrickWidth = cols * BRICK_WIDTH + (cols - 1) * BRICK_SPACING;
      const startX = (SCREEN_WIDTH - totalBrickWidth) / 2;
      const startY = 110 + insets.top;
      for (let row = 0; row < rows; row++) {
        const distanceFromCenter = Math.abs(row - Math.floor(rows / 2));
        const bricksInRow = cols - distanceFromCenter * 2;
        const rowStartX = startX + distanceFromCenter * (BRICK_WIDTH + BRICK_SPACING);
        for (let col = 0; col < bricksInRow; col++) {
          const type = (row > 1 && row < 4 && Math.random() < 0.12) ? BRICK_TYPES.EXPLOSIVE : BRICK_TYPES.NORMAL;
          newBricks.push({ id: row * 100 + col, x: rowStartX + col * (BRICK_WIDTH + BRICK_SPACING), y: startY + row * (BRICK_HEIGHT + BRICK_SPACING), destroyed: false, type, hitsNeeded: 1, initialHits:1});
        }
      }
    } else if (level === 4) {
      const cols = 8; const rows = 6;
      const totalBrickWidth = cols * BRICK_WIDTH + (cols - 1) * BRICK_SPACING;
      const startX = (SCREEN_WIDTH - totalBrickWidth) / 2;
      const startY = 110 + insets.top;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const skipPattern = (row + col) % 3 === 0 || (row % 2 === 0 && col % 2 === 0);
          if (!skipPattern) {
            let type = BRICK_TYPES.NORMAL; const rand = Math.random();
            if (rand < 0.15) type = BRICK_TYPES.SHIELDED; else if (rand < 0.20) type = BRICK_TYPES.EXPLOSIVE;
            const hits = type === BRICK_TYPES.SHIELDED ? 2 : 1;
            newBricks.push({ id: row * 100 + col, x: startX + col * (BRICK_WIDTH + BRICK_SPACING), y: startY + row * (BRICK_HEIGHT + BRICK_SPACING), destroyed:false, type, hitsNeeded:hits, initialHits:hits });
          }
        }
      }
    } else if (level === BOSS_LEVEL) {
      const BOSS_WIDTH = SCREEN_WIDTH * 0.84;
      const BOSS_HEIGHT = 70;
      const BOSS_HP = 18;
      newBricks.push({ id: 9999, x: (SCREEN_WIDTH - BOSS_WIDTH) / 2, y: 110 + insets.top, destroyed:false, type:BRICK_TYPES.BOSS, hitsNeeded: BOSS_HP, initialHits:BOSS_HP });
    } else {
      return initializeBricks();
    }
    setBricks(newBricks);
  };

  const handlePlayerSubmit = async (name: string) => {
    try {
      if (!dbInitialized) { await initDatabase(); setDbInitialized(true); }
      const player = await getOrCreatePlayer(name);
      setCurrentPlayer(player);
      setShowPlayerForm(false);
      setHighScore(player.highScore);
    } catch (error) {
      console.error('Error create/get player:', error);
      alert('Gagal memuat database');
    }
  };

  const handleChangeName = async (newName: string) => {
    if (!currentPlayer) return;
    try {
      const updated = await updatePlayerName(currentPlayer.id, newName);
      setCurrentPlayer(updated);
      setShowChangeNameForm(false);
      alert('Nama berhasil diubah!');
    } catch (error: any) {
      console.error('Error changing name:', error);
      alert(error.message || 'Gagal mengubah nama.');
    }
  };

  const startGame = (resetToLevel1: boolean = true) => {
    if (!currentPlayer) { setShowPlayerForm(true); return; }
    setGameStarted(true); setGameOver(false); setGameWon(false); setScore(0); scoreRef.current = 0;
    if (resetToLevel1) setLevel(1);
    const startX = SCREEN_WIDTH/2 - BALL_SIZE/2; const startY = SCREEN_HEIGHT*0.6;
    ballXPos.current = startX; ballYPos.current = startY; ballX.setValue(startX); ballY.setValue(startY);
    velocityX.current = (Math.random()>0.5?1:-1) * ballSpeed; velocityY.current = -ballSpeed;
    const paddleStartX = SCREEN_WIDTH/2 - PADDLE_WIDTH/2; paddleXPos.current = paddleStartX; paddleX.setValue(paddleStartX);
    initializeBricks();
    gameLoop();
  };

  const startFromLevel1 = () => startGame(true);

  const explodeBricks = (centerBrick: Brick, currentBricks: Brick[], blastRadius: number = 1.6): Brick[] => {
    const explosionCenter = { x: centerBrick.x + BRICK_WIDTH/2, y: centerBrick.y + BRICK_HEIGHT/2 };
    let destroyedCount = 0;
    const explodedBricks = currentBricks.map(brick => {
      if (brick.destroyed) return brick;
      const brickCenter = { x: brick.x + BRICK_WIDTH/2, y: brick.y + BRICK_HEIGHT/2 };
      const distanceX = Math.abs(explosionCenter.x - brickCenter.x) / BRICK_WIDTH;
      const distanceY = Math.abs(explosionCenter.y - brickCenter.y) / BRICK_HEIGHT;
      if (distanceX < blastRadius && distanceY < blastRadius) {
        if (brick.type === BRICK_TYPES.BOSS) return brick;
        destroyedCount++;
        setScore(prev => { const n = prev + 12; scoreRef.current = n; if (n>highScore) setHighScore(n); return n; });
        return { ...brick, destroyed:true, hitsNeeded:0 };
      }
      return brick;
    });

    // small screen shake for big explosions
    Animated.sequence([
      Animated.timing(screenShake, { toValue: 1, duration: 60, useNativeDriver: true, easing: Easing.ease }),
      Animated.timing(screenShake, { toValue: 0, duration: 120, useNativeDriver: true, easing: Easing.ease }),
    ]).start();

    return explodedBricks;
  };

  const checkCollisions = () => {
    const ballLeft = ballXPos.current;
    const ballRight = ballXPos.current + BALL_SIZE;
    const ballTop = ballYPos.current;
    const ballBottom = ballYPos.current + BALL_SIZE;

    if (ballLeft <= 0 || ballRight >= SCREEN_WIDTH) {
      velocityX.current *= -1;
      if (ballLeft <= 0) { ballXPos.current = 0; ballX.setValue(0); }
      else { ballXPos.current = SCREEN_WIDTH - BALL_SIZE; ballX.setValue(SCREEN_WIDTH - BALL_SIZE); }
    }

    if (ballTop <= 0) { velocityY.current *= -1; ballYPos.current = 0; ballY.setValue(0); }

    const paddleLeft = paddleXPos.current; const paddleRight = paddleXPos.current + PADDLE_WIDTH;
    const paddleTop = SCREEN_HEIGHT - PADDLE_HEIGHT - PADDLE_BOTTOM_MARGIN - insets.bottom;
    const paddleBottom = paddleTop + PADDLE_HEIGHT;

    if (velocityY.current > 0) {
      const nextBallX = ballXPos.current + velocityX.current;
      const nextBallY = ballYPos.current + velocityY.current;
      const nextBallLeft = nextBallX; const nextBallRight = nextBallX + BALL_SIZE;
      const nextBallTop = nextBallY; const nextBallBottom = nextBallY + BALL_SIZE;
      const horizontalOverlap = nextBallRight > paddleLeft && nextBallLeft < paddleRight;
      if (horizontalOverlap && nextBallBottom >= paddleTop && nextBallTop < paddleBottom) {
        velocityY.current *= -1; ballYPos.current = paddleTop - BALL_SIZE; ballY.setValue(paddleTop - BALL_SIZE);
        const ballCenterX = ballXPos.current + BALL_SIZE/2; const hitPosition = Math.max(0, Math.min(1, (ballCenterX - paddleLeft)/PADDLE_WIDTH));
        velocityX.current = (hitPosition - 0.5) * ballSpeed * 2;
        // small firetrail pulse
        Animated.sequence([
          Animated.timing(fireTrailRatio, {
            toValue: 1,
            duration: 80,
            useNativeDriver: false,
          }),
          Animated.timing(fireTrailRatio, {
            toValue: 0,
            duration: 350,
            useNativeDriver: false,
          }),
        ]).start();
      }
    }

    setBricks(prev => {
      let brickDestroyed = false; let shouldExplode = false; let explosiveBrick: Brick | null = null;
      const updated = prev.map(brick => {
        if (brick.destroyed) return brick;
        const currentBrickWidth = brick.type === BRICK_TYPES.BOSS ? SCREEN_WIDTH * 0.84 : BRICK_WIDTH;
        const currentBrickHeight = brick.type === BRICK_TYPES.BOSS ? 70 : BRICK_HEIGHT;
        const brickLeft = brick.x; const brickRight = brick.x + currentBrickWidth; const brickTop = brick.y; const brickBottom = brick.y + currentBrickHeight;
        if (ballRight > brickLeft && ballLeft < brickRight && ballBottom > brickTop && ballTop < brickBottom) {
          let newHitsNeeded = brick.hitsNeeded - 1;
          const ballCenterX = ballXPos.current + BALL_SIZE/2; const ballCenterY = ballYPos.current + BALL_SIZE/2;
          const brickCenterX = brick.x + currentBrickWidth/2; const brickCenterY = brick.y + currentBrickHeight/2;
          const dx = ballCenterX - brickCenterX; const dy = ballCenterY - brickCenterY;
          if (Math.abs(dx) > Math.abs(dy)) velocityX.current *= -1; else velocityY.current *= -1;
          if (newHitsNeeded <= 0) {
            brickDestroyed = true;
            if (brick.type === BRICK_TYPES.EXPLOSIVE) { shouldExplode = true; explosiveBrick = brick; }
            setScore(prevScore => { const base = brick.type === BRICK_TYPES.BOSS ? 900 : 10; const n = prevScore + base; scoreRef.current = n; if (n>highScore) setHighScore(n); return n; });
            // if boss hit, pulse
            if (brick.type === BRICK_TYPES.BOSS) {
              Animated.sequence([
                Animated.timing(bossPulse, { toValue: 1, duration: 90, useNativeDriver: false }),
                Animated.timing(bossPulse, { toValue: 0, duration: 220, useNativeDriver: false }),
              ]).start();
            }
            return { ...brick, destroyed:true, hitsNeeded:0 };
          } else {
            return { ...brick, hitsNeeded:newHitsNeeded };
          }
        }
        return brick;
      });

      let finalBricks = updated;
      if (shouldExplode && explosiveBrick) finalBricks = explodeBricks(explosiveBrick, updated);

      const remaining = finalBricks.filter(b => !b.destroyed).length;
      if (remaining === 0 && brickDestroyed) {
        setTimeout(() => {
          if (level === BOSS_LEVEL) {
            setGameWon(true); setGameOver(true); setGameStarted(false);
          } else {
            setLevel(prev => { const newLevel = prev + 1; const startX = SCREEN_WIDTH/2 - BALL_SIZE/2; const startY = SCREEN_HEIGHT*0.6; ballXPos.current = startX; ballYPos.current = startY; ballX.setValue(startX); ballY.setValue(startY); velocityX.current = (Math.random()>0.5?1:-1) * ballSpeed; velocityY.current = -ballSpeed; return newLevel; });
            setTimeout(() => initializeBricks(), 120);
          }
        }, 320);
      }

      return finalBricks;
    });

    if (ballTop > SCREEN_HEIGHT) {
      setGameWon(false); setGameOver(true); setGameStarted(false);
      if (currentPlayer) { const finalScore = scoreRef.current; updatePlayerScore(currentPlayer.id, finalScore, level).catch(e=>console.error('Save score err', e)); }
    }
  };

  const gameLoop = () => {
    if (gameOver) return;
    const update = () => {
      if (!gameStarted || gameOver) return;
      checkCollisions();
      let newX = ballXPos.current + velocityX.current; let newY = ballYPos.current + velocityY.current;
      const paddleTop = SCREEN_HEIGHT - PADDLE_HEIGHT - PADDLE_BOTTOM_MARGIN - insets.bottom; const paddleLeft = paddleXPos.current; const paddleRight = paddleXPos.current + PADDLE_WIDTH;
      if (velocityY.current > 0) {
        const futureBallBottom = newY + BALL_SIZE; const futureBallLeft = newX; const futureBallRight = newX + BALL_SIZE; const horizontalOverlap = futureBallRight > paddleLeft && futureBallLeft < paddleRight;
        if (horizontalOverlap && futureBallBottom > paddleTop) {
          newY = paddleTop - BALL_SIZE;
          if (velocityY.current > 0) {
            velocityY.current *= -1;
            const ballCenterX = newX + BALL_SIZE/2; const hitPosition = Math.max(0, Math.min(1, (ballCenterX - paddleLeft)/PADDLE_WIDTH));
            velocityX.current = (hitPosition - 0.5) * ballSpeed * 2;
          }
        }
      }
      ballXPos.current = newX; ballYPos.current = newY; ballX.setValue(newX); ballY.setValue(newY);
      gameLoopRef.current = requestAnimationFrame(update);
    };
    gameLoopRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    if (gameStarted && !gameOver) gameLoop();
    return () => { if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current); };
  }, [gameStarted, gameOver, bricks]);

  // visual helpers
  const getBrickColor = (brick: Brick): string => {
    if (brick.type === BRICK_TYPES.BOSS) return '#0b0b0b';
    if (brick.type === BRICK_TYPES.SHIELDED) return brick.hitsNeeded === 2 ? '#2f3640' : '#3b3f45';
    if (brick.type === BRICK_TYPES.EXPLOSIVE) return '#ffb86b';
    const row = Math.floor(brick.id / BRICK_COLS);
    const colors = ['#7b241c', '#9b1c1c', '#a93226', '#6e2c00', '#512e5f'];
    return colors[row % colors.length];
  };

  const renderBricks = () => {
    return bricks.map((brick) => {
      if (brick.destroyed) return null;
      const isBoss = brick.type === BRICK_TYPES.BOSS;
      const brickStyle: any = { left: brick.x, top: brick.y };
      if (isBoss) { brickStyle.width = SCREEN_WIDTH * 0.84; brickStyle.height = 70; brickStyle.borderRadius = 14; }
      else { brickStyle.width = BRICK_WIDTH; brickStyle.height = BRICK_HEIGHT; brickStyle.borderRadius = 6; }

      // boss pulse mapping
      const bossPulseInterpolate = bossPulse.interpolate({ inputRange:[0,1], outputRange: [1, 1.12] });

      // for boss apply Animated.View to pulse
      if (isBoss) {
        const transformStyle = { transform: [{ scale: bossPulseInterpolate }] };
        return (
          <Animated.View key={brick.id} style={[styles.brick, brickStyle, styles.bossBrick, transformStyle]}>
            <View style={styles.bossVeins} />
            <Text style={styles.bossHpText}>🔥  HP: {brick.hitsNeeded}  🔥</Text>
          </Animated.View>
        );
      }

      // normal bricks
      return (
        <Animated.View key={brick.id} style={[styles.brick, brickStyle, { backgroundColor: getBrickColor(brick) }]}>
          {brick.type === BRICK_TYPES.EXPLOSIVE && <Text style={styles.explosiveText}>🔥</Text>}
          {brick.type === BRICK_TYPES.SHIELDED && <Text style={styles.shieldHpText}>{brick.hitsNeeded}</Text>}
        </Animated.View>
      );
    });
  };

  // screen shake translate style
  const shakeInterpolation = screenShake.interpolate({ inputRange:[0,1], outputRange:[0, -8] });
  const shakeStyle = { transform: [{ translateY: shakeInterpolation }] };

  return (
    <View style={{ flex:1 }}>
      <StatusBar style="light" />
      {/* Background gradient + subtle fog */}
      <LinearGradient colors={[ '#080204', '#1a0505', '#080204' ]} style={styles.background}>
        <Animated.View style={[styles.container, { paddingTop: insets.top }, shakeStyle]}>

          <View style={styles.header}>
            <Text style={styles.title}>ARENA OF BRICKS: BLOOD BREAKER</Text>
            <View style={styles.metaRow}>
              <Text style={styles.scoreText}>Skor: {score}</Text>
              <Text style={styles.highScoreText}>High: {highScore}</Text>
              <Text style={styles.levelText}>{level === BOSS_LEVEL ? 'BOSS ARENA' : `Level: ${level}`}</Text>
            </View>
          </View>

          <View style={styles.gameArea} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove}>
            {/* decorative lava glow bottom */}
            <View style={styles.lavaGlow} pointerEvents="none" />

            {renderBricks()}

            {/* fireball with glow */}
            <Animated.View style={[styles.fireball, { left: ballX, top: ballY }]}/>

            {/* paddle weapon */}
            <Animated.View style={[styles.paddle, { left: paddleX, bottom: PADDLE_BOTTOM_MARGIN + insets.bottom }]} />

          </View>

          {!gameStarted && (
            <View style={styles.overlay} pointerEvents="box-none">
              <View style={styles.overlayContent} pointerEvents="auto">
                {showPlayerForm ? (
                  <>
                    <Text style={styles.overlayTitle}>ARENA OF BRICKS</Text>
                    <Text style={styles.overlaySub}>Blood Breaker</Text>
                    <PlayerForm onSubmit={handlePlayerSubmit} />
                  </>
                ) : showChangeNameForm ? (
                  <>
                    <Text style={styles.overlayTitle}>Ganti Nama Pemain</Text>
                    <PlayerForm onSubmit={handleChangeName} onCancel={() => setShowChangeNameForm(false)} initialName={currentPlayer?.name} />
                  </>
                ) : gameOver ? (
                  <>
                    <Text style={styles.overlayTitle}>{gameWon ? 'KAMU MENGALAHKAN BOS!' : 'PERMAINAN BERAKHIR'}</Text>
                    <Text style={styles.overlayScore}>Skor: {score}</Text>
                    <TouchableOpacity style={styles.button} onPress={() => startGame(false)}><Text style={styles.buttonText}>Main Lagi</Text></TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.level1Button]} onPress={startFromLevel1}><Text style={styles.buttonText}>Mulai dari Level 1</Text></TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.leaderboardButton]} onPress={() => router.push('/leaderboard' as any)}><Text style={styles.buttonText}>Leaderboard</Text></TouchableOpacity>
                  </>
                ) : (
                  <>
                    <Text style={styles.overlayTitle}>ARENA OF BRICKS</Text>
                    {currentPlayer && <Text style={styles.playerNameText}>Pemain: {currentPlayer.name}</Text>}
                    <TouchableOpacity style={styles.button} onPress={() => startGame(false)}><Text style={styles.buttonText}>Mulai Bermain</Text></TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.leaderboardButton]} onPress={() => router.push('/leaderboard' as any)}><Text style={styles.buttonText}>Leaderboard</Text></TouchableOpacity>
                    <Text style={styles.instructionsText}>Geser untuk menggerakkan senjatamu. Hancurkan semua bata dan taklukkan bos.</Text>
                  </>
                )}
              </View>
            </View>
          )}

        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  background: { flex:1 },
  container: { flex:1 },
  header: { position:'absolute', top: 40, left: 20, right:20, zIndex:30, alignItems:'center' },
  title: { fontSize:20, fontWeight:'900', color:'#ff6b6b', letterSpacing:1, textShadowColor: 'rgba(0,0,0,0.9)', textShadowOffset:{width:0,height:2}, textShadowRadius:6 },
  metaRow: { marginTop:8, flexDirection:'row', justifyContent:'space-between', width:'100%', paddingHorizontal:40 },
  scoreText: { color:'#f7c6c6', fontWeight:'700' },
  highScoreText: { color:'#f3a6a6', fontWeight:'700' },
  levelText: { color:'#f06d6d', fontWeight:'700' },
  gameArea: { flex:1, position:'relative', marginTop:120, marginBottom:20 },
  lavaGlow: { position:'absolute', left:0, right:0, bottom:0, height:120, backgroundColor:'rgba(180,20,20,0.06)', borderTopLeftRadius:40, borderTopRightRadius:40, zIndex:1 },
  fireball: { position:'absolute', width: BALL_SIZE, height: BALL_SIZE, borderRadius:BALL_SIZE/2, backgroundColor:'#ff9a1f', shadowColor:'#ff4e00', shadowOffset:{width:0,height:0}, shadowOpacity:0.95, shadowRadius:12, elevation:8, zIndex:40, transform:[{scale:1}] },
  paddle: { position:'absolute', width:PADDLE_WIDTH, height:PADDLE_HEIGHT, backgroundColor:'#2c2c2c', borderRadius:12, borderWidth:2, borderColor:'#7a0f0f', shadowColor:'#7a0f0f', shadowOffset:{width:0,height:4}, shadowOpacity:0.9, shadowRadius:8, zIndex:50 },
  brick: { position:'absolute', borderWidth:2, borderColor:'#000', shadowColor:'#000', shadowOffset:{width:0,height:4}, shadowOpacity:0.6, shadowRadius:8, justifyContent:'center', alignItems:'center', zIndex:20 },
  bossBrick: { backgroundColor:'#0b0b0b', overflow:'hidden', justifyContent:'center', alignItems:'center' },
  bossVeins: { position:'absolute', left:0, right:0, top:0, bottom:0, backgroundColor:'transparent' },
  bossHpText: { color:'#ff6b6b', fontWeight:'900', fontSize:20, textShadowColor:'rgba(150,0,0,0.8)', textShadowOffset:{width:0,height:2}, textShadowRadius:6 },
  shieldHpText: { color:'#d1d1d1', fontWeight:'800', fontSize:16 },
  explosiveText: { fontSize:18 },
  overlay: { position:'absolute', top:0, left:0, right:0, bottom:0, justifyContent:'center', alignItems:'center', zIndex:120 },
  overlayContent: { backgroundColor:'rgba(10,8,8,0.86)', padding:24, borderRadius:16, alignItems:'center', minWidth:260, borderWidth:1, borderColor:'rgba(200,40,40,0.12)' },
  overlayTitle: { fontSize:28, fontWeight:'900', color:'#ff6b6b', marginBottom:6 },
  overlaySub: { fontSize:14, color:'#f0a5a5', marginBottom:10 },
  overlayScore: { fontSize:22, color:'#ffdede', marginBottom:10 },
  instructionsText: { fontSize:13, color:'#c8b8b8', textAlign:'center', marginTop:10 },
  playerNameText: { fontSize:16, color:'#f6bdbd', fontWeight:'800', marginBottom:8 },
  button: { backgroundColor:'#8b0f0f', paddingVertical:12, paddingHorizontal:26, borderRadius:10, marginTop:10, minWidth:180, alignItems:'center', borderWidth:1, borderColor:'#ff8a8a' },
  leaderboardButton: { backgroundColor:'#4a0f4a' },
  buttonText: { color:'#fff', fontWeight:'800' },
  level1Button: { backgroundColor:'#b04a13' },
});
