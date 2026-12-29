// Each four-bar loop isolates a skill. Follow the linked chart for the song's actual form and chord durations.
window.course = (() => {
  const yt = id => 'https://www.youtube.com/watch?v=' + id
  const chart = slug => 'https://www.guitarplayerbox.com/tabs/' + slug
  const mandarin = id => 'https://chord4.com/tabs/' + id
  const lesson = (title, id) => [title, yt(id)]
  const shapes = {
    G: '320003', C: 'x32010', D: 'xx0232', A: 'x02220', E: '022100',
    Am: 'x02210', Em: '022000', Dm: 'xx0231', B7: 'x21202', Am7: 'x02010',
    Dm7: 'xx0211', Fmaj7: 'xx3210', 'F triad': 'xx321x', F: 'xx3211',
    'F barre': '133211', Bm: 'x24432', B: 'x24442', A7: 'x02020'
  }
  const songs = [
    {
      title: 'You Belong With Me', artist: 'Taylor Swift', capo: 4,
      chords: ['D', 'A', 'Em', 'G'], loop: ['D', 'A', 'Em', 'G'], feel: '4/4',
      chart: 'https://www.heartwoodguitar.com/chords/swift-taylor-you-belong-with-me/',
      video: yt('EPNfsgShPlk'),
      tips: 'Skip the intro riff. Hold each chord for two bars through most of the verse. Watch the shorter changes before the chorus.'
    },
    {
      title: '晴天', artist: '周杰伦', capo: 0,
      chords: ['Em', 'C', 'G', 'D', 'B7', 'Am7'], loop: ['Em', 'C', 'G', 'D'], feel: '4/4',
      chart: mandarin('262/'), video: yt('lLTZeP9mFK8&t=660s'),
      tips: 'Begin with the verse. Shorten each change to two beats where indicated. Save the picked intro for later and practice B7 into Em for the chorus.'
    },
    {
      title: '拥抱', artist: '五月天', capo: 0,
      chords: ['Fmaj7', 'Em', 'Dm7', 'C'], loop: ['Fmaj7', 'Em', 'Dm7', 'C'], feel: '4/4',
      chart: mandarin(23), video: yt('vigGoZ_l8IM&t=85s'),
      tips: 'These shapes give you C major, one semitone above the B arrangement. Keep the first string open on Fmaj7. Try separate fingertips for Dm7.'
    },
    {
      title: 'Perfect', artist: 'Ed Sheeran', capo: 1,
      chords: ['G', 'Em', 'C', 'D'], loop: ['G', 'Em', 'C', 'D'], feel: '12/8',
      chart: chart('Ed-Sheeran/Perfect/847'), video: yt('Z3KUCrpOyu0&t=252s'),
      tips: 'Feel four big beats with three little pulses each. Use plain D for the quick D/F♯ in the tutorial until singing feels comfortable.'
    },
    {
      title: '简单爱', artist: '周杰伦', capo: 0,
      chords: ['C', 'G', 'Am', 'Em', 'F'], loop: ['C', 'G', 'Am', 'G'], feel: '4/4',
      chart: mandarin(280), video: yt('D0mxWdZKAsk'),
      tips: 'Start on the verse loop. For the F later in the song, play just strings 4, 3 and 2 at frets 3, 2 and 1. This keeps all three notes of F major.'
    },
    {
      title: 'Someone You Loved', artist: 'Lewis Capaldi', capo: 1,
      chords: ['C', 'G', 'Am', 'F', 'Dm'], loop: ['C', 'G', 'Am', 'F'], feel: '4/4',
      chart: chart('lewis-capaldi/someone-you-loved/997'), video: yt('NJffsQj-JyI&t=394s'),
      tips: 'Start with one downstroke per bar. Prepare the bridge separately for Dm. Fmaj7 adds a different color if you let the top E ring.'
    },
    {
      title: '小酒窝', artist: '林俊杰、蔡卓妍', capo: 3,
      chords: ['C', 'G', 'Am', 'Em', 'F'], loop: ['C', 'G', 'Am', 'Em'], feel: '4/4',
      chart: mandarin(1815), video: 'https://www.bilibili.com/video/BV1bh41197Dw/',
      tips: 'Compare C shapes uncapoed with capo 3 for E♭. Sing the highest and lowest lines from both parts of the duet before picking your solo key.'
    },
    {
      title: 'I Like Me Better', artist: 'Lauv', capo: 2,
      chords: ['G', 'D', 'C', 'Em'], loop: ['G', 'D', 'C', 'C'], feel: '4/4',
      chart: chart('Lauv/I-Like-Me-Better/987'), video: yt('obVtfs1omYc'),
      tips: 'Give C twice the time in the intro. Try short muted strokes under the conversational phrasing and open up the sound in the chorus.'
    },
    {
      title: '光阴的故事', artist: '罗大佑', capo: 0,
      chords: ['G', 'C', 'D', 'A7'], loop: ['G', 'G', 'C', 'G'], feel: '4/4',
      chart: mandarin(5789), video: 'https://www.bilibili.com/video/BV1hT411u7m8/',
      tips: 'Practice A7 resolving to D, then D to G. Try capo 5 for C if G feels low.'
    },
    {
      title: 'Just the Way You Are', artist: 'Bruno Mars', capo: 3,
      chords: ['D', 'Bm', 'G'], loop: ['D', 'Bm', 'G', 'D'], feel: '4/4',
      chart: chart('Bruno-Mars/Just-The-Way-You-Are/52/capo/3'), video: yt('-T5GPkbhFpM&t=78s'),
      tips: 'Try D into Bm with a light index barre. Repeat the strumming pattern twice per chord in the lesson.'
    },
    {
      title: 'Stitches', artist: 'Shawn Mendes', capo: 1,
      chords: ['Am', 'G', 'C', 'F'], loop: ['Am', 'G', 'C', 'F'], feel: '4/4',
      chart: chart('Shawn-Mendes/Stitches/1004'), video: yt('5H7i3shvWDE&t=227s'),
      tips: 'Try eight even downstrokes accented on strokes 1, 4 and 7. Mark the change in order leading into the chorus.'
    }
  ]

  // Tempo is a starting point for drills. Use the chart for the actual performance.
  const weeks = [
    {
      title: 'Find the beat again', goal: 'Play a steady verse and sing one line over it.',
      pair: ['D', 'A'], bpm: 60, pattern: 'down',
      tasks: [
        'Tune your guitar to E A D G B E, thick to thin. Without a capo, pluck each string of D, A, Em and G. Save a short baseline on day one.',
        'Alternate D and A. Aim just behind each fret, using the lightest pressure that gives a clear note. Count clean changes for one minute.',
        'Mute the strings and count 1, 2, 3, 4 aloud. Brush down with a fingernail on each click. Try the same with a relaxed pick grip.',
        'Put the capo on fret 4. Follow the verse chart, holding D, A, Em and G for two bars each. Begin with a single stroke on each change.',
        'Sing the verse alone, then hum it over the chords. Add the first line while your hand keeps time.',
        'Record 20 seconds. Note your comfortable tempo and which transition interrupted the beat.'
      ],
      lessons: [lesson('Check each string', 'QkrIZBLZEXw'), lesson('One-minute changes', 'mAgc7hr44WM'), lesson('Strum on the beat', 'JRhwvxl46-8'), lesson('Strum without a pick', 'j-ljksb6oIY')],
      test: 'Play the eight-bar verse loop twice without stopping. Sing at least one line on the second pass.'
    },
    {
      title: 'Sing through the changes', goal: 'Connect the verse, pre-chorus and chorus in a comfortable key.',
      pair: ['Em', 'G'], bpm: 65, pattern: 'pop',
      tasks: [
        'Tune, then try the highest chorus phrase with capo 4 and again at fret 2. Check the lowest verse phrase before choosing.',
        'Alternate Em and G for one minute. Check the low bass note, then repeat with eyes on the chart.',
        'Count 1 & 2 & 3 & 4 &. Sound strokes on 1, 2, & of 2, & of 3, 4 and & of 4. Keep swinging through the gaps.',
        'Circle the shorter changes before the chorus. Loop the last two verse bars and the first two pre-chorus bars.',
        'Speak the words in rhythm, hum the melody, then sing it. Return to downstrokes if your hands stall.',
        'Save your preferred capo. Listen back for the first place your hand paused and write down the two chords.'
      ],
      lessons: [lesson('Pick angle and movement', 'c5pipuvb-EM'), lesson('The pop strum', '6LmQCdt_ZhQ'), lesson('Sing and play in ten steps', 'RLYJW6B53wc'), lesson('Find your vocal key', 'Ky8uOOfI2tY')],
      test: 'Sing a verse through the chorus without restarting. Plain downstrokes count.'
    },
    {
      title: 'Shorten the chord changes', goal: 'Keep the pulse through the quick changes in 晴天.',
      pair: ['C', 'G'], bpm: 60, pattern: 'down',
      tasks: [
        'Tune without a capo. Play Em, C, G and D one string at a time. Start D on string 4.',
        'Alternate C and G slowly. Move all fingers together and land before the next stroke. Count clean changes for one minute.',
        'Strum down on each beat. Use one bar per chord for the drill, then switch every two clicks for a quicker variation.',
        'Follow the verse chart from Em. Skip the intro melody. Practice two bars at a time, then join them.',
        'Speak the Mandarin syllables over muted strums. Sing the first verse over one stroke per chord change.',
        'Hear the loop in the G major family as vi, IV, I, V. Sing each bass note before you play it.'
      ],
      lessons: [lesson('晴天 · choosing a key', 'lLTZeP9mFK8&t=417s'), lesson('晴天 · strumming', 'lLTZeP9mFK8&t=660s'), lesson('建德 · 晴天', 'Ap_c0u_fip4')],
      test: 'Play Em, C, G, D for two minutes with no lost beats. Sing the opening phrase over the last pass.'
    },
    {
      title: 'Finish your first performance', goal: 'Bring the verse, chorus and spoken section together.',
      pair: ['B7', 'Em'], bpm: 65, pattern: 'pop',
      tasks: [
        'Tune and pluck B7 from the fifth string down. Listen for the open B on string 2 and the fretted top string.',
        'Move B7 to Em slowly. Keep a finger on fret 2 of the A string when possible. Loop Am7 to D next.',
        'Keep the pop strum moving on a muted chord. Play the quick changes with plain downstrokes if needed.',
        'Use the chart for the chorus. Isolate B7 into Em, then join the preceding G. Practice the spoken ending over a simple beat.',
        'Start from the verse. Sing through to the ending, rejoining on the next downbeat after any slip.',
        'Record a complete take. Compare your pulse with the first week and pick one transition to revisit.'
      ],
      lessons: [lesson('Open B7', 'C5g5V5NNoUs'), lesson('蔡健雅 · 自彈自唱', 'Oije1SOZnhs&t=92s'), lesson('Grade 1 checklist', 'BI3S9xSK8Iw')],
      test: 'Record one full song from this month with singing, a steady pulse and a clear ending.'
    },
    {
      title: 'Give each finger a string', goal: 'Pick the four chords of 拥抱 with a clear bass line.',
      pair: ['Fmaj7', 'Em'], bpm: 55, pattern: 'pick4',
      tasks: [
        'Tune without a capo. Rest your thumb on a bass string and place index, middle and ring on strings 3, 2 and 1.',
        'Check Fmaj7 from string 4, leaving string 1 open. Move to Em and make the low E ring.',
        'Play thumb, index, middle, ring once each per bar. Keep finger volume even. Let each note ring into the next.',
        'Loop Fmaj7, Em, Dm7, C. Use bass strings 4, 6, 4, 5. Slow down until the thumb finds each bass without searching.',
        'Hum a line over bass notes alone. Add the upper notes gradually, then sing the first phrase.',
        'Record a close-up of your picking hand. Check whether the thumb is finding each intended bass.'
      ],
      lessons: [lesson('4/4 fingerpicking', 'J4rsdkjMyiE'), lesson('拥抱 · chord shapes', 'vigGoZ_l8IM&t=85s'), lesson('拥抱 · picking hand', 'vigGoZ_l8IM&t=226s')],
      test: 'Pick four consecutive bars with clear bass notes and four even pulses per bar.'
    },
    {
      title: 'Let the melody breathe', goal: 'Keep an eight-note picking pattern going under your voice.',
      pair: ['Dm7', 'C'], bpm: 50, pattern: 'pick8',
      tasks: [
        'Tune and loosen your hands. Walk fingers 1 to 4 up frets 5 to 8 on one string. Lift each finger only as far as needed.',
        'Practice Dm7 to C. Test strings 1 and 2 separately on Dm7. Try a small index barre or two fingertips.',
        'On C, play thumb, index, middle, index, ring, index, middle, index. Count two notes per click.',
        'Use the four-chord loop. Pick softly through the verse, then practice switching to a brushed chorus on beat 1.',
        'Hum over four picked bars. Sing the verse and brush the chorus, keeping the same pulse through the switch.',
        'Compare a soft and a loud take. Listen for a top note that jumps out or a bass note that disappears.'
      ],
      lessons: [lesson('Finger independence', 'qYx8r0EtGsE'), lesson('拥抱 · slow practice', 'vigGoZ_l8IM&t=358s'), lesson('蔡健雅 · 右手的基本模式', 'e1Q9kKfhh_o')],
      test: 'Pick eight bars evenly while humming, then switch to strumming without a pause.'
    },
    {
      title: 'Feel groups of three', goal: 'Hear four big beats in each bar of Perfect.',
      pair: ['G', 'Em'], bpm: 50, pattern: 'triplets',
      tasks: [
        'Tune and fit capo 1. Pluck G, Em, C and D. Compare the opening line with the capo removed.',
        'Alternate G and Em with fingertips close to the strings. Try each shape without looking at the neck.',
        'Count ONE la li, TWO la li, THREE la li, FOUR la li. Strum each big beat first, then add quieter subdivisions.',
        'Play G, Em, C, D for the verse exercise. Count all four groups before each change. Hear the shape progression as I, vi, IV, V.',
        'Sing on the four big strokes. Try adding the quieter notes for just the first line.',
        'Record eight bars. Tap along to check that each group of three fits evenly into one big beat.'
      ],
      lessons: [lesson('Time signatures', 'FDPWwviOYno'), lesson('Grouping notes in 6/8', 'bKOmcPTHYpA'), lesson('Perfect · 12/8 feel', 'UWMygviWgD8')],
      test: 'Count four groups of three aloud over the verse chords without accelerating.'
    },
    {
      title: 'Shape a whole ballad', goal: 'Use quieter verses and a fuller chorus in Perfect.',
      pair: ['C', 'D'], bpm: 55, pattern: 'triplets',
      tasks: [
        'Tune, add your preferred capo and practice one quiet thumb stroke followed by two light finger notes.',
        'Alternate C and D. Move your thumb from string 5 to string 4. Check both bass notes before adding upper strings.',
        'Pick bass, index, middle for each group of three. Switch to a brushed stroke on the big beats for the chorus.',
        'Follow the chart into the chorus. Use D for a quick D/F♯ and G for G/B until the vocal rhythm is stable.',
        'Sing a complete take. Make the chorus fuller with a wider brush across the strings while keeping the tempo.',
        'Listen to the verse and chorus back to back. Note one dynamic contrast and one difficult change.'
      ],
      lessons: [lesson('Fingerstyle in groups of three', '2WB8otOcz78'), lesson('Perfect · verse', 'Z3KUCrpOyu0&t=420s'), lesson('Perfect · chorus', 'Z3KUCrpOyu0&t=475s')],
      test: 'Record a complete ballad with a picked verse and strummed chorus at one steady tempo.'
    },
    {
      title: 'Build a clean F', goal: 'Add an F major triad to 简单爱 without losing momentum.',
      pair: ['F', 'G'], bpm: 60, pattern: 'down',
      tasks: [
        'Tune without a capo. Place fingers on strings 4, 3, 2 at frets 3, 2, 1. Pluck F, A and C separately.',
        'Alternate that three-note F and G. Try adding fret 1 on string 1 with the side of your index. Release between attempts.',
        'Brush only strings 4 to 2 for the F triad. Aim for the same volume when you open up on G.',
        'Loop the C, G, Am, G verse. Learn the pre-chorus from the chart and isolate the F to G change.',
        'Speak each phrase over the verse. Sing through the transition with a single stroke per chord.',
        'Play F major, then open the top E for Fmaj7. Describe how the extra note changes the sound.'
      ],
      lessons: [lesson('The F chord', '4cR1sa1_d_8'), lesson('简单爱 · four approaches', 'D0mxWdZKAsk')],
      test: 'Move F to G and back four times with three clear F notes on every pass.'
    },
    {
      title: 'Settle into the groove', goal: 'Hold a pop groove across the verse and chorus.',
      pair: ['C', 'F'], bpm: 65, pattern: 'pop',
      tasks: [
        'Tune and test a two-string index barre at fret 1. Add the remaining F notes one at a time. Relax your grip between attempts.',
        'Practice C to small F, keeping the first-fret B string in place. Try a few brief full F shapes if comfortable.',
        'Use the pop pattern on C. Accent beats 2 and 4 lightly. Keep the movement small on upstrokes.',
        'Choose one rhythm from the lesson. Loop the last two pre-chorus bars and first two chorus bars before the full song.',
        'Sing with a small F or triad. Keep the hand moving across the silent strokes and continue through any missed notes.',
        'Name C, G, Am, Em and F as I, V, vi, iii and IV in C. Sing each root as you strum.'
      ],
      lessons: [lesson('Chords in keys', '6ojIRwpz1Rw'), lesson('Find chords in C and G', 'lhHSU4AnXSU')],
      test: 'Sing through the pre-chorus and chorus twice, keeping every F change in time.'
    },
    {
      title: 'Hear the same progression', goal: 'Recognize I, V, vi, IV in two different keys.',
      pair: ['Am', 'F'], bpm: 60, pattern: 'pick4',
      tasks: [
        'Tune, fit capo 1 and sing the high phrase of Someone You Loved. Compare with no capo before settling on your key.',
        'Move Am to small F. Keep the index on the B string and test the top two strings after each landing.',
        'Pick one note per beat. Use bass strings 5, 6, 5 and 4 for C, G, Am and small F.',
        'Use one downstroke per bar through the verse, then try the picked loop. Practice Dm in the bridge separately.',
        'Sing the verse softly and use a slightly wider stroke on the chorus. Leave space for breaths.',
        'Play C, G, Am, F and then G, D, Em, C. Hear I, V, vi, IV in both and hum the matching bass movement.'
      ],
      lessons: [lesson('One stroke per bar', 'NJffsQj-JyI&t=394s'), ['Diatonic triads', 'https://www.musictheory.net/lessons/43']],
      test: 'Play the progression in C and G, then sing a verse in your chosen key.'
    },
    {
      title: 'Bring out the chorus', goal: 'Perform a third song and compare major and minor barre shapes.',
      pair: ['Dm', 'F'], bpm: 65, pattern: 'pick8',
      tasks: [
        'Tune without the capo. Play open A, then move the upper shape two frets higher for B. Try Bm and hear the lower note on string 2.',
        'Alternate Dm and F on the top four strings. Try full F only briefly, releasing your hand between shapes.',
        'Use the eight-note picking pattern quietly on the verse progression. Change to one brush per beat for the chorus.',
        'Replace the capo if needed. Loop the bridge into the final chorus and listen for Dm. Build volume gradually.',
        'Record a complete song, keeping your voice clear above the guitar. Use the simplest reliable F shape.',
        'Compare the take with week 8. Note whether the pulse stays steady when the volume changes.'
      ],
      lessons: [lesson('Seven B major shapes', 'GffFaec20EA'), lesson('Someone You Loved · playalong', 'NJffsQj-JyI&t=983s')],
      test: 'Record a full performance with a clear bridge and chorus. Demonstrate the B and Bm difference separately.'
    },
    {
      title: 'Choose your singing key', goal: 'Arrange the two vocal parts of 小酒窝 for one singer.',
      pair: ['C', 'F'], bpm: 60, pattern: 'pick4',
      tasks: [
        'Tune and try the highest and lowest phrases in C. Repeat at capo 3 for E♭. Check both vocal parts.',
        'Alternate C and F from the intro. Keep a relaxed thumb and listen for clean bass notes on strings 5 and 4.',
        'Pick thumb, index, middle, ring over the verse exercise. Keep a steady bass as you switch shapes.',
        'Use the chart alone first. Mark where the vocal part changes and where F appears. Check the tutorial only for a sticking point.',
        'Sing both parts in your chosen key, leaving a breath between phrases. Try speaking any crowded line in rhythm.',
        'Save the preferred capo and why it works. Each fret raises all six strings by a semitone.'
      ],
      lessons: [lesson('Capo placement', 'A4mEBSFn-7w'), lesson('蔡健雅 · 分解和弦彈唱', 'Oije1SOZnhs&t=363s')],
      test: 'Choose a key by testing both ends of the melody. Sing the verse and chorus with the chart alone.'
    },
    {
      title: 'Arrange a Mandarin ballad', goal: 'Make the accompaniment your own with bass notes and dynamics.',
      pair: ['Em', 'F'], bpm: 65, pattern: 'pick8',
      tasks: [
        'Tune and add your saved capo. Play C, G, Am and Em once each. Sing the root before plucking it.',
        'Move Em into F, going from bass string 6 to 4. Practice F into G as a separate two-chord drill.',
        'Pick eight notes per bar. Try a slightly louder bass on beat 1 and softer upper notes through the verse.',
        'Use the chart to arrange a quiet intro, picked verse and brushed chorus. Mark a definite ending on C.',
        'Sing through the whole arrangement. Leave space at the ends of vocal lines and let the last chord ring.',
        'Compare the opening movement with C, G, Am, Em, F, C, Dm, G. Listen for where the song takes a different turn.'
      ],
      lessons: [lesson('葉宇峻 · 卡農和弦進行', 'sTUHLetwXqY'), lesson('蔡健雅 · accents', 'e1Q9kKfhh_o&t=146s')],
      test: 'Perform your own intro, verse, chorus and ending from the chart without a tutorial.'
    },
    {
      title: 'Play around the beat', goal: 'Keep a steady rhythm under the conversational phrasing of Lauv.',
      pair: ['D', 'C'], bpm: 65, pattern: 'eighths',
      tasks: [
        'Tune and try capo 2 for A. Brush G, D and C, then mute with a light touch to hear short and long sounds.',
        'Move D to C while the strumming hand keeps moving. Practice a held C for two bars without rushing.',
        'Count eight strokes per bar. Alternate down and up, lightly accenting the offbeats. Try one bar muted, then one ringing.',
        'Play G, D, C, C for the intro exercise. Follow the chord sheet for Em and the changing sections.',
        'Speak the lyrics over muted eighths, then sing them over downbeats. Bring the upstrokes back one phrase at a time.',
        'Tap a steady pulse while listening back. Mark any spot where the vocal rhythm pulled the guitar ahead.'
      ],
      lessons: [lesson('Lauv · beginner arrangement', 'obVtfs1omYc'), lesson('Right-hand accents and percussion', 'e1Q9kKfhh_o&t=470s')],
      test: 'Hold the two bars of C on time while singing, then re-enter the next section cleanly.'
    },
    {
      title: 'Play your acoustic set', goal: 'Record four complete songs, two in each language.',
      pair: ['G', 'D'], bpm: 70, pattern: 'pop',
      tasks: [
        'Tune and pick one set-list song for today. Check its capo and starting chord. Plan two Mandarin and two English songs across four sessions.',
        'Practice the G to D change, then isolate the hardest pair in today’s song. Count clean changes and compare with your baseline.',
        'Warm up on the pop pattern. Switch to the song’s own pulse, using four groups of three for Perfect.',
        'Run the intro, transition into the chorus and ending. Rehearse the first vocal entrance and choose a dependable tempo.',
        'Record one complete song each practice day. Allow a little extra time for a longer song. Keep going through small slips.',
        'Save the take and one specific observation. After four sessions, compare with week 1 and choose the next song by ear.'
      ],
      lessons: [['Hear chord qualities', 'https://www.musicca.com/chord-ear-training'], lesson('Review your practice routine', 'n-NeP6CTHTc')],
      test: 'Collect four uninterrupted performances with vocals, two in each language. Explain the key and one progression in each.'
    }
  ]

  const resources = [
    ['Courses', 'JustinGuitar · beginner course', 'https://www.justinguitar.com/beginner'],
    ['Courses', 'Grade 1 · YouTube playlist', 'https://www.youtube.com/playlist?list=PLlwfspJqZ126JHOY5rTkKCSAp2Ua907-v'],
    ['Courses', 'JustinGuitar · module index', 'https://www.justinguitar.com/site-map-and-lesson-structure'],
    ['Courses', 'Andy Guitar · ten-day refresher', yt('BBz-Jyr23M4')],
    ['Courses', 'Good Guitarist · Perfect', 'https://goodguitarist.com/youtube-post/perfect-easy-guitar-tutorial/'],
    ['Courses', '蔡健雅 · 自彈自唱', yt('Oije1SOZnhs')],
    ['Courses', 'Wen 吉他誌 · 入門', 'https://wenguitar01.co/playguitar/'],
    ['Courses', '盧家宏 · 吉他之鑰', 'https://www.guitarlu.net/course.html'],
    ['Theory', 'MusicTheory.net · lessons', 'https://www.musictheory.net/lessons/'],
    ['Theory', 'Musicca · ear training', 'https://www.musicca.com/chord-ear-training'],
    ['Song charts', 'Chord4', 'https://chord4.com/'],
    ['Song charts', '91譜', 'https://www.91pu.com.tw/'],
    ['Song charts', 'GuitarPlayerBox', 'https://www.guitarplayerbox.com/'],
    ['Song charts', 'Heartwood Guitar', 'https://www.heartwoodguitar.com/chords/'],
    ['Practice tools', 'GuitarTuna · tuner', 'https://guitartuna.com/online-guitar-tuner'],
    ['Practice tools', 'Gibson · metronome', 'https://www.gibson.app/tools/metronome'],
    ['Practice tools', 'JustinGuitar · practice assistant', 'https://www.justinguitar.com/guitar-lessons/using-my-practice-assistant-b1-117'],
    ['Practice tools', 'Free Chords · chord checker', 'https://www.free-chords.com/learn/practice/'],
    ['Practice tools', 'SenSing · timing check', 'https://pitchsensing.com/metronome'],
    ['Practice tools', 'LoopTube · repeat a lesson segment', 'https://looptube.io/'],
    ['Practice tools', 'Moises · backing tracks (limited free tier)', 'https://moises.ai/'],
    ['Recording and setup', 'QuickTime Player · record on Mac', 'https://support.apple.com/en-gb/guide/quicktime-player/qtp356b55534/mac'],
    ['Recording and setup', 'ChatGPT · media upload availability', 'https://help.openai.com/en/articles/8555545-uploading-files-audio-and-videos-to-chatgpt'],
    ['Recording and setup', 'Yamaha · acoustic playability', 'https://hub.yamaha.com/guitars/g-acoustic/how-to-make-your-acoustic-guitar-easier-to-play/']
  ]
  return { songs, weeks, resources, shapes }
})()
