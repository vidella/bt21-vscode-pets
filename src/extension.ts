import * as vscode from 'vscode';
import * as path from 'path';
import { QuizController } from './quiz';
import * as fs from 'fs';

interface Character {
    name: string;
    files: {
        idle: string; walk1: string; walk2: string; sleep: string;
        back: string; worry: string; yay: string; sit?: string;
    };
    messages: string[];
    member: string;
}

const CHARACTERS: Record<string, Character> = {
    "koya": {
        "name": "Koya",
        "member": "RM",
        "files": {
            "idle": "koya-idle.png",
            "walk1": "koya-walk-1.png",
            "walk2": "koya-walk-2.png",
            "sleep": "koya-sleep.png",
            "back": "koya-back.png",
            "worry": "koya-worry.png",
            "yay": "koya-yay.png"
        },
        "messages": [
            "i live so i love 💜",
            "we're livin' and dyin' at the same time",
            "we are the children of the moon",
            "the world strips me bare",
            "borahae! 💜",
            "love is a window. but i saw a door on fire"
        ]
    },
    "cooky": {
        "name": "Cooky",
        "member": "Jungkook",
        "messages": [
            "i wanna see it, in motion, in 3d",
            "borahae",
            "effort makes you",
            "cooky is watching",
            "living without passion is like being dead",
            "you got this",
            "i like country side",
            "ding dong",
            "trusfrated",
            "international playboy"
        ],
        "files": {
            "idle": "cooky-idle.png",
            "walk1": "cooky-walk.png",
            "walk2": "cooky-walk.png",
            "sleep": "cooky-sleep.png",
            "back": "cooky-back.png",
            "worry": "cooky-worry.png",
            "yay": "cooky-yay.png",
            "sit": "cooky-sit.png"
        }
    },
    "rj": {
        "name": "RJ",
        "member": "Jin",
        "files": {
            "idle": "rj-idle.png",
            "walk1": "rj-walk-1.png",
            "walk2": "rj-walk-2.png",
            "sleep": "rj-sleep.png",
            "back": "rj-back.png",
            "worry": "rj-worry.png",
            "yay": "rj-yay.png"
        },
        "messages": [
            "rj believes in you",
            "one bug at a time",
            "drink some water",
            "you got this",
            "borahae! 💜",
            "dont gas",
            "world wide handsome",
            "kim seokjin!"
        ]
    },
    "shooky": {
        "name": "Shooky",
        "member": "Suga",
        "files": {
            "idle": "shooky-idle.png",
            "walk1": "shooky-walk-1.png",
            "walk2": "shooky-walk-2.png",
            "sleep": "shooky-sleep.png",
            "back": "shooky-back.png",
            "worry": "shooky-worry.png",
            "yay": "shooky-yay.png"
        },
        "messages": [
            "shooky is cheering for you",
            "small steps still count",
            "stretch your shoulders",
            "you got this",
            "borahae! 💜",
            "eat, sleep, work",
            "im a bad boy",
            "you know BTS?",
            "kaepjjang",
            "swag",
            "jhoooope",
            "infires man!",
            "min suga genius"
        ]
    },
    "mang": {
        "name": "Mang",
        "member": "J-Hope",
        "files": {
            "idle": "mang-idle.png",
            "walk1": "mang-walk-1.png",
            "walk2": "mang-walk-2.png",
            "sleep": "mang-sleep.png",
            "back": "mang-back.png",
            "worry": "mang-worry.png",
            "yay": "mang-yay.png"
        },
        "messages": [
            "mang is dreaming of clean code",
            "take it easy, it will compile",
            "rest your eyes a bit",
            "you got this",
            "borahae! 💜",
            "dirty water",
            "im your hope, you are my hope",
            "i hate snakeu",
            "oh my god my heart",
            "sorry. we are on an important business",
            "i like kimchi fried rice.. and sprite"
        ]
    },
    "chimmy": {
        "name": "Chimmy",
        "member": "Jimin",
        "files": {
            "idle": "chimmy-idle.png",
            "walk1": "chimmy-walk-1.png",
            "walk2": "chimmy-walk-2.png",
            "sleep": "chimmy-sleep.png",
            "back": "chimmy-back.png",
            "worry": "chimmy-worry.png",
            "yay": "chimmy-yay.png"
        },
        "messages": [
            "chimmy says keep going",
            "you are doing great",
            "time for a little snack?",
            "you got this",
            "borahae! 💜",
            "excuse me",
            "lachimolala",
            "sexy, cute, lovely",
            "im so lovely, you so lovely",
            "dont worry, im not afraid"
        ]
    },
    "tata": {
        "name": "Tata",
        "member": "V",
        "files": {
            "idle": "tata-idle.png",
            "walk1": "tata-walk-1.png",
            "walk2": "tata-walk-2.png",
            "sleep": "tata-sleep.png",
            "back": "tata-back.png",
            "worry": "tata-worry.png",
            "yay": "tata-yay.png"
        },
        "messages": [
            "tata is proud of you",
            "breathe, then debug",
            "save early, save often",
            "you got this",
            "borahae! 💜",
            "niagara popo",
            "turn up",
            "jiminie pabo",
            "panda express",
            "lets sleep"
        ]
    }
};

