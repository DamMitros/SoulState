import { useEffect, useRef } from 'react'

interface Shockwave {
  id: number
  x: number
  y: number
}

interface AstralCanvasProps {
  shockwave: Shockwave | null
}

interface Particle {
  x: number
  y: number
  radius: number
  drift: number
  phase: number
  color: string
}

interface Wave {
  x: number
  y: number
  radius: number
  alpha: number
  color: string
}

export default function AstralCanvas({ shockwave }: AstralCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wavesRef = useRef<Wave[]>([])

  useEffect(() => {
    if (shockwave) {
      wavesRef.current.push({
        x: shockwave.x,
        y: shockwave.y,
        radius: 4,
        alpha: 0.62,
        color: '#4ef2e8',
      })
    }
  }, [shockwave])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    let width = 0
    let height = 0
    let animationFrame = 0
    let lastFrame = 0
    let particles: Particle[] = []

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * pixelRatio)
      canvas.height = Math.floor(height * pixelRatio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      particles = Array.from({ length: Math.min(64, Math.floor((width * height) / 22000)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.6,
        drift: 0.08 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.44 ? '#4ef2e8' : '#f5b841',
      }))
    }

    const draw = (timestamp: number) => {
      animationFrame = window.requestAnimationFrame(draw)
      if (timestamp - lastFrame < 28) return
      const elapsed = Math.min(timestamp - lastFrame || 28, 48) / 28
      lastFrame = timestamp
      context.clearRect(0, 0, width, height)

      for (const particle of particles) {
        particle.y -= particle.drift * elapsed
        particle.x += Math.sin(timestamp * 0.00018 + particle.phase) * 0.16 * elapsed
        if (particle.y < -4) {
          particle.y = height + 4
          particle.x = Math.random() * width
        }
        const opacity = 0.15 + (Math.sin(timestamp * 0.001 + particle.phase) + 1) * 0.12
        context.beginPath()
        context.fillStyle = particle.color
        context.globalAlpha = opacity
        context.shadowBlur = 9
        context.shadowColor = particle.color
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        context.fill()
      }

      context.shadowBlur = 0
      context.globalAlpha = 1
      wavesRef.current = wavesRef.current.filter((wave) => wave.alpha > 0.01)
      for (const wave of wavesRef.current) {
        wave.radius += 1.45 * elapsed
        wave.alpha -= 0.007 * elapsed
        context.beginPath()
        context.strokeStyle = wave.color
        context.globalAlpha = wave.alpha
        context.lineWidth = 1.2
        context.shadowBlur = 12
        context.shadowColor = wave.color
        context.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2)
        context.stroke()
      }
      context.globalAlpha = 1
      context.shadowBlur = 0
    }

    resize()
    window.addEventListener('resize', resize)
    animationFrame = window.requestAnimationFrame(draw)
    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(animationFrame)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="astral-canvas pointer-events-none fixed inset-0 z-0" />
}
