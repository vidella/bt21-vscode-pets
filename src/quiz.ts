import * as vscode from 'vscode';

export interface Word {
    ko: string;
    rom: string;
    en: string;
}

// Beginner Korean everyone gets.
const COMMON: Word[] = [
    { ko: '안녕하세요', rom: 'annyeonghaseyo', en: 'Hello' },
    { ko: '감사합니다', rom: 'gamsahamnida', en: 'Thank you' },
    { ko: '미안해요', rom: 'mianhaeyo', en: "I'm sorry" },
    { ko: '사랑해요', rom: 'saranghaeyo', en: 'I love you' },
    { ko: '보고 싶어요', rom: 'bogo sipeoyo', en: 'I miss you' },
    { ko: '괜찮아요', rom: 'gwaenchanayo', en: "It's okay" },
    { ko: '화이팅', rom: 'hwaiting', en: "You can do it!" },
    { ko: '잘 자요', rom: 'jal jayo', en: 'Sleep well' },
    { ko: '맛있어요', rom: 'masisseoyo', en: "It's delicious" },
    { ko: '네', rom: 'ne', en: 'Yes' },
    { ko: '아니요', rom: 'aniyo', en: 'No' },
    { ko: '물', rom: 'mul', en: 'Water' },
    { ko: '친구', rom: 'chingu', en: 'Friend' },
    { ko: '오늘', rom: 'oneul', en: 'Today' },
    { ko: '행복', rom: 'haengbok', en: 'Happiness' },
    { ko: '꿈', rom: 'kkum', en: 'Dream' },
    { ko: '별', rom: 'byeol', en: 'Star' },
    { ko: '달', rom: 'dal', en: 'Moon' }
];

// Each pet teaches words themed around its BTS member.
const THEMES: Record<string, { member: string; words: Word[] }> = {
    koya: {
        member: 'RM',
        words: [
            { ko: '책', rom: 'chaek', en: 'Book' },
            { ko: '공부', rom: 'gongbu', en: 'Study' },
            { ko: '읽다', rom: 'ikda', en: 'To read' },
            { ko: '생각', rom: 'saenggak', en: 'Thought' },
            { ko: '언어', rom: 'eoneo', en: 'Language' },
            { ko: '질문', rom: 'jilmun', en: 'Question' }
        ]
    },
    rj: {
        member: 'Jin',
        words: [
            { ko: '밥', rom: 'bap', en: 'Rice / meal' },
            { ko: '먹다', rom: 'meokda', en: 'To eat' },
            { ko: '맛있다', rom: 'masitda', en: 'Tasty' },
            { ko: '배고파요', rom: 'baegopayo', en: "I'm hungry" },
            { ko: '요리', rom: 'yori', en: 'Cooking' },
            { ko: '농담', rom: 'nongdam', en: 'Joke' }
        ]
    },
    shooky: {
        member: 'Suga',
        words: [
            { ko: '음악', rom: 'eumak', en: 'Music' },
            { ko: '잠', rom: 'jam', en: 'Sleep' },
            { ko: '커피', rom: 'keopi', en: 'Coffee' },
            { ko: '피곤해요', rom: 'pigonhaeyo', en: "I'm tired" },
            { ko: '농구', rom: 'nonggu', en: 'Basketball' },
            { ko: '쉬다', rom: 'swida', en: 'To rest' }
        ]
    },
    mang: {
        member: 'J-Hope',
        words: [
            { ko: '희망', rom: 'huimang', en: 'Hope' },
            { ko: '햇살', rom: 'haetsal', en: 'Sunshine' },
            { ko: '웃다', rom: 'utda', en: 'To laugh' },
            { ko: '춤', rom: 'chum', en: 'Dance' },
            { ko: '에너지', rom: 'eneoji', en: 'Energy' },
            { ko: '신나요', rom: 'sinnayo', en: "It's exciting" }
        ]
    },
    chimmy: {
        member: 'Jimin',
        words: [
            { ko: '무대', rom: 'mudae', en: 'Stage' },
            { ko: '연습', rom: 'yeonseup', en: 'Practice' },
            { ko: '노력', rom: 'noryeok', en: 'Effort' },
            { ko: '귀여워요', rom: 'gwiyeowoyo', en: "It's cute" },
            { ko: '달콤해요', rom: 'dalkomhaeyo', en: "It's sweet" },
            { ko: '열심히', rom: 'yeolsimhi', en: 'Diligently' }
        ]
    },
    tata: {
        member: 'V',
        words: [
            { ko: '하늘', rom: 'haneul', en: 'Sky' },
            { ko: '구름', rom: 'gureum', en: 'Cloud' },
            { ko: '노을', rom: 'noeul', en: 'Sunset' },
            { ko: '그림', rom: 'geurim', en: 'Painting' },
            { ko: '사진', rom: 'sajin', en: 'Photo' },
            { ko: '보라해', rom: 'borahae', en: 'I purple you (ARMY slang)' }
        ]
    },
    cooky: {
        member: 'Jungkook',
        words: [
            { ko: '운동', rom: 'undong', en: 'Exercise' },
            { ko: '달리기', rom: 'dalligi', en: 'Running' },
            { ko: '힘', rom: 'him', en: 'Strength' },
            { ko: '노래', rom: 'norae', en: 'Song' },
            { ko: '게임', rom: 'geim', en: 'Game' },
            { ko: '최고', rom: 'choego', en: 'The best' }
        ]
    }
};