function getPetIds(): string[] {
    const all = Object.keys(CHARACTERS);
    const raw = vscode.workspace
        .getConfiguration('bt21Pets')
        .get<string[]>('pets', all);
    const ids = raw.filter(id => CHARACTERS[id]);
    return ids.length ? ids : all;
}

function safeJson(value: unknown): string {
    // Sayings come from contributors; make sure they can never close the <script> tag.
    return JSON.stringify(value).replace(/</g, '\\u003c');
}


class Bt21ViewProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'bt21PetsView';

    private view?: vscode.WebviewView;
    private pomodoroTimer?: ReturnType<typeof setTimeout>;
    private pendingYay = false;

    private getRoster(webview: vscode.Webview): unknown[] {
        return getPetIds().map(id => {
            const c = CHARACTERS[id];

            const a = (file: string): string =>
                this.getAsset(webview, file).toString();

            return {
                id,
                name: c.name,
                images: {
                    idle: a(c.files.idle),
                    walk1: a(c.files.walk1),
                    walk2: a(c.files.walk2),
                    sleep: a(c.files.sleep),
                    back: a(c.files.back),
                    worry: a(c.files.worry),
                    yay: a(c.files.yay),
                    sit: c.files.sit ? a(c.files.sit) : ''
                },
                messages: [
                    ...c.messages,
                    ...this.loadSayings(c.member)
                ]
            };
        });
    }

    public quizPetId = 'koya';

    public get quizPetName(): string {
        return CHARACTERS[this.quizPetId]?.name ?? 'Your pet';
    }

    public rollQuizPet(): string {
        const ids = getPetIds();
        this.quizPetId = ids[Math.floor(Math.random() * ids.length)];
        return this.quizPetId;
    }

    public refresh(): void {
        if (this.view) {
            this.view.webview.html =
                this.getWebviewContent(this.view.webview);
            this.postErrorState();
            this.postQuizState();
        }
    }

    public quizHandlers?: {
        toggle: () => void;
        isEnabled: () => boolean;
    };

    public isFocusing(): boolean {
        return !!this.pomodoroTimer;
    }

    public postQuizState(): void {
        this.postMessage({
            command: 'quizState',
            enabled: this.quizHandlers?.isEnabled() ?? true
        });
    }

    private loadSayings(member: string): string[] {
        try {
            const file = path.join(
                this.context.extensionPath,
                'sayings.json'
            );

            const data = JSON.parse(
                fs.readFileSync(file, 'utf8')
            ) as Record<string, Array<string | { text?: string }>>;

            return [...(data[member] ?? []), ...(data['BTS'] ?? [])]
                .map(s => (typeof s === 'string' ? s : s.text ?? ''))
                .filter(s => s.length > 0 && s.length <= 80);
        } catch {
            return [];
        }
    }

    constructor(private readonly context: vscode.ExtensionContext) {}

    resolveWebviewView(webviewView: vscode.WebviewView): void {
        this.view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.file(
                    path.join(
                        this.context.extensionPath,
                        'media',
                        'images'
                    )
                )
            ]
        };

        webviewView.webview.html =
            this.getWebviewContent(webviewView.webview);

        webviewView.webview.onDidReceiveMessage(
            async (message: { command?: string; name?: string }) => {
                if (message.command === 'petClicked') {
                    vscode.window.showInformationMessage(
                        `${message.name ?? 'Your pet'} says hello.`
                    );
                }

                if (message.command === 'toggleQuiz') {
                    this.quizHandlers?.toggle();
                }

                if (message.command === 'startPomodoro') {
                    await this.startPomodoro();
                }
            }
        );

        webviewView.onDidDispose(() => {
            this.view = undefined;
        });

        this.postErrorState();
        this.postQuizState();

        // A save can happen before the webview has finished resolving.
        // Replay the queued yay state as soon as the view is ready.
        if (this.pendingYay) {
            this.pendingYay = false;
            void this.view.webview.postMessage({ command: 'yay' });
        }
    }

    public showYay(): void {
        if (!this.view) {
            this.pendingYay = true;
            return;
        }

        void this.view.webview.postMessage({ command: 'yay' });
    }

    public postMessage(message: unknown): void {
        this.view?.webview.postMessage(message);
    }

    public async startPomodoro(): Promise<void> {
        this.postMessage({
            command: 'focusMode'
        });

        vscode.window.showInformationMessage(
            "BT21 Pets: Let's focus for 25 minutes."
        );

        if (this.pomodoroTimer) {
            clearTimeout(this.pomodoroTimer);
        }

        this.pomodoroTimer = setTimeout(() => {
            this.postMessage({
                command: 'normalMode'
            });

            vscode.window.showInformationMessage(
                "BT21 Pets: Time's up. Great job."
            );

            this.pomodoroTimer = undefined;
        }, 25 * 60 * 1000);
    }

    public postErrorState(): void {
        const hasErrors = Array.from(
            vscode.languages.getDiagnostics()
        ).some(([, diagnostics]) =>
            diagnostics.some(
                diagnostic =>
                    diagnostic.severity ===
                    vscode.DiagnosticSeverity.Error
            )
        );

        this.postMessage({
            command: hasErrors ? 'worry' : 'normal'
        });
    }

    private getAsset(
        webview: vscode.Webview,
        fileName: string
    ): vscode.Uri {
        return webview.asWebviewUri(
            vscode.Uri.file(
                path.join(
                    this.context.extensionPath,
                    'media',
                    'images',
                    fileName
                )
            )
        );
    }

    private getWebviewContent(
        webview: vscode.Webview
    ): string {
        const roster = this.getRoster(webview);

        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">

<style>

html,
body {
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    overflow: hidden;
}

body {
    position: relative;
    min-height: 120px;

    background:
        radial-gradient(
            circle at 12% 18%,
            rgba(255,255,255,.95) 0 1px,
            transparent 2px
        ),
        radial-gradient(
            circle at 32% 9%,
            rgba(208,221,255,.95) 0 1px,
            transparent 2px
        ),
        radial-gradient(
            circle at 55% 22%,
            rgba(255,235,255,.9) 0 1px,
            transparent 2px
        ),
        radial-gradient(
            circle at 78% 13%,
            rgba(255,255,255,.9) 0 1px,
            transparent 2px
        ),
        radial-gradient(
            circle at 88% 38%,
            rgba(208,221,255,.9) 0 1px,
            transparent 2px
        ),
        radial-gradient(
            circle at 19% 47%,
            rgba(255,235,255,.9) 0 1px,
            transparent 2px
        ),
        radial-gradient(
            circle at 48% 55%,
            rgba(255,255,255,.8) 0 1px,
            transparent 2px
        ),
        radial-gradient(
            circle at 71% 66%,
            rgba(208,221,255,.85) 0 1px,
            transparent 2px
        ),
        linear-gradient(
            180deg,
            #080b27 0%,
            #121a42 58%,
            #1c2753 100%
        );

    background-size:
        130px 130px,
        180px 180px,
        220px 220px,
        155px 155px,
        200px 200px,
        240px 240px,
        190px 190px,
        260px 260px,
        100% 100%;
}

#ground {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;

    height: 42px;

    background: linear-gradient(
        180deg,
        rgba(44,58,111,0) 0%,
        rgba(6,9,30,.45) 100%
    );

    pointer-events: none;
}

