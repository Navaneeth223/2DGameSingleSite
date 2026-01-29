import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import Matter from 'matter-js';
import {
    Play,
    Settings as SettingsIcon,
    Trophy,
    BarChart2,
    Volume2,
    VolumeX,
    ArrowLeft,
    ChevronRight,
    Shield,
    Zap,
    Clock,
    Coins
} from 'lucide-react';
import { create } from 'zustand';

// --- Assets & Textures ---
const ASSETS = {
    robot: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="60" viewBox="0 0 40 60"><rect x="5" y="15" width="30" height="35" rx="5" fill="#334155" stroke="#475569" stroke-width="2"/><rect x="10" y="5" width="20" height="15" rx="3" fill="#1e293b"/><rect x="12" y="10" width="16" height="5" rx="1" fill="#0ea5e9" opacity="0.8"/><circle cx="16" cy="12" r="1.5" fill="#fff"/><circle cx="24" cy="12" r="1.5" fill="#fff"/><rect x="8" y="20" width="24" height="2" fill="#475569"/><rect x="15" y="50" width="10" height="10" fill="#1e293b"/><path d="M5 25 L-5 35 M35 25 L45 35" stroke="#3b82f6" stroke-width="4" stroke-linecap="round"/></svg>')}`,
    rocket: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40" viewBox="0 0 60 40"><path d="M55 20 Q 55 5, 40 5 L 10 5 Q 0 20, 10 35 L 40 35 Q 55 35, 55 20 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><circle cx="40" cy="20" r="8" fill="#94a3b8" stroke="#475569" stroke-width="2"/><path d="M10 10 L-5 5 L-5 35 L 10 30 Z" fill="#f59e0b"/><path d="M5 15 L-15 10 L-15 30 L 5 25 Z" fill="#ea580c" opacity="0.8"/></svg>')}`,
    patrol: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#1e293b" stroke="#334155" stroke-width="2"/><circle cx="20" cy="20" r="12" fill="#334155"/><circle cx="20" cy="20" r="6" fill="#60a5fa"/></svg>')}`,
    follow: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><path d="M20 2 L24 14 L38 14 L28 22 L32 34 L20 26 L8 34 L12 22 L2 14 L16 14 Z" fill="#7f1d1d" stroke="#ef4444" stroke-width="2"/><circle cx="20" cy="20" r="5" fill="#ef4444" opacity="0.8"/></svg>')}`,
    shooter: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect x="5" y="15" width="30" height="20" rx="3" fill="#4c1d95" stroke="#7c3aed" stroke-width="2"/><circle cx="20" cy="15" r="10" fill="#7c3aed"/><rect x="18" y="5" width="4" height="15" fill="#ef4444"/></svg>')}`,
    logoA: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect x="10" y="10" width="100" height="100" rx="20" fill="#1e3a8a"/><rect x="40" y="30" width="40" height="30" rx="5" fill="#3b82f6" stroke="#60a5fa" stroke-width="4"/><circle cx="50" cy="40" r="3" fill="white"/><circle cx="70" cy="40" r="3" fill="white"/><path d="M30 70 H90 V90 H30 Z" fill="#1e293b"/></svg>')}`,
    logoB: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect x="10" y="10" width="100" height="100" rx="20" fill="#7f1d1d"/><path d="M60 20 Q 90 60, 80 100 H 40 Q 30 60, 60 20 Z" fill="#ef4444" stroke="white" stroke-width="4"/><circle cx="60" cy="50" r="10" fill="#94a3b8"/><path d="M40 100 L20 115 M80 100 L100 115" stroke="#f59e0b" stroke-width="8"/></svg>')}`
};

// --- State Management ---
const useGameStore = create((set) => ({
    score: 0,
    lives: 3,
    level: 1,
    unlockedLevels: [1],
    achievements: [],
    gameState: 'splash', // splash, menu, playing, paused, gameOver, levelComplete
    activeGame: 'platformer', // platformer, runner
    settings: JSON.parse(localStorage.getItem('gameSettings')) || {
        moveSpeed: 5,
        jumpPower: 12,
        sensitivity: 1,
        musicVolume: 0.5,
        sfxVolume: 0.7,
        graphics: 'high',
        controls: 'keyboard',
        isMuted: false
    },

    setGameState: (state) => set({ gameState: state }),
    toggleMute: () => set((state) => {
        const updatedSettings = { ...state.settings, isMuted: !state.settings.isMuted };
        localStorage.setItem('gameSettings', JSON.stringify(updatedSettings));
        return { settings: updatedSettings };
    }),
    addScore: (points) => set((state) => ({ score: state.score + points })),
    updateLives: (delta) => set((state) => ({ lives: state.lives + delta })),
    unlockLevel: (lvl) => set((state) => ({
        unlockedLevels: state.unlockedLevels.includes(lvl)
            ? state.unlockedLevels
            : [...state.unlockedLevels, lvl]
    })),
    updateSettings: (newSettings) => set((state) => {
        const updated = { ...state.settings, ...newSettings };
        localStorage.setItem('gameSettings', JSON.stringify(updated));
        return { settings: updated };
    }),
    resetGame: () => set({ score: 0, lives: 3, gameState: 'playing' }),
    checkAchievements: () => set((state) => {
        const newAch = [...state.achievements];
        const list = [
            { id: 'first_steps', check: () => state.unlockedLevels.length > 1 },
            { id: 'collector', check: () => state.score >= 500 },
            { id: 'perfection', check: () => state.lives === 3 && state.level > 2 }
        ];

        let changed = false;
        list.forEach(a => {
            if (!newAch.includes(a.id) && a.check()) {
                newAch.push(a.id);
                changed = true;
                // Optional: Trigger achievement toast
            }
        });

        if (changed) return { achievements: newAch };
        return state;
    })
}));

