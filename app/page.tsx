"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function PlatformerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<any>(null)
  const [gameState, setGameState] = useState<"menu" | "playing" | "paused" | "gameover" | "victory">("menu")
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [level, setLevel] = useState(1)
  const [highScore, setHighScore] = useState(0)

  useEffect(() => {
    // Load high score from localStorage
    const savedHighScore = localStorage.getItem("platformer_highscore")
    if (savedHighScore) {
      setHighScore(Number.parseInt(savedHighScore, 10))
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    canvas.width = 800
    canvas.height = 600

    // Import game engine
    const game = new Game(canvas, ctx, {
      onScoreUpdate: setScore,
      onLivesUpdate: setLives,
      onLevelUpdate: setLevel,
      onGameOver: () => setGameState("gameover"),
      onVictory: () => setGameState("victory"),
      onStateChange: setGameState,
    })

    gameRef.current = game

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy()
      }
    }
  }, [])

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem("platformer_highscore", score.toString())
    }
  }, [score, highScore])

  const startGame = () => {
    if (gameRef.current) {
      gameRef.current.start()
      setGameState("playing")
    }
  }

  const pauseGame = () => {
    if (gameRef.current) {
      gameRef.current.pause()
      setGameState("paused")
    }
  }

  const resumeGame = () => {
    if (gameRef.current) {
      gameRef.current.resume()
      setGameState("playing")
    }
  }

  const restartGame = () => {
    if (gameRef.current) {
      gameRef.current.restart()
      setGameState("playing")
      setScore(0)
      setLives(3)
      setLevel(1)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-4xl font-bold text-primary mb-2">Pixel Runner</h1>
          <p className="text-muted-foreground">Прыгай, беги и собирай монеты!</p>
        </div>

        {/* Game Stats */}
        <div className="flex justify-between items-center mb-4 gap-4">
          <Card className="flex-1 p-4">
            <div className="text-sm text-muted-foreground">Очки</div>
            <div className="text-2xl font-bold text-accent">{score}</div>
          </Card>
          <Card className="flex-1 p-4">
            <div className="text-sm text-muted-foreground">Жизни</div>
            <div className="text-2xl font-bold text-danger flex gap-1">
              {Array.from({ length: lives }).map((_, i) => (
                <span key={i}>❤️</span>
              ))}
            </div>
          </Card>
          <Card className="flex-1 p-4">
            <div className="text-sm text-muted-foreground">Уровень</div>
            <div className="text-2xl font-bold text-success">{level}</div>
          </Card>
          <Card className="flex-1 p-4">
            <div className="text-sm text-muted-foreground">Рекорд</div>
            <div className="text-2xl font-bold text-primary">{highScore}</div>
          </Card>
        </div>

        {/* Game Canvas Container */}
        <div className="relative bg-card rounded-xl overflow-hidden border-4 border-primary shadow-2xl">
          <canvas ref={canvasRef} className="w-full h-auto block" />

          {/* Menu Overlay */}
          {gameState === "menu" && (
            <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <h2 className="text-5xl font-bold text-primary mb-4">Pixel Runner</h2>
              <div className="text-center mb-6 max-w-md">
                <p className="text-lg text-foreground mb-4">Управляй героем с помощью клавиш:</p>
                <div className="flex gap-4 justify-center text-sm">
                  <div className="bg-card p-3 rounded-lg border border-border">
                    <div className="font-bold text-accent">← →</div>
                    <div className="text-muted-foreground">Движение</div>
                  </div>
                  <div className="bg-card p-3 rounded-lg border border-border">
                    <div className="font-bold text-accent">SPACE</div>
                    <div className="text-muted-foreground">Прыжок</div>
                  </div>
                  <div className="bg-card p-3 rounded-lg border border-border">
                    <div className="font-bold text-accent">P</div>
                    <div className="text-muted-foreground">Пауза</div>
                  </div>
                </div>
              </div>
              <Button size="lg" onClick={startGame} className="text-lg px-8">
                Начать игру
              </Button>
              <div className="mt-4 text-center text-sm text-muted-foreground">
                <p>Собирай монеты и избегай врагов!</p>
                <p>Доберись до флага, чтобы завершить уровень</p>
              </div>
            </div>
          )}

          {/* Pause Overlay */}
          {gameState === "paused" && (
            <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <h2 className="text-4xl font-bold text-primary mb-4">Пауза</h2>
              <div className="flex gap-3">
                <Button size="lg" onClick={resumeGame}>
                  Продолжить
                </Button>
                <Button size="lg" onClick={restartGame} variant="outline">
                  Рестарт
                </Button>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {gameState === "gameover" && (
            <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <h2 className="text-5xl font-bold text-danger mb-4">Game Over</h2>
              <div className="text-center mb-4">
                <div className="text-2xl text-foreground mb-2">Финальный счёт: {score}</div>
                {score === highScore && score > 0 && <div className="text-lg text-accent">🎉 Новый рекорд!</div>}
              </div>
              <Button size="lg" onClick={restartGame}>
                Играть снова
              </Button>
            </div>
          )}

          {/* Victory Overlay */}
          {gameState === "victory" && (
            <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <h2 className="text-5xl font-bold text-success mb-4">🎊 Победа! 🎊</h2>
              <div className="text-center mb-4">
                <div className="text-2xl text-foreground mb-2">Поздравляем!</div>
                <div className="text-xl text-accent mb-2">Счёт: {score}</div>
                {score === highScore && <div className="text-lg text-accent">🏆 Новый рекорд!</div>}
              </div>
              <Button size="lg" onClick={restartGame}>
                Играть снова
              </Button>
            </div>
          )}
        </div>

        {/* Controls */}
        {gameState === "playing" && (
          <div className="flex justify-center gap-3 mt-4">
            <Button onClick={pauseGame} variant="outline">
              ⏸ Пауза
            </Button>
            <Button onClick={restartGame} variant="outline">
              🔄 Рестарт
            </Button>
          </div>
        )}

        {/* Info Section */}
        <Card className="mt-6 p-6">
          <h3 className="text-xl font-bold text-primary mb-3">О проекте</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">Нейросеть:</strong> v0 by Vercel (AI Assistant)
            </p>
            <p>
              <strong className="text-foreground">Время выполнения:</strong> ~15-20 минут
            </p>
            <p>
              <strong className="text-foreground">Созданные элементы:</strong>
            </p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>Игровой движок с физикой и коллизиями</li>
              <li>Система управления персонажем (прыжки, движение)</li>
              <li>Система врагов с AI-патрулированием</li>
              <li>Коллекционные предметы (монеты)</li>
              <li>3 уровня с прогрессией сложности</li>
              <li>Система жизней и подсчёта очков</li>
              <li>Звуковые эффекты</li>
              <li>localStorage для сохранения рекорда</li>
            </ul>
            <p className="mt-3">
              <strong className="text-foreground">Технологии:</strong> Next.js, TypeScript, HTML5 Canvas, Vanilla
              JavaScript
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}

// Game Engine Class
class Game {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private player: Player
  private platforms: Platform[] = []
  private enemies: Enemy[] = []
  private coins: Coin[] = []
  private flag: Flag | null = null
  private keys: { [key: string]: boolean } = {}
  private animationId: number | null = null
  private isRunning = false
  private isPaused = false
  private callbacks: any
  private score = 0
  private lives = 3
  private currentLevel = 1
  private camera = { x: 0, y: 0 }
  private particles: Particle[] = []
  private sounds: { [key: string]: () => void } = {}

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, callbacks: any) {
    this.canvas = canvas
    this.ctx = ctx
    this.callbacks = callbacks
    this.player = new Player(100, 100)

    this.setupEventListeners()
    this.setupSounds()
    this.loadLevel(1)
  }

  private setupSounds() {
    // Simple beep sounds using Web Audio API
    const audioContext =
      typeof window !== "undefined" ? new (window.AudioContext || (window as any).webkitAudioContext)() : null

    this.sounds = {
      jump: () => this.playTone(audioContext, 300, 0.1),
      coin: () => this.playTone(audioContext, 800, 0.1),
      hurt: () => this.playTone(audioContext, 100, 0.2),
      victory: () => this.playMelody(audioContext, [400, 500, 600, 800], 0.1),
    }
  }

  private playTone(audioContext: AudioContext | null, frequency: number, duration: number) {
    if (!audioContext) return
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = frequency
    oscillator.type = "square"

    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + duration)
  }

  private playMelody(audioContext: AudioContext | null, frequencies: number[], noteDuration: number) {
    if (!audioContext) return
    frequencies.forEach((freq, index) => {
      setTimeout(() => this.playTone(audioContext, freq, noteDuration), index * noteDuration * 1000)
    })
  }

  private setupEventListeners() {
    window.addEventListener("keydown", (e) => {
      this.keys[e.key.toLowerCase()] = true

      if (e.key.toLowerCase() === "p" && this.isRunning) {
        if (this.isPaused) {
          this.resume()
        } else {
          this.pause()
        }
      }
    })

    window.addEventListener("keyup", (e) => {
      this.keys[e.key.toLowerCase()] = false
    })
  }

  private loadLevel(levelNum: number) {
    this.currentLevel = levelNum
    this.platforms = []
    this.enemies = []
    this.coins = []
    this.particles = []
    this.callbacks.onLevelUpdate(levelNum)

    // Level configurations
    const levels = [
      // Level 1 - Tutorial
      {
        platforms: [
          { x: 0, y: 550, width: 800, height: 50 },
          { x: 200, y: 450, width: 150, height: 20 },
          { x: 450, y: 350, width: 150, height: 20 },
          { x: 150, y: 250, width: 120, height: 20 },
          { x: 500, y: 200, width: 200, height: 20 },
        ],
        enemies: [{ x: 250, y: 420, patrol: { start: 200, end: 330 } }],
        coins: [
          { x: 260, y: 400 },
          { x: 500, y: 300 },
          { x: 200, y: 200 },
          { x: 550, y: 150 },
          { x: 600, y: 150 },
        ],
        playerStart: { x: 50, y: 450 },
        flagPos: { x: 650, y: 120 },
      },
      // Level 2 - Intermediate
      {
        platforms: [
          { x: 0, y: 550, width: 200, height: 50 },
          { x: 300, y: 550, width: 200, height: 50 },
          { x: 600, y: 550, width: 200, height: 50 },
          { x: 150, y: 450, width: 100, height: 20 },
          { x: 400, y: 400, width: 120, height: 20 },
          { x: 250, y: 300, width: 100, height: 20 },
          { x: 500, y: 250, width: 150, height: 20 },
          { x: 200, y: 150, width: 180, height: 20 },
          { x: 550, y: 100, width: 100, height: 20 },
        ],
        enemies: [
          { x: 320, y: 520, patrol: { start: 300, end: 480 } },
          { x: 420, y: 370, patrol: { start: 400, end: 500 } },
          { x: 220, y: 120, patrol: { start: 200, end: 360 } },
        ],
        coins: [
          { x: 170, y: 400 },
          { x: 430, y: 350 },
          { x: 270, y: 250 },
          { x: 550, y: 200 },
          { x: 250, y: 100 },
          { x: 300, y: 100 },
          { x: 590, y: 50 },
        ],
        playerStart: { x: 50, y: 450 },
        flagPos: { x: 600, y: 20 },
      },
      // Level 3 - Advanced
      {
        platforms: [
          { x: 0, y: 550, width: 150, height: 50 },
          { x: 250, y: 500, width: 100, height: 20 },
          { x: 450, y: 480, width: 100, height: 20 },
          { x: 650, y: 520, width: 150, height: 20 },
          { x: 150, y: 400, width: 120, height: 20 },
          { x: 400, y: 350, width: 100, height: 20 },
          { x: 600, y: 380, width: 120, height: 20 },
          { x: 100, y: 250, width: 100, height: 20 },
          { x: 300, y: 220, width: 150, height: 20 },
          { x: 550, y: 200, width: 100, height: 20 },
          { x: 200, y: 100, width: 250, height: 20 },
        ],
        enemies: [
          { x: 270, y: 470, patrol: { start: 250, end: 330 } },
          { x: 470, y: 450, patrol: { start: 450, end: 530 } },
          { x: 170, y: 370, patrol: { start: 150, end: 250 } },
          { x: 620, y: 350, patrol: { start: 600, end: 700 } },
          { x: 320, y: 190, patrol: { start: 300, end: 430 } },
        ],
        coins: [
          { x: 280, y: 450 },
          { x: 480, y: 430 },
          { x: 190, y: 350 },
          { x: 430, y: 300 },
          { x: 640, y: 330 },
          { x: 130, y: 200 },
          { x: 350, y: 170 },
          { x: 580, y: 150 },
          { x: 270, y: 50 },
          { x: 350, y: 50 },
        ],
        playerStart: { x: 50, y: 450 },
        flagPos: { x: 350, y: 20 },
      },
    ]

    const level = levels[levelNum - 1]

    // Create platforms
    level.platforms.forEach((p) => {
      this.platforms.push(new Platform(p.x, p.y, p.width, p.height))
    })

    // Create enemies
    level.enemies.forEach((e) => {
      this.enemies.push(new Enemy(e.x, e.y, e.patrol.start, e.patrol.end))
    })

    // Create coins
    level.coins.forEach((c) => {
      this.coins.push(new Coin(c.x, c.y))
    })

    // Set player start position
    this.player.x = level.playerStart.x
    this.player.y = level.playerStart.y
    this.player.velocityX = 0
    this.player.velocityY = 0

    // Create flag
    this.flag = new Flag(level.flagPos.x, level.flagPos.y)
  }

  start() {
    this.isRunning = true
    this.isPaused = false
    this.gameLoop()
  }

  pause() {
    this.isPaused = true
    this.callbacks.onStateChange("paused")
  }

  resume() {
    this.isPaused = false
    this.callbacks.onStateChange("playing")
    this.gameLoop()
  }

  restart() {
    this.score = 0
    this.lives = 3
    this.currentLevel = 1
    this.callbacks.onScoreUpdate(0)
    this.callbacks.onLivesUpdate(3)
    this.loadLevel(1)
    this.isRunning = true
    this.isPaused = false
    this.gameLoop()
  }

  destroy() {
    this.isRunning = false
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
  }

  private gameLoop = () => {
    if (!this.isRunning || this.isPaused) return

    this.update()
    this.render()

    this.animationId = requestAnimationFrame(this.gameLoop)
  }

  private update() {
    // Update player
    this.player.update(this.keys, this.platforms)

    // Play jump sound
    if (this.keys[" "] && this.player.isOnGround) {
      this.sounds.jump()
    }

    // Update enemies
    this.enemies.forEach((enemy) => enemy.update())

    // Update particles
    this.particles = this.particles.filter((p) => p.update())

    // Check coin collection
    this.coins = this.coins.filter((coin) => {
      if (this.checkCollision(this.player, coin)) {
        this.score += 10
        this.callbacks.onScoreUpdate(this.score)
        this.sounds.coin()
        this.createParticles(coin.x + coin.size / 2, coin.y + coin.size / 2, "#f59e0b")
        return false
      }
      return true
    })

    // Check enemy collision
    this.enemies.forEach((enemy) => {
      if (this.checkCollision(this.player, enemy) && !this.player.isInvulnerable) {
        this.lives--
        this.callbacks.onLivesUpdate(this.lives)
        this.sounds.hurt()
        this.player.makeInvulnerable()

        if (this.lives <= 0) {
          this.isRunning = false
          this.callbacks.onGameOver()
        }
      }
    })

    // Check flag collision
    if (this.flag && this.checkCollision(this.player, this.flag)) {
      if (this.currentLevel < 3) {
        this.sounds.victory()
        this.currentLevel++
        this.loadLevel(this.currentLevel)
      } else {
        this.isRunning = false
        this.sounds.victory()
        this.callbacks.onVictory()
      }
    }

    // Camera follow player
    this.camera.x = Math.max(0, Math.min(this.player.x - this.canvas.width / 2, 0))
    this.camera.y = 0

    // Check if player fell off the map
    if (this.player.y > this.canvas.height + 100) {
      this.lives--
      this.callbacks.onLivesUpdate(this.lives)
      this.sounds.hurt()

      if (this.lives <= 0) {
        this.isRunning = false
        this.callbacks.onGameOver()
      } else {
        this.loadLevel(this.currentLevel)
      }
    }
  }

  private render() {
    // Clear canvas
    this.ctx.fillStyle = "#1a1625"
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

    // Draw background grid
    this.ctx.strokeStyle = "#2d2438"
    this.ctx.lineWidth = 1
    for (let x = 0; x < this.canvas.width; x += 40) {
      this.ctx.beginPath()
      this.ctx.moveTo(x, 0)
      this.ctx.lineTo(x, this.canvas.height)
      this.ctx.stroke()
    }
    for (let y = 0; y < this.canvas.height; y += 40) {
      this.ctx.beginPath()
      this.ctx.moveTo(0, y)
      this.ctx.lineTo(this.canvas.width, y)
      this.ctx.stroke()
    }

    // Save context for camera
    this.ctx.save()
    this.ctx.translate(-this.camera.x, -this.camera.y)

    // Draw platforms
    this.platforms.forEach((platform) => platform.draw(this.ctx))

    // Draw coins
    this.coins.forEach((coin) => coin.draw(this.ctx))

    // Draw flag
    if (this.flag) this.flag.draw(this.ctx)

    // Draw enemies
    this.enemies.forEach((enemy) => enemy.draw(this.ctx))

    // Draw player
    this.player.draw(this.ctx)

    // Draw particles
    this.particles.forEach((particle) => particle.draw(this.ctx))

    // Restore context
    this.ctx.restore()
  }

  private checkCollision(a: any, b: any): boolean {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
  }

  private createParticles(x: number, y: number, color: string) {
    for (let i = 0; i < 8; i++) {
      this.particles.push(new Particle(x, y, color))
    }
  }
}

// Player Class
class Player {
  x: number
  y: number
  width = 30
  height = 40
  velocityX = 0
  velocityY = 0
  speed = 5
  jumpPower = 12
  gravity = 0.6
  isOnGround = false
  isInvulnerable = false
  invulnerableTime = 0
  direction = 1 // 1 for right, -1 for left

  constructor(x: number, y: number) {
    this.x = x
    this.y = y
  }

  update(keys: { [key: string]: boolean }, platforms: Platform[]) {
    // Horizontal movement
    if (keys["arrowleft"] || keys["a"]) {
      this.velocityX = -this.speed
      this.direction = -1
    } else if (keys["arrowright"] || keys["d"]) {
      this.velocityX = this.speed
      this.direction = 1
    } else {
      this.velocityX *= 0.8
    }

    // Jumping
    if ((keys[" "] || keys["arrowup"] || keys["w"]) && this.isOnGround) {
      this.velocityY = -this.jumpPower
      this.isOnGround = false
    }

    // Apply gravity
    this.velocityY += this.gravity

    // Update position
    this.x += this.velocityX
    this.y += this.velocityY

    // Check platform collisions
    this.isOnGround = false
    platforms.forEach((platform) => {
      if (this.checkCollision(platform)) {
        // Top collision
        if (this.velocityY > 0 && this.y + this.height - this.velocityY <= platform.y) {
          this.y = platform.y - this.height
          this.velocityY = 0
          this.isOnGround = true
        }
        // Bottom collision
        else if (this.velocityY < 0 && this.y - this.velocityY >= platform.y + platform.height) {
          this.y = platform.y + platform.height
          this.velocityY = 0
        }
        // Side collisions
        if (this.velocityX > 0 && this.x + this.width - this.velocityX <= platform.x) {
          this.x = platform.x - this.width
          this.velocityX = 0
        } else if (this.velocityX < 0 && this.x - this.velocityX >= platform.x + platform.width) {
          this.x = platform.x + platform.width
          this.velocityX = 0
        }
      }
    })

    // Invulnerability timer
    if (this.isInvulnerable) {
      this.invulnerableTime--
      if (this.invulnerableTime <= 0) {
        this.isInvulnerable = false
      }
    }
  }

  makeInvulnerable() {
    this.isInvulnerable = true
    this.invulnerableTime = 60 // 1 second at 60fps
  }

  private checkCollision(platform: Platform): boolean {
    return (
      this.x < platform.x + platform.width &&
      this.x + this.width > platform.x &&
      this.y < platform.y + platform.height &&
      this.y + this.height > platform.y
    )
  }

  draw(ctx: CanvasRenderingContext2D) {
    // Flicker effect when invulnerable
    if (this.isInvulnerable && Math.floor(this.invulnerableTime / 5) % 2 === 0) {
      ctx.globalAlpha = 0.5
    }

    // Draw body
    ctx.fillStyle = "#6366f1"
    ctx.fillRect(this.x, this.y + 10, this.width, this.height - 10)

    // Draw head
    ctx.beginPath()
    ctx.arc(this.x + this.width / 2, this.y + 10, 10, 0, Math.PI * 2)
    ctx.fillStyle = "#fbbf24"
    ctx.fill()

    // Draw eyes
    ctx.fillStyle = "#1a1625"
    ctx.fillRect(this.x + this.width / 2 - 6 + this.direction * 2, this.y + 6, 3, 3)
    ctx.fillRect(this.x + this.width / 2 + 2 + this.direction * 2, this.y + 6, 3, 3)

    // Draw feet
    ctx.fillStyle = "#4f46e5"
    ctx.fillRect(this.x + 5, this.y + this.height - 5, 8, 5)
    ctx.fillRect(this.x + this.width - 13, this.y + this.height - 5, 8, 5)

    ctx.globalAlpha = 1
  }
}

// Platform Class
class Platform {
  x: number
  y: number
  width: number
  height: number

  constructor(x: number, y: number, width: number, height: number) {
    this.x = x
    this.y = y
    this.width = width
    this.height = height
  }

  draw(ctx: CanvasRenderingContext2D) {
    // Platform shadow
    ctx.fillStyle = "#1a1625"
    ctx.fillRect(this.x + 3, this.y + 3, this.width, this.height)

    // Platform
    ctx.fillStyle = "#2d2438"
    ctx.fillRect(this.x, this.y, this.width, this.height)

    // Platform top highlight
    ctx.fillStyle = "#4b4458"
    ctx.fillRect(this.x, this.y, this.width, 4)

    // Platform edge
    ctx.strokeStyle = "#6366f1"
    ctx.lineWidth = 2
    ctx.strokeRect(this.x, this.y, this.width, this.height)
  }
}

// Enemy Class
class Enemy {
  x: number
  y: number
  width = 30
  height = 30
  speed = 2
  patrolStart: number
  patrolEnd: number
  direction = 1

  constructor(x: number, y: number, patrolStart: number, patrolEnd: number) {
    this.x = x
    this.y = y
    this.patrolStart = patrolStart
    this.patrolEnd = patrolEnd
  }

  update() {
    this.x += this.speed * this.direction

    if (this.x >= this.patrolEnd) {
      this.direction = -1
      this.x = this.patrolEnd
    } else if (this.x <= this.patrolStart) {
      this.direction = 1
      this.x = this.patrolStart
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    // Shadow
    ctx.fillStyle = "#1a1625"
    ctx.fillRect(this.x + 2, this.y + 2, this.width, this.height)

    // Body
    ctx.fillStyle = "#ef4444"
    ctx.fillRect(this.x, this.y, this.width, this.height)

    // Eyes
    ctx.fillStyle = "#7f1d1d"
    ctx.fillRect(this.x + 6 + this.direction * 3, this.y + 8, 6, 6)
    ctx.fillRect(this.x + 18 + this.direction * 3, this.y + 8, 6, 6)

    // Spikes
    ctx.fillStyle = "#991b1b"
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(this.x + i * 10 + 5, this.y)
      ctx.lineTo(this.x + i * 10 + 10, this.y - 5)
      ctx.lineTo(this.x + i * 10 + 15, this.y)
      ctx.fill()
    }
  }
}

// Coin Class
class Coin {
  x: number
  y: number
  size = 20
  rotation = 0
  width: number
  height: number

  constructor(x: number, y: number) {
    this.x = x
    this.y = y
    this.width = this.size
    this.height = this.size
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.rotation += 0.05

    ctx.save()
    ctx.translate(this.x + this.size / 2, this.y + this.size / 2)
    ctx.rotate(this.rotation)

    // Outer circle
    ctx.beginPath()
    ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2)
    ctx.fillStyle = "#f59e0b"
    ctx.fill()
    ctx.strokeStyle = "#d97706"
    ctx.lineWidth = 2
    ctx.stroke()

    // Inner circle
    ctx.beginPath()
    ctx.arc(0, 0, this.size / 3, 0, Math.PI * 2)
    ctx.fillStyle = "#fbbf24"
    ctx.fill()

    ctx.restore()
  }
}