#moon {
    position: absolute;

    top: 8px;
    right: 10px;

    width: 34px;
    height: 34px;

    overflow: visible;

    pointer-events: none;

    filter: drop-shadow(0 0 7px rgba(255,241,199,.55));
}

#moon .moon-shape {
    width: 100%;
    height: 100%;
    display: block;
}

#pet-container {
    position: absolute;

    left: 0;
    bottom: 4px;

    width: 60px;

    cursor: pointer;

    z-index: 5;

    user-select: none;

    will-change: left;
}

#pet-img {
    display: block;

    width: 60px;
    height: auto;

    image-rendering: pixelated;

    pointer-events: none;
}

.walking #pet-img {
    animation:
        little-bounce .42s steps(2) infinite;
}

.worrying #pet-img {
    animation:
        shake .35s infinite;
}

.yay #pet-img {
    animation:
        happy-jump .45s ease-in-out infinite;
}

/* ---- sky that follows the clock ---- */
body {
    background: none !important;
}

#sky,
#stars,
#clouds {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    pointer-events: none;
}

#sky { z-index: 0; background: #080b27; }

#stars {
    z-index: 1;
    opacity: 1;
    background:
        radial-gradient(circle at 12% 18%, rgba(255,255,255,.95) 0 1px, transparent 2px),
        radial-gradient(circle at 32% 9%, rgba(208,221,255,.95) 0 1px, transparent 2px),
        radial-gradient(circle at 55% 22%, rgba(255,235,255,.9) 0 1px, transparent 2px),
        radial-gradient(circle at 78% 13%, rgba(255,255,255,.9) 0 1px, transparent 2px),
        radial-gradient(circle at 88% 38%, rgba(208,221,255,.9) 0 1px, transparent 2px),
        radial-gradient(circle at 19% 47%, rgba(255,235,255,.9) 0 1px, transparent 2px),
        radial-gradient(circle at 48% 55%, rgba(255,255,255,.8) 0 1px, transparent 2px),
        radial-gradient(circle at 71% 66%, rgba(208,221,255,.85) 0 1px, transparent 2px);
    background-size: 130px 130px, 180px 180px, 220px 220px, 155px 155px,
                     200px 200px, 240px 240px, 190px 190px, 260px 260px;
}

