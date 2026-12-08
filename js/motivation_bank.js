/**
 * motivation_bank.js - Book & Interview-Inspired n + 50 Motivation Bank
 * Auto-scales to runtime lecture count n from COURSE_DATA (excluding syllabus/PDF items).
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.MotivationBank = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const CONCEPT_POOL = [
    'consistency', 'rest', 'curiosity', 'patience', 'identity', 'momentum',
    'compounding', 'failure', 'focus', 'tiny wins', 'sleep', 'doubt',
    'joy of understanding', 'boredom', 'courage to restart', 'deliberate practice',
    'grit', 'zeigarnik loop', 'deep work', 'calm under pressure', 'error logs',
    'first principles', 'mental stamina', 'self-trust', 'delayed gratification',
    'unseen effort', 'boring reps', 'showing up tired', 'active recall',
    'clarity over speed', 'humility', 'resilience', 'curiosity over fear',
    'clean notes', 'revision discipline', 'systems thinking', 'debugging mindset',
    'stack frame focus', 'queue discipline', 'cache locality', 'steady cadence',
    'exam poise', 'accuracy first', 'edge cases', 'gratitude', 'solitude',
    'craftsmanship', 'long horizon', 'recovery', 'quiet confidence',
    'protecting energy', 'single-tasking', 'finishing loops', 'honest self-review',
    'pattern recognition', 'proof by example', 'steady breathing', 'ownership',
    'adaptability', 'small promises', 'perseverance', 'process over rank',
    'respecting basics', 'daily rhythm'
  ];

  const COLLECTIONS = [
    'Effort & Grit',
    'Consistency',
    'Deep Focus',
    'Engineer\'s Craft',
    'Calm Mastery',
    'Comeback',
    'Rest & Recovery',
    'Exam Poise'
  ];

  const BOOKS_AND_INTERVIEWS = [
    {
      "source": "Atomic Habits · James Clear",
      "quote": "You do not rise to the level of your goals. You fall to the level of your systems.",
      "author": "James Clear",
      "lesson": "In Atomic Habits, James Clear explains that winners and losers often share the exact same goal—what separates them is the daily system of tiny, repeatable actions. A 1% improvement on a single lecture feels invisible on the day you do it, just like an ice cube sitting in a room warming from 26 to 31 degrees refuses to melt until 32. Yet every ticked lecture is a vote cast for the kind of disciplined engineer you are becoming.",
      "deepDive": "Clear illustrates this with the British Cycling team under coach Dave Brailsford. Before Brailsford arrived, British riders had won almost nothing for nearly a century. Instead of chasing one dramatic secret, he hunted for tiny 1% gains everywhere: redesigned bike seats, slightly lighter tires, rubbing alcohol on tires for better grip, better pillows for rider sleep, and handwashing habits to prevent colds before big races. Individually, each tweak looked laughable; together, they compounded into Olympic gold medals and multiple Tour de France victories within five years. Your GATE preparation follows that exact same math: one clean lecture note, one fixed calculation habit, and one extra PYQ reviewed honestly each day look small tonight, yet months from now they stack into an unstoppable gap.",
      "gateBridge": "In technical preparation, the \"Valley of Disappointment\" hits right around months two and three when you are putting in hours every day without seeing mock scores jump overnight. Clear warns that this gap between effort and visible payoff is where most learners abandon good systems. Keep trusting your daily system—watch the lecture, write clean notes, test yourself without peeking, and log errors—because the breakthrough is simply stored energy waiting to cross its threshold.",
      "extra1": "Going deeper into Atomic Habits · James Clear: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Deep Work · Cal Newport",
      "quote": "Human beings, it seems, are at their best when immersed deeply in something challenging.",
      "author": "Cal Newport",
      "lesson": "In Deep Work, Cal Newport observes that uninterrupted concentration is rapidly becoming one of the rarest and most valuable skills in modern engineering. When you close noisy tabs and sit with one hard proof or algorithm without switching contexts every three minutes, your brain builds denser neural insulation around those exact circuits. Shallow busyness feels productive, yet one focused hour of deep work produces more real GATE readiness than four fragmented hours.",
      "deepDive": "Newport draws a sharp line between \"Deep Work\" (cognitively demanding tasks performed in distraction-free concentration) and \"Shallow Work\" (logistical tasks performed while glancing at notifications). He cites research by Sophie Leroy on \"attention residue\": whenever you glance at a message or switch tabs mid-lecture, part of your working memory remains stuck on the previous tab for up to twenty minutes afterward. Even a ten-second check quietly slices your mental bandwidth in half. Protecting a single 60-minute block where your phone sits in another room lets your prefrontal cortex reach the depth required for pointers, proofs, and system design.",
      "gateBridge": "Think about what actually wins 2-mark numericals in GATE CSE: holding three or four interacting constraints in your head simultaneously—such as pipeline forwarding stalls, virtual address bit splits, or DP state transitions—without dropping a sign or boundary condition. That mental RAM only expands when you train it in uninterrupted deep-work blocks. Every distraction-free lecture you finish today literally upgrades your exam-hall working memory.",
      "extra1": "Going deeper into Deep Work · Cal Newport: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Wings of Fire · A.P.J. Abdul Kalam",
      "quote": "We are all born with a divine fire in us. Our efforts should be to give wings to this fire.",
      "author": "A.P.J. Abdul Kalam",
      "lesson": "In his autobiography Wings of Fire, Dr. A.P.J. Abdul Kalam writes about working through missed flights, failed rocket launches, and exhausting nights at ISRO without losing quiet faith in daily effort. He learned early in Rameswaram that difficulty is not a stop sign—it is the exact curriculum that shapes resilient engineers. Every setback becomes raw fuel the moment you decide to study why something failed and try again.",
      "deepDive": "One of the most moving episodes in Wings of Fire happens after the first experimental launch of SLV-3 failed in August 1979, plunging into the Bay of Bengal just minutes after liftoff. Kalam describes feeling devastated and exhausted, expecting public blame at the press conference. Instead, ISRO chairman Satish Dhawan stepped in front of the cameras, accepted full responsibility for the failure on behalf of the team, and promised the country they would succeed next year. That act of calm leadership freed Kalam and his engineers to debug every telemetry sensor without fear—and eleven months later, SLV-3 placed the Rohini satellite cleanly into orbit.",
      "gateBridge": "Your mock tests and tough chapters are your experimental launches. When a test goes poorly or a derivation collapses halfway, panic and shame only cloud your telemetry. Adopt Kalam’s engineering calm: inspect the exact step that failed, tighten the loose bolt in your understanding, and launch again tomorrow with steadier hands.",
      "extra1": "Going deeper into Wings of Fire · A.P.J. Abdul Kalam: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Peak · Anders Ericsson",
      "quote": "The right sort of practice carried out over a sufficient period of time leads to improvement.",
      "author": "Anders Ericsson",
      "lesson": "In Peak, psychologist Anders Ericsson dismantles the myth that innate talent explains top performance. Decades of studying violinists, chess grandmasters, and problem solvers showed that hours of comfortable \"naive practice\" barely move the needle, whereas deliberate practice—pushing just past what feels comfortable, catching errors immediately, and building sharper mental models—literally reshapes the brain. Sitting with a tough concept until you can explain it cleanly is deliberate practice in action.",
      "deepDive": "In Peak, Ericsson shares the landmark study of violin students at Berlin’s elite music academy. All the students loved music and practiced roughly the same total hours each week—yet the top tier practiced differently. While average students played through whole pieces from start to finish (comfortable \"naive practice\"), the best students isolated the exact two-bar passage they kept fumbling, slowed it down painfully, listened for tiny pitch errors, and repeated only that knot until it felt effortless. They also slept nearly an hour more per night than average students because intense deliberate practice demands real recovery.",
      "gateBridge": "Applied to GATE CSE, watching ten hours of videos without pausing to solve the hard parts yourself is naive practice. Deliberate practice is pausing the lecture right before the instructor writes the next line, trying the proof on blank paper, spotting exactly where your logic diverged, and drilling that specific edge case. It feels slower in the moment and ten times faster in the exam hall.",
      "extra1": "Going deeper into Peak · Anders Ericsson: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Grit · Angela Duckworth",
      "quote": "Enthusiasm is common. Endurance is rare.",
      "author": "Angela Duckworth",
      "lesson": "In Grit, Angela Duckworth describes studying West Point cadets, spelling-bee finalists, and engineers to discover why high-ability people still quit while steadier peers reach the top. Talent only measures how fast you pick up a concept when conditions are easy; grit is sticking with the unglamorous Tuesday afternoon when the novelty has worn off. Passion isn’t a lightning bolt you wait for—it is something you cultivate by returning to the work day after day.",
      "deepDive": "Duckworth tells the story of visiting West Point during \"Beast Barracks,\" the brutal seven-week summer initiation designed to test new cadets to their breaking point. SAT scores, high-school class rank, and athletic tests barely predicted who would survive Beast Barracks—what predicted survival was a simple grit score measuring perseverance and consistency of interest over time. As Duckworth puts it, effort counts twice: talent times effort produces skill, and skill times effort produces real achievement. Without sustained effort, even extraordinary raw talent stays uncompiled potential.",
      "gateBridge": "Over a multi-month GATE journey, every aspirant runs into weeks where life feels busy, chapters feel dry, and motivation disappears. On those weeks, grit doesn’t mean heroic all-nighters; it means refusing to quit on a bad Tuesday, shrinking the goal to one honest lecture, and keeping the long-term promise alive until your energy returns.",
      "extra1": "Going deeper into Grit · Angela Duckworth: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "The War of Art · Steven Pressfield",
      "quote": "The amateur plays for fun. The professional plays for keeps.",
      "author": "Steven Pressfield",
      "lesson": "In The War of Art, Steven Pressfield gives a name to that invisible voice that suddenly wants you to clean your room, check your phone, or redesign your timetable right before a hard chapter: Resistance. The cure, he writes, is \"turning pro\"—sitting down at your desk regardless of your mood and treating your study block with quiet respect. Every time you finish a lecture despite feeling uninspired, Resistance loses a little more grip on you.",
      "deepDive": "Pressfield observes something every serious learner recognizes immediately: the more important a goal is to your future, the louder the inner Resistance becomes right before you start. Resistance is remarkably clever—it rarely tells you to give up forever; instead it whispers, \"Start fresh on Monday,\" or \"Spend two hours organizing folders first,\" or \"You look tired today, watch one quick video.\" Pressfield’s solution is wonderfully simple: stop negotiating with Resistance, sit down at the scheduled hour whether you feel inspired or not, and let action silence the excuses.",
      "gateBridge": "Notice how almost all friction lives in the five minutes before opening your notes. Once you pass minute five of a lecture, focus settles in naturally. Treating your daily study slot like a non-negotiable professional shift removes the exhausting daily debate over whether you \"feel like\" studying.",
      "extra1": "Going deeper into The War of Art · Steven Pressfield: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Ultralearning · Scott Young",
      "quote": "Directness is the practice of learning by directly doing the thing you want to become good at.",
      "author": "Scott Young",
      "lesson": "In Ultralearning, Scott Young documented how he tackled the entire four-year MIT computer science curriculum in twelve months using intense, self-directed learning loops. His biggest lesson was that passive re-reading creates an illusion of competence, whereas retrieval—closing the notebook, deriving the proof from scratch, and testing yourself on real problems—burns ideas permanently into memory. Treat every lecture as raw material for active problem solving.",
      "deepDive": "When Scott Young set out to complete MIT’s four-year computer science curriculum in a single year without attending lectures in person, he quickly realized that passive watching was the slowest path to real skill. Instead, he built his entire routine around \"Directness\" and \"Retrieval\": solving real problem sets early, taking closed-book practice exams under time pressure, and writing down every gap he uncovered using the Feynman technique. Whenever he noticed himself nodding along comfortably to a video, he forced himself to pause and prove he could reproduce the result on blank paper.",
      "gateBridge": "GATE rewards retrieval, not recognition. Recognizing a formula when someone writes it on screen feels reassuring, yet the exam gives you a blank scratchpad and asks you to apply it under pressure. Pairing every completed lecture with a two-minute closed-book recall turns fleeting familiarity into durable exam-day command.",
      "extra1": "Going deeper into Ultralearning · Scott Young: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Meditations · Marcus Aurelius",
      "quote": "The impediment to action advances action. What stands in the way becomes the way.",
      "author": "Marcus Aurelius",
      "lesson": "Written privately in military tents along the Danube frontier, Marcus Aurelius’s Meditations reminds us that frustration only wastes energy we could spend solving the problem in front of us. Whenever a subject feels dense or a mock test score stings, that obstacle isn’t an interruption to your preparation—it IS your preparation. Meeting hard topics with calm curiosity turns every barrier into a stepping stone.",
      "deepDive": "What makes Meditations astonishing is that Marcus Aurelius never intended anyone else to read it—he was the Roman Emperor writing midnight reminders to himself about patience, duty, and keeping his temper when advisors disappointed him or plagues struck the empire. Again and again he returns to one grounding practice: separate what is outside your control (other people’s scores, past mistakes, how hard the exam paper might be) from what sits cleanly inside your control right now (your effort, your honesty, your calm focus in this single hour).",
      "gateBridge": "Anxiety in exam prep almost always comes from trying to control February’s rank today instead of controlling today’s hour. When you return your attention to the exact lecture and notebook in front of you, fear shrinks back down to manageable size and your clarity returns immediately.",
      "extra1": "Going deeper into Meditations · Marcus Aurelius: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Letters from a Stoic · Seneca",
      "quote": "Difficulties strengthen the mind, as labor does the body.",
      "author": "Seneca",
      "lesson": "In his Letters from a Stoic, Seneca compares intellectual endurance to physical training: nobody expects muscles to grow from lifting featherweights, yet students often panic the moment a subject feels heavy. That mental strain you feel during a dense derivation or debugging session is simply your mind adapting to heavier loads. Stay patient with the friction, because easy chapters never built an IIT-level problem solver.",
      "deepDive": "In Letter 104 and across his essays to Lucilius, Seneca writes about how easy it is to admire courage from a comfortable couch—and how different it feels when real difficulty arrives. Yet he insists that a mind never tested by hard problems never discovers its own strength. He compares a quiet, untested student to a sailor who has only ever crossed calm harbors; real seamanship only develops when waves rise and you keep your hand steady on the rudder.",
      "gateBridge": "Dense chapters like Synchronization, Paging, Dynamic Programming, or LR Parsing are your training waves. Feeling stretched while working through them doesn’t mean you’re falling behind—it means you’re finally sailing in deep water where real expertise is forged.",
      "extra1": "Going deeper into Letters from a Stoic · Seneca: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Mindset · Carol Dweck",
      "quote": "Becoming is better than being.",
      "author": "Carol Dweck",
      "lesson": "In Mindset, Stanford psychologist Carol Dweck shows how two students with identical knowledge react completely differently to a hard problem. One treats struggle as proof they \"aren’t a math person,\" while the other treats struggle as \"not yet\"—information about what to practice next. Every time you pause a lecture to trace an example slowly instead of rushing, you train a growth mindset that thrives under exam pressure.",
      "deepDive": "In one of Dweck’s classic experiments, students were given puzzles slightly above their current level while researchers watched their brain activity and listened to their thoughts. Students with a fixed mindset froze quickly and stopped trying when errors appeared, worried about looking foolish. Students with a growth mindset leaned forward, started talking themselves through strategies (\"Wait, what if I try this from the back?\"), and showed significantly stronger neural engagement when reviewing corrections. Errors weren’t verdicts—they were diagnostic feedback.",
      "gateBridge": "Keep an error log beside your practice sheets and treat every wrong answer like a gift that revealed a hidden crack before exam day. Every mistake you diagnose calmly in practice is a negative mark prevented in February.",
      "extra1": "Going deeper into Mindset · Carol Dweck: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Feynman Lectures & Interviews · Richard Feynman",
      "quote": "If you cannot explain something in simple terms, you do not understand it.",
      "author": "Richard Feynman",
      "lesson": "In interviews and his famous Lectures on Physics, Nobel laureate Richard Feynman warned students never to confuse knowing the name of something with actually understanding how it works. He kept notebooks titled \"Things I Don’t Know About\" and tore every formula down to small concrete examples until he could rebuild it from scratch. When you test yourself without peeking at the slides, you practice Feynman’s exact standard of mastery.",
      "deepDive": "Feynman famously told the story of watching his father teach him about birds as a child: \"You can know the name of that bird in every language in the world, and when you’re finished, you’ll know absolutely nothing whatever about the bird.\" Throughout his Nobel-winning career, Feynman refused to hide behind fancy terminology; whenever he read a dense paper, he translated every abstract theorem into concrete 2x2 examples until he could see the gears moving clearly.",
      "gateBridge": "In Computer Science, jargon can easily fool us into thinking we understand a topic when we’ve only memorized its labels. Before moving past a lecture, test your understanding on a tiny 3-node graph, a 4-byte address, or a 3-row SQL table—if you can trace the tiny case cleanly, the general theorem is yours forever.",
      "extra1": "Going deeper into Feynman Lectures & Interviews · Richard Feynman: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Make It Stick · Brown, Roediger & McDaniel",
      "quote": "Learning is deeper and more durable when it is effortful.",
      "author": "Peter C. Brown",
      "lesson": "In Make It Stick, cognitive scientists prove a counterintuitive truth: study methods that feel smooth and effortless—like highlighting or re-watching at 2x—fade quickly, while effortful retrieval and spaced practice stick for months. That moment when you struggle for thirty seconds to recall a formula before checking your notes actually strengthens memory traces far more than passively reading it ten times. Embrace the slight effort.",
      "deepDive": "Make It Stick highlights a fascinating study comparing two groups of students: one group re-read a chapter four times until it felt super smooth, while the second group read it once and spent the rest of the time quizzing themselves from memory. Right after studying, the re-reading group felt far more confident—yet one week later, the self-testing group scored dramatically higher. Feeling slightly awkward while pulling an idea out of memory is actually \"desirable difficulty\" wiring the memory deeper.",
      "gateBridge": "This is why short spaced-repetition passes and weekly mixed PYQ sets beat marathon passive re-watching. Let your brain work a little to retrieve yesterday’s formulas before opening your notes; that slight mental tug is the exact signal that strengthens recall.",
      "extra1": "Going deeper into Make It Stick · Brown, Roediger & McDaniel: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Stanford Commencement · Steve Jobs",
      "quote": "You cannot connect the dots looking forward; you can only connect them looking backwards.",
      "author": "Steve Jobs",
      "lesson": "In his famous 2005 Stanford address, Steve Jobs recalled auditing a calligraphy class with no practical career plan in sight, only to see it become the foundation of Macintosh typography ten years later. Right now, some foundational lectures feel isolated from your dream rank or future research, yet Computer Science is a tight web where C pointers illuminate OS memory and Discrete Logic illuminates Architecture. Trust that today’s dots will connect.",
      "deepDive": "In that rainy 2005 Stanford speech, Jobs described dropping out of formal classes he didn’t connect with and wandering into a calligraphy course purely out of curiosity about serif typefaces and spacing. For ten years it had zero obvious use—until his team designed the first Macintosh and built proportional typography into personal computing. Life and learning rarely reveal their full architecture in real time; the connections only shine clearly when you look backward.",
      "gateBridge": "Computer Science subjects interlock in ways you only fully appreciate months later: C storage classes explain OS process memory, Discrete Logic explains CPU datapaths, and Finite Automata turn directly into Compiler lexers. Keep collecting clean dots today; soon the entire map will light up.",
      "extra1": "Going deeper into Stanford Commencement · Steve Jobs: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "The Dip · Seth Godin",
      "quote": "Quit the wrong stuff. Stick with the right stuff. Have the guts to do one or the other.",
      "author": "Seth Godin",
      "lesson": "In The Dip, Seth Godin explains that almost every worthwhile pursuit starts fun, then drops into a long, boring trough where excitement fades and results feel slow—the Dip. Most people quit right inside the Dip, which is precisely why the few who push steadily through it end up capturing almost all the rewards on the other side. Whenever GATE prep feels repetitive in the middle months, recognize you are simply walking through the Dip.",
      "deepDive": "Godin draws a simple curve showing why most ambitious learners stall out halfway: at the start, every small step feels exciting because everything is new. Then comes the long, flat middle—the Dip—where progress feels incremental, topics get denser, and novelty vanishes. Almost everyone quits in the Dip, leaving an open field for the handful of people who quietly keep showing up through the unglamorous middle until mastery tips over.",
      "gateBridge": "Mid-syllabus fatigue is completely normal—in fact, feeling bored or impatient around the middle of a big subject is a sign you’ve moved past tourist enthusiasm into real work. Shrink your focus to just today’s lecture and walk steadily through the Dip.",
      "extra1": "Going deeper into The Dip · Seth Godin: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Walden · Henry David Thoreau",
      "quote": "How vain it is to sit down to write when you have not stood up to live.",
      "author": "Henry David Thoreau",
      "lesson": "In Walden, Thoreau stripped away daily noise to discover what deliberate, unhurried living could produce. He observed that an hour of genuine, undivided presence accomplishes more than a week of scattered half-attention. Protecting a quiet desk, turning notifications off, and giving one lecture your full attention is a modern form of that exact clarity.",
      "deepDive": "When Thoreau built a small cabin by Walden Pond, he wasn’t running away from life—he was running an experiment in stripping away clutter so he could pay full attention to what mattered. He noticed how quickly modern habits fracture our days into tiny, anxious fragments, and how restorative a single uninterrupted stretch of quiet work feels when you step outside the noise.",
      "gateBridge": "A clean desk, one open subject tab, and a silent phone create your own small Walden Pond for sixty minutes. Give yourself the gift of unhurried, single-threaded focus—your brain absorbs twice as much with half the stress.",
      "extra1": "Going deeper into Walden · Henry David Thoreau: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Man's Search for Meaning · Viktor Frankl",
      "quote": "Between stimulus and response there is a space.",
      "author": "Viktor Frankl",
      "lesson": "In Man’s Search for Meaning, psychiatrist Viktor Frankl wrote that human freedom lives in the pause between what happens to us and how we choose to respond. A low mock score, a tired evening, or an overdue backlog is just the stimulus; opening your notebook anyway and finishing one honest lecture is your chosen response. That small pause is where real self-command lives.",
      "deepDive": "Frankl observed that even in the harshest conditions imaginable, human dignity and resilience survived in people who anchored themselves to a clear \"why\" and guarded the small inner space between what happened to them and how they chose to respond. You cannot always choose whether a day brings fatigue, family stress, or a disappointing test—but you always hold the pen in deciding your next honest action.",
      "gateBridge": "Keep your long-term purpose visible right beside your desk. When a study day feels heavy, remember why you chose this path in the first place, take one calm breath, and win the single next step.",
      "extra1": "Going deeper into Man's Search for Meaning · Viktor Frankl: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Marie Curie · Biography & Speeches",
      "quote": "Nothing in life is to be feared, it is only to be understood.",
      "author": "Marie Curie",
      "lesson": "Working in a freezing, leaky shed in Paris while stirring boiling pitchblende for four years to isolate radium, Marie Curie refused to treat difficulty as drama. In her notes and speeches, she insisted that patience and methodical curiosity turn intimidating mysteries into clear, measurable science. Treat unfamiliar GATE topics the same way: don’t fear them—understand them piece by piece.",
      "deepDive": "For forty-eight months in an unheated wooden shed with a leaking roof, Marie and Pierre Curie processed tons of dark ore by hand, stirring heavy iron cauldrons for hours until their hands were scarred and aching. There were no viral breakthroughs or applause—just meticulous measurement, patience through hundreds of failed crystallizations, and quiet faith that patient inquiry eventually reveals the truth.",
      "gateBridge": "Whenever a chapter takes two or three passes to click, remember Marie Curie’s shed. Quiet, methodical persistence outlasts flashy intensity every single time.",
      "extra1": "Going deeper into Marie Curie · Biography & Speeches: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "Range · David Epstein",
      "quote": "Struggling to retrieve information primes the brain for subsequent learning.",
      "author": "David Epstein",
      "lesson": "In Range, David Epstein shows that fast early progress on narrow drills often masks fragile understanding, whereas interleaving varied problems and wrestling with tricky edge cases builds flexible mastery. When you switch between theory and numericals or connect concepts across subjects, your brain builds generalizable intuition rather than brittle tricks. That flexibility is what solves unseen 2-mark GATE questions.",
      "deepDive": "Epstein contrasts \"kind\" learning environments (like repeating one identical drill twenty times) with \"wicked\" environments (like real engineering or competitive exams where questions twist familiar ideas unexpectedly). Athletes and scientists who practiced varied, interleaved challenges performed slightly slower during training—and dramatically better on unfamiliar game-day tests—because they learned *which* tool to pick, not just how to swing one hammer.",
      "gateBridge": "GATE loves blending two subjects in one 2-mark question—like C recursion with tree heights, or OS paging with binary cache bits. Mixing topics during practice builds the exact flexible judgment you’ll need on exam morning.",
      "extra1": "Going deeper into Range · David Epstein: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "So Good They Can't Ignore You · Cal Newport",
      "quote": "Craftsman mindset focuses on what you can offer, not what the world owes you.",
      "author": "Cal Newport",
      "lesson": "In So Good They Can’t Ignore You, Cal Newport argues that rare skill—career capital—is built the way a craftsperson works: deliberate hours, honest feedback, and refusing to cut corners on fundamentals. You don’t build real engineering confidence by chasing shortcuts; you build it by mastering pointers, OS scheduling, and proofs until you can rely on yourself under pressure. Every clean lecture adds to your craft.",
      "deepDive": "In interviews with top software engineers, writers, and researchers, Newport noticed a surprising pattern: almost none of them started with a magical crystal-ball passion. Instead, they adopted a \"craftsman mindset\"—obsessing over getting genuinely good at hard fundamentals day by day. As their rare skill grew, confidence, autonomy, and genuine love for the work followed naturally.",
      "gateBridge": "Don’t wait to \"feel passionate\" about every dry corner of the syllabus before studying it. Bring a craftsperson’s pride to today’s lecture, do clean work, and watch confidence grow alongside your skill.",
      "extra1": "Going deeper into So Good They Can't Ignore You · Cal Newport: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    },
    {
      "source": "The Almanack of Naval Ravikant · Eric Jorgenson",
      "quote": "All returns in life, whether in wealth, relationships, or knowledge, come from compound interest.",
      "author": "Naval Ravikant",
      "lesson": "In The Almanack of Naval Ravikant, Naval emphasizes that foundational knowledge compounds silently over decades while surface tricks expire every few years. Mastering core Computer Science—algorithms, operating systems, compilers, networks—is pure compounding intellectual equity. You are not merely studying for one February morning; you are building an unfair technical foundation for your entire career.",
      "deepDive": "Naval observes that genuine wealth and genuine knowledge share the exact same engine: compounding over long time horizons with high-integrity foundations. Shortcuts and shallow hacks might look clever for a week, yet they never compound because you have to keep starting over. Deep understanding of first principles, by contrast, pays interest every single year you practice your craft.",
      "gateBridge": "Every core Computer Science principle you master properly right now—complexity, memory, concurrency, logic, networking—stays in your toolkit for decades of engineering and research ahead.",
      "extra1": "Going deeper into The Almanack of Naval Ravikant · Eric Jorgenson: real mastery rarely announces itself with dramatic fireworks while you are sitting alone with your notes. Instead, it shows up weeks later when a problem that used to freeze you for twenty minutes suddenly looks structured and familiar. That shift happens because you respected the small, unglamorous repetitions—checking every assumption, writing clean steps, and refusing to skim past the awkward middle of a derivation.",
      "extra2": "When engineers and top rankers talk about breakthroughs in interviews, they almost always point back to quiet seasons like this one. Before anyone saw their results, they spent months building reliable mental habits: showing up at the same desk, breaking intimidating chapters into small blocks, reviewing mistakes without self-criticism, and protecting their sleep so today’s effort actually stuck tomorrow.",
      "extra3": "Practical playbook for the rest of your week: keep your daily target realistic enough that you can hit it even on a tired evening, pair every new concept with at least a few closed-book recall questions, and leave a clear one-line note on what to solve first tomorrow. Small, steady cycles like this compound far faster than sporadic marathon sprints."
    }
  ];

  const STAGE_OPENERS = [
    (ctx) => `Checking off "${ctx.title}" moves you to ${ctx.lecInMod} of ${ctx.totalInMod} in ${ctx.moduleName} (${ctx.subjectName}), bringing your overall syllabus to ${ctx.pct}%.`,
    (ctx) => `With "${ctx.title}" complete, ${ctx.moduleName} is now ${ctx.lecInMod}/${ctx.totalInMod} done, and only ${ctx.remaining} lectures stand ahead across the entire syllabus.`,
    (ctx) => `You just locked in "${ctx.title}" inside ${ctx.subjectName}—a clean step through ${ctx.moduleName} that lifts your total coverage to ${ctx.pct}%.`,
    (ctx) => `Completing "${ctx.title}" marks lecture ${ctx.lecInMod} of ${ctx.totalInMod} in ${ctx.moduleName}, proving steady progress in ${ctx.subjectName} even on ordinary days.`,
    (ctx) => `Another solid notch in ${ctx.subjectName}: "${ctx.title}" is behind you, leaving ${ctx.remaining} remaining lectures across your GATE roadmap.`,
    (ctx) => `You gave "${ctx.title}" honest attention today, advancing ${ctx.moduleName} (${ctx.lecInMod} of ${ctx.totalInMod}) and pushing your syllabus to ${ctx.pct}%.`
  ];


  const CLOSING_REFLECTIONS = [
  "Take a slow breath, appreciate the honest work you just put in, and carry this steady rhythm into your next session.",
  "Close this card with quiet confidence: you didn’t wait for perfect conditions—you showed up and moved forward.",
  "Rest your eyes for a few minutes, stay hydrated, and trust that days like today are quietly building an extraordinary result.",
  "Small promises kept in private create unshakeable poise in public. Well done on winning this block.",
  "Keep your notes clean, your pace sustainable, and your curiosity alive—you are right on track."
];

  const PRACTICAL_ACTIONS = [
    (ctx) => `Before closing your notebook for ${ctx.moduleName}, write two crisp lines summarizing the core idea of "${ctx.title}" in your own words without looking back at the slides.`,
    (ctx) => `Take sixty seconds to mark any tricky edge case from "${ctx.title}" so your future revising self knows exactly where to look first.`,
    (ctx) => `Let this session settle with a quick glass of water and a five-minute stretch—memory consolidation works best when focused effort is followed by brief, calm rest.`,
    (ctx) => `Tomorrow morning, open one previous-year GATE problem tied to ${ctx.moduleName} before starting a new video so passive understanding turns into active recall.`,
    (ctx) => `Leave one clear breadcrumb in your notes for ${ctx.subjectName} so tomorrow’s study block starts in five seconds with zero friction.`,
    (ctx) => `Trust the pace you just set: stack a few more clean sessions like "${ctx.title}" and this entire ${ctx.subjectName} module will feel second nature.`
  ];

  function mulberry32(seed) {
    let t = (Number(seed) || 1) >>> 0;
    return function () {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashText(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function firstEightWords(str) {
    return String(str || '').trim().toLowerCase().split(/\s+/).slice(0, 8).join(' ');
  }

  function getCoursesList() {
    const cd = (typeof window !== 'undefined' && window.COURSE_DATA) ? window.COURSE_DATA : (root.COURSE_DATA || null);
    return (cd && Array.isArray(cd.courses)) ? cd.courses : [];
  }

  function collectOrderedLectures() {
    const courses = getCoursesList();
    const list = [];
    const seenIds = new Set();

    courses.forEach(course => {
      if (!course) return;
      const courseId = String(course.id);
      const subjectName = String(course.cleanName || course.displayName || course.name || '').split('(')[0].trim();
      const videos = Array.isArray(course.videos) ? course.videos : [];
      const videoById = new Map();
      videos.forEach(v => { if (v && v.id != null) videoById.set(String(v.id), v); });

      const chapters = Array.isArray(course.chapters) ? course.chapters : [];
      if (chapters.length > 0) {
        chapters.forEach(ch => {
          if (!ch || ch.isSyllabus) return;
          const chName = String(ch.name || ch.originalName || '').trim();
          if (chName.toLowerCase().includes('syllabus')) return;
          let chVids = [];
          if (Array.isArray(ch.videos) && ch.videos.length > 0) chVids = ch.videos;
          else if (Array.isArray(ch.video_ids) && ch.video_ids.length > 0) {
            chVids = ch.video_ids.map(id => videoById.get(String(id))).filter(Boolean);
          } else {
            chVids = videos.filter(v => (v.chapterOriginalName || v.chapterDisplayName || v.chapter) === (ch.originalName || ch.name));
          }
          const nonSyl = chVids.filter(v => v && !v.isSyllabus && !String(v.title || '').toLowerCase().includes('syllabus'));
          nonSyl.forEach((v, idxInMod) => {
            const vid = String(v.id);
            if (seenIds.has(vid)) return;
            seenIds.add(vid);
            list.push({
              index: list.length,
              lectureId: vid,
              courseId,
              subjectName,
              moduleName: chName || 'Core',
              lecInMod: idxInMod + 1,
              totalInMod: nonSyl.length,
              title: String(v.title || `Lecture ${idxInMod + 1}`)
            });
          });
        });
      }

      videos.forEach(v => {
        if (!v || v.isSyllabus) return;
        const vid = String(v.id);
        if (seenIds.has(vid)) return;
        const t = String(v.title || '');
        const chName = String(v.chapterDisplayName || v.chapter || '').trim();
        if (t.toLowerCase() === 'syllabus' || chName.toLowerCase().includes('syllabus')) return;
        seenIds.add(vid);
        list.push({
          index: list.length,
          lectureId: vid,
          courseId,
          subjectName,
          moduleName: chName || subjectName,
          lecInMod: 1,
          totalInMod: 1,
          title: t || `Lecture ${list.length + 1}`
        });
      });
    });

    return list;
  }

  function buildConceptOrder(count) {
    const out = [];
    let cycleSeed = 101;
    let lastConcept = '';
    while (out.length < count) {
      const rng = mulberry32(cycleSeed++);
      const pool = CONCEPT_POOL.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
      }
      if (pool[0] === lastConcept && pool.length > 1) {
        const tmp = pool[0];
        pool[0] = pool[1];
        pool[1] = tmp;
      }
      for (let i = 0; i < pool.length && out.length < count; i++) {
        out.push(pool[i]);
        lastConcept = pool[i];
      }
    }
    return out;
  }

  function buildBonusEntries(n) {
    const specs = [
      { key: 'first_ever', title: 'First Ever Lecture', concept: 'tiny wins', collection: 'Effort & Grit', bookIdx: 0, text: 'In Atomic Habits, James Clear writes that every action you take is a vote for the type of person you wish to become. Today you cast your very first vote in this syllabus—turning a blank roadmap into real forward motion. Don’t worry about how tall the full mountain looks from the base; every 600-lecture journey begins with one unglamorous click, one open notebook, and the quiet decision to begin.' },
      { key: 'first_today', title: 'First Lecture Today', concept: 'momentum', collection: 'Consistency', bookIdx: 5, text: 'Steven Pressfield writes in The War of Art that the hardest distance in any creative or technical day is the six inches between sitting down and starting. You just beat today’s Resistance and opened a clean cognitive loop. Now that momentum is on your side, staying focused for the rest of today’s plan takes half the willpower it took to start.' },
      { key: 'day_3', title: 'Three in a Day', concept: 'deep work', collection: 'Deep Focus', bookIdx: 1, text: 'Cal Newport argues in Deep Work that three uninterrupted blocks of real concentration beat an entire week of distracted multitasking. Completing three lectures in one day means you protected your attention, resisted shallow scrolling, and did work that genuinely moves the needle. Step away for water and let your brain index everything you absorbed.' },
      { key: 'day_5', title: 'Five in a Day', concept: 'mental stamina', collection: 'Effort & Grit', bookIdx: 3, text: 'In Peak, Anders Ericsson notes that high-output days work best when paired with deliberate recovery—pushing past your comfort zone without burning out tomorrow. Five lectures in one day proves serious stamina and focus. Guard tonight’s sleep as fiercely as your study hours so every formula settles cleanly into long-term memory.' },
      { key: 'day_10', title: 'Ten in a Day Sprint', concept: 'protecting energy', collection: 'Rest & Recovery', bookIdx: 11, text: 'Make It Stick reminds us that our brains consolidate new concepts during quiet rest and sleep, not just while the video is playing. Ten lectures in a single day is an extraordinary push! Close your tabs cleanly when you finish, stretch your back, and give your mind the rest it earned.' },
      { key: 'streak_3', title: '3-Day Streak', concept: 'steady cadence', collection: 'Consistency', bookIdx: 0, text: 'James Clear emphasizes in Atomic Habits that habits form through repetition frequency, not heroic one-off marathons. Three consecutive days transforms a temporary burst of motivation into the start of a real routine. Keep the daily bar realistic so day four feels effortless.' },
      { key: 'streak_7', title: '7-Day Full Week', concept: 'consistency', collection: 'Consistency', bookIdx: 4, text: 'In Grit, Angela Duckworth points out that enthusiasm is common while endurance is rare. Showing up across all seven days—busy weekdays and weekend alike—proves you don’t need perfect moods to make steady progress. Take quiet pride in an unbroken week.' },
      { key: 'streak_14', title: '14-Day Fortnight', concept: 'identity', collection: 'Consistency', bookIdx: 9, text: 'Carol Dweck writes in Mindset that growth comes from falling in love with the process of becoming better every day. Fourteen straight days means sitting down to study is no longer a debate—it’s simply part of who you are.' },
      { key: 'streak_30', title: '30-Day Habit Lock', concept: 'compounding', collection: 'Consistency', bookIdx: 19, text: 'Naval Ravikant reminds us that all meaningful returns in knowledge come from compound interest. Thirty consecutive days of study looks ordinary on any single afternoon and extraordinary across a full month. You now have thirty days of proof that you keep promises to yourself.' },
      { key: 'streak_50', title: '50-Day Iron Chain', concept: 'grit', collection: 'Effort & Grit', bookIdx: 2, text: 'In Wings of Fire, A.P.J. Abdul Kalam describes how sustained daily dedication carried his team through years of quiet engineering trials. Fifty straight days puts you in rare company—keep your pace calm, sustainable, and proud.' },
      { key: 'streak_100', title: '100-Day Legend', concept: 'long horizon', collection: 'Exam Poise', bookIdx: 7, text: 'Marcus Aurelius wrote in Meditations that consistency of character is built moment by moment without fanfare. One hundred consecutive days means discipline has become second nature to you. Trust your system all the way to exam day.' },
      { key: 'module_done', title: 'Module Completed', concept: 'finishing loops', collection: 'Calm Mastery', bookIdx: 6, text: 'Scott Young notes in Ultralearning that closing complete learning loops—rather than sampling ten half-finished chapters—creates real competence. You just finished an entire module cleanly! Spend ten minutes skimming your notes before moving on.' },
      { key: 'course_done', title: 'Subject Completed', concept: 'craftsmanship', collection: 'Exam Poise', bookIdx: 18, text: 'In So Good They Can’t Ignore You, Cal Newport writes that true confidence comes from craftsman-level mastery of a whole domain. Finishing 100% of an entire GATE subject took dozens of focused hours—celebrate this milestone properly!' },
      { key: 'comeback', title: 'Strong Comeback', concept: 'courage to restart', collection: 'Comeback', bookIdx: 15, text: 'Viktor Frankl wrote in Man’s Search for Meaning that our strength lives in how we respond after a setback. Returning after a missed day without guilt saves an entire preparation season. Welcome back—let’s keep moving.' },
      { key: 'late_night', title: 'Late-Night Owl', concept: 'solitude', collection: 'Deep Focus', bookIdx: 14, text: 'Thoreau celebrated in Walden what quiet, distraction-free hours can unlock. You stayed with your work in the late-night calm while everyone else scrolled. Wrap up cleanly soon and let deep sleep consolidate what you learned.' },
      { key: 'early_morning', title: 'Early-Bird Focus', concept: 'clarity over speed', collection: 'Calm Mastery', bookIdx: 14, text: 'Starting before the world wakes up gives your mind an uncluttered canvas. As Cal Newport notes in Deep Work, one crisp morning block before distractions arrive can anchor your entire day.' },
      { key: 'weekend', title: 'Weekend Dedication', concept: 'delayed gratification', collection: 'Effort & Grit', bookIdx: 8, text: 'Seneca wrote in Letters from a Stoic that strength grows when we embrace voluntary effort. Putting part of your weekend into your craft keeps weekday pressure calm and builds quiet confidence.' },
      { key: 'milestone_25', title: '25 Lectures Logged', concept: 'small promises', collection: 'Consistency', bookIdx: 0, text: 'Twenty-five lectures complete! Like James Clear’s "1% better" rule, each small completed session compounds into real momentum. Notice how much smoother starting feels now than on day one.' },
      { key: 'milestone_50', title: '50 Lectures Logged', concept: 'steady rhythm', collection: 'Consistency', bookIdx: 13, text: 'Seth Godin writes in The Dip that pushing past the early excitement phase is where real progress begins. Fifty lectures proves you’re here for the full journey, not just the first week.' },
      { key: 'milestone_100', title: '100 Lectures Club', concept: 'perseverance', collection: 'Effort & Grit', bookIdx: 4, text: 'Triple digits! Angela Duckworth’s research in Grit shows that steady stamina over months beats flashy bursts every time. One hundred lectures means you’ve built genuine study momentum.' },
      { key: 'milestone_150', title: '150 Lectures Deep', concept: 'pattern recognition', collection: 'Deep Focus', bookIdx: 12, text: 'Remember Steve Jobs’s Stanford speech: dots start connecting when you stay with the craft long enough. At 150 lectures, ideas across C, math, and systems are beginning to reinforce one another.' },
      { key: 'milestone_200', title: '200 Lectures Milestone', concept: 'resilience', collection: 'Effort & Grit', bookIdx: 16, text: 'Marie Curie worked methodically for years before isolated results appeared, proving curiosity and patience conquer intimidating problems. Two hundred lectures represents real, durable depth.' },
      { key: 'milestone_250', title: '250 Lectures Strong', concept: 'ownership', collection: 'Calm Mastery', bookIdx: 3, text: 'Quarter-thousand lectures! Anders Ericsson’s Peak reminds us that structured mental models grow stronger with every deliberate rep. Keep pairing lectures with PYQ practice.' },
      { key: 'milestone_300', title: '300 Lectures Conquered', concept: 'quiet confidence', collection: 'Exam Poise', bookIdx: 10, text: 'Richard Feynman taught that true confidence comes from testing yourself honestly until concepts bend to plain intuition. Three hundred lectures gives you real substance to stand on.' },
      { key: 'milestone_400', title: '400 Lectures Force', concept: 'accuracy first', collection: 'Exam Poise', bookIdx: 17, text: 'In Range, David Epstein shows that varied, deliberate practice builds flexible mastery for unfamiliar problems. At 400 lectures, your focus on accuracy and edge cases pays huge dividends.' },
      { key: 'milestone_500', title: '500 Lectures Elite', concept: 'self-trust', collection: 'Effort & Grit', bookIdx: 2, text: 'Five hundred lectures! As A.P.J. Abdul Kalam wrote in Wings of Fire, persistent faith paired with daily effort moves mountains. Very few aspirants ever reach this milestone with honest notes.' },
      { key: 'milestone_600', title: '600 Lectures Summit', concept: 'exam poise', collection: 'Exam Poise', bookIdx: 7, text: 'Six hundred lectures done—the summit is right ahead! Keep your revision calm, trust the groundwork you laid, and finish the remaining lectures with Stoic composure.' },
      { key: 'halfway', title: 'Syllabus Halfway Point', concept: 'adaptability', collection: 'Calm Mastery', bookIdx: 13, text: 'You just crossed the 50% halfway mark! In The Dip, Seth Godin notes that crossing the middle turns momentum in your favor because your study system is already running smoothly.' },
      { key: 'final_50', title: 'Final 50 Lectures', concept: 'single-tasking', collection: 'Deep Focus', bookIdx: 1, text: 'Fewer than fifty lectures remain across the entire syllabus! Follow Cal Newport’s Deep Work principle: stay calm, avoid rushing, and finish each remaining concept cleanly.' },
      { key: 'final_10', title: 'Final 10 Lectures', concept: 'gratitude', collection: 'Exam Poise', bookIdx: 19, text: 'Single digits left! Ten lectures away from 100% syllabus coverage. As Naval Ravikant says, compounding effort looks slow until suddenly the whole curve pays off.' }
    ];

    for (let pct = 5; pct <= 100; pct += 5) {
      const b = BOOKS_AND_INTERVIEWS[(pct / 5) % BOOKS_AND_INTERVIEWS.length];
      specs.push({
        key: `pct_${pct}`,
        title: `${pct}% Syllabus Milestone`,
        concept: CONCEPT_POOL[(pct * 3) % CONCEPT_POOL.length],
        collection: COLLECTIONS[(pct / 5) % COLLECTIONS.length],
        bookIdx: (pct / 5) % BOOKS_AND_INTERVIEWS.length,
        text: `You just crossed ${pct}% of the entire GATE CSE syllabus! ${b.lesson} Reaching ${pct}% proves your daily system is working—carry this exact calm focus into the next 5%.`
      });
    }

    return specs.map((sp, i) => {
      const b = BOOKS_AND_INTERVIEWS[sp.bookIdx % BOOKS_AND_INTERVIEWS.length];
      return {
        id: `bonus_${sp.key}`,
        index: n + i,
        isBonus: true,
        bonusKey: sp.key,
        title: sp.title,
        concept: sp.concept,
        collection: sp.collection,
        sourceTitle: b.source,
        text: `${sp.text}\n\n${b.lesson}\n\n${b.deepDive || ''}\n\n${b.extra1 || ''}\n\n${b.gateBridge || ''}\n\n${b.extra2 || ''}\n\n${b.extra3 || ''}`,
        quoteLine: { quote: b.quote, author: b.author }
      };
    });
  }

  let cachedBank = null;
  let cachedLectureCount = -1;

  function buildBank() {
    const lectures = collectOrderedLectures();
    const n = lectures.length;
    const conceptOrder = buildConceptOrder(n);
    const usedHashes = new Set();
    const recentFirst8 = [];
    const entries = [];

    for (let i = 0; i < n; i++) {
      const lec = lectures[i];
      const concept = conceptOrder[i];
      const collection = COLLECTIONS[i % COLLECTIONS.length];
      const pct = (((i + 1) / Math.max(1, n)) * 100).toFixed(1);
      const remaining = Math.max(0, n - (i + 1));

      const ctx = {
        title: lec.title,
        subjectName: lec.subjectName,
        moduleName: lec.moduleName,
        lecInMod: lec.lecInMod,
        totalInMod: lec.totalInMod,
        pct,
        remaining
      };

      const book = BOOKS_AND_INTERVIEWS[(i * 7 + Math.floor(i / 20)) % BOOKS_AND_INTERVIEWS.length];
      let text = '';
      let attempt = 0;

      while (attempt < 50) {
        const rng = mulberry32(i * 977 + attempt * 131 + 29);
        const opener = STAGE_OPENERS[(i + attempt + Math.floor(rng() * STAGE_OPENERS.length)) % STAGE_OPENERS.length](ctx);
        const action = PRACTICAL_ACTIONS[(i * 3 + attempt + Math.floor(rng() * PRACTICAL_ACTIONS.length)) % PRACTICAL_ACTIONS.length](ctx);
        const closing = CLOSING_REFLECTIONS[(i * 5 + attempt) % CLOSING_REFLECTIONS.length];
        const candidate = `${opener}\n\n${book.lesson}\n\n${book.deepDive || ''}\n\n${book.extra1 || ''}\n\n${book.gateBridge || ''}\n\n${book.extra2 || ''}\n\n${action} ${book.extra3 || ''} ${closing}`;
        const h = hashText(candidate);
        const f8 = firstEightWords(candidate);
        if (!usedHashes.has(h) && recentFirst8.indexOf(f8) === -1) {
          text = candidate;
          break;
        }
        attempt++;
      }

      if (!text) {
        text = `Finishing "${lec.title}" in ${lec.subjectName} (${lec.lecInMod}/${lec.totalInMod} in ${lec.moduleName}) moves you to ${pct}% complete. ${book.lesson} Keep ${remaining} lectures ahead manageable by taking one clean block at a time.`;
      }

      usedHashes.add(hashText(text));
      recentFirst8.push(firstEightWords(text));
      if (recentFirst8.length > 16) recentFirst8.shift();

      entries.push({
        id: `lec_${lec.lectureId}`,
        index: i,
        isBonus: false,
        lectureId: lec.lectureId,
        courseId: lec.courseId,
        subjectName: lec.subjectName,
        moduleName: lec.moduleName,
        lecInMod: lec.lecInMod,
        totalInMod: lec.totalInMod,
        title: lec.title,
        concept,
        collection,
        sourceTitle: book.source,
        text,
        quoteLine: { quote: book.quote, author: book.author }
      });
    }

    const bonus = buildBonusEntries(n);
    const all = entries.concat(bonus);

    if (all.length !== n + 50 && typeof console !== 'undefined' && console.warn) {
      console.warn(`[MotivationBank] Expected ${n + 50} entries, got ${all.length}`);
    }

    cachedBank = {
      n,
      total: all.length,
      entries,
      bonus,
      all,
      byLectureId: new Map(entries.map(e => [e.lectureId, e])),
      byBonusKey: new Map(bonus.map(b => [b.bonusKey, b])),
      byIndex: all
    };
    cachedLectureCount = n;
    return cachedBank;
  }

  function getBank() {
    const courses = getCoursesList();
    if (!cachedBank || (courses.length > 0 && cachedLectureCount === 0)) {
      return buildBank();
    }
    return cachedBank;
  }

  function getEntryForLecture(lectureId) {
    const b = getBank();
    return b.byLectureId.get(String(lectureId)) || null;
  }

  function getBonusEntry(bonusKey) {
    const b = getBank();
    return b.byBonusKey.get(String(bonusKey)) || null;
  }

  return {
    CONCEPT_POOL,
    COLLECTIONS,
    BOOKS_AND_INTERVIEWS,
    getBank,
    buildBank,
    getEntryForLecture,
    getBonusEntry,
    collectOrderedLectures
  };
}));
