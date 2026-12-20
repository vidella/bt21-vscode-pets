# Contributing 💜

Thanks for helping grow our Tech Army community! Everyone is welcome, including first-timers.

## The easiest way: add a BTS saying

1. Open [`sayings.json`](sayings.json) on GitHub and click the pencil icon (Edit).
2. Add your saying under the member who said it:

```json
"Jin": [
  { "text": "Your short saying here", "source": "Where they said it" }
]
```

3. Click **Propose changes** and open the pull request. That's it!

Prefer not to touch code? [Open an issue](https://github.com/vidella/bt21-pets/issues/new?template=suggest-saying.yml) with the saying and the member who said it, and we'll add it.

### Ground rules
- Real quotes only, with a source (interview, speech, Weverse, concert ment).
- 80 characters or fewer.
- No full lyrics or long copied passages. Short, well-known phrases are fine.
- Be kind and keep it ARMY-friendly.

Pets say their own member's sayings, plus anything under `BTS` (whole group).

## Other ways to help
- Fix or improve Korean quiz words (`src/quiz.ts`)
- Translate the README
- Report bugs, or share ideas for new pet behaviours
- Draw new poses for the pets

## Run it locally
```
npm install
npm run compile
```
Press `F5` in VS Code to launch a test window.