#clouds { z-index: 2; opacity: 0; overflow: hidden; }

.cloud {
    position: absolute;
    left: 0;
    width: 40px;
    height: 12px;
    border-radius: 12px;
    background: #fff;
    box-shadow: 12px -5px 0 -2px #fff, -10px -3px 0 -3px #fff;
    animation: cloud-drift 90s linear infinite;
}

.cloud.c1 { top: 16%; animation-duration: 95s; animation-delay: -20s; }
.cloud.c2 { top: 34%; transform: scale(.75); animation-duration: 130s; animation-delay: -70s; opacity: .85; }
.cloud.c3 { top: 8%;  transform: scale(.6);  animation-duration: 160s; animation-delay: -110s; opacity: .8; }

@keyframes cloud-drift {
    from { margin-left: -70px; }
    to   { margin-left: 100vw; }
}

#sun {
    position: absolute;
    z-index: 3;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    box-shadow: 0 0 16px 4px rgba(255,214,120,.65);
    pointer-events: none;
    display: none;
}

#moon {
    z-index: 3;
    right: auto;
    transform: translate(-50%, -50%);
    display: none;
}

#ground { z-index: 4; }

/* ---- walking ---- */
#pet-img {
    transform-origin: 50% 100%;
}

.walking #pet-img {
    animation: none !important;
}

#quiz-toggle {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 10;

    padding: 2px 8px;
    border-radius: 10px;
    border: 1px solid rgba(255,255,255,.55);

    font-size: 10px;
    line-height: 14px;
    color: #fff;
    background: rgba(8,11,39,.5);

    cursor: pointer;
}

#quiz-toggle:hover {
    background: rgba(8,11,39,.75);
}

#quiz-toggle.off {
    opacity: .55;
    text-decoration: line-through;
}

#speech-bubble {
    position: absolute;

    left: 50%;
    bottom: 70px;

    transform: translateX(-50%);

    display: none;

    max-width: calc(100% - 12px);

    padding: 6px 9px;

    border-radius: 10px;

    background: rgba(255,255,255,.96);

    color: #4d4166;

    border: 1px solid #b58ad9;

    box-shadow:
        0 3px 10px rgba(0,0,0,.28);

    font:
        600 10px/1.2
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        sans-serif;

    white-space: normal;
    width: max-content;
    text-align: center;

    z-index: 20;
}

#pomodoro {
    position: absolute;

    top: 9px;
    left: 9px;

    display: none;

    min-width: 66px;

    padding: 5px 7px;

    border-radius: 9px;

    background: rgba(8,11,39,.88);

    color: #eadcff;

    border: 1px solid #b58ad9;

    text-align: center;

    font-family:
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        sans-serif;

    z-index: 15;
}

#pomodoro-label {
    font-size: 8px;

    letter-spacing: .5px;

    font-weight: 700;
}

#pomodoro-time {
    margin-top: 1px;

    font-size: 15px;

    line-height: 1;

    font-weight: 800;
}

@keyframes little-bounce {
    0%, 100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-2px);
    }
}

@keyframes happy-jump {
    0%, 100% {
        transform:
            translateY(0)
            scale(1);
    }

    50% {
        transform:
            translateY(-7px)
            scale(1.04);
    }
}

@keyframes shake {
    0%, 100% {
        transform: translateX(0);
    }

    25% {
        transform: translateX(-2px);
    }

    75% {
        transform: translateX(2px);
    }
}


#pets {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 5;
    pointer-events: none;
}

.pet {
    position: absolute;
    left: 0;
    cursor: pointer;
    pointer-events: auto;
    user-select: none;
    will-change: left;
}

.pet img {
    display: block;
    width: 100%;
    height: auto;
    pointer-events: none;
    transform-origin: 50% 100%;
}

.pet.yay img {
    animation: happy-jump .45s ease-in-out infinite;
}

