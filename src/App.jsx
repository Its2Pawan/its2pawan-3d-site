import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  motion,
  useScroll,
  useSpring,
  useMotionValue,
  useInView,
  useReducedMotion,
  animate,
} from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Bot,
  Camera,
  Gamepad2,
  GitBranch,
  Globe,
  Menu,
  MessageCircle,
  Move,
  Headphones,
  Play,
  Server,
  Sparkles,
  Terminal,
  X,
  Zap,
} from 'lucide-react'

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const STATS = [
  { value: 638, suffix: '', label: 'Agent Skills' },
  { value: 25, suffix: '', label: 'Minecraft Plugins' },
  { value: 1500, suffix: '+', label: 'YouTube Subscribers' },
  { value: 75, suffix: '', label: 'AutoMod Rules' },
]

const MARQUEE = [
  'Discord Bots',
  'Minecraft Plugins',
  'Node.js',
  'Python',
  'PHP',
  'Three.js',
  'React',
  'Hosting',
  'Lavalink',
  'Automation',
  '3D Websites',
  'Video Editing',
]

const PROJECTS = [
  {
    icon: Bot,
    title: 'Deadline Bot',
    desc: 'A Components V2 voice-infrastructure Discord bot with a full control panel — voice rooms, moderation and server tooling in one clean interface.',
    tags: ['Discord.js', 'Components V2', 'Node.js'],
    href: 'https://github.com/Its2Pawan/Deadline',
  },
  {
    icon: Headphones,
    title: 'Lyrixa / Noor',
    desc: 'High-quality Discord music bots powered by Lavalink v4 with 16 plugins, multi-source playback and a hybrid slash + prefix command system.',
    tags: ['Lavalink', 'Kazagumo', 'Music'],
    href: 'https://noorbot.ggora.de',
  },
  {
    icon: Server,
    title: 'RozHost',
    desc: 'Bot and game-server hosting built on Pterodactyl with Paymenter billing — fast deploys, fair pricing and support that actually replies.',
    tags: ['Pterodactyl', 'Paymenter', 'Hosting'],
    href: 'https://rozhost.in',
  },
  {
    icon: Blocks,
    title: 'Minecraft Plugins',
    desc: '25 Paper plugins covering anti-AFK, economy, moderation and quality-of-life systems — every command and permission documented.',
    tags: ['Java', 'Paper', 'Modrinth'],
    href: 'https://modrinth.com/user/Its2Pawan',
  },
  {
    icon: Globe,
    title: 'Its2Pawan.online',
    desc: 'Cinematic 3D portfolio experiences — procedural terrain, glass and PBR materials, scroll-driven cameras and glassmorphism UI.',
    tags: ['Three.js', 'React', 'WebGL'],
    href: 'https://its2pawan.online',
  },
  {
    icon: Terminal,
    title: 'GlowGem',
    desc: 'A Python coding CLI published on PyPI and GHCR — bring your own key, generate and edit code straight from the terminal.',
    tags: ['Python', 'CLI', 'PyPI'],
    href: 'https://github.com/Its2Pawan/glowgem-cli',
  },
]

const SKILLS = [
  'JavaScript',
  'TypeScript',
  'Node.js',
  'Python',
  'PHP',
  'Java',
  'React',
  'Three.js',
  'Discord.js',
  'Lavalink',
  'Pterodactyl',
  'MySQL',
  'Git & GitHub',
  'Vercel',
  'Video Editing',
  'Automation',
]

const SOCIALS = [
  { icon: GitBranch, label: 'GitHub', href: 'https://github.com/Its2Pawan' },
  { icon: Play, label: 'YouTube', href: 'https://www.youtube.com/@Its2Pawan' },
  { icon: Camera, label: 'Instagram', href: 'https://www.instagram.com/its2pawan' },
  { icon: MessageCircle, label: 'Discord · allay_gaming_x', href: 'https://discord.com/channels/@me' },
]

/* ------------------------------------------------------------------ */
/*  Three.js realistic 3D background                                   */
/* ------------------------------------------------------------------ */

