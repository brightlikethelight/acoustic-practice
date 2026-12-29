# Acoustic Practice

A local acoustic guitar practice app with a 16-week Mandarin and English pop course, chord diagrams, a metronome, recording comparison and a practice journal. The exercises are designed for returning beginners who want to sing while playing.

## Get started

Install [Node.js](https://nodejs.org/) and download or clone this repository. No npm packages or account are required.

On macOS, double-click **Open Acoustic Practice.command**. Alternatively, run the following from the project folder on any system with Node.js.

```sh
node server.cjs
```

Open [Acoustic Practice](http://127.0.0.1:48917/) and leave the terminal running while you practice. When finished, press Control-C in that window. Use the same browser and address each time to find your saved work.

The course, metronome, diagrams and recording tools work locally. Links to lessons and chord sheets need internet access. You can use the app without granting microphone or camera permission.

## Your first week

Keep your acoustic guitar, picks and capo within reach. Choose a consistent cue, such as finishing dinner. Aim for four sessions, with an optional fifth for favorite songs. Use the five-minute version on a busy day.

1. Choose **Today → Start practice**. Inspect the strings, tune in GuitarTuna without the capo, then play D, A, Em and G one string at a time. The left side of a chord diagram is the thickest string. An × means skip and an open circle means play the string open.
2. Start the one-minute D ↔ A test. Count each clean landing. Enter that number in the session and try again later in the week.
3. Mute the strings, start the metronome at 60 BPM and count aloud while brushing down. Experiment with nails and a pick.
4. Open the Taylor Swift chart. For the verse, hold the shapes for two bars each where indicated. The moving metronome cards are **one-bar exercises**. Follow the chart for the song. Capo 4 matches this arrangement. Try lower frets if the chorus is high for you.
5. Sing a phrase with one downstroke per change. Once comfortable, add strokes on the beat. Recover from a missed chord at the next beat.
6. Save your session under **Finish & log** and leave one next step. Practice time pauses in Studio. You can adjust minutes before saving.

Use **Course** to preview all 16 weeks and watch individual lessons. At the end of each week, do the weekly check and choose **Complete & advance** when comfortable. The course waits for you. Repeat a week whenever helpful.

## Record and review

- **Studio** groups takes by song. Set capo, tempo and rhythm before recording or importing. Match the actual capo, including zero if you are playing an uncapoed exercise. The app uses your settings as references.
- Record a short guitar-only take and a second take with vocals. Use **Compare a second take** and alternate playback. Use a close view of your fretting hand to inspect finger placement.
- For rhythm, use headphones, mute between attacks and play one downstroke per click. The grid starts at the first detected attack and reports signed drift from there. Select a row to replay a beat. A missed beat before the first or after the last stroke is invisible to this method. Mixed vocals, clicks or ringing strings can mislead it.
- For pitch, choose a short section containing one sustained string. Set the chord and string. The target is calculated in standard tuning with your recorded capo. This check cannot establish finger pressure or the cause of buzzing.
- Section times are in seconds. Analysis uses up to 30 seconds from the selected start. Add timestamps, save feedback and set your next focus. **Coaching prompt** prepares text you can copy into a chat together with a recording you choose to share. The app does no automatic upload or hand tracking. **Download original** includes the entire file. Trim privately before sharing if needed.
- Browser media support varies. For unsupported phone clips, try an audio-only WAV or a browser recording. Recording stops at six minutes. Imported files must be under 120 MB.

## Your data

Practice history, course position, song preferences and review notes live in local browser storage. Clips use IndexedDB. Clearing site data, private browsing, changing browser profiles or switching addresses can make data unavailable. **Progress → Export JSON** saves the journal and settings for reference. Download individual clips separately in Studio. There is no automatic cloud backup or import of journal JSON.

## Development

Run `node server.cjs` from this folder to serve on loopback only. No dependency installation is required. Run `node course.test.js` and `node analysis.test.js` for curriculum integrity and deterministic audio checks.