.pet.worrying img {
    animation: shake .35s infinite;
}

.bubble {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 2px);
    transform: translateX(-50%);
    display: none;
    width: max-content;
    max-width: 110px;
    padding: 4px 7px;
    border-radius: 9px;
    background: rgba(255,255,255,.96);
    color: #4d4166;
    border: 1px solid #b58ad9;
    box-shadow: 0 3px 10px rgba(0,0,0,.28);
    font: 600 10px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    text-align: center;
    z-index: 30;
}

</style>
</head>

<body>

<div id="sky"></div>
<div id="stars"></div>
<div id="clouds"><i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i></div>
<div id="sun"></div>

<svg id="moon" viewBox="0 0 100 100" aria-hidden="true">
    <path
        class="moon-shape"
        d="M 68 4 C 45 10 31 29 31 50 C 31 73 48 91 69 96 C 55 98 40 94 29 84 C 15 72 9 55 13 38 C 18 17 36 3 57 2 C 61 2 65 3 68 4 Z"
        fill="#fff1c7"
    />
</svg>

<div id="ground"></div>

<div id="pomodoro">
    <div id="pomodoro-label">
        FOCUS
    </div>

    <div id="pomodoro-time">
        25:00
    </div>
</div>

<button id="quiz-toggle" type="button" title="Korean quiz on/off">한 ON</button>

<div id="pets"></div>

<script>

const vscode = acquireVsCodeApi();

const ROSTER = ${safeJson(roster)};

const petsEl = document.getElementById('pets');
const pomodoro = document.getElementById('pomodoro');
const pomodoroTime = document.getElementById('pomodoro-time');
const quizToggle = document.getElementById('quiz-toggle');

quizToggle.addEventListener('click', event => {
    event.stopPropagation();
    vscode.postMessage({ command: 'toggleQuiz' });
});

function setQuizButton(on) {
    quizToggle.textContent = on ? '한 ON' : '한 OFF';
    quizToggle.classList.toggle('off', !on);
}

const SIZE = ROSTER.length > 1 ? 44 : 60;
const STEP_PX = 9;

const pets = [];

let lastSpeak = 0;
let pomodoroInterval = null;
let pomodoroSeconds = 25 * 60;

function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function viewW() {
    return document.documentElement.clientWidth || window.innerWidth;
}

function maxX() {
    return Math.max(0, viewW() - SIZE);
}

// ---------------------------------------------------------------- speech
function placeBubble(p) {
    if (p.bubble.style.display !== 'block') return;

    const half = p.bubble.offsetWidth / 2;
    const center = p.x + SIZE / 2;

    const c = Math.min(
        Math.max(center, half + 8),
        Math.max(half + 8, viewW() - half - 8)
    );

    p.bubble.style.left = (c - p.x) + 'px';
}

function hideBubble(p) {
    clearTimeout(p.bubbleTimer);
    p.bubble.style.display = 'none';
}

function say(p, text, ms, force) {
    const now = Date.now();

    if (!force && now - lastSpeak < 3500) return;

    lastSpeak = now;

    p.bubble.textContent = text;
    p.bubble.style.display = 'block';

    placeBubble(p);

    clearTimeout(p.bubbleTimer);

    if (ms) {
        p.bubbleTimer = setTimeout(() => {
            p.bubble.style.display = 'none';
        }, ms);
    }
}

// ---------------------------------------------------------------- pets
ROSTER.forEach((cfg, i) => {
    const el = document.createElement('div');
    el.className = 'pet';
    el.style.width = SIZE + 'px';
    el.style.bottom = (4 + (i % 3) * 4) + 'px';
    el.style.zIndex = String(10 - (i % 3));

    const img = document.createElement('img');
    img.src = cfg.images.idle;
    img.alt = cfg.name;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';

    el.appendChild(bubble);
    el.appendChild(img);
    petsEl.appendChild(el);

    const p = {
        cfg, el, img, bubble,
        state: 'walk',
        before: 'walk',
        x: (ROSTER.length > 1 ? (i / ROSTER.length) * maxX() : 0) + Math.random() * 16,
        dir: i % 2 === 0 ? 1 : -1,
        walked: Math.random() * 40,
        speed: 0.5 + Math.random() * 0.35,
        pauseUntil: 0,
        nextPauseAt: Date.now() + 3000 + Math.random() * 9000,
        pauseSprite: null,
        yayTimer: null,
        bubbleTimer: null
    };

    el.addEventListener('click', event => {
        event.stopPropagation();

        vscode.postMessage({ command: 'petClicked', name: cfg.name });

        if (p.state === 'walk' && cfg.messages.length) {
            say(p, pick(cfg.messages), 2600, true);
        }
    });

    pets.push(p);
});