export interface QuizOptions {
    /** settings section, e.g. "koyaPet" */
    section: string;
    getName: () => string;
    getThemeKey: () => string;
    isBusy: () => boolean;
    onCorrect: () => void;
    onWrong: () => void;
    onEnabledChange: (enabled: boolean) => void;
}

const STATE_KEY = 'koreanQuizEnabled';
const STOP = 'Stop quizzes';

function shuffle<T>(arr: T[]): T[] {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export class QuizController implements vscode.Disposable {
    private timer?: ReturnType<typeof setTimeout>;
    private asking = false;
    private askedAt = 0;
    private ticket = 0;

    constructor(
        private readonly context: vscode.ExtensionContext,
        private readonly opts: QuizOptions
    ) {
        if (this.isEnabled()) {
            this.schedule();
        }

        this.context.subscriptions.push(
            vscode.workspace.onDidChangeConfiguration(e => {
                if (
                    e.affectsConfiguration(
                        `${this.opts.section}.quizIntervalMinutes`
                    ) &&
                    this.isEnabled()
                ) {
                    this.schedule();
                }
            })
        );
    }

    public isEnabled(): boolean {
        return this.context.globalState.get<boolean>(STATE_KEY, true);
    }

    public async setEnabled(on: boolean): Promise<void> {
        await this.context.globalState.update(STATE_KEY, on);

        if (on) {
            this.schedule();
        } else {
            this.clear();
            this.ticket++; // ignore any quiz still on screen
            this.asking = false;
        }

        this.opts.onEnabledChange(on);

        vscode.window.setStatusBarMessage(
            on
                ? 'Korean quiz is on.'
                : 'Korean quiz is off. Click the 한 button on the pet to turn it back on.',
            5000
        );
    }

    public async toggle(): Promise<void> {
        await this.setEnabled(!this.isEnabled());
    }

    private clear(): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = undefined;
        }
    }

    private schedule(): void {
        this.clear();

        const minutes = Math.min(
            240,
            Math.max(
                1,
                vscode.workspace
                    .getConfiguration(this.opts.section)
                    .get<number>('quizIntervalMinutes', 15)
            )
        );

        this.timer = setTimeout(() => {
            if (this.isEnabled() && !this.opts.isBusy()) {
                void this.ask();
            }

            if (this.isEnabled()) {
                this.schedule();
            }
        }, minutes * 60 * 1000);
    }

    /** Ask one question now (also used by the "Quiz Me Now" command). */
    public async ask(): Promise<void> {
        // A toast nobody answered shouldn't block quizzes forever.
        if (this.asking && Date.now() - this.askedAt < 90_000) {
            return;
        }

        const theme =
            THEMES[this.opts.getThemeKey()] ?? THEMES.koya;

        const pool =
            Math.random() < 0.65 ? theme.words : COMMON;

        const target = pool[Math.floor(Math.random() * pool.length)];
        const all = [...COMMON, ...theme.words];

        const toKorean = Math.random() < 0.4;

        const distractors = shuffle(
            all.filter(
                w => w.ko !== target.ko && w.en !== target.en
            )
        ).slice(0, 2);

        const label = (w: Word): string =>
            toKorean ? `${w.ko} (${w.rom})` : w.en;

        const question = toKorean
            ? `How do you say "${target.en}" in Korean?`
            : `What does ${target.ko} (${target.rom}) mean?`;

        const choices = shuffle([target, ...distractors]);

        const my = ++this.ticket;
        this.asking = true;
        this.askedAt = Date.now();

        const picked = await vscode.window.showInformationMessage(
            `${this.opts.getName()}'s Korean quiz (${theme.member}): ${question}`,
            ...choices.map(label),
            STOP
        );

        if (my !== this.ticket) {
            return; // superseded or switched off
        }

        this.asking = false;

        if (picked === undefined) {
            return;
        }

        if (picked === STOP) {
            await this.setEnabled(false);
            return;
        }

        const answer = `${target.ko} (${target.rom}) = ${target.en}`;

        if (picked === label(target)) {
            this.opts.onCorrect();
            vscode.window.setStatusBarMessage(`✅ ${answer}`, 8000);
        } else {
            this.opts.onWrong();
            vscode.window.setStatusBarMessage(`❌ ${answer}`, 8000);
        }
    }

    public dispose(): void {
        this.clear();
    }
}
