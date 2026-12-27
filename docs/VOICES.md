# Better voices

The voice is the most important thing in a game for children who cannot read, and the voices that come with a device are often poor. This page compares ways
to get better ones. Written 27 December 2026. **The Swedish cast is chosen**, see "Cast"; English and
Afrikaans wait for the owner. Nothing is made in bulk before a yes. The comparison below rests on what the makers say on their own pages. Prices and terms change, and the notes on licences are not legal advice.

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

## Samples

`python tools/voice.py check` says one word, to see that the key works. `python tools/voice.py samples` lets eight voices say the same seven sentences and writes `out/voices/index.html`, one page
that holds all its sound: the voices are called A to H, each gets 1 to 5, and a button shows who is who. `--only Harper,Sofie`, `--rate 100,92,85` and `--pitch 0,1` make a
second round around a favourite. A round of all eight is about 3,400 characters. The finest voices may not follow rate and pitch; listen rather than trust the setting.
`--style` and `--heat` change the way of speaking for the few voices that have it, and every sentence is marked as Swedish, since some voices guess the language of a short one.

**Heard so far** (27 December 2026, by one adult): better than the computer's own voice, still a little like a robot. Voices that say Swedish words the English way are out. Going on: Sofie (Dragon), Grant and
Mattias, in slower, brighter and freer versions. Grant has no styles on the free tier; all three follow a change of pace. Recording people remains the aim for later.

**Second hearing:** too slow by about 30%, and Lysa's first sound was lost each time. Measured: the first consonant is in the recordings, so it is probably lost when playing starts (a loudspeaker or headset that has
to wake up; not proved). The voices also pause up to 1.2 seconds between sentences. `voice.whole()` therefore gives a line a run-up that is cut away again, pauses of at most .4 seconds, no waiting silence and the same
loudness for all; pace 130. In the game, sound must stay on between lines and not start anew for each.

**Cast**, approved by the owner after a third hearing ("sounds right"): Sofie is Lysa everywhere (Dragon, heat 1, rate 130). The hosts are of two kinds: big and deep (Grant, rate 114, pitch -1.5) and small and
quick (Mattias, rate 135, pitch +2). `voice.CAST` holds the settings. Each line is made once, by whoever says it. Letter sounds and words to read stay in one voice.

**English and Afrikaans** (`python tools/voice.py scene --lang en|af|sv` makes a page with one scene and several candidates for each part). Chosen so far: Ada as the English Lysa and Adri as the Afrikaans one. For the rest the first of each is a proposal:

| Part | English | Afrikaans |
|---|---|---|
| Lysa | Ada, Emily, Emily (joyful), Sonia, Leah (South African) | Adri, Leah, Sofie |
| big host | Harry, Ollie, Luke (South African) | Willem, deep or as he is |
| small host | Ryan, Ryan (freer), Luke (South African) | Willem, high; Adri, high |

Azure has only two voices that are Afrikaans from the start, Adri and Willem. The others speak it as a second language, so somebody who grew up with Afrikaans has to judge them. For Afrikaans, a person at a microphone may well win.

**The films, recorded** (27 December 2026, live since the same day). `python tools/voice.py films --lang sv|en|af` records every line and goes on where it stopped, `mend` finds
recordings whose length does not fit their words and does them again, `pack` makes small mp3 files (40 kbit/s) and `out/voices/films-<lang>.html`, a page that plays every film. The game plays them from `src/voice/`; the untouched sound lies in `out/`, on the computer where it was made.

| | Lines | Speech | Size | Voice | Checked by machine |
|---|---|---|---|---|---|
| Swedish | 1,773 | 86 min | 26 MB | Sofie | lengths all fit; the words are being checked. Held-out sounds (*sssol*) and names of letters need an ear |
| English | 1,298 | 64 min | 19 MB | Ada, **chosen by the owner** after comparing four | the same service listened to every line and heard the right words. She had doubled or lost a word in about twenty lines ("come come"), which were done again |
| Afrikaans | 1,336 | 64 min | 19 MB | Adri, **chosen by the owner** after listening | lengths all fit; the words are being checked |

In the other languages' films the English words are Ada's too. Emily was tried first and was unreliable: one line in five had to be done again. Her recordings lie in `out/voices/films/en/raw-emily`, unused.

**Cost.** The marks around each line (pace, pause, language) are counted
like words; `--most` stops at a number of characters. All of this took about 800,000 characters, some 16 dollars at 22 dollars a million (15 for Adri), and about 2 dollars for listening.