function setState(p, state, force) {

    if (p.state === 'yay' && !force && state === 'worry') return;

    if (state === 'yay' && p.state !== 'yay') {
        p.before = (p.state === 'worry') ? 'walk' : p.state;
    }

    p.state = state;

    p.img.style.transform = '';
    p.el.classList.remove('worrying', 'yay');

    clearTimeout(p.yayTimer);

    if (state === 'yay') {
        p.img.src = p.cfg.images.yay;
        p.el.classList.add('yay');

        p.yayTimer = setTimeout(() => {
            hideBubble(p);
            setState(p, p.before === 'sleep' ? 'sleep' : 'walk', true);
        }, 2500);

        return;
    }

    if (state === 'worry') {
        p.img.src = p.cfg.images.worry;
        p.el.classList.add('worrying');
        hideBubble(p);
        return;
    }

    if (state === 'sleep') {
        p.img.src = p.cfg.images.sleep;
        hideBubble(p);
        return;
    }

    p.img.src = p.cfg.images.idle;
}

function step(p, now) {

    if (p.state !== 'walk') return;

    const max = maxX();
    const im = p.cfg.images;

    // stop now and then, stand there breathing
    if (now < p.pauseUntil) {
        p.img.src = p.pauseSprite || im.idle;

        const breath = 1 + Math.sin(now / 420) * 0.02;

        p.img.style.transform =
            'scale(' + (2 - breath) + ',' + breath + ')';

        return;
    }

    if (now >= p.nextPauseAt && p.x > 10 && p.x < max - 10) {
        const length = 2600 + Math.random() * 2400;

        p.pauseUntil = now + length;
        p.nextPauseAt = p.pauseUntil + 6000 + Math.random() * 9000;
        p.pauseSprite = im.sit && Math.random() < 0.5 ? im.sit : im.idle;

        if (p.cfg.messages.length && Math.random() < 0.75) {
            say(p, pick(p.cfg.messages), length, false);
        }

        return;
    }

    p.x += p.dir * p.speed;
    p.walked += p.speed;

    if (p.x >= max) {
        p.x = max;
        p.dir = -1;
    } else if (p.x <= 0) {
        p.x = 0;
        p.dir = 1;
    }

    // one step every STEP_PX pixels: swap foot, hop, lean, squash on landing
    const phase = p.walked / STEP_PX;
    const s = Math.sin(phase * Math.PI);
    const lift = Math.abs(s);

    p.img.style.transform =
        'translateY(' + (-lift * 3 * (SIZE / 60 + 0.3)) + 'px) ' +
        'rotate(' + (s * 5) + 'deg) ' +
        'scaleY(' + (1 - 0.04 * (1 - lift)) + ')';

    if (p.dir === 1) {
        p.img.src = Math.floor(phase) % 2 === 0 ? im.walk1 : im.walk2;
    } else {
        p.img.src = im.back;
    }

    p.el.style.left = p.x + 'px';
}

setInterval(() => {
    const now = Date.now();

    pets.forEach(p => {
        step(p, now);
        placeBubble(p);
    });
}, 30);

window.addEventListener('resize', () => {
    pets.forEach(p => {
        p.x = Math.min(p.x, maxX());
        p.el.style.left = p.x + 'px';
    });
});

