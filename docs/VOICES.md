# Better voices

The voice is the most important thing in a game for children who cannot read, and the voices that come with a device are often poor. This page compares ways
to get better ones. Written 27 December 2026. **Nothing is chosen, bought, installed or recorded yet**, and nobody has listened to the candidates: it rests on what
the makers say on their own pages. Prices and terms change, and the notes on licences are not legal advice.

## How much there is to say

Counted by drawing every step of every playable island 1600 times (questions, answers, tips) and reading every film:

| | Swedish | English |
|---|---|---|
| Films | 1,604 sentences, 68,000 characters | 1,131, 49,000 |
| Questions | 5,562, 228,000 | 2,965, 109,000 |
| Answers and praise that belong to a puzzle | 1,941, 38,000 | 864, 13,000 |
| Tips | 4,693, 185,000 | 849, 24,000 |
| All, without doubles | **13,631, 517,000 characters** | 5,753, 194,000 |

The number still grows a little with more draws, because sentences are put together from words and numbers; `sv.first` alone gives a third of the Swedish ones.
The fixed sentences of the world itself (greetings, gates, Lysa) are not counted; they are few.

**Size.** At about 14 characters a second, all the Swedish is some 10 hours, or 110 MB as small speech files (24 kbit/s). The films alone are 80 minutes, 15 MB. That is
not too much, as long as nobody downloads it all: a film is about 100 kB and is fetched when it opens, which the game does already for recordings (`src/voice/`).
Each new language and each new island adds as much again, so sound belongs in files of its own, one for each island, never in the one-file game. The space for one
language is no trouble on GitHub Pages (a site may be 1 GB); ten languages with everything recorded would need another home.

## What was compared

| | Swedish | Afrikaans | Cost | Verdict |
|---|---|---|---|---|
| **Azure Speech** (Microsoft) | yes | yes | first 0.5 million characters a month free for the ordinary neural voices; after that about 15 dollars a million, 22 for the finest | **try first.** All the Swedish fits in one or two free months |
| **VoxCPM2** (OpenBMB) | yes | no | free, Apache 2.0, runs on one's own computer | **the best free one**, and nobody can switch it off. Needs about 8 GB of graphics memory, more than an ordinary laptop has; it can run without, slowly |
| Amazon Polly | one voice | no | about 16 dollars a million | clear about who owns the sound, but little choice |
| Piper | three voices | not checked | free, runs on small computers | not listened to yet; a fallback |
| ElevenLabs | not checked | not checked | subscription | terms do not allow services for under-18s without approval, and clash with an open licence |
| Google Gemini and generative voices | not checked | not checked | per character | terms do not allow apps for under-18s |
| OpenAI speech | not checked | not checked | per character | the present models are switched off in January 2027 |
| Fish S2, Higgs v3, OmniVoice, F5-TTS | not checked | not checked | free to try | the licence forbids most uses that GPL allows |
| Qwen3-TTS, XTTS-v2 | no | no | | no Swedish |
| **A person** | yes | yes | time | **best of all** for letter sounds, single words and Afrikaans |

Whatever is made, it is made once, listened to, and put in the game as files. The game never sends a child's words to anybody (rule 6 in [AGENTS.md](../AGENTS.md)), and it costs
nothing to play.

## Proposal

1. **Listen first**, to the same script from each: an excited sentence, a comforting one, a question with a number, and the hard ones: *sju, tjugo, stjärna, kyrka, anden*, the
   names of some letters, and the sounds /s/, /m/ and /ɧ/. Two minutes read by a person go beside them. Adults who speak Swedish judge without knowing which is which, and then a child.
2. **Films and fixed sentences** in the voice that wins: about 80 minutes. This is where a good voice is heard the most.
3. **Questions, answers and tips** in the same voice. Whole sentences, never glued together from words: that is what sounds like a machine.
4. **Letter sounds and single words by a person**, with `record.html`. Synthetic voices are at their worst where a child who learns to read needs them to be right.
5. A sentence without a recording uses the device's voice, as now, so it can be done bit by bit.

To settle before anything is released: whether sound from Azure may be passed on under this game's open licence (ask Microsoft), a written yes from whoever lends their voice, and never a copy of a
child's voice.

## What only the owner can do

- **Azure**: open an account and make a "Speech" resource on the free tier (F0). A card may be asked for. The key stays on that computer, never in the repository or in a chat.
- **VoxCPM2**: say yes to downloading it (several GB, from huggingface.co/openbmb/VoxCPM2). A graphics card with 4 GB is too small for it; without one it is slow, and that is untried.
- Without either: play with the makers' [demo](https://huggingface.co/spaces/OpenBMB/VoxCPM-Demo) and [samples](https://openbmb.github.io/voxcpm2-demopage) in a browser. Not opened by us yet.

## Sources

[VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) and [its code](https://github.com/OpenBMB/VoxCPM) ·
[Azure prices](https://azure.microsoft.com/en-us/pricing/details/speech/), [languages](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts),
[limits](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits) and [terms](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA) ·
[Polly prices](https://aws.amazon.com/polly/pricing) · [ElevenLabs rules](https://elevenlabs.io/use-policy) · [Google AI Studio terms](https://aistudio.google.com/docs/terms) and
[Google Cloud terms](https://cloud.google.com/terms/service-terms) · [OpenAI speech](https://developers.openai.com/api/docs/guides/text-to-speech) ·
[Piper's Swedish voices](https://huggingface.co/rhasspy/piper-voices/tree/main/sv/sv_SE)
