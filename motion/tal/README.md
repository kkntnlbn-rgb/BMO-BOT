# تل الضباب — «خل شتويتك غير!» (Remotion, LOH style)

9:16 · 1080×1920 · 60fps · 70.8s (VO 69.25s by ElevenLabs "Abdulrahman" + logo hold).
Same engine and grammar as `../loh`: camera-pan hand-offs with shutter motion blur, LOH word-by-word captions
with navy highlight boxes, layered-extrusion 3D (key caps, flip coins, price tag, truck, calendar, logo),
kashida stretch with screen pull («تأجـــل؟», «غيـــر!»), muted reactions in cards.
Brand from talaldabab.com: orange #F58220 ground, navy #182831 ink, blue wing, IBM Plex Sans Arabic.

Hero scene (39.96–63.14): a 3D phone running the real site captures (`public/site/`): home → menu → منتجاتنا →
scroll to the chairs → طقم كراسي كويتي → «اطلب الآن» → a generic green chat with the site's own prefilled
message → reply → delivery truck. (Chat UI is generic — no WhatsApp logo.)

```bash
npm install && npm run studio
npx remotion render Tal out/tal.mp4 --props='{"blur":4}'
```
Timings: `src/timing.ts` (VO phrase windows `V`, scene bounds `B`, phone cues `P`).