// ---------------------------------------------------------------- pomodoro
function updatePomodoroDisplay() {
    const minutes = Math.floor(pomodoroSeconds / 60);
    const seconds = pomodoroSeconds % 60;

    pomodoroTime.textContent =
        String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

function startPomodoroTimer() {
    pomodoro.style.display = 'block';

    clearInterval(pomodoroInterval);

    pomodoroSeconds = 25 * 60;

    updatePomodoroDisplay();

    pomodoroInterval = setInterval(() => {
        pomodoroSeconds--;

        updatePomodoroDisplay();

        if (pomodoroSeconds <= 0) {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;

            pomodoroSeconds = 25 * 60;

            updatePomodoroDisplay();

            pomodoro.style.display = 'none';

            pets.forEach(p => setState(p, 'yay', true));

            say(pick(pets), 'Great focus! 🎉', 3000, true);
        }
    }, 1000);
}

// ---------------------------------------------------------------- messages
window.addEventListener('message', event => {

    const m = event.data;

    const targets = m.pet
        ? pets.filter(p => p.cfg.id === m.pet)
        : pets;

    switch (m.command) {

        case 'quizState':

            setQuizButton(!!m.enabled);

            break;

        case 'skyDemo':

            runSkyDemo();

            break;

        case 'skyHour':

            clearInterval(skyDemoTimer);
            skyOverride = m.hour;
            tickSky();

            break;

        case 'yay':

            targets.forEach(p => setState(p, 'yay'));

            if (targets.length) {
                say(pick(targets), 'Yay! You saved it!', 2500, true);
            }

            break;

        case 'worry':

            targets.forEach(p => setState(p, 'worry'));

            break;

        case 'normal': {

            let fixed = false;

            pets.forEach(p => {
                if (p.state === 'worry') {
                    setState(p, 'walk', true);
                    fixed = true;
                }
            });

            if (fixed) {
                say(pick(pets), 'All fixed! Yay! ✨', 2500, true);
            }

            break;
        }

        case 'walk':

            targets.forEach(p => setState(p, 'walk', true));

            break;

        case 'sleep':

            targets.forEach(p => setState(p, 'sleep', true));

            break;

        case 'focusMode':

            startPomodoroTimer();

            pets.forEach(p => setState(p, 'sleep', true));

            say(pick(pets), 'Shh... focusing... 🍅', 0, true);

            break;

        case 'normalMode':

            pomodoro.style.display = 'none';

            clearInterval(pomodoroInterval);
            pomodoroInterval = null;

            pets.forEach(p => setState(p, 'walk', true));

            say(pick(pets), 'Break time! 🎉', 3000, true);

            break;
    }
});

const skyEl = document.getElementById('sky');
const starsEl = document.getElementById('stars');
const cloudsEl = document.getElementById('clouds');
const sunEl = document.getElementById('sun');
const moonEl = document.getElementById('moon');
const groundEl = document.getElementById('ground');

// hour, top colour, bottom colour
const SKY = [
    [0,    [8,11,39],    [28,39,83]],
    [4.5,  [14,18,56],   [38,45,100]],
    [5.5,  [44,52,110],  [150,110,140]],
    [6.5,  [84,120,190], [247,170,130]],
    [8,    [96,164,232], [200,230,255]],
    [12,   [58,140,226], [170,222,255]],
    [16.5, [76,152,228], [205,228,250]],
    [18,   [92,98,180],  [250,150,100]],
    [19,   [48,40,110],  [200,98,120]],
    [20.5, [16,20,64],   [58,50,106]],
    [24,   [8,11,39],    [28,39,83]]
];

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function mix(c1, c2, t) {
    return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

function rgb(c) {
    return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
}

function skyColors(h) {
    for (let i = 0; i < SKY.length - 1; i++) {
        const a = SKY[i];
        const b = SKY[i + 1];

        if (h >= a[0] && h <= b[0]) {
            const t = (h - a[0]) / (b[0] - a[0]);
            return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
        }
    }

    return [SKY[0][1], SKY[0][2]];
}

// 0 before a, rises to 1 at b, stays 1 until c, falls to 0 at d
function ramp(h, a, b, c, d) {
    if (h <= a || h >= d) return 0;
    if (h >= b && h <= c) return 1;
    return h < b ? (h - a) / (b - a) : (d - h) / (d - c);
}

function place(el, t, size) {
    const arc = Math.sin(Math.PI * t);

    el.style.display = 'block';
    el.style.left = (10 + 80 * t) + '%';
    el.style.top = (84 - 68 * arc) + '%';
    el.style.opacity = Math.min(1, t * 10, (1 - t) * 10);

    return arc;
}

function applySky(h) {

    const colors = skyColors(h);

    skyEl.style.background =
        'linear-gradient(180deg,' + rgb(colors[0]) + ' 0%,' + rgb(colors[1]) + ' 100%)';

    starsEl.style.opacity =
        h < 4.5 ? 1 :
        h < 6.5 ? (6.5 - h) / 2 :
        h < 18.5 ? 0 :
        h < 20.5 ? (h - 18.5) / 2 : 1;

    const day = ramp(h, 5.5, 7.5, 17, 19);

    cloudsEl.style.opacity = day * 0.95;

    const ts = (h - 5.75) / 12.5;

    if (ts >= 0 && ts <= 1) {
        const arc = place(sunEl, ts);
        const warm = 1 - Math.sqrt(arc);

        sunEl.style.background =
            'radial-gradient(circle, ' +
            rgb(mix([255,240,150], [255,150,80], warm)) +
            ' 0 58%, rgba(255,200,120,0) 74%)';
    } else {
        sunEl.style.display = 'none';
    }

    const tm = ((h - 18.5 + 24) % 24) / 11;

    if (tm <= 1) {
        place(moonEl, tm);
    } else {
        moonEl.style.display = 'none';
    }

    const g = mix([6,9,30], [70,140,80], day);

    groundEl.style.background =
        'linear-gradient(180deg, rgba(' + Math.round(g[0]) + ',' + Math.round(g[1]) + ',' + Math.round(g[2]) + ',0) 0%, rgba(' +
        Math.round(g[0]) + ',' + Math.round(g[1]) + ',' + Math.round(g[2]) + ',.55) 100%)';

    document.body.dataset.hour = h.toFixed(2);
}

function currentHour() {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}

let skyOverride = null;
let skyDemoTimer = null;

function tickSky() {
    applySky(skyOverride === null ? currentHour() : skyOverride);
}

function runSkyDemo() {
    // A whole day in 24 seconds, starting from the real time.
    const start = currentHour();
    const t0 = Date.now();

    clearInterval(skyDemoTimer);

    skyDemoTimer = setInterval(() => {
        const elapsed = (Date.now() - t0) / 1000;

        if (elapsed >= 24) {
            clearInterval(skyDemoTimer);
            skyOverride = null;
            tickSky();
            return;
        }

        skyOverride = (start + elapsed) % 24;
        applySky(skyOverride);
    }, 80);
}

tickSky();

setInterval(tickSky, 15000);


</script>

</body>
</html>`;
    }
}

export function activate(
    context: vscode.ExtensionContext
): void {

    const provider =
        new Bt21ViewProvider(context);

    context.subscriptions.push(
        vscode.commands.registerCommand(
            'bt21-pets.skyDemo',
            async () => {
                await vscode.commands.executeCommand(
                    'workbench.view.explorer'
                );

                provider.postMessage({ command: 'skyDemo' });
            }
        )
    );

    const quiz = new QuizController(context, {
        section: 'bt21Pets',
        getName: () => provider.quizPetName,
        getThemeKey: () => provider.rollQuizPet(),
        isBusy: () => provider.isFocusing(),
        onCorrect: () => provider.postMessage({ command: 'yay', pet: provider.quizPetId }),
        onWrong: () => {
            provider.postMessage({ command: 'worry', pet: provider.quizPetId });
            setTimeout(() => provider.postErrorState(), 4000);
        },
        onEnabledChange: () => provider.postQuizState()
    });

    provider.quizHandlers = {
        toggle: () => void quiz.toggle(),
        isEnabled: () => quiz.isEnabled()
    };

    context.subscriptions.push(quiz);

    context.subscriptions.push(
        vscode.commands.registerCommand(
            'bt21-pets.toggleQuiz',
            () => quiz.toggle()
        )
    );

    context.subscriptions.push(
        vscode.commands.registerCommand(
            'bt21-pets.quizNow',
            async () => {
                await vscode.commands.executeCommand(
                    'workbench.view.explorer'
                );

                await quiz.ask();
            }
        )
    );

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            Bt21ViewProvider.viewType,
            provider,
            {
                webviewOptions: {
                    retainContextWhenHidden: true
                }
            }
        )
    );

    context.subscriptions.push(
        vscode.commands.registerCommand(
            'bt21-pets.start',
            async () => {

                await vscode.commands.executeCommand(
                    'workbench.view.explorer'
                );

                vscode.window.showInformationMessage(
                    'Your pets are in the Explorer sidebar.'
                );
            }
        )
    );

    context.subscriptions.push(
        vscode.commands.registerCommand(
            'bt21-pets.pomodoro',
            async () => {

                await vscode.commands.executeCommand(
                    'workbench.view.explorer'
                );

                await provider.startPomodoro();
            }
        )
    );

    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('bt21Pets.pets')) {
                provider.refresh();
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand(
            'bt21-pets.choose',
            async () => {
                const current = getPetIds();

                const picks = await vscode.window.showQuickPick(
                    Object.entries(CHARACTERS).map(([id, c]) => ({
                        label: c.name,
                        id,
                        picked: current.includes(id)
                    })),
                    {
                        canPickMany: true,
                        placeHolder: 'Which pets should walk together?'
                    }
                );

                if (picks && picks.length > 0) {
                    await vscode.workspace
                        .getConfiguration('bt21Pets')
                        .update(
                            'pets',
                            picks.map(p => p.id),
                            vscode.ConfigurationTarget.Global
                        );
                }
            }
        )
    );

    context.subscriptions.push(
        vscode.languages.onDidChangeDiagnostics(
            () => {
                provider.postErrorState();
            }
        )
    );

    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(() => {
            // Cmd+S / Ctrl+S, Save, Save All, and Auto Save all fire
            // onDidSaveTextDocument. Queue the yay state if the webview is
            // not ready; resolveWebviewView() will replay it reliably.
            provider.showYay();
        })
    );

    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(
            () => {
                provider.postErrorState();
            }
        )
    );
}

export function deactivate(): void {}