function ParallaxBackground() {
    const level = useGameStore(state => state.level);

    return (
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            {/* Far Background: Deep Nebula */}
            <div
                className="absolute inset-0 opacity-40 transition-colors duration-1000"
                style={{
                    background: level === 1
                        ? 'radial-gradient(circle at 50% 50%, #1e1b4b 0%, #020617 100%)'
                        : level === 2
                            ? 'radial-gradient(circle at 50% 50%, #4c1d95 0%, #020617 100%)'
                            : 'radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%)',
                    transform: `translateX(calc(var(--camera-x) * -0.1))`
                }}
            />

            {/* Stars Layer */}
            <div
                className="absolute inset-[-100px] opacity-20"
                style={{
                    backgroundImage: 'radial-gradient(1px 1px at 20px 30px, white, transparent), radial-gradient(1px 1px at 40px 70px, white, transparent), radial-gradient(2px 2px at 50% 50%, #3b82f6, transparent)',
                    backgroundSize: '300px 300px',
                    transform: `translateX(calc(var(--camera-x) * -0.15))`
                }}
            />

            {/* Mid Layer: Distant Cyber-City Silhouettes */}
            <div
                className="absolute inset-0 opacity-20"
                style={{
                    transform: `translateX(calc(var(--camera-x) * -0.35))`
                }}
            >
                <div className="absolute bottom-0 left-0 w-[10000px] h-[50vh] flex items-end gap-0">
                    {[...Array(50)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-slate-900 border-x border-white/5"
                            style={{
                                width: `${40 + (i % 5) * 20}px`,
                                height: `${15 + (i % 7) * 5}vh`,
                                clipPath: 'polygon(0% 100%, 0% 20%, 50% 0%, 100% 20%, 100% 100%)'
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Near Layer: Floating Digital Debris */}
            <div
                className="absolute inset-0 opacity-10"
                style={{
                    transform: `translateX(calc(var(--camera-x) * -0.6))`
                }}
            >
                <div className="absolute inset-0" style={{
                    backgroundImage: 'linear-gradient(45deg, #3b82f633 1px, transparent 1px)',
                    backgroundSize: '100px 100px'
                }} />
            </div>
        </div>
    );
}

// --- Level Data ---
const LEVEL_SETTINGS = {
    1: {
        name: "Neon Nexus",
        width: 3000,
        platforms: [
            { x: 400, y: -150, w: 200, h: 30 },
            { x: 700, y: -300, w: 200, h: 30 },
            { x: 1000, y: -450, w: 200, h: 30 },
            { x: 1300, y: -300, w: 200, h: 30 },
            { x: 1600, y: -150, w: 200, h: 30 },
            { x: 2000, y: -350, w: 300, h: 30 },
            { x: 2400, y: -500, w: 200, h: 30 },
        ],
        stars: [
            { x: 400, y: -200 }, { x: 700, y: -350 }, { x: 1000, y: -500 },
            { x: 1600, y: -200 }, { x: 2400, y: -550 }
        ],
        enemies: [
            { x: 800, y: -80, type: 'patrol' },
            { x: 2000, y: -380, type: 'shooter' }
        ],
        traps: [
            { x: 550, y: -35, type: 'spikes' },
            { x: 1150, y: -35, type: 'spikes' }
        ],
        checkpoints: [
            { x: 1500, y: -80 }
        ],
        medkits: [
            { x: 1200, y: -350 }
        ],
        goal: { x: 2900, y: -100 }
    },
    2: {
        name: "Void Valley",
        width: 4500,
        platforms: [
            { x: 300, y: -200, w: 150, h: 30 },
            { x: 600, y: -400, w: 150, h: 30 },
            { x: 900, y: -200, w: 150, h: 30 },
            { x: 1200, y: -400, w: 150, h: 30 },
            { x: 1500, y: -600, w: 150, h: 30 },
            { x: 2000, y: -300, w: 200, h: 30 },
            { x: 2500, y: -500, w: 200, h: 30 },
            { x: 3000, y: -400, w: 300, h: 30 },
            { x: 3500, y: -200, w: 200, h: 30 }
        ],
        stars: [
            { x: 600, y: -450 }, { x: 1200, y: -450 }, { x: 1500, y: -650 },
            { x: 3000, y: -450 }, { x: 3500, y: -250 }
        ],
        enemies: [
            { x: 600, y: -80, type: 'follow' },
            { x: 1200, y: -80, type: 'patrol' },
            { x: 2500, y: -530, type: 'shooter' },
            { x: 3200, y: -80, type: 'follow' }
        ],
        traps: [
            { x: 450, y: -35, type: 'lava' },
            { x: 1050, y: -35, type: 'lava' },
            { x: 2200, y: -35, type: 'spikes' }
        ],
        checkpoints: [
            { x: 2200, y: -80 }
        ],
        medkits: [
            { x: 2000, y: -350 }, { x: 3500, y: -80 }
        ],
        goal: { x: 4200, y: -100 }
    },
    3: {
        name: "Final Frontier",
        width: 6000,
        platforms: [
            { x: 500, y: -150, w: 300, h: 30 },
            { x: 1000, y: -150, w: 300, h: 30 },
            { x: 1500, y: -150, w: 300, h: 30 },
            { x: 2000, y: -400, w: 200, h: 30 },
            { x: 2500, y: -200, w: 300, h: 30 },
            { x: 3000, y: -600, w: 150, h: 30 },
            { x: 3500, y: -400, w: 200, h: 30 },
            { x: 4000, y: -200, w: 400, h: 30 },
            { x: 4800, y: -500, w: 300, h: 30 }
        ],
        stars: [
            { x: 500, y: -200 }, { x: 1000, y: -200 }, { x: 1500, y: -200 },
            { x: 3000, y: -650 }, { x: 4800, y: -550 }
        ],
        enemies: [
            { x: 500, y: -80, type: 'patrol' },
            { x: 1000, y: -80, type: 'follow' },
            { x: 1500, y: -80, type: 'follow' },
            { x: 2000, y: -430, type: 'shooter' },
            { x: 3500, y: -430, type: 'shooter' },
            { x: 5000, y: -80, type: 'follow' }
        ],
        traps: [
            { x: 300, y: -35, type: 'spikes' },
            { x: 1300, y: -35, type: 'spikes' },
            { x: 1700, y: -35, type: 'lava' },
            { x: 2800, y: -35, type: 'lava' },
            { x: 4500, y: -35, type: 'spikes' }
        ],
        checkpoints: [
            { x: 2500, y: -80 }, { x: 4500, y: -80 }
        ],
        medkits: [
            { x: 1500, y: -80 }, { x: 3000, y: -650 }
        ],
        goal: { x: 5800, y: -100 }
    }
};

// --- Sound Effects System ---
const playSFX = (type) => {
    const sfx = {
        jump: 'https://assets.mixkit.co/active_storage/sfx/2095/2095-preview.mp3',
        collect: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
        hit: 'https://assets.mixkit.co/active_storage/sfx/2535/2535-preview.mp3',
        levelComplete: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
        shoot: 'https://assets.mixkit.co/active_storage/sfx/2573/2573-preview.mp3'
    };

    const settings = useGameStore.getState().settings;
    if (settings.isMuted) return;

    const audio = new Audio(sfx[type]);
    audio.volume = settings.sfxVolume;
    audio.play().catch(e => console.log("Audio play blocked", e));
};

// --- Main Application Component ---
export default function InfinityQuest() {
    const { gameState, setGameState } = useGameStore();

    return (
        <div
            id="game-root"
            className="relative w-full h-full overflow-hidden bg-slate-950 font-sans text-white"
            style={{ '--camera-x': '0px' }}
        >
            {gameState === 'splash' && <SplashScreen onComplete={() => setGameState('menu')} />}
            {gameState === 'menu' && <MainMenu />}
            {(gameState === 'playing' || gameState === 'paused') && (
                <>
                    <ParallaxBackground />
                    {useGameStore.getState().activeGame === 'platformer' ? <GameEngine /> : <RunnerEngine />}
                </>
            )}
        </div>
    );
}

// --- Sub-Components ---

function SplashScreen({ onComplete }) {
    const logoRef = useRef(null);
    const progressBarRef = useRef(null);
    const containerRef = useRef(null);

    useEffect(() => {
        const tl = gsap.timeline({
            onComplete: () => {
                gsap.to(containerRef.current, {
                    opacity: 0,
                    duration: 0.8,
                    onComplete: onComplete
                });
            }
        });

        tl.fromTo(logoRef.current,
            { scale: 0.8, opacity: 0, y: 20 },
            { scale: 1, opacity: 1, y: 0, duration: 1.2, ease: "back.out(1.7)" }
        );

        tl.to(progressBarRef.current, {
            width: '100%',
            duration: 2,
            ease: "power2.inOut"
        }, "-=0.2");

        // Start bobbing after the logo has appeared, but don't hold up the timeline completion
        gsap.to(logoRef.current, {
            y: -10,
            repeat: -1,
            yoyo: true,
            duration: 1.5,
            ease: "sine.inOut",
            delay: 1.2
        });

    }, [onComplete]);

    return (
        <div ref={containerRef} className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950">
            <div className="relative mb-12">
                <div ref={logoRef} className="text-6xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-purple-600">
                    INFINITY<span className="text-white opacity-90">QUEST</span>
                </div>
                <div className="absolute -inset-4 bg-blue-500/20 blur-3xl -z-10 rounded-full animate-pulse" />
            </div>

            <div className="w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden shadow-inner ring-1 ring-white/10">
                <div ref={progressBarRef} className="h-full w-0 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
            </div>

            <p className="mt-4 text-slate-400 text-sm font-medium tracking-widest uppercase animate-pulse">Loading Assets...</p>
        </div>
    );
}

function MainMenu() {
    const { setGameState, unlockedLevels } = useGameStore();
    const [activeTab, setActiveTab] = useState('home'); // home, levels, settings, achievements

    useEffect(() => {
        gsap.fromTo(".menu-item",
            { x: -50, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power2.out" }
        );
    }, [activeTab]);

    return (
        <div className="relative z-10 w-full h-full flex items-center justify-center p-6">
            <div className="glass-panel w-full max-w-4xl min-h-[500px] rounded-3xl overflow-hidden flex flex-col md:flex-row">

                {/* Sidebar */}
                <div className="w-full md:w-64 bg-white/5 border-b md:border-b-0 md:border-r border-white/10 p-6 flex flex-col gap-2">
                    <MenuButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Play size={20} />} label="Home" />
                    <MenuButton active={activeTab === 'levels'} onClick={() => setActiveTab('levels')} icon={<BarChart2 size={20} />} label="Levels" />
                    <MenuButton active={activeTab === 'achievements'} onClick={() => setActiveTab('achievements')} icon={<Trophy size={20} />} label="Achievements" />
                    <MenuButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<SettingsIcon size={20} />} label="Settings" />
                </div>

                {/* Content Area */}
                <div className="flex-1 p-8 overflow-y-auto">
                    {activeTab === 'home' && (
                        <div className="h-full flex flex-col items-center justify-center">
                            <h1 className="menu-item text-3xl font-black mb-8 italic text-slate-400">SELECT YOUR <span className="text-white">EXPERIENCE</span></h1>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                                <GameCard
                                    logo={ASSETS.logoA}
                                    title="INFINITY QUEST"
                                    desc="Dimensional Adventure"
                                    color="from-blue-600 to-purple-600"
                                    onClick={() => {
                                        useGameStore.setState({ activeGame: 'platformer' });
                                        setGameState('playing');
                                    }}
                                />
                                <GameCard
                                    logo={ASSETS.logoB}
                                    title="NEON RUNNER"
                                    desc="Hyper-speed Survival"
                                    color="from-amber-500 to-red-600"
                                    onClick={() => {
                                        useGameStore.setState({ activeGame: 'runner' });
                                        setGameState('playing');
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'levels' && (
                        <div>
                            <h2 className="menu-item text-2xl font-bold mb-6">Select Dimension</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {[1, 2, 3, 4, 5, 6].map(lvl => (
                                    <button
                                        key={lvl}
                                        disabled={!unlockedLevels.includes(lvl)}
                                        onClick={() => {
                                            useGameStore.setState({ level: lvl });
                                            setGameState('playing');
                                        }}
                                        className={`menu-item aspect-square rounded-2xl flex flex-col items-center justify-center border-2 transition-all
                      ${unlockedLevels.includes(lvl)
                                                ? 'bg-white/10 border-blue-500/50 hover:border-blue-400 hover:scale-105 active:scale-95'
                                                : 'bg-black/20 border-white/5 opacity-50 cursor-not-allowed'}`}
                                    >
                                        <span className="text-3xl font-bold mb-1">{lvl}</span>
                                        <span className="text-xs uppercase tracking-widest font-semibold">{unlockedLevels.includes(lvl) ? 'UNLOCKED' : 'LOCKED'}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && <SettingsPanel />}

                    {activeTab === 'achievements' && <AchievementsPanel />}
                </div>
            </div>
        </div>
    );
}

function MenuButton({ active, onClick, icon, label }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-white/5 text-slate-400 hover:text-white'}`}
        >
            {icon}
            <span className="font-semibold">{label}</span>
        </button>
    );
}

function GameCard({ logo, title, desc, color, onClick }) {
    return (
        <button
            onClick={onClick}
            className="menu-item group relative w-full aspect-video rounded-3xl overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl"
        >
            <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-80 group-hover:opacity-100 transition-opacity`} />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <img src={logo} alt={title} className="w-20 h-20 mb-4 drop-shadow-2xl brightness-110" />
                <h3 className="text-2xl font-black italic tracking-tighter mb-1 uppercase">{title}</h3>
                <p className="text-xs font-bold text-white/70 uppercase tracking-widest">{desc}</p>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/30 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
        </button>
    );
}

function SettingsPanel() {
    const { settings, updateSettings } = useGameStore();

    return (
        <div className="space-y-6">
            <h2 className="menu-item text-2xl font-bold mb-6">Game parameters</h2>

            <div className="menu-item space-y-4">
                <label className="block text-sm font-medium text-slate-400 uppercase tracking-widest">Movement Speed: {settings.moveSpeed}</label>
                <input
                    type="range" min="1" max="10" step="0.5"
                    value={settings.moveSpeed}
                    onChange={(e) => updateSettings({ moveSpeed: parseFloat(e.target.value) })}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
            </div>

            <div className="menu-item space-y-4">
                <label className="block text-sm font-medium text-slate-400 uppercase tracking-widest">Jump Power: {settings.jumpPower}</label>
                <input
                    type="range" min="5" max="20" step="0.5"
                    value={settings.jumpPower}
                    onChange={(e) => updateSettings({ jumpPower: parseFloat(e.target.value) })}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="menu-item p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold uppercase">SFX</span>
                        <Volume2 size={16} />
                    </div>
                    <input
                        type="range" min="0" max="1" step="0.1"
                        value={settings.sfxVolume}
                        onChange={(e) => updateSettings({ sfxVolume: parseFloat(e.target.value) })}
                        className="w-full accent-blue-500"
                    />
                </div>
                <div className="menu-item p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold uppercase">Music</span>
                        <Volume2 size={16} />
                    </div>
                    <input
                        type="range" min="0" max="1" step="0.1"
                        value={settings.musicVolume}
                        onChange={(e) => updateSettings({ musicVolume: parseFloat(e.target.value) })}
                        className="w-full accent-purple-500"
                    />
                </div>
            </div>
        </div>
    );
}

function AchievementsPanel() {
    const { achievements } = useGameStore();
    const achievementsList = [
        { id: 'first_steps', title: 'First Steps', desc: 'Unlock Level 2', icon: <Zap className="text-yellow-400" />, unlocked: achievements.includes('first_steps') },
        { id: 'collector', title: 'Collector', desc: 'Collect 500 points', icon: <Coins className="text-blue-400" />, unlocked: achievements.includes('collector') },
        { id: 'perfection', title: 'Perfectionist', desc: 'Zero damage clear on lvl 3+', icon: <Shield className="text-emerald-400" />, unlocked: achievements.includes('perfection') },
    ];

    return (
        <div className="space-y-4">
            <h2 className="menu-item text-2xl font-bold mb-6">Hall of Fame</h2>
            {achievementsList.map((ach) => (
                <div key={ach.id} className={`menu-item p-4 rounded-2xl flex items-center gap-4 transition-all ${ach.unlocked ? 'bg-white/10 border border-white/20' : 'bg-black/20 opacity-50'}`}>
                    <div className={`p-3 rounded-xl ${ach.unlocked ? 'bg-blue-500/20' : 'bg-slate-800'}`}>
                        {ach.icon}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold">{ach.title}</h3>
                        <p className="text-xs text-slate-400">{ach.desc}</p>
                    </div>
                    {ach.unlocked && <div className="px-3 py-1 bg-green-500/20 text-green-400 text-[10px] font-bold uppercase rounded-full">Unlocked</div>}
                </div>
            ))}
        </div>
    );
}

// --- Game Engine Component ---
function GameEngine() {
    const { gameState, setGameState, settings, score, lives, level } = useGameStore();
    const sceneRef = useRef(null);
    const engineRef = useRef(Matter.Engine.create());
    const requestRef = useRef();
    const keysRef = useRef({});
    const jumpsRemainingRef = useRef(2);
    const lastFireRef = useRef(0);
    const enemiesRef = useRef([]);
    const projectilesRef = useRef([]);
    const enemyProjectilesRef = useRef([]);
    const [gameOver, setGameOver] = useState(false);
    const [levelComplete, setLevelComplete] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const levelTitleRef = useRef(null);
    const spawnPointRef = useRef({ x: 100, y: window.innerHeight - 200 });

    useEffect(() => {
        // Animation for level start
        gsap.fromTo(levelTitleRef.current,
            { y: -50, opacity: 0 },
            {
                y: 0, opacity: 1, duration: 1, ease: "back.out", onComplete: () => {
                    gsap.to(levelTitleRef.current, { opacity: 0, delay: 1.5, duration: 0.5 });
                }
            }
        );

        const engine = engineRef.current;
        const world = engine.world;
        engine.gravity.y = 1.2;

        const render = Matter.Render.create({
            element: sceneRef.current,
            engine: engine,
            options: {
                width: window.innerWidth,
                height: window.innerHeight,
                background: 'transparent',
                wireframes: false,
                pixelRatio: window.devicePixelRatio
            }
        });

        // --- Bodies ---
        const player = Matter.Bodies.rectangle(100, window.innerHeight - 200, 40, 60, {
            label: 'player',
            friction: 0.05,
            frictionAir: 0.02,
            restitution: 0,
            inertia: Infinity, // Prevent rotation
            render: {
                sprite: {
                    texture: ASSETS.robot,
                    xScale: 1,
                    yScale: 1
                }
            }
        });

        // --- Level Initialization ---
        const lvlData = LEVEL_SETTINGS[level] || LEVEL_SETTINGS[1];

        // Platforms
        const platforms = [
            // Ground (Significantly wider)
            Matter.Bodies.rectangle((lvlData.width || 2000) / 2, window.innerHeight - 20, lvlData.width || 2000, 60, {
                isStatic: true, label: 'ground', render: { fillStyle: '#1e293b' }
            }),
            ...lvlData.platforms.map(p => Matter.Bodies.rectangle(p.x, window.innerHeight + p.y, p.w, p.h, {
                isStatic: true, render: { fillStyle: '#334155' }
            }))
        ];

        // Stars
        const stars = lvlData.stars.map(s => Matter.Bodies.circle(s.x, window.innerHeight + s.y, 12, {
            isSensor: true, isStatic: true, label: 'star', render: { fillStyle: '#f59e0b' }
        }));

        // Enemies
        const enemies = lvlData.enemies.map((e, idx) => {
            const body = Matter.Bodies.rectangle(e.x, window.innerHeight + e.y, 40, 40, {
                label: 'enemy',
                friction: 0.1,
                render: {
                    fillStyle: e.type === 'shooter' ? '#7c3aed' : '#ef4444', // Fallback color
                    sprite: {
                        texture: ASSETS[e.type] || ASSETS.patrol,
                        xScale: 1,
                        yScale: 1
                    }
                }
            });
            body.type = e.type;
            body.startX = e.x;
            body.lastShot = 0;
            return body;
        });
        enemiesRef.current = enemies;

        // Traps (Spikes & Lava)
        const traps = (lvlData.traps || []).map(t => {
            if (t.type === 'spikes') {
                return Matter.Bodies.polygon(t.x, window.innerHeight + t.y, 3, 20, {
                    isStatic: true, label: 'hazard', render: { fillStyle: '#ef4444' }
                });
            } else {
                return Matter.Bodies.rectangle(t.x, window.innerHeight + t.y, 80, 20, {
                    isStatic: true, isSensor: true, label: 'hazard', render: { fillStyle: '#f97316', opacity: 0.8 }
                });
            }
        });

        // Checkpoints
        const checkpoints = (lvlData.checkpoints || []).map(c => Matter.Bodies.rectangle(c.x, window.innerHeight + c.y, 40, 60, {
            isStatic: true, isSensor: true, label: 'checkpoint', render: { fillStyle: '#3b82f6', opacity: 0.2 }
        }));

        // Medkits
        const medkits = (lvlData.medkits || []).map(m => Matter.Bodies.rectangle(m.x, window.innerHeight + m.y, 30, 30, {
            isStatic: true, isSensor: true, label: 'medkit', render: { fillStyle: '#ef4444' }
        }));

        // Goal
        const goal = Matter.Bodies.rectangle(lvlData.goal.x, window.innerHeight + lvlData.goal.y, 100, 200, {
            isStatic: true, isSensor: true, label: 'goal', render: { fillStyle: '#10b981', opacity: 0.3 }
        });

        Matter.Composite.add(world, [player, ...platforms, goal, ...stars, ...enemies, ...traps, ...checkpoints, ...medkits]);
        spawnPointRef.current = { x: 100, y: window.innerHeight - 200 };

        // --- Controls & Update ---
        const handleKeyDown = (e) => (keysRef.current[e.code] = true);
        const handleKeyUp = (e) => (keysRef.current[e.code] = false);
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);

        const update = () => {
            if (gameState === 'playing' && !gameOver && !levelComplete) {
                const speed = settings.moveSpeed;
                const jump = settings.jumpPower;

                if (keysRef.current['ArrowLeft'] || keysRef.current['KeyA']) {
                    Matter.Body.setVelocity(player, { x: -speed, y: player.velocity.y });
                } else if (keysRef.current['ArrowRight'] || keysRef.current['KeyD']) {
                    Matter.Body.setVelocity(player, { x: speed, y: player.velocity.y });
                } else {
                    Matter.Body.setVelocity(player, { x: player.velocity.x * 0.9, y: player.velocity.y });
                }

                // Improved Ground Check using Query.ray
                const playerBottom = player.position.y + 30;
                const isGrounded = Matter.Query.ray(world.bodies,
                    { x: player.position.x - 15, y: playerBottom },
                    { x: player.position.x + 15, y: playerBottom + 5 }
                ).some(el => el.body.isStatic);

                if (isGrounded) {
                    jumpsRemainingRef.current = 2; // Reset jumps
                }

                // Handle Jump Input
                const jumpPressed = keysRef.current['Space'] || keysRef.current['ArrowUp'] || keysRef.current['KeyW'];

                if (jumpPressed && jumpsRemainingRef.current > 0) {
                    Matter.Body.setVelocity(player, { x: player.velocity.x, y: -jump });
                    jumpsRemainingRef.current -= 1;
                    playSFX('jump');

                    // Consume input to prevent frame-holding flight
                    keysRef.current['Space'] = false;
                    keysRef.current['ArrowUp'] = false;
                    keysRef.current['KeyW'] = false;
                }

                // --- Combat Logic ---
                if (keysRef.current['KeyF'] || keysRef.current['KeyJ']) {
                    const now = Date.now();
                    if (now - lastFireRef.current > 400) {
                        const projectile = Matter.Bodies.circle(player.position.x + 30, player.position.y, 5, {
                            label: 'projectile',
                            frictionAir: 0,
                            render: { fillStyle: '#facc15' }
                        });
                        Matter.Body.setVelocity(projectile, { x: 12, y: 0 });
                        Matter.Composite.add(world, projectile);
                        projectilesRef.current.push(projectile);
                        lastFireRef.current = now;
                        playSFX('shoot');
                    }
                }

                // AI Logic
                enemiesRef.current.forEach(enemy => {
                    const now = Date.now();
                    if (enemy.type === 'patrol') {
                        const offset = Math.sin(now / 1000) * 100;
                        Matter.Body.setPosition(enemy, { x: enemy.startX + offset, y: enemy.position.y });
                    } else if (enemy.type === 'follow') {
                        const dist = player.position.x - enemy.position.x;
                        if (Math.abs(dist) < 400) {
                            Matter.Body.setVelocity(enemy, { x: dist > 0 ? 2 : -2, y: enemy.velocity.y });
                        }
                    } else if (enemy.type === 'shooter') {
                        const distY = Math.abs(player.position.y - enemy.position.y);
                        const distX = player.position.x - enemy.position.x;

                        if (distY < 100 && Math.abs(distX) < 600 && now - enemy.lastShot > 2000) {
                            const bullet = Matter.Bodies.circle(enemy.position.x + (distX > 0 ? 30 : -30), enemy.position.y, 5, {
                                label: 'enemyProjectile',
                                frictionAir: 0,
                                render: { fillStyle: '#ef4444' }
                            });
                            Matter.Body.setVelocity(bullet, { x: distX > 0 ? 5 : -5, y: 0 });
                            Matter.Composite.add(world, bullet);
                            enemyProjectilesRef.current.push(bullet);
                            enemy.lastShot = now;
                        }
                    }
                });

                // --- Void Check (Falling off platform) ---
                if (player.position.y > window.innerHeight + 600) {
                    const latestState = useGameStore.getState();
                    if (latestState.lives > 1) {
                        latestState.updateLives(-1);
                        playSFX('hit');
                        Matter.Body.setPosition(player, spawnPointRef.current);
                        Matter.Body.setVelocity(player, { x: 0, y: 0 });
                    } else {
                        latestState.updateLives(-1);
                        setGameOver(true);
                        playSFX('hit');
                    }
                }

                // Camera Follow & Update Parallax (High Performance)
                const root = document.getElementById('game-root');
                if (root) root.style.setProperty('--camera-x', `${player.position.x}px`);

                Matter.Render.lookAt(render, {
                    min: { x: player.position.x - window.innerWidth / 2, y: player.position.y - window.innerHeight / 1.5 },
                    max: { x: player.position.x + window.innerWidth / 2, y: player.position.y + window.innerHeight / 3 }
                });
            }

            Matter.Engine.update(engine);
            requestRef.current = requestAnimationFrame(update);
        };

        // --- Collision Handling ---
        Matter.Events.on(engine, 'collisionStart', (event) => {
            const state = useGameStore.getState();
            event.pairs.forEach((pair) => {
                const labels = [pair.bodyA.label, pair.bodyB.label];

                if (labels.includes('player') && labels.includes('star')) {
                    const star = pair.bodyA.label === 'star' ? pair.bodyA : pair.bodyB;
                    Matter.World.remove(world, star);
                    state.addScore(25);
                    playSFX('collect');

                    // Particle burst effect
                    const particleCount = 8;
                    for (let i = 0; i < particleCount; i++) {
                        const p = Matter.Bodies.circle(star.position.x, star.position.y, 3, {
                            frictionAir: 0.1,
                            render: { fillStyle: '#fbbf24' }
                        });
                        Matter.Body.setVelocity(p, {
                            x: (Math.random() - 0.5) * 10,
                            y: (Math.random() - 0.5) * 10
                        });
                        Matter.Composite.add(world, p);
                        setTimeout(() => Matter.Composite.remove(world, p), 500);
                    }
                }

                if (labels.includes('player') && labels.includes('hazard')) {
                    const latestState = useGameStore.getState();
                    if (latestState.lives > 1) {
                        state.updateLives(-1);
                        playSFX('hit');
                        Matter.Body.setPosition(player, spawnPointRef.current);
                        Matter.Body.setVelocity(player, { x: 0, y: 0 });
                    } else {
                        state.updateLives(-1);
                        setGameOver(true);
                        playSFX('hit');
                    }
                }

                if (labels.includes('player') && labels.includes('enemyProjectile')) {
                    const bullet = pair.bodyA.label === 'enemyProjectile' ? pair.bodyA : pair.bodyB;
                    Matter.World.remove(world, bullet);
                    const latestState = useGameStore.getState();
                    if (latestState.lives > 1) {
                        state.updateLives(-1);
                        playSFX('hit');
                        Matter.Body.setPosition(player, spawnPointRef.current);
                        Matter.Body.setVelocity(player, { x: 0, y: 0 });
                    } else {
                        state.updateLives(-1);
                        setGameOver(true);
                        playSFX('hit');
                    }
                }

                if (labels.includes('player') && labels.includes('checkpoint')) {
                    const cp = pair.bodyA.label === 'checkpoint' ? pair.bodyA : pair.bodyB;
                    spawnPointRef.current = { x: cp.position.x, y: cp.position.y };
                    Matter.Body.setStatic(cp, true);
                    cp.render.fillStyle = '#10b981';
                    cp.render.opacity = 0.5;
                }

                if (labels.includes('player') && labels.includes('medkit')) {
                    const kit = pair.bodyA.label === 'medkit' ? pair.bodyA : pair.bodyB;
                    Matter.World.remove(world, kit);
                    if (state.lives < 3) {
                        state.updateLives(1);
                        playSFX('collect');
                    } else {
                        state.addScore(50); // Bonus points if at full health
                        playSFX('collect');
                    }
                }

                if (labels.includes('player') && labels.includes('goal')) {
                    const nextLvl = state.level + 1;
                    state.unlockLevel(nextLvl);
                    state.checkAchievements();
                    playSFX('levelComplete');

                    // Show completion for 1.5s then jump to next
                    setLevelComplete(true);
                    setTimeout(() => {
                        useGameStore.setState({ level: nextLvl });
                        setLevelComplete(false);
                        // Engine will re-run due to [level] dependency
                    }, 2000);
                }

                if (labels.includes('projectile') && labels.includes('enemy')) {
                    const proj = pair.bodyA.label === 'projectile' ? pair.bodyA : pair.bodyB;
                    const enem = pair.bodyA.label === 'enemy' ? pair.bodyA : pair.bodyB;
                    Matter.World.remove(world, proj);
                    Matter.World.remove(world, enem);
                    state.addScore(100);
                    playSFX('collect');
                }

                if (labels.includes('player') && labels.includes('enemy')) {
                    const latestState = useGameStore.getState();
                    if (latestState.lives > 1) {
                        state.updateLives(-1);
                        playSFX('hit');
                        Matter.Body.setPosition(player, spawnPointRef.current);
                        Matter.Body.setVelocity(player, { x: 0, y: 0 });
                    } else {
                        state.updateLives(-1);
                        setGameOver(true);
                        playSFX('hit');
                    }
                }
            });
        });

        Matter.Render.run(render);
        update();

        return () => {
            cancelAnimationFrame(requestRef.current);
            Matter.Render.stop(render);
            Matter.Engine.clear(engine);
            Matter.Composite.clear(world);
            render.canvas.remove();
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('keyup', handleKeyUp);
        };
    }, [level]); // Re-run when level changes to build new world

    return (
        <>
            <div ref={sceneRef} className="fixed inset-0 pointer-events-none" />

            {/* Level Title Overlay */}
            <div
                ref={levelTitleRef}
                className="fixed inset-0 flex items-center justify-center pointer-events-none z-50 pt-20"
            >
                <div className="text-center">
                    <div className="text-blue-500 font-bold uppercase tracking-[0.5em] text-sm mb-2">Dimension</div>
                    <h2 className="text-7xl font-black italic tracking-tighter text-white drop-shadow-2xl">
                        LEVEL {level}
                    </h2>
                    <div className="w-24 h-1 bg-blue-500 mx-auto mt-4 rounded-full" />
                </div>
            </div>

            {/* Background Music */}
            <audio
                src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
                autoPlay
                loop
                muted={settings.isMuted}
                ref={(el) => { if (el) el.volume = settings.musicVolume }}
            />

            {/* HUD */}
            <div className="fixed top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none z-30">
                <div className="flex gap-4">
                    <div className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-4">
                        <BarChart2 className="text-purple-400" size={24} />
                        <div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-1">Dimension</div>
                            <div className="text-xl font-black text-white leading-none">{level}</div>
                        </div>
                    </div>

                    <div className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-4">
                        <Shield className="text-blue-400" size={24} />
                        <div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-1">Lives</div>
                            <div className="flex gap-1">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className={`w-6 h-2 rounded-full ${i < lives ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]' : 'bg-slate-800'}`} />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-4">
                        <Zap className="text-yellow-400" size={24} />
                        <div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-1">Score</div>
                            <div className="text-xl font-black text-white leading-none">{score.toLocaleString()}</div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 pointer-events-auto">
                    <button
                        onClick={() => useGameStore.getState().toggleMute()}
                        className="glass-panel w-12 h-12 flex items-center justify-center rounded-2xl hover:bg-white/10 transition-colors"
                    >
                        {settings.isMuted ? <VolumeX className="text-red-400" size={20} /> : <Volume2 size={20} />}
                    </button>
                    <button
                        onClick={() => setGameState('paused')}
                        className="glass-panel w-12 h-12 flex items-center justify-center rounded-2xl hover:bg-white/10 transition-colors"
                    >
                        <div className="flex gap-1">
                            <div className="w-1.5 h-5 bg-white rounded-full" />
                            <div className="w-1.5 h-5 bg-white rounded-full" />
                        </div>
                    </button>
                </div>
            </div>

            {/* Mobile Controls */}
            <div className="fixed bottom-0 left-0 w-full p-8 flex justify-between items-end pointer-events-none z-30 md:hidden">
                <div className="flex gap-4 pointer-events-auto items-center">
                    <ControlButton icon={<ChevronRight className="rotate-180" />} onTouchStart={() => (keysRef.current['ArrowLeft'] = true)} onTouchEnd={() => (keysRef.current['ArrowLeft'] = false)} />
                    <ControlButton icon={<ChevronRight />} onTouchStart={() => (keysRef.current['ArrowRight'] = true)} onTouchEnd={() => (keysRef.current['ArrowRight'] = false)} />
                    <ControlButton primary icon={<Zap className="text-yellow-400" size={32} />} onTouchStart={() => (keysRef.current['KeyF'] = true)} onTouchEnd={() => (keysRef.current['KeyF'] = false)} />
                </div>
                <div className="pointer-events-auto">
                    <ControlButton primary icon={<ChevronRight className="-rotate-90" />} onTouchStart={() => (keysRef.current['Space'] = true)} onTouchEnd={() => (keysRef.current['Space'] = false)} />
                </div>
            </div>

            {/* Overlays */}
            {(gameState === 'paused' || gameOver || levelComplete) && (
                <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6 text-center">
                    <div className="glass-panel max-w-sm w-full p-8 rounded-3xl overflow-y-auto max-h-[90vh]">
                        {gameOver ? (
                            <>
                                <h2 className="text-3xl font-black mb-2 text-red-500">GAME OVER</h2>
                                <p className="text-slate-400 mb-8">You ran out of dimensions.</p>
                                <button onClick={() => window.location.reload()} className="w-full py-4 bg-blue-600 rounded-2xl font-bold">RETRY</button>
                            </>
                        ) : levelComplete ? (
                            <>
                                <h2 className="text-3xl font-black mb-2 text-green-500">LEVEL COMPLETE!</h2>
                                <p className="text-slate-400 mb-8">Score: {score}</p>
                                <button onClick={() => setGameState('menu')} className="w-full py-4 bg-blue-600 rounded-2xl font-bold uppercase tracking-widest">Continue</button>
                            </>
                        ) : showSettings ? (
                            <div className="text-left">
                                <button
                                    onClick={() => setShowSettings(false)}
                                    className="flex items-center gap-2 text-blue-400 font-bold mb-6 hover:text-blue-300 transition-colors"
                                >
                                    <ArrowLeft size={18} /> BACK TO PAUSE
                                </button>
                                <SettingsPanel />
                            </div>
                        ) : (
                            <>
                                <h2 className="text-3xl font-black mb-2 italic">PAUSED</h2>
                                <div className="flex flex-col gap-3 mt-8">
                                    <button onClick={() => setGameState('playing')} className="w-full py-4 bg-blue-600 rounded-2xl font-bold flex items-center justify-center gap-2">
                                        RESUME <Play size={18} fill="currentColor" />
                                    </button>
                                    <button onClick={() => setShowSettings(true)} className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold transition-colors">
                                        SETTINGS
                                    </button>
                                    <button onClick={() => setGameState('menu')} className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold">
                                        MAIN MENU
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

function ControlButton({ icon, onTouchStart, onTouchEnd, primary }) {
    return (
        <button
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onMouseDown={onTouchStart}
            onMouseUp={onTouchEnd}
            className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all active:scale-90 select-none pointer-events-auto
                ${primary ? 'bg-blue-600 shadow-lg shadow-blue-500/20' : 'glass-panel'}`}
        >
            {icon}
        </button>
    );
}
// --- Runner Engine (Game B) ---
function RunnerEngine() {
    const { gameState, setGameState, settings, score, addScore } = useGameStore();
    const sceneRef = useRef(null);
    const engineRef = useRef(Matter.Engine.create());
    const requestRef = useRef();
    const keysRef = useRef({});
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        const engine = engineRef.current;
        const world = engine.world;
        engine.gravity.y = 1.5;

        const render = Matter.Render.create({
            element: sceneRef.current,
            engine: engine,
            options: {
                width: window.innerWidth,
                height: window.innerHeight,
                background: 'transparent',
                wireframes: false
            }
        });

        const player = Matter.Bodies.rectangle(150, window.innerHeight - 200, 60, 40, {
            label: 'runnerPlayer',
            inertia: Infinity,
            render: {
                sprite: {
                    texture: ASSETS.rocket,
                    xScale: 1,
                    yScale: 1
                }
            }
        });

        let platforms = [];
        const createPlatform = (x, y, w) => {
            const p = Matter.Bodies.rectangle(x, y, w, 40, {
                isStatic: true,
                render: { fillStyle: '#334155' }
            });
            platforms.push(p);
            Matter.Composite.add(world, p);
        };

        // Initial landing
        createPlatform(300, window.innerHeight - 50, 800);

        Matter.Composite.add(world, player);

        const handleKeyDown = (e) => (keysRef.current[e.code] = true);
        const handleKeyUp = (e) => (keysRef.current[e.code] = false);
        const handleJump = () => (keysRef.current['Space'] = true);
        const handleJumpEnd = () => (keysRef.current['Space'] = false);

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
        document.addEventListener('mousedown', handleJump);
        document.addEventListener('mouseup', handleJumpEnd);
        document.addEventListener('touchstart', handleJump);
        document.addEventListener('touchend', handleJumpEnd);

        let distance = 0;
        let lastPlatformX = 800;

        const update = () => {
            if (gameState === 'playing' && !gameOver) {
                distance += 5;
                if (distance % 100 === 0) addScore(5);

                const isGrounded = Math.abs(player.velocity.y) < 0.1;
                if ((keysRef.current['Space'] || keysRef.current['ArrowUp']) && isGrounded) {
                    Matter.Body.setVelocity(player, { x: 0, y: -15 });
                    playSFX('jump');
                }

                // Procedural generation
                if (lastPlatformX - distance < window.innerWidth) {
                    const width = 200 + Math.random() * 300;
                    const gap = 150 + Math.random() * 100;
                    const y = window.innerHeight - 100 - Math.random() * 200;
                    createPlatform(lastPlatformX + gap + width / 2, y, width);
                    lastPlatformX += gap + width;
                }

                // Cleanup & Shift
                platforms.forEach(p => {
                    Matter.Body.translate(p, { x: -5, y: 0 });
                    if (p.position.x < -500) {
                        Matter.Composite.remove(world, p);
                        platforms = platforms.filter(plat => plat !== p);
                    }
                });

                // Fall check
                if (player.position.y > window.innerHeight + 100) {
                    setGameOver(true);
                    playSFX('hit');
                }
            }
            Matter.Engine.update(engine);
            requestRef.current = requestAnimationFrame(update);
        };

        Matter.Render.run(render);
        update();

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('keyup', handleKeyUp);
            document.removeEventListener('mousedown', handleJump);
            document.removeEventListener('mouseup', handleJumpEnd);
            document.removeEventListener('touchstart', handleJump);
            document.removeEventListener('touchend', handleJumpEnd);
            cancelAnimationFrame(requestRef.current);
            Matter.Render.stop(render);
            Matter.World.clear(world);
            Matter.Engine.clear(engine);
            render.canvas.remove();
        };
    }, []);

    return (
        <>
            <div ref={sceneRef} className="fixed inset-0" />
            <div className="fixed top-6 left-6 glass-panel px-6 py-3 rounded-2xl flex items-center gap-4 z-30">
                <Zap className="text-yellow-400" size={24} />
                <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-1">High Score</div>
                    <div className="text-xl font-black text-white leading-none">{score.toLocaleString()}</div>
                </div>
            </div>
            {gameOver && (
                <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6 text-center">
                    <div className="glass-panel max-w-sm w-full p-8 rounded-3xl">
                        <h2 className="text-3xl font-black mb-2 text-red-500 uppercase">RUN FAILED</h2>
                        <p className="text-slate-400 mb-8">You survived {score} meters of neon chaos.</p>
                        <button
                            onClick={() => {
                                useGameStore.setState({ score: 0 });
                                setGameState('menu');
                            }}
                            className="w-full py-4 bg-blue-600 rounded-2xl font-bold"
                        >
                            GO TO HUB
                        </button>
                    </div>
                </div>
            )}
            <button onClick={() => setGameState('paused')} className="fixed top-6 right-6 glass-panel w-12 h-12 flex items-center justify-center rounded-2xl z-30">
                <div className="flex gap-1"><div className="w-1.5 h-5 bg-white rounded-full" /><div className="w-1.5 h-5 bg-white rounded-full" /></div>
            </button>
        </>
    );
}