function mulberry32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Procedural canvas texture — speckled noise layers, no external assets */
function makeTexture(size, painter, repeat = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  painter(canvas.getContext('2d'), size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function speckle(ctx, size, colors, count, min, max, rand) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)]
    ctx.globalAlpha = 0.25 + rand() * 0.75
    const r = min + rand() * (max - min)
    ctx.beginPath()
    ctx.ellipse(rand() * size, rand() * size, r, r * (0.4 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function Scene3D() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rand = mulberry32(20261228)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.innerWidth < 720

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x050914)
    scene.fog = new THREE.FogExp2(0x0a1226, 0.014)

    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 400)
    camera.position.set(0, 7.5, 27)

    /* Lights */
    scene.add(new THREE.HemisphereLight(0x8db4ff, 0x0b1f14, 0.55))
    const moon = new THREE.DirectionalLight(0xdbeafe, 2.4)
    moon.position.set(-28, 38, 14)
    moon.castShadow = true
    moon.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048)
    moon.shadow.camera.left = moon.shadow.camera.bottom = -55
    moon.shadow.camera.right = moon.shadow.camera.top = 55
    moon.shadow.camera.far = 130
    moon.shadow.bias = -0.0004
    scene.add(moon)
    const greenGlow = new THREE.PointLight(0x22c55e, 260, 70, 1.8)
    greenGlow.position.set(9, 7, -4)
    scene.add(greenGlow)
    const blueGlow = new THREE.PointLight(0x3b82f6, 160, 80, 1.8)
    blueGlow.position.set(-16, 5, 6)
    scene.add(blueGlow)

    /* Procedural textures */
    const groundTex = makeTexture(512, (ctx, s) => {
      ctx.fillStyle = '#12241a'
      ctx.fillRect(0, 0, s, s)
      speckle(ctx, s, ['#1a3a26', '#0d1f15', '#234d31', '#16301f', '#2a5a3a'], 5200, 1, 7, rand)
      speckle(ctx, s, ['#3f6212', '#4ade80', '#365314'], 900, 0.6, 2.2, rand)
      speckle(ctx, s, ['#1e293b', '#334155'], 500, 1, 4, rand)
    }, 18)
    const rockTex = makeTexture(256, (ctx, s) => {
      ctx.fillStyle = '#475569'
      ctx.fillRect(0, 0, s, s)
      speckle(ctx, s, ['#334155', '#64748b', '#1e293b', '#94a3b8'], 2400, 1, 9, rand)
      ctx.strokeStyle = 'rgba(15,23,42,.55)'
      for (let i = 0; i < 26; i++) {
        ctx.lineWidth = 0.6 + rand() * 1.4
        ctx.beginPath()
        let x = rand() * s
        let y = rand() * s
        ctx.moveTo(x, y)
        for (let j = 0; j < 5; j++) {
          x += (rand() - 0.5) * 60
          y += (rand() - 0.5) * 60
          ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }, 2)
    const barkTex = makeTexture(128, (ctx, s) => {
      ctx.fillStyle = '#3f2d20'
      ctx.fillRect(0, 0, s, s)
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = ['#2c1e14', '#54402c', '#241811'][Math.floor(rand() * 3)]
        ctx.globalAlpha = 0.5 + rand() * 0.5
        ctx.fillRect(rand() * s, 0, 1 + rand() * 3, s)
      }
      ctx.globalAlpha = 1
    }, 1)

    /* Terrain — displaced plane, flattened near the hero clearing */
    const heightAt = (x, z) => {
      const d = Math.hypot(x, z + 4)
      const mask = THREE.MathUtils.smoothstep(d, 13, 46)
      return (
        mask *
        (Math.sin(x * 0.11) * Math.cos(z * 0.09) * 3.4 +
          Math.sin(x * 0.045 + 1.7) * Math.cos(z * 0.06) * 5.2 +
          Math.sin((x + z) * 0.16) * 1.1)
      )
    }
    const terrainGeo = new THREE.PlaneGeometry(190, 190, isMobile ? 80 : 128, isMobile ? 80 : 128)
    terrainGeo.rotateX(-Math.PI / 2)
    const pos = terrainGeo.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)))
    terrainGeo.computeVertexNormals()
    const terrain = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({ map: groundTex, bumpMap: groundTex, bumpScale: 0.6, roughness: 0.96, metalness: 0 }),
    )
    terrain.position.y = -2.4
    terrain.receiveShadow = true
    scene.add(terrain)

    const dummy = new THREE.Object3D()
    const scatter = (count, minR, maxR) => {
      const pts = []
      while (pts.length < count) {
        const a = rand() * Math.PI * 2
        const r = minR + Math.pow(rand(), 0.7) * (maxR - minR)
        const x = Math.cos(a) * r
        const z = Math.sin(a) * r * 0.82 - 8
        if (z > 16) continue // keep the camera foreground clear
        pts.push([x, z])
      }
      return pts
    }

    /* Instanced pine trees — trunk + two foliage cones */
    const treeCount = isMobile ? 80 : 150
    const treePts = scatter(treeCount, 15, 78)
    const trunk = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.16, 0.3, 2.2, 6),
      new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1 }),
      treeCount,
    )
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.92, flatShading: true })
    const coneLow = new THREE.InstancedMesh(new THREE.ConeGeometry(1.7, 4.4, 8), foliageMat, treeCount)
    const coneHigh = new THREE.InstancedMesh(new THREE.ConeGeometry(1.15, 3.4, 8), foliageMat, treeCount)
    treePts.forEach(([x, z], i) => {
      const s = 0.8 + rand() * 1.5
      const y = heightAt(x, z) - 2.4
      const rot = rand() * Math.PI * 2
      dummy.rotation.set(0, rot, 0)
      dummy.scale.setScalar(s)
      dummy.position.set(x, y + 1.1 * s, z)
      dummy.updateMatrix()
      trunk.setMatrixAt(i, dummy.matrix)
      dummy.position.y = y + (2 + 2.2) * s
      dummy.updateMatrix()
      coneLow.setMatrixAt(i, dummy.matrix)
      dummy.position.y = y + (2 + 4.4) * s
      dummy.updateMatrix()
      coneHigh.setMatrixAt(i, dummy.matrix)
    })
    ;[trunk, coneLow, coneHigh].forEach((m) => {
      m.castShadow = true
      m.receiveShadow = true
      m.instanceMatrix.needsUpdate = true
      scene.add(m)
    })

    /* Instanced rocks */
    const rockCount = isMobile ? 50 : 95
    const rocks = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ map: rockTex, bumpMap: rockTex, bumpScale: 0.35, roughness: 0.94, flatShading: true }),
      rockCount,
    )
    scatter(rockCount, 8, 72).forEach(([x, z], i) => {
      const s = 0.3 + Math.pow(rand(), 2) * 2.1
      dummy.position.set(x, heightAt(x, z) - 2.4 + s * 0.35, z)
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI)
      dummy.scale.set(s, s * (0.6 + rand() * 0.6), s)
      dummy.updateMatrix()
      rocks.setMatrixAt(i, dummy.matrix)
    })
    rocks.castShadow = rocks.receiveShadow = true
    rocks.instanceMatrix.needsUpdate = true
    scene.add(rocks)

    /* Hero crystal — glass octahedron, emissive core, metal ring */
    const crystal = new THREE.Group()
    crystal.position.set(9.5, 5.6, -7)
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(3.1, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0x9be7ff,
        transmission: 1,
        thickness: 2.4,
        roughness: 0.06,
        ior: 1.52,
        attenuationColor: new THREE.Color(0x22c55e),
        attenuationDistance: 6,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        flatShading: true,
      }),
    )
    gem.scale.y = 1.45
    gem.castShadow = true
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.05, 0),
      new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 2.6, roughness: 0.3 }),
    )
    core.scale.y = 1.5
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.7, 0.13, 20, 140),
      new THREE.MeshStandardMaterial({ color: 0xd7dde8, metalness: 1, roughness: 0.22 }),
    )
    ring.rotation.x = Math.PI / 2.35
    ring.castShadow = true
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(5.5, 0.05, 14, 140),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.9, roughness: 0.3, emissive: 0x14532d, emissiveIntensity: 0.7 }),
    )
    ring2.rotation.set(Math.PI / 1.8, 0.5, 0)
    crystal.add(gem, core, ring, ring2)
    scene.add(crystal)

    /* Floating glass orbs */
    const orbs = []
    const orbGeo = new THREE.SphereGeometry(1, 40, 40)
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: 0xcfe9ff,
      transmission: 0.92,
      thickness: 1.2,
      roughness: 0.05,
      ior: 1.45,
      clearcoat: 1,
      transparent: true,
    })
    for (let i = 0; i < (isMobile ? 8 : 15); i++) {
      const orb = new THREE.Mesh(orbGeo, orbMat)
      const s = 0.28 + rand() * 0.85
      orb.scale.setScalar(s)
      orb.position.set((rand() - 0.5) * 46, 0.5 + rand() * 10, -4 - rand() * 30)
      orb.userData = { baseY: orb.position.y, phase: rand() * Math.PI * 2, speed: 0.5 + rand() * 0.8 }
      orbs.push(orb)
      scene.add(orb)
    }

    /* Stars */
    const starCount = isMobile ? 700 : 1400
    const starPos = new Float32Array(starCount * 3)
    const starCol = new Float32Array(starCount * 3)
    const palette = [new THREE.Color(0xffffff), new THREE.Color(0xbfdbfe), new THREE.Color(0xbbf7d0)]
    for (let i = 0; i < starCount; i++) {
      const a = rand() * Math.PI * 2
      const e = Math.asin(rand() * 0.92)
      const r = 150 + rand() * 60
      starPos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r + 4, Math.sin(a) * Math.cos(e) * r - 30], i * 3)
      const c = palette[Math.floor(rand() * palette.length)]
      starCol.set([c.r, c.g, c.b], i * 3)
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3))
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, opacity: 0.9, fog: false, depthWrite: false }),
    )
    scene.add(stars)

    /* Moon disc + fake volumetric ground mist */
    const moonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(7, 48),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }),
    )
    moonDisc.position.set(-58, 46, -120)
    moonDisc.lookAt(camera.position)
    scene.add(moonDisc)

    const mistTex = makeTexture(256, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
      g.addColorStop(0, 'rgba(148,197,255,.55)')
      g.addColorStop(1, 'rgba(148,197,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, s, s)
    })
    const mists = []
    for (let i = 0; i < 7; i++) {
      const mist = new THREE.Mesh(
        new THREE.PlaneGeometry(46 + rand() * 30, 16 + rand() * 10),
        new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending }),
      )
      mist.rotation.x = -Math.PI / 2
      mist.position.set((rand() - 0.5) * 60, -0.6 + rand() * 1.6, -12 - rand() * 34)
      mists.push(mist)
      scene.add(mist)
    }

    /* Pointer parallax + scroll camera */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const onPointer = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      if (reduced) renderer.render(scene, camera)
    }
    window.addEventListener('resize', onResize)

    const clock = new THREE.Clock()
    let raf = 0
    const tick = () => {
      const t = clock.getElapsedTime()
      const scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const scrollP = Math.min(1, window.scrollY / scrollMax)

      pointer.x += (pointer.tx - pointer.x) * 0.045
      pointer.y += (pointer.ty - pointer.y) * 0.045

      camera.position.x = pointer.x * 3.2 + Math.sin(scrollP * Math.PI) * -4
      camera.position.y = 7.5 - pointer.y * 1.6 - scrollP * 3.4
      camera.position.z = 27 - scrollP * 7
      camera.lookAt(pointer.x * 2, 3.6 - scrollP * 1.4, -8)

      crystal.position.y = 5.6 + Math.sin(t * 0.7) * 0.55
      crystal.rotation.y = t * 0.22 + scrollP * Math.PI * 1.5
      gem.rotation.y = -t * 0.35
      core.rotation.y = t * 0.8
      core.material.emissiveIntensity = 2.3 + Math.sin(t * 2.2) * 0.7
      ring.rotation.z = t * 0.3
      ring2.rotation.z = -t * 0.18
      greenGlow.intensity = 240 + Math.sin(t * 2.2) * 60

      orbs.forEach((orb) => {
        orb.position.y = orb.userData.baseY + Math.sin(t * orb.userData.speed + orb.userData.phase) * 0.7
      })
      mists.forEach((mist, i) => {
        mist.position.x += Math.sin(t * 0.08 + i * 1.7) * 0.008
      })
      stars.rotation.y = t * 0.004

      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }

    if (reduced) {
      camera.lookAt(0, 3.6, -8)
      renderer.render(scene, camera)
    } else {
      tick()
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('resize', onResize)
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : []
        mats.forEach((m) => {
          Object.values(m).forEach((v) => v?.isTexture && v.dispose())
          m.dispose()
        })
      })
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} className="scene3d" aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
/*  Motion helpers                                                     */
/* ------------------------------------------------------------------ */

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] },
  }),
}