**In the game.** `KV.Sound.ask(text)` is for what belongs to the exercise: the question, the names of the choices, what was wrong, thank you. The host of the island says it. `KV.Sound.say(text)` is Lysa: counting, hints,
showing, films, home. `S.role(id)` says whether a host is `big` or `small`; it follows from the island and never changes. Recordings for hosts are given with `KV.voice(lang, lines, from, 'big')`; a line that
is missing falls back on Lysa's recording, and then on the device's voice, made deeper or lighter. A hum far below hearing keeps the loudspeaker awake between lines, so that no first sound is lost.
`verify.html#visits` checks that every question is asked by the host and that help comes from Lysa.

The key and the region are read from `CURITERRA_SPEECH_KEY` and `CURITERRA_SPEECH_REGION` on the computer of whoever pays, and are never written to a file here.

## Proposal

1. **Listen first**, to the same script from each: an excited sentence, a comforting one, a question with a number, and the hard ones: *sju, tjugo, stjärna, kyrka, anden*, the
   names of some letters, and the sounds /s/, /m/ and /ɧ/. Two minutes read by a person go beside them. Adults who speak Swedish judge without knowing which is which, and then a child.
2. **Films and fixed sentences** in the voice that wins: about 80 minutes. This is where a good voice is heard the most.
3. **Questions, answers and tips** in the same voice. Whole sentences, never glued together from words: that is what sounds like a machine.
4. **Letter sounds and single words by a person**, with `record.html`. Synthetic voices are at their worst where a child who learns to read needs them to be right.
5. A sentence without a recording uses the device's voice, as now, so it can be done bit by bit.

**What Microsoft's terms say** (read 27 December 2026; not legal advice).

- [Product terms](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA), under Foundry Tools: customers of the paid tier may use the sound of prebuilt neural voices, also commercially.
- The same place: we may not let others use the sound to make or train a competing service. GPL and CC BY allow every use, so **the recordings cannot be given out under the game's own licence**. They would have to lie
  beside it, with a notice of their own (`src/voice/NOTICE.md`; the exception is in AGENTS.md, "Outside material").
- **Previews.** [The list of voices](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts) marks these as public preview: Sofie (Dragon, all our Swedish films), Grant, Emily, Harry, Sonia (HD), Leah (Dragon),
  Ryan (HD). [The preview terms](https://azure.microsoft.com/en-us/support/legal/preview-supplemental-terms/) say that previews of generative AI are not meant for production. **That is no ban**: we found no text that forbids publishing the sound.
  The same page does forbid live use for another kind, "early access previews", and these voices are not called that. [The general terms](https://www.microsoft.com/licensing/terms/product/ForOnlineServices/all) only say that a preview has no
  guarantees and may change or disappear, and that what generative services make belongs to the customer. Whether finished sound files count as production is not said; [two answers on Microsoft's forum](https://learn.microsoft.com/en-us/answers/questions/6024221/can-pre-generated-mai-voice-2-1-preview-audio-be-p) disagree. Not marked: Adri, Willem, Mattias, Ada and Ollie (HD), Luke, and the ordinary Sofie, Hillevi, Sonia, Ryan and Leah.
- [The code of conduct](https://learn.microsoft.com/en-us/legal/ai-code-of-conduct) asks us to say that the voices are made by a computer; [for young children, to their parents](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/speech-service/text-to-speech/concepts-disclosure-patterns). The grown-ups' page is the place.

The owner decided on 27 December 2026 to use the recordings, also those by preview voices, since the game plays finished files and never uses the service. For voices of people: a written yes from whoever lends their voice, and never a copy of a
child's voice.

## What only the owner can do

- **Azure**: done, 27 December 2026. The account and its key belong to the owner; the key stays on that computer, never in the repository or in a chat.
- **Listen** to the samples, and say which voice, and whether slower, brighter or warmer.
- **VoxCPM2**: say yes to downloading it (several GB, from huggingface.co/openbmb/VoxCPM2). A graphics card with 4 GB is too small for it; without one it is slow, and that is untried.
- Without either: play with the makers' [demo](https://huggingface.co/spaces/OpenBMB/VoxCPM-Demo) and [samples](https://openbmb.github.io/voxcpm2-demopage) in a browser. Not opened by us yet.

## Sources

[VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) and [its code](https://github.com/OpenBMB/VoxCPM) ·
[Azure prices](https://azure.microsoft.com/en-us/pricing/details/speech/), [languages](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts),
[limits](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits) and [terms](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA) ·
[Polly prices](https://aws.amazon.com/polly/pricing) · [ElevenLabs rules](https://elevenlabs.io/use-policy) · [Google AI Studio terms](https://aistudio.google.com/docs/terms) and
[Google Cloud terms](https://cloud.google.com/terms/service-terms) · [OpenAI speech](https://developers.openai.com/api/docs/guides/text-to-speech) ·
[Piper's Swedish voices](https://huggingface.co/rhasspy/piper-voices/tree/main/sv/sv_SE)