// Flag Class
class Flag {
  x: number
  y: number
  width = 40
  height = 60
  waveOffset = 0

  constructor(x: number, y: number) {
    this.x = x
    this.y = y
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.waveOffset += 0.1

    // Pole
    ctx.fillStyle = "#9ca3af"
    ctx.fillRect(this.x, this.y, 4, this.height)

    // Flag with wave effect
    ctx.fillStyle = "#10b981"
    ctx.beginPath()
    ctx.moveTo(this.x + 4, this.y + 5)

    for (let i = 0; i <= 30; i++) {
      const wave = Math.sin(i / 5 + this.waveOffset) * 3
      ctx.lineTo(this.x + 4 + i, this.y + 5 + i * 0.5 + wave)
    }

    ctx.lineTo(this.x + 4, this.y + 20)
    ctx.closePath()
    ctx.fill()

    // Flag border
    ctx.strokeStyle = "#059669"
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

// Particle Class
class Particle {
  x: number
  y: number
  velocityX: number
  velocityY: number
  life = 30
  color: string

  constructor(x: number, y: number, color: string) {
    this.x = x
    this.y = y
    this.color = color
    this.velocityX = (Math.random() - 0.5) * 6
    this.velocityY = (Math.random() - 0.5) * 6
  }

  update(): boolean {
    this.x += this.velocityX
    this.y += this.velocityY
    this.velocityY += 0.3
    this.life--
    return this.life > 0
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.globalAlpha = this.life / 30
    ctx.fillStyle = this.color
    ctx.fillRect(this.x, this.y, 4, 4)
    ctx.globalAlpha = 1
  }
}