function MagneticButton({ href, className, children }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 180, damping: 16, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 180, damping: 16, mass: 0.4 })
  return (
    <motion.a
      href={href}
      className={className}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.32)
        y.set((e.clientY - r.top - r.height / 2) * 0.32)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.a>
  )
}

function Counter({ value, suffix, label }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setDisplay(value)
      return
    }
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, value, reduce])

  return (
    <div ref={ref}>
      <strong>
        {display.toLocaleString('en-IN')}
        {suffix}
      </strong>
      <small>{label}</small>
    </div>
  )
}

function SpotlightCard({ project, index }) {
  const Icon = project.icon
  return (
    <motion.article
      className="card spotlight"
      variants={fadeUp}
      custom={index}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      whileHover={{ y: -6 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
    >
      <div className="card-icon">
        <Icon size={24} strokeWidth={1.8} />
      </div>
      <h3>{project.title}</h3>
      <p>{project.desc}</p>
      <div className="tags">
        {project.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <a
        href={project.href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open ${project.title}`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 18, color: '#4ade80', textDecoration: 'none', fontWeight: 600, minHeight: 44 }}
      >
        View project <ArrowUpRight size={17} />
      </a>
    </motion.article>
  )
}

function SectionHead({ eyebrow, title }) {
  return (
    <>
      <motion.p className="eyebrow" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
        <Zap size={14} /> {eyebrow}
      </motion.p>
      <motion.h2 variants={fadeUp} custom={1} initial="hidden" whileInView="show" viewport={{ once: true }}>
        {title}
      </motion.h2>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })

  const heroLines = ['Pawan Kumar', '(Its2Pawan)', '— Vibe Coder']

  return (
    <>
      <Scene3D />
      <div className="vignette" aria-hidden="true" />
      <motion.div className="progress" style={{ scaleX: progress }} aria-hidden="true" />

      <header className="nav">
        <a className="logo" href="#top" aria-label="Its2Pawan home">
          Its2<span>Pawan</span>
        </a>
        <nav className={menuOpen ? 'open' : ''} aria-label="Primary">
          {[
            ['Work', '#work'],
            ['Skills', '#skills'],
            ['About', '#about'],
            ['Contact', '#contact'],
          ].map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <button
          className="burger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Sparkles size={14} /> Delhi, India · Builder · Creator
          </motion.p>

          <h1 aria-label="Pawan Kumar (Its2Pawan) — Vibe Coder">
            {heroLines.map((line, i) => (
              <span className="line" key={line} aria-hidden="true">
                <motion.span
                  initial={{ y: reduce ? 0 : '112%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.15 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="sub"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            I build Discord bots, Minecraft plugins, hosting platforms and cinematic 3D websites —
            full systems, shipped end to end, not demos.
          </motion.p>

          <motion.div
            className="cta"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <MagneticButton href="#work" className="btn primary">
              View my work <ArrowRight size={18} />
            </MagneticButton>
            <MagneticButton href="#contact" className="btn ghost">
              <MessageCircle size={18} /> Get in touch
            </MagneticButton>
          </motion.div>

          <motion.div
            className="stats"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {STATS.map((s) => (
              <Counter key={s.label} {...s} />
            ))}
          </motion.div>
        </section>

        {/* Marquee */}
        <div className="marquee" aria-hidden="true">
          <motion.div
            className="marquee-track"
            animate={reduce ? undefined : { x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            {[...MARQUEE, ...MARQUEE].map((item, i) => (
              <span key={i}>
                {item}
                <i>◆</i>
              </span>
            ))}
          </motion.div>
        </div>

        {/* Work */}
        <section className="section" id="work">
          <SectionHead eyebrow="Selected Work" title="Systems I have shipped" />
          <div className="grid">
            {PROJECTS.map((project, i) => (
              <SpotlightCard key={project.title} project={project} index={i} />
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="section" id="skills">
          <SectionHead eyebrow="Toolbox" title="Skills, drag them around" />
          <div className="chips">
            {SKILLS.map((skill, i) => (
              <motion.span
                key={skill}
                drag
                dragElastic={0.25}
                dragMomentum={false}
                whileHover={{ scale: 1.06 }}
                whileDrag={{ scale: 1.12, zIndex: 5 }}
                variants={fadeUp}
                custom={i % 6}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
              >
                {skill}
              </motion.span>
            ))}
          </div>
          <p className="hint">
            <Move size={14} style={{ verticalAlign: '-2px' }} /> Every chip is draggable — they snap
            back with spring physics. Backed by 638 agent skills across game dev, video, web and security.
          </p>
        </section>

        {/* About */}
        <section className="section about" id="about">
          <SectionHead eyebrow="About" title="Vibe coding, production standards" />
          <motion.p variants={fadeUp} custom={2} initial="hidden" whileInView="show" viewport={{ once: true }}>
            I am Pawan Kumar from Delhi — a vibe coder and creator running the Its2Pawan ecosystem:
            Discord music and moderation bots used by real communities, 25 Minecraft plugins, the
            RozHost hosting platform, and 3D web experiences like the one rendering behind this page.
            My rule is simple — if it ships, it is tested, documented and ready for real users.
            <Gamepad2 size={18} style={{ verticalAlign: '-3px', marginLeft: 8, color: '#4ade80' }} />
          </motion.p>
        </section>

        {/* Contact */}
        <section className="section contact" id="contact">
          <SectionHead eyebrow="Contact" title="Let's build something" />
          <motion.div
            className="socials"
            variants={fadeUp}
            custom={2}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            {SOCIALS.map(({ icon: Icon, label, href }) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
              >
                <Icon size={19} /> {label}
              </motion.a>
            ))}
          </motion.div>
        </section>
      </main>

      <footer>
        © {new Date().getFullYear()} Pawan Kumar (Its2Pawan) — Vibe Coder. Built with React,
        Three.js and Framer Motion.
      </footer>
    </>
  )
}
