/**
 * motivation_bank.js - Book & Interview-Inspired n + 100 Motivation Bank
 * Auto-scales to runtime lecture count n from COURSE_DATA (excluding syllabus/PDF items).
 * Zero repeated paragraphs across all n + 100 entries.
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

  // 40 Requested Books + 16 Famous Interviews/Talks (56 total unique sources)
  const BOOKS_AND_INTERVIEWS = [
    {
      source: "Atomic Habits · James Clear",
      author: "James Clear",
      quote: "You do not rise to the level of your goals. You fall to the level of your systems.",
      core: "winners and losers share the same goal, so outcomes are decided by tiny 1% daily systems rather than one-day bursts",
      story: "British Cycling under Dave Brailsford turned a century of mediocrity into Olympic gold by hunting 1% improvements in bike seats, tires, sleep pillows, and handwashing",
      tactic: "make starting obvious on your desk and use the Two-Minute Rule whenever resistance tries to stall your session",
      bookLesson: "James Clear explains that habits run on a four-step loop: cue, craving, response, and reward, and that tiny 1% gains stay invisible until you cross what he calls the 'Plateau of Latent Potential'. Instead of relying on willpower, he teaches 'habit stacking' (attaching a new habit to an existing daily routine) and making the first two minutes ridiculously easy so starting requires almost zero friction."
    },
    {
      source: "Grit · Angela Duckworth",
      author: "Angela Duckworth",
      quote: "Enthusiasm is common. Endurance is rare.",
      core: "effort counts twice, talent times effort builds skill, and skill times effort produces real achievement",
      story: "at West Point's grueling Beast Barracks initiation, high-school ranks and SAT scores failed to predict survival while perseverance over time predicted who stayed",
      tactic: "follow the Hard Thing Rule by refusing to quit a tough subject on a random bad Tuesday",
      bookLesson: "Angela Duckworth breaks achievement down into two simple equations: Talent x Effort = Skill, and Skill x Effort = Achievement, showing that effort literally counts twice. In her research, she found that 'passion' is not an instant firework but a steady compass you build over years by sticking with one hard craft even when novelty wears off."
    },
    {
      source: "Mindset · Carol S. Dweck",
      author: "Carol S. Dweck",
      quote: "Becoming is better than being.",
      core: "treating struggle as 'not yet' rather than a fixed verdict on your intelligence keeps your brain engaged when problems get hard",
      story: "in Dweck's puzzle experiments, growth-mindset learners leaned forward into errors, talked through new strategies, and showed stronger brain engagement during correction",
      tactic: "treat every wrong numerical in your error log as diagnostic telemetry rather than a personal label",
      bookLesson: "Carol Dweck's decades of research distinguish between a fixed mindset (believing intelligence is a static score) and a growth mindset (treating your brain like a muscle that rewires through effort). She showed that simply adding the word 'yet' when you fail at a problem keeps your prefrontal cortex active and searching for better strategies instead of shutting down."
    },
    {
      source: "Deep Work · Cal Newport",
      author: "Cal Newport",
      quote: "Human beings, it seems, are at their best when immersed deeply in something challenging.",
      core: "uninterrupted concentration builds denser neural insulation around hard technical circuits while shallow tab-switching leaves attention residue",
      story: "Sophie Leroy's attention-residue research proved even a ten-second notification check leaves working memory stuck on the old tab for twenty minutes",
      tactic: "guard distraction-free 60-minute blocks and end with a clean Shutdown Ritual noting tomorrow's first problem",
      bookLesson: "Cal Newport defines deep work as distraction-free concentration that pushes your cognitive abilities to their limit, creating new value and hard-to-replicate skills. He cites Sophie Leroy's 'attention residue' discovery: every time you glance at a phone or chat tab, part of your working memory stays stuck on that interruption for up to 20 minutes, slashing your reasoning power."
    },
    {
      source: "A Mind for Numbers · Barbara Oakley",
      author: "Barbara Oakley",
      quote: "Practice makes permanent.",
      core: "mathematical fluency grows by alternating focused problem-solving with relaxed diffuse-mode breaks that let your subconscious connect patterns",
      story: "Barbara Oakley hated math until age 26, then retrained herself from remedial algebra to an engineering PhD by chunking core ideas and respecting sleep",
      tactic: "work a tough derivation until you hit a wall, then take a brief walk so diffuse mode can untangle the knot",
      bookLesson: "Engineering professor Barbara Oakley explains that the brain switches between two distinct networks: 'Focused Mode' (tight, analytical step-by-step thinking) and 'Diffuse Mode' (relaxed, big-picture background processing). When you get stuck on a tough problem, forcing Focused Mode harder creates the 'Einstellung effect' (tunnel vision), whereas stepping away for a short walk lets Diffuse Mode unlock the insight."
    },
    {
      source: "Learning How to Learn · Barbara Oakley & Terrence Sejnowski",
      author: "Barbara Oakley & Terrence Sejnowski",
      quote: "Testing yourself is worth far more than re-reading.",
      core: "neural chunks strengthen when you recall ideas from scratch instead of passively staring at highlighted notes",
      story: "neuroscience imaging shows that active recall fires and wires long-range memory networks while passive re-reading barely activates retrieval pathways",
      tactic: "close the screen after each lecture and write down the key chain of reasoning on blank paper",
      bookLesson: "Oakley and neuroscientist Terrence Sejnowski show that 'illusions of competence' happen when you stare at a solved solution or highlight a textbook, mistaking recognition for actual recall. True 'chunking' happens only when you close the book and force your brain to retrieve the steps from scratch, strengthening the neural trace every time."
    },
    {
      source: "Make It Stick · Brown, Roediger & McDaniel",
      author: "Peter C. Brown",
      quote: "Learning is deeper and more durable when it is effortful.",
      core: "desirable difficulty, struggling to retrieve and interleaving mixed topics, produces far stronger exam recall than smooth re-watching",
      story: "students who quizzed themselves once outperformed students who re-read chapters four times when tested a week later, even though re-reading felt easier",
      tactic: "space your revisions across days and mix numericals from two chapters in the same practice set",
      bookLesson: "Cognitive scientists Brown, Roediger, and McDaniel prove that when learning feels smooth and effortless (like re-reading notes), the memory fades almost immediately. By contrast, 'desirable difficulties' like spaced retrieval, self-testing before you feel ready, and interleaving different problem types force your brain to reconstruct knowledge and make it stick for months."
    },
    {
      source: "Ultralearning · Scott H. Young",
      author: "Scott H. Young",
      quote: "Directness is learning by directly doing the thing you want to become good at.",
      core: "aggressive direct practice, rapid feedback, and isolating weak bottlenecks compress years of study into months",
      story: "Scott Young completed MIT's four-year computer science curriculum in twelve months by pairing lectures with real problem sets and closed-book exams",
      tactic: "drill your single weakest micro-skill, like pointer arithmetic or state minimization, directly until it feels routine",
      bookLesson: "Scott Young identifies 'directness' and 'drilling' as the fastest engines of hard skill acquisition: instead of hiding behind passive summaries, you practice the exact skill you will be tested on. Whenever you hit a bottleneck, you isolate that single weak sub-step, drill it intensely with fast feedback, and then plug it back into the whole problem."
    },
    {
      source: "The Art of Learning · Josh Waitzkin",
      author: "Josh Waitzkin",
      quote: "The key to pursuing excellence is to embrace an organic, long-term learning process.",
      core: "making smaller circles, studying tiny fundamental positions deeply, unlocks mastery faster than memorizing giant disconnected rules",
      story: "chess prodigy and martial arts world champion Josh Waitzkin started chess by studying endgames with just three pieces on the board before ever memorizing openings",
      tactic: "test every abstract theorem on a tiny 2-node or 3-element example before scaling up",
      bookLesson: "Chess master and martial arts champion Josh Waitzkin teaches 'making smaller circles': instead of trying to memorize a hundred complex variations, you study the simplest fundamental position (like two pawns and a king) until you feel every subtle nuance. Once you own the core principle deeply, you can improvise cleanly under high-pressure conditions."
    },
    {
      source: "Peak · Anders Ericsson & Robert Pool",
      author: "Anders Ericsson",
      quote: "The right sort of practice carried out over a sufficient period of time leads to improvement.",
      core: "deliberate practice targets the exact knot just beyond comfort, pairs it with immediate feedback, and builds sharper mental representations",
      story: "at Berlin's elite music academy, top violinists isolated two-bar mistakes slowly and slept an hour more per night than peers who played pieces passively",
      tactic: "pause before the derivation's next line, attempt it yourself, and inspect where your reasoning diverged",
      bookLesson: "Psychologist Anders Ericsson spent thirty years studying world-class performers and found that 'naive practice' (repeating what you already know) leads to zero growth. Real 'deliberate practice' requires working right at the edge of your current ability, getting immediate feedback on errors, and building sharper 'mental representations' of how problems work."
    },
    {
      source: "The Only Study Guide You'll Ever Need · Jade Bowler",
      author: "Jade Bowler",
      quote: "Smart studying is about active engagement, not hours spent staring at a page.",
      core: "structured blurting, past-paper analysis, and honest self-care prevent burnout while keeping recall sharp",
      story: "Jade Bowler turned overwhelming exam syllabi into visual blurting sheets, writing everything from memory in black pen and filling gaps in red",
      tactic: "do a two-minute blurt of yesterday's subtopic in a second pen color to expose hidden blind spots",
      bookLesson: "Jade Bowler breaks down why 'blurting' and active recall beat pretty color-coded notes every time: your brain only remembers what it has to work to pull out. She also emphasizes realistic time-blocking and guilt-free rest, showing that knowing when to stop studying is what keeps multi-month exam prep sustainable."
    },
    {
      source: "How to Become a Straight-A Student · Cal Newport",
      author: "Cal Newport",
      quote: "Work accomplished equals time spent multiplied by intensity of focus.",
      core: "high-intensity focused blocks paired with morning planning outperform marathon late-night cramming with low focus",
      story: "Newport interviewed top university scorers and found they studied fewer total hours than anxious peers because they eliminated pseudo-work",
      tactic: "batch technical problem sets into fixed 50-minute high-intensity sprints with zero phone proximity",
      bookLesson: "Cal Newport interviewed top students and found they rarely pulled all-nighters; instead, they used 'pseudo-work' elimination: Work Accomplished = Time Spent x Intensity of Focus. He recommends doing technical problem sets in isolated 50-minute blocks during daylight hours and using the 'quiz-and-recall' method rather than passive re-reading."
    },
    {
      source: "How to Win at College · Cal Newport",
      author: "Cal Newport",
      quote: "Build systems that make great work your default routine.",
      core: "treating study blocks like fixed daytime appointments protects evenings for rest and keeps backlogs from piling up",
      story: "top students Newport profiled finished problem sets days early in quiet morning library slots instead of pulling panic all-nighters",
      tactic: "complete your hardest technical lecture before midday fatigue arrives whenever your schedule allows",
      bookLesson: "In this book, Newport emphasizes starting assignments and problem sets early in small, calm chunks before panic sets in, and treating every lecture as an active dialogue rather than a transcription exercise. Writing down the big question behind each topic during class cuts later revision time in half."
    },
    {
      source: "The Productivity Project · Chris Bailey",
      author: "Chris Bailey",
      quote: "Productivity is about managing your time, attention, and energy together.",
      core: "matching your hardest cognitive work to your biological peak energy hours multiplies output without adding extra clock hours",
      story: "Chris Bailey spent a year testing productivity experiments and found that guarding his prime two energy hours beat working 90-hour weeks",
      tactic: "reserve your sharpest energy window for dense proofs and save routine organizing for low-energy hours",
      bookLesson: "Chris Bailey spent a year running productivity experiments on himself and discovered that managing your time, attention, and energy together matters far more than cramming more hours into the clock. He highlights the 'Rule of 3' (picking just three meaningful wins for the day) and matching your hardest analytical work to your biological peak energy window."
    },
    {
      source: "Getting Things Done · David Allen",
      author: "David Allen",
      quote: "Your mind is for having ideas, not holding them.",
      core: "capturing open loops into a trusted external system frees working memory for deep reasoning",
      story: "David Allen showed executives that anxiety drops the instant every vague obligation is written as a concrete next physical action",
      tactic: "write down the exact next problem number to solve tomorrow so your brain stops cycling unfinished loops overnight",
      bookLesson: "David Allen's core insight is that 'your mind is for having ideas, not holding them': every unfinished task or vague worry sitting in your head steals working memory. By capturing every to-do into a trusted external system and defining the exact 'next physical action', mental overwhelm drops immediately."
    },
    {
      source: "Eat That Frog! · Brian Tracy",
      author: "Brian Tracy",
      quote: "If it is your job to eat a frog, it is best to do it first thing in the morning.",
      core: "tackling your most challenging, high-leverage topic first creates immediate momentum and silences procrastination",
      story: "Brian Tracy observed that learners who clear their hardest analytical task early coast through the rest of the day with calm confidence",
      tactic: "pick the single toughest concept on today's list and finish it before touching any easy review task",
      bookLesson: "Brian Tracy's 'frog' is your hardest, most important task of the day, the one you are most tempted to procrastinate on. Doing that single intimidating task first thing in the morning triggers a release of confidence and momentum that makes the rest of your day feel lighter."
    },
    {
      source: "The 7 Habits of Highly Effective People · Stephen R. Covey",
      author: "Stephen R. Covey",
      quote: "The key is not to prioritize what is on your schedule, but to schedule your priorities.",
      core: "living in Quadrant II, important, non-urgent deep preparation, prevents last-minute exam-week crises",
      story: "Covey's big-rocks demonstration proved that if you put sand and gravel into a jar first, the big stones never fit afterward",
      tactic: "place core syllabus lectures and PYQ analysis into your calendar before low-priority chores fill the day",
      bookLesson: "Stephen Covey introduces the Time Management Matrix and stresses living in 'Quadrant II' (Important, Not Urgent): planning, deep learning, and preventive revision before crises hit. He also teaches the 'Circle of Influence', focusing your energy purely on what you can control today rather than worrying about external noise."
    },
    {
      source: "The ONE Thing · Gary Keller & Jay Papasan",
      author: "Gary Keller",
      quote: "Extraordinary results are directly determined by how narrow you can make your focus.",
      core: "lining up dominoes sequentially, mastering one foundational concept cleanly, knocks down harder chapters automatically",
      story: "physicist Lorne Whitehead showed a single two-inch domino can topple a domino 50% larger, creating exponential chain reactions",
      tactic: "ask what single lecture or PYQ set makes everything else in this chapter easier, and finish that first",
      bookLesson: "Gary Keller asks one focusing question: 'What is the ONE thing I can do such that by doing it everything else will be easier or unnecessary?' He explains the 'domino effect', where knocking down the single right foundational domino in sequence builds unstoppable momentum across much larger targets."
    },
    {
      source: "Essentialism · Greg McKeown",
      author: "Greg McKeown",
      quote: "Less, but better.",
      core: "making a one-millimeter move in twenty directions achieves less than pushing one vital curriculum all the way through",
      story: "Greg McKeown contrasts scattered multi-resource hoarding with disciplined focus on the vital few materials that actually move mastery",
      tactic: "commit to one primary lecture series and one PYQ bank instead of fragmenting your attention across ten PDFs",
      bookLesson: "Greg McKeown contrasts the non-essentialist (who tries to do everything and makes 1 millimeter of progress in 100 directions) with the essentialist (who says no to clutter and makes deep progress in the few things that truly matter). Protecting 'buffer' time and cutting low-value distractions gives your core work room to breathe."
    },
    {
      source: "Four Thousand Weeks · Oliver Burkeman",
      author: "Oliver Burkeman",
      quote: "You cannot finish everything, so choose what matters most right now.",
      core: "accepting finite time frees you from perfectionist paralysis and lets you invest deeply in today's single study block",
      story: "Burkeman notes that trying to clear an infinite to-do list only creates anxiety, whereas choosing three realistic priorities brings peace",
      tactic: "set a realistic daily boundary you can genuinely finish today without borrowing tomorrow's sleep",
      bookLesson: "Oliver Burkeman reminds us that an average human life is only about four thousand weeks, so trying to 'clear the entire to-do list' before you feel calm is a trap. Peace and high quality come from accepting your limits, picking a small number of things that matter, and giving them your full, unhurried presence."
    },
    {
      source: "Indistractable · Nir Eyal",
      author: "Nir Eyal",
      quote: "The antidote to impulsiveness is forethought.",
      core: "most distractions begin as an internal discomfort, boredom or confusion, that you can surf for ten minutes without fleeing",
      story: "Nir Eyal shows that surfing a distraction urge for just ten minutes with a '10-minute rule' dissolves most phone-checking impulses",
      tactic: "when confusion tempts you to switch tabs, wait ten calm minutes with the problem before touching another window",
      bookLesson: "Nir Eyal reveals that distraction rarely starts with your phone; it starts with an 'internal trigger' like boredom, confusion, or self-doubt that your brain tries to escape. Using his '10-Minute Rule', when you feel the urge to check a distraction, you tell yourself you can give in after ten focused minutes, and by then the urge usually vanishes."
    },
    {
      source: "The Power of Habit · Charles Duhigg",
      author: "Charles Duhigg",
      quote: "Champions do not do extraordinary things. They do ordinary things without thinking.",
      core: "keystone habits, like a fixed study start cue and a clean desk, trigger positive cascades across sleep, focus, and confidence",
      story: "Charles Duhigg documented how Michael Phelps's coach built an automatic pre-race mental tape so calm execution became involuntary",
      tactic: "keep the exact same 60-second desk setup cue every day so your brain shifts into study mode automatically",
      bookLesson: "Charles Duhigg explains the 'Golden Rule of Habit Change': you cannot easily delete a bad habit, but you can keep the same cue and reward while swapping in a healthier routine. He also introduces 'keystone habits', single small routines like tracking daily study that naturally trigger better sleep, focus, and discipline."
    },
    {
      source: "The Compound Effect · Darren Hardy",
      author: "Darren Hardy",
      quote: "Small, smart choices plus consistency plus time equal radical difference.",
      core: "seemingly insignificant daily choices compound invisibly at first and then create an uncatchable gap after months",
      story: "Darren Hardy illustrates compounding with a penny doubled daily for 31 days, worth pennies in week one and over ten million by day 31",
      tactic: "never underestimate one honest extra lecture or five PYQs on an ordinary evening",
      bookLesson: "Darren Hardy illustrates compounding with the 'magic penny' example: a penny that doubles every day becomes over ten million dollars by day 31, even though it looks tiny in week one. Small, unremarkable daily choices look meaningless in the moment, yet over months they create an enormous gap."
    },
    {
      source: "Discipline Equals Freedom · Jocko Willink",
      author: "Jocko Willink",
      quote: "Discipline is the root of all good qualities.",
      core: "consistent daily discipline buys you freedom from exam-month panic, guilt, and last-minute cramming",
      story: "Jocko Willink emphasizes that when you don't feel motivated, starting anyway with zero negotiation is what builds real self-respect",
      tactic: "don't wait to feel inspired, sit down at your scheduled minute and execute the first step calmly",
      bookLesson: "Former Navy SEAL Jocko Willink teaches that waiting for 'motivation' is unreliable because motivation is a fleeting emotion, whereas discipline is a decision you execute regardless of mood. When you handle your hard tasks early with structure, you buy yourself real freedom and zero guilt for the rest of the day."
    },
    {
      source: "Can't Hurt Me · David Goggins",
      author: "David Goggins",
      quote: "When your mind tells you that you are done, you are only 40% done.",
      core: "callousing your mind through small voluntary discomforts expands what you can endure when chapters get tough",
      story: "David Goggins kept a 'Cookie Jar' of past hardships he survived so he could draw fuel from his own track record on brutal days",
      tactic: "remember the hardest chapters you already conquered whenever a dense new topic tries to intimidate you",
      bookLesson: "David Goggins introduces the '40% Rule': when your mind screams that you are exhausted and done, you have usually only tapped about 40% of your actual capacity. He also uses the 'Cookie Jar' method, keeping a mental list of past hard moments you survived so you can draw strength when today feels tough."
    },
    {
      source: "The Willpower Instinct · Kelly McGonigal",
      author: "Kelly McGonigal",
      quote: "Self-compassion, not self-criticism, restores willpower after a slip.",
      core: "self-criticism triggers stress and makes procrastination worse, while forgiving a missed day gets you back to the desk faster",
      story: "Stanford psychologist Kelly McGonigal found students who forgave themselves after procrastinating once studied harder on the next test than guilt-ridden peers",
      tactic: "if you miss a block, drop the guilt immediately and simply win the very next scheduled session",
      bookLesson: "Stanford psychologist Kelly McGonigal explains that willpower works like a muscle that gets fatigued by stress and sleep deprivation, and that beating yourself up after a slip actually triggers more procrastination. Self-compassion and pausing to notice 'I want' vs. 'I will' restore prefrontal control fast."
    },
    {
      source: "The War of Art · Steven Pressfield",
      author: "Steven Pressfield",
      quote: "The amateur plays for fun. The professional plays for keeps.",
      core: "Resistance grows loudest right before meaningful work, and 'turning pro' means showing up on schedule regardless of mood",
      story: "Steven Pressfield describes Resistance disguising itself as harmless chores, cleaning folders or tweaking schedules, to keep you from real work",
      tactic: "win the first five minutes at your desk without negotiating with excuses",
      bookLesson: "Steven Pressfield gives a name to that invisible wall you feel right before opening a hard chapter: 'Resistance'. He observes that Resistance is always strongest right before a real breakthrough, and the difference between an amateur and a pro is simple: the pro sits down and works even when Resistance shows up."
    },
    {
      source: "Goals! · Brian Tracy",
      author: "Brian Tracy",
      quote: "Clarity is perhaps the most important single concept in personal productivity.",
      core: "writing specific, measurable targets with clear deadlines turns vague wishes into daily executable steps",
      story: "Brian Tracy shows that breaking a multi-month exam target into weekly chapter milestones removes overwhelm and sharpens daily focus",
      tactic: "keep your next chapter target written in plain numbers right beside your study timer",
      bookLesson: "Brian Tracy emphasizes writing goals down with crystal clarity and breaking every big target into concrete daily steps and deadlines. When your brain has an exact target on paper, it stops wasting energy on indecision and starts spotting solutions automatically."
    },
    {
      source: "The Obstacle Is the Way · Ryan Holiday",
      author: "Ryan Holiday",
      quote: "What stands in the way becomes the way.",
      core: "every hard derivation or disappointing mock score is raw training material for composure and skill",
      story: "Ryan Holiday recounts how Thomas Edison saw his laboratory burn down and immediately turned to rebuilding a cleaner, better facility the next morning",
      tactic: "convert every tricky topic into a structured checklist instead of treating it as a wall",
      bookLesson: "Drawing on Stoic philosophy, Ryan Holiday teaches that every frustration or difficult problem contains the raw material for growth if you separate objective reality from emotional panic. By controlling your perception, taking steady action, and accepting what you cannot change, obstacles literally become the training ground."
    },
    {
      source: "Endure · Alex Hutchinson",
      author: "Alex Hutchinson",
      quote: "The limits we hit are often set by perception long before true capacity.",
      core: "mental fatigue is partly a pacing signal from the brain that eases when you break big efforts into calm checkpoints",
      story: "Alex Hutchinson's research on Breaking2 marathoners showed pacing precision and steady mental framing unlock endurance far past old limits",
      tactic: "measure long study days by clean 45-minute checkpoints rather than staring at a 10-hour mountain",
      bookLesson: "Science journalist Alex Hutchinson explores the 'central governor' model of endurance, showing that the brain limits effort long before the body or mind is truly out of fuel. Learning to reinterpret discomfort as normal effort rather than danger unlocks surprising reserves of stamina."
    },
    {
      source: "Man's Search for Meaning · Viktor E. Frankl",
      author: "Viktor E. Frankl",
      quote: "Between stimulus and response there is a space.",
      core: "your power lives in the calm pause between a tough day and your chosen next action",
      story: "Viktor Frankl observed that anchoring yourself to a clear personal 'why' sustains dignity and effort even in the hardest seasons",
      tactic: "keep your dream campus and personal why visible when motivation dips",
      bookLesson: "Psychiatrist Viktor Frankl wrote that between stimulus and response there is a space, and in that space lies our power to choose our attitude. When you anchor your daily effort to a clear, meaningful 'why', you can endure almost any difficult 'how'."
    },
    {
      source: "The Practicing Mind · Thomas M. Sterner",
      author: "Thomas M. Sterner",
      quote: "When you focus on the process, the desired product takes care of itself.",
      core: "patience, non-judgment, and presence inside the process eliminate frustration and accelerate real skill",
      story: "pianist and technician Thomas Sterner learned that watching the process of each rep, not judging how far away perfection is, makes hard practice calm",
      tactic: "judge today only by the honesty of your attention in this lecture, not by February's rank",
      bookLesson: "Thomas Sterner explains that impatience comes from staring at the final finished product while ignoring the present step, which turns learning into frustration. When you treat practice itself as the goal and gently return your focus to the current rep without judgment, learning becomes calm and surprisingly fast."
    },
    {
      source: "The 5 AM Club · Robin Sharma",
      author: "Robin Sharma",
      quote: "Own your morning, elevate your life.",
      core: "protecting quiet early hours before the world's noise wakes up gives your mind an uncluttered runway",
      story: "Robin Sharma's 20/20/20 framework pairs brisk movement, quiet reflection, and focused learning to build calm momentum before noon",
      tactic: "use your quietest morning hour for your single highest-focus subject",
      bookLesson: "Robin Sharma highlights the 'Victory Hour' in the quiet morning before the world wakes up and notifications start firing. Protecting that first uninterrupted hour for your highest-priority learning sets a calm, proactive tone for the rest of the day."
    },
    {
      source: "The Magic of Thinking Big · David J. Schwartz",
      author: "David J. Schwartz",
      quote: "Action cures fear.",
      core: "hesitation feeds self-doubt, whereas taking one concrete step forward shrinks intimidation immediately",
      story: "David Schwartz noticed that confident performers aren't born fearless, they cure doubt by preparing thoroughly and acting decisively",
      tactic: "replace worrying about syllabus size with solving the next three concrete problems",
      bookLesson: "David Schwartz shows that disbelief and 'excusitis' shrink your effort before you even begin, while believing a goal is achievable pushes your brain to invent practical ways to get there. Confidence isn't arrogance; it is built through action and preparation."
    },
    {
      source: "Think and Grow Rich · Napoleon Hill",
      author: "Napoleon Hill",
      quote: "Definiteness of purpose is the starting point of all achievement.",
      core: "backing a clear target with organized daily plans and persistence turns ambition into measurable reality",
      story: "Napoleon Hill studied hundreds of builders and found persistence through temporary defeat separated finishers from dreamers",
      tactic: "pair your big GATE target with a concrete daily lecture and revision quota",
      bookLesson: "Napoleon Hill stresses 'definiteness of purpose' backed by persistence: knowing exactly what you want and refusing to quit after temporary setbacks. Most people give up just one step short of turning their accumulated effort into real results."
    },
    {
      source: "The Psychology of Money · Morgan Housel",
      author: "Morgan Housel",
      quote: "Compounding does not rely on earning huge returns; it relies on never interrupting the process.",
      core: "reasonable daily habits you can sustain for years crush extreme unsustainable bursts that end in burnout",
      story: "Morgan Housel notes that Warren Buffett's true edge wasn't one lucky year, it was steady compounding across decades without blowing up",
      tactic: "choose a sustainable daily pace you can repeat for months instead of a fragile 14-hour sprint",
      bookLesson: "Morgan Housel explains that extraordinary long-term outcomes rarely come from one brilliant move; they come from 'staying in the game' long enough for compounding to work. Avoiding catastrophic burnout matters more than chasing unsustainable bursts."
    },
    {
      source: "The Success Principles · Jack Canfield",
      author: "Jack Canfield",
      quote: "Take 100% responsibility for your results.",
      core: "owning your schedule, error analysis, and environment puts every lever of improvement in your hands",
      story: "Jack Canfield's E + R = O formula (Event + Response = Outcome) reminds learners that changing your response changes the outcome",
      tactic: "audit one study bottleneck this week, noise, sleep, or skipped revision, and fix it directly",
      bookLesson: "Jack Canfield's core formula is E + R = O (Event + Response = Outcome): you cannot always control the events around you, but you always own your response. Taking 100% responsibility and breaking big aims into the 'Rule of 5' daily actions creates steady progress."
    },
    {
      source: "Peak Mind · Amishi P. Jha",
      author: "Amishi P. Jha",
      quote: "Attention is the currency of performance.",
      core: "training your attention back to the task every time it wanders builds measurable cognitive resilience under stress",
      story: "neuroscientist Amishi Jha trained high-stress teams with 12 minutes of daily attention practice and stopped stress-induced focus decay",
      tactic: "notice mind-wandering gently without annoyance and return your eyes straight to the current derivation",
      bookLesson: "Neuroscientist Amishi Jha compares attention to a 'flashlight' that naturally wanders whenever stress or fatigue hits, and shows that 12 minutes of daily focus training acts like mental push-ups to keep that beam steady. She emphasizes 'finding your anchor' and gently noticing when your mind drifts without self-criticism."
    },
    {
      source: "The Talent Code · Daniel Coyle",
      author: "Daniel Coyle",
      quote: "Deep practice is built on a paradox: struggling in targeted ways makes you smarter.",
      core: "firing circuits at the edge of your ability wraps nerve pathways in thicker myelin, speeding up recall and accuracy",
      story: "Daniel Coyle visited tiny talent hotbeds worldwide and found one common engine: intense, error-rich deep practice paired with patient coaching",
      tactic: "slow down whenever you catch yourself guessing, trace the exact step, and fire the circuit cleanly",
      bookLesson: "Daniel Coyle explains the neuroscience of 'myelin', the insulation wrapped around neural circuits every time you fire them through 'deep practice'. When you struggle at the edge of your ability, pause, and fix an error immediately, your brain wraps thicker myelin around that skill, making future recall faster and automatic."
    },
    {
      source: "How We Learn · Benedict Carey",
      author: "Benedict Carey",
      quote: "Forgetting is not the enemy of memory; it is the filter that makes retrieval stronger.",
      core: "spaced review, varied study contexts, and proper sleep consolidate technical concepts far better than single-day cramming",
      story: "Benedict Carey reviewed decades of memory labs showing that sleeping on a tough problem actively reorganizes overnight neural connections",
      tactic: "review tricky formulas across two or three spaced days and protect 7+ hours of sleep after heavy math",
      bookLesson: "Science writer Benedict Carey reveals that forgetting is actually a feature, not a bug: letting a memory fade slightly before recalling it makes the re-encoded trace much stronger. He also shows that varying your study routines and spacing sessions beats marathon cramming every time."
    },
    // 16 Famous Interviews & Talks Online
    {
      source: "Terence Tao · Interviews on Mathematical Problem Solving",
      author: "Terence Tao",
      quote: "Does it make sense? Always test theorems on the simplest nontrivial case.",
      core: "true mathematical maturity comes from checking boundary cases, questioning assumptions, and playing with small concrete examples",
      story: "Fields Medalist Terence Tao shared in interviews that he often understands hard proofs by stripping away notation until a 2x2 case reveals the mechanism",
      tactic: "whenever a theorem feels abstract, plug in n = 1, 2, 3 by hand until the pattern clicks",
      bookLesson: "Fields Medalist Terence Tao notes that solving hard math isn't about magical genius; it is about breaking a scary problem into smaller, concrete sub-cases, testing small values, and asking 'what happens if I drop one assumption?' He emphasizes building a large library of simple examples so abstract theorems feel tangible."
    },
    {
      source: "Maryam Mirzakhani · Clay Math & Stanford Interviews",
      author: "Maryam Mirzakhani",
      quote: "The beauty of mathematics only shows itself to more patient followers.",
      core: "slow, unhurried persistence with confusing problems reveals deep structure that rushed problem-solvers miss",
      story: "Fields Medalist Maryam Mirzakhani famously sketched huge diagrams on the floor for hours, saying math felt like climbing a mountain with no clear trail at first",
      tactic: "draw clean state diagrams and memory layouts instead of keeping messy algebra only in your head",
      bookLesson: "Fields Medalist Maryam Mirzakhani described mathematical discovery as 'like being lost in a jungle and trying to use all the knowledge you can gather to come up with some new tricks'. She emphasized drawing diagrams, doodling structures on paper, and staying patient when a problem takes slow, quiet thinking."
    },
    {
      source: "Grant Sanderson (3Blue1Brown) · Talks on Math Intuition",
      author: "Grant Sanderson",
      quote: "Visualizing what an equation does turns formulas from symbols into common sense.",
      core: "asking what an expression means geometrically or structurally makes math formulas effortless to reconstruct in an exam",
      story: "3Blue1Brown creator Grant Sanderson showed millions of engineers that linear algebra and calculus click fast when you picture transformations",
      tactic: "connect every matrix, probability, or graph formula to a mental picture before memorizing symbols",
      bookLesson: "Grant Sanderson teaches that formulas are just compact shorthand for visual or geometric ideas underneath. When you pause to ask 'what is this equation actually doing visually?' before plugging in numbers, tough topics click deeply and stay memorable."
    },
    {
      source: "Richard Feynman · BBC & Caltech Interviews",
      author: "Richard Feynman",
      quote: "If you cannot explain something in simple terms, you do not understand it.",
      core: "testing yourself without jargon exposes fragile understanding early and builds genuine exam confidence",
      story: "in 'The Pleasure of Finding Things Out', Feynman described keeping a notebook of things he didn't know and rebuilding derivations from scratch",
      tactic: "explain today's core concept in plain everyday language in two sentences before closing your notebook",
      bookLesson: "Nobel laureate Richard Feynman championed the 'Feynman Technique': if you cannot explain a concept in simple, everyday words without hiding behind jargon, you don't truly understand it yet. Finding the exact spot where your explanation breaks down shows you precisely what to review."
    },
    {
      source: "Donald Knuth · Stanford Interviews on Algorithm Craft",
      author: "Donald Knuth",
      quote: "Beware of bugs in the above code; I have only proved it correct, not tried it.",
      core: "patient trace-by-trace verification and deep offline focus produce rare algorithmic clarity",
      story: "Turing Award winner Donald Knuth stepped away from email in 1990 so he could give uninterrupted depth to The Art of Computer Programming",
      tactic: "hand-trace edge cases, empty input, size 1, overflow, on every algorithm you study",
      bookLesson: "Computer science pioneer Donald Knuth famously stepped away from email to protect uninterrupted thinking time, insisting that clarity comes from tracing algorithms by hand on concrete inputs. Checking boundary cases like empty inputs or size 1 catches subtle bugs before they ever hurt you."
    },
    {
      source: "Linus Torvalds · TED & Engineering Interviews",
      author: "Linus Torvalds",
      quote: "Talk is cheap. Show me the code.",
      core: "good engineering taste comes from caring about clean data structures, simple invariants, and steady incremental commits",
      story: "Linus Torvalds emphasized in interviews that Linux grew not from one grand overnight leap, but from thousands of small, clean daily improvements",
      tactic: "focus on clean fundamentals and invariants rather than memorizing fragile trick shortcuts",
      bookLesson: "Linus Torvalds emphasizes 'good taste' in engineering: designing clean data structures and simple invariants so edge cases disappear naturally instead of piling up messy patches. Great systems grow from small, reliable daily commits rather than overnight rewrites."
    },
    {
      source: "GATE CSE AIR-1 Topper Interviews · Strategy & PYQs",
      author: "GATE Toppers",
      quote: "Past-year GATE questions are the clearest blueprint of what mastery looks like.",
      core: "toppers pair conceptual lectures immediately with 20+ years of PYQs and maintain a strict mistake notebook",
      story: "across dozens of AIR-1 interviews, rankers consistently credited multiple honest revision passes and error-log reviews over studying extra books",
      tactic: "solve at least five related GATE PYQs right after finishing each chapter module",
      bookLesson: "Across AIR-1 interviews, toppers consistently share that watching lectures is only 30% of the job; the real rank is built by solving 20+ years of GATE PYQs and keeping a dedicated mistake notebook. Reviewing why an option was a trap turns every past error into guaranteed exam marks."
    },
    {
      source: "Ranker Interviews · Time Management & Revision",
      author: "Top Rankers",
      quote: "Revision turns syllabus coverage into exam-hall speed.",
      core: "protecting a weekly revision slot prevents early subjects from fading while you learn new subjects",
      story: "top scorers in competitive engineering exams schedule 20% of every week solely for spaced recall and short-notes refinement",
      tactic: "keep a crisp one-page formula & trap-case sheet per chapter for rapid weekend recall",
      bookLesson: "Top GATE rankers protect a dedicated weekly revision slot (about 20% of their week) so early subjects never go cold while new ones are added. Keeping crisp one-page formula and trap-case sheets turns overwhelming syllabus volume into fast, calm recall."
    },
    {
      source: "Steve Jobs · Stanford Commencement & Interviews",
      author: "Steve Jobs",
      quote: "You cannot connect the dots looking forward; you can only connect them looking backwards.",
      core: "foundational topics you study today interlock months later across compilers, OS, architecture, and algorithms",
      story: "Steve Jobs audited calligraphy with zero immediate payoff, only to discover ten years later it shaped Macintosh typography",
      tactic: "trust every clean foundational lecture, Computer Science subjects reinforce each other deeply",
      bookLesson: "Steve Jobs shared how auditing a seemingly unrelated calligraphy class later shaped the typography of the first Macintosh, reminding us that 'you can only connect the dots looking backwards'. Trusting foundational learning pays off in unexpected ways later."
    },
    {
      source: "Satya Nadella · Interviews on Learn-It-All Mindset",
      author: "Satya Nadella",
      quote: "The learn-it-all does better than the know-it-all.",
      core: "staying humble enough to fix weak basics beats pretending you already know a topic",
      story: "Satya Nadella transformed engineering culture by rewarding curiosity, honest feedback, and continuous learning over ego",
      tactic: "revisit any shaky prerequisite calmly instead of rushing past it out of pride",
      bookLesson: "Satya Nadella popularized the shift from a 'know-it-all' culture (protecting ego) to a 'learn-it-all' culture (staying curious and fixing weak spots early). Being humble enough to revisit a shaky basic today saves you from major stumbling blocks later."
    },
    {
      source: "Sundar Pichai · Interviews on Calm Under Stakes",
      author: "Sundar Pichai",
      quote: "Keep your head calm and focus on solving the problem cleanly.",
      core: "steady composure under pressure keeps working memory clear when others panic",
      story: "in interviews, Sundar Pichai credited calm, methodical preparation for helping him navigate high-stakes technical milestones without noise",
      tactic: "practice timed questions with calm breathing so exam pressure feels familiar rather than alarming",
      bookLesson: "Sundar Pichai often highlights that staying calm and methodical under high stakes keeps your thinking clear when noise around you spikes. Steady preparation and practicing under realistic conditions make big exam moments feel familiar rather than scary."
    },
    {
      source: "Kobe Bryant · Mamba Mentality Interviews",
      author: "Kobe Bryant",
      quote: "Rest at the end, not in the middle.",
      core: "loving the boring daily fundamentals, footwork, repetition, film study, separates consistent winners from bursts",
      story: "Kobe Bryant showed up hours before team practice solely to drill basic footwork until high-pressure execution felt automatic",
      tactic: "respect the unglamorous basic drills today; they buy calm execution on exam day",
      bookLesson: "Kobe Bryant's 'Mamba Mentality' wasn't about flashy highlights; it was an obsession with boring fundamentals, footwork, and studying film to fix tiny flaws before anyone else woke up. Respecting unglamorous daily reps is what makes high-pressure execution automatic."
    },
    {
      source: "Eliud Kipchoge · Interviews on Pacing & Discipline",
      author: "Eliud Kipchoge",
      quote: "Only the disciplined ones in life are free.",
      core: "steady, unhurried pacing across months beats erratic sprinting and keeps joy in the journey",
      story: "Olympic marathoner Eliud Kipchoge logged every training kilometer in handwritten notebooks for twenty years with serene consistency",
      tactic: "track your daily effort honestly in your log and celebrate steady pacing",
      bookLesson: "Marathon legend Eliud Kipchoge logged every single training run in handwritten notebooks for twenty years, believing that 'only the disciplined ones in life are free'. Steady, sustainable pacing over months beats erratic sprinting every single time."
    },
    {
      source: "Barbara Oakley · Talks on Focused vs Diffuse Mode",
      author: "Barbara Oakley",
      quote: "Your brain works on hard problems quietly even while you rest.",
      core: "alternating deep focus with genuine rest lets your brain consolidate tough concepts overnight",
      story: "Oakley's global talks showed millions of learners that cramming without sleep erases the very neural links you worked to build",
      tactic: "wrap up intense study cleanly at night so sleep cements today's derivations",
      bookLesson: "In her global talks, Barbara Oakley explains that cramming without sleep prevents your brain from clearing metabolic toxins and locking in new synaptic links. Alternating intense focus with real rest lets your brain quietly solve hard concepts overnight."
    },
    {
      source: "Cal Newport · Podcast Talks on Time-Blocking",
      author: "Cal Newport",
      quote: "A forty-hour time-blocked week produces more than sixty unscheduled hours.",
      core: "giving every hour a clear assignment eliminates decision fatigue and doubles deep output",
      story: "Newport's time-block planner method helps engineers finish demanding work in calm daytime blocks without late-night panic",
      tactic: "assign tomorrow's top two study blocks a concrete start time before you finish today",
      bookLesson: "Cal Newport's time-blocking method assigns every study hour a specific job in advance, eliminating the mental friction of 'what should I do next?'. A calm, planned 40-hour week routinely outperforms 60 hours of reactive, unfocused studying."
    },
    {
      source: "Naval Ravikant · Interviews on Compounding Knowledge",
      author: "Naval Ravikant",
      quote: "All returns in life come from compound interest.",
      core: "first-principles knowledge in algorithms, systems, and math pays compounding returns across your entire career",
      story: "Naval Ravikant notes that true foundations never expire, while surface shortcuts force you to start over every few years",
      tactic: "study for deep first-principles ownership, not just tonight's checkbox",
      bookLesson: "Naval Ravikant emphasizes 'foundational knowledge' over trendy shortcuts: deeply understanding math, logic, and systems compounds across your entire career and never expires. When your fundamentals are solid, learning any new layer on top becomes effortless."
    }
  ];

  // 20+ warm, book-first framing templates that explain the book's actual lesson then relate it to GATE
  const BOOK_FRAMES = [
    (b, ctx) => `From ${b.source}: ${b.bookLesson} ==Relating this to ${ctx.subjectName}: your slow, careful work on "${ctx.title}" today saves you hours during GATE revision later.==`,
    (b, ctx) => `In ${b.source}, ${b.bookLesson} When you bring that exact idea into ${ctx.moduleName}, "${ctx.title}" stops being just a video and becomes real problem-solving skill.`,
    (b, ctx) => `Here is the core idea from ${b.source}: ${b.bookLesson} ==In your GATE prep for ${ctx.moduleName}, this is how tough 2-mark questions stop feeling like guesswork.==`,
    (b, ctx) => `${b.source} teaches something super practical: ${b.bookLesson} Carrying that mindset through lecture ${ctx.lecInMod} of ${ctx.totalInMod} in ${ctx.moduleName} keeps your ${ctx.subjectName} base solid.`,
    (b, ctx) => `Take a page out of ${b.source}: ${b.bookLesson} ==Every honest session in ${ctx.subjectName} proves you are building real GATE skill, not just ticking boxes.==`,
    (b, ctx) => `${b.source} puts it in plain words: ${b.bookLesson} That is why taking your time with "${ctx.title}" beats rushing at 2x speed and forgetting everything next week.`,
    (b, ctx) => `If a mentor handed you ${b.source} while you study ${ctx.moduleName}, here is what they would point to: ${b.bookLesson} Keep that steady standard across your remaining ${ctx.remaining} lectures.`,
    (b, ctx) => `At ${ctx.pct}% of the GATE syllabus, ${b.source} fits right in: ${b.bookLesson} ==You don't need magic talent for ${ctx.subjectName}, just a daily system you can actually stick to.==`,
    (b, ctx) => `Keep this lesson from ${b.source} in mind while "${ctx.title}" settles in: ${b.bookLesson} Practicing ${ctx.concept} here turns ordinary desk hours into calm exam-hall confidence.`,
    (b, ctx) => `A big takeaway from ${b.source}: ${b.bookLesson} Whenever ${ctx.moduleName} feels confusing at first, pause, breathe, and build up one small step at a time.`,
    (b, ctx) => `${b.author}'s framework in ${b.source} cuts straight through study noise: ${b.bookLesson} ==That exact shift is what separates memorizing formulas from actually understanding ${ctx.subjectName}.==`,
    (b, ctx) => `In ${ctx.subjectName}, things click much faster when you apply ${b.source}: ${b.bookLesson} You just reinforced that habit on lecture ${ctx.lecInMod} of ${ctx.totalInMod}.`,
    (b, ctx) => `Look at what ${b.source} actually says about growth: ${b.bookLesson} Bringing that patience to "${ctx.title}" takes the pressure off and helps you master ${ctx.moduleName} cleanly.`,
    (b, ctx) => `Most toppers eventually live by what ${b.source} teaches: ${b.bookLesson} ==At ${ctx.pct}% done, your ${ctx.concept} is quietly stacking up in your favor for February.==`,
    (b, ctx) => `${b.source} has a timely reminder for ${ctx.moduleName}: ${b.bookLesson} Trust ${ctx.concept} today instead of panicking about how many GATE chapters are left.`,
    (b, ctx) => `Why does ${b.source} apply so well to GATE CSE? Because: ${b.bookLesson} Finishing "${ctx.title}" is another solid brick in your ${ctx.subjectName} preparation.`,
    (b, ctx) => `Pairing ${ctx.concept} with ${b.source} gives you a clear edge: ${b.bookLesson} ==Use that calmly across the next ${ctx.remaining} lectures and watch your mock scores climb.==`,
    (b, ctx) => `In ${b.source}, the secret behind lasting performance is clear: ${b.bookLesson} That exact habit turns ${ctx.moduleName} into reliable marks when it counts.`,
    (b, ctx) => `Hold onto this insight from ${b.source} as you wrap up "${ctx.title}": ${b.bookLesson} One calm, focused hour in ${ctx.subjectName} always beats a stressed all-nighter.`,
    (b, ctx) => `Here is what ${b.author} explains in ${b.source}: ${b.bookLesson} Applying it inside ${ctx.moduleName} makes sure what you learned today stays sharp months from now.`
  ];

  const STORY_FRAMES = [
    (b, ctx, tail) => `Think about this real example from ${b.source}: ${b.story}. ${tail}`,
    (b, ctx, tail) => `A great story from ${b.source} makes this super clear: ${b.story}. ${tail}`,
    (b, ctx, tail) => `Look at what ${b.author} shared in ${b.source}: ${b.story}. ${tail}`,
    (b, ctx, tail) => `Real research and examples in ${b.source} back this up: ${b.story}. ${tail}`,
    (b, ctx, tail) => `Here is real-world proof from ${b.source}: ${b.story}. ${tail}`,
    (b, ctx, tail) => `In ${b.source}, you can see how patience works in real life: ${b.story}. ${tail}`,
    (b, ctx, tail) => `That same pattern shows up in ${b.source}, where ${b.story}. ${tail}`,
    (b, ctx, tail) => `Whenever ${ctx.moduleName} tests your patience, remember ${b.source}: ${b.story}. ${tail}`
  ];

  const STORY_TAILS = [
    (ctx) => `In ${ctx.subjectName}, those same patient reps turn scary derivations into steps you can do in your sleep.`,
    (ctx) => `Your ${ctx.lecInMod}th lecture in ${ctx.moduleName} is part of that exact same steady curve.`,
    (ctx) => `==That is why honest work on "${ctx.title}" pays off long after tonight.==`,
    (ctx) => `Keep trusting ${ctx.concept}, because breakthroughs usually arrive on ordinary days when you almost feel like skipping.`,
    (ctx) => `With ${ctx.pct}% of the syllabus behind you, your own log already proves you can go the distance.`,
    (ctx) => `Top rankers are made in quiet sessions like this one, months before results ever come out.`,
    (ctx) => `Every edge case you check cleanly today becomes an easy 2-mark gain in February.`,
    (ctx) => `Be patient with the middle of ${ctx.moduleName}. ==Clarity always rewards the person who stays a little longer.==`,
    (ctx) => `Treat your notebook like a personal lab log, and watch your accuracy climb week by week.`,
    (ctx) => `Small, focused sessions like this add up much faster than you can tell in a single evening.`
  ];

  const MATH_AND_TOPPER_LEADS = [
    "Ask top GATE rankers how they got comfortable with tough numericals, and they usually say the same thing:",
    "When seniors explain how they handled a huge syllabus without burning out, they point to this:",
    "Problem solvers who stay calm in the exam hall follow a very simple rule:",
    "If you ever wonder how toppers make hard math and CS topics feel natural, here is their secret:",
    "Speed in GATE doesn't come from rushing; as top scorers often share in interviews:",
    "What actually separates silly negative marks from clean 2-mark answers is straightforward:",
    "Students who balanced college or a job alongside a top GATE rank consistently did this:",
    "Look closely at how high scorers plan their week without feeling overwhelmed:",
    "Strong problem solvers treat Engineering Maths, Aptitude, and core CS the same way:",
    "Good time management is less about studying 14 hours a day and more about this:",
    "Across dozens of topper interviews on staying consistent for months, one habit stands out:",
    "When you feel stuck on a concept or slow on PYQs, remember what experienced rankers do:"
  ];

  const MATH_AND_TOPPER_CORES = [
    "they don't move past a tough derivation until they can write the key step on blank paper without peeking",
    "they keep a tiny mistake notebook so every silly sign error or corner case gets caught once and never repeated",
    "they spend 80% of their time solving PYQs and 20% refining short notes instead of reading endless textbooks",
    "they save their freshest morning or quiet hours for heavy logic and math instead of easy tasks",
    "they test every abstract rule on tiny examples like n = 2 or an empty list until it feels like common sense",
    "they keep a fixed weekend slot to revise old subjects so earlier chapters don't fade while learning new ones",
    "they judge a day by focused, phone-free study blocks rather than how many hours they sat at the desk",
    "they break big scary targets into small daily wins that they can still finish even on a tired evening",
    "they slow down during practice to fix off-by-one and boundary errors, which creates natural speed later",
    "they connect ideas across subjects, like seeing how discrete math helps algorithms or how OS ties to COA"
  ];

  const MATH_AND_TOPPER_CLOSERS = [
    (ctx) => `==Using that habit in ${ctx.moduleName} makes ${ctx.subjectName} click much faster.==`,
    (ctx) => `With ${ctx.remaining} lectures ahead, smart habits like that protect both your marks and your energy.`,
    (ctx) => `Trying it right after "${ctx.title}" locks the idea in way better than re-watching the video.`,
    (ctx) => `That is how steady ${ctx.concept} turns ${ctx.pct}% progress into real exam-day confidence.`,
    (ctx) => `Keep your daily target realistic, your rough work neat, and your focus on just the next step.`,
    (ctx) => `Every time you test a boundary case by hand, you build the exact calm that toppers rely on.`
  ];

  const BOOK_DEEP_ELABS = [
    (b, ctx) => `Sometimes you might watch a whole lecture in ${ctx.subjectName} and still feel blank when you open a PYQ. That is completely normal! ==It doesn't mean you are weak at ${ctx.moduleName}; it just means your brain needs you to pause and test one small example by hand.== Using ${b.author}'s approach turns that stuck feeling into real understanding.`,
    (b, ctx) => `There will be days when "${ctx.title}" feels easy and days when a single concept takes an hour to click. When it feels slow, don't panic or switch teachers. Trust ${ctx.concept} and stay with the problem for ten more minutes, because that exact struggle is where real GATE intuition is built.`,
    (b, ctx) => `In the middle months of prep, it is very common to feel like you are forgetting earlier chapters while learning ${ctx.moduleName}. ==The fix from ${b.source} is simple: don't aim for 100% memory on day one, just do a quick 10-minute recall each weekend.== Clear notes and honest self-checks beat panic every time.`,
    (b, ctx) => `In subjects like ${ctx.subjectName}, memorizing a formula without knowing why it works backfires when GATE twists one condition in a 2-mark question. Practicing ${ctx.concept} with ${b.source} helps you check small test cases first, so even a tricky question feels solvable.`,
    (b, ctx) => `Notice how ${b.author}'s idea protects you from burnout. Many students study 12 hours for three days and then crash for a week. ==Building a calm, repeatable rhythm around ${ctx.moduleName} lets you finish ${ctx.remaining} remaining lectures without hating the process.==`,
    (b, ctx) => `Sometimes you'll feel like everyone else is ahead of you while you are still working through "${ctx.title}". Take a deep breath and ignore that noise. Real mastery happens quietly at your own desk when you refuse to skip the confusing part of a topic.`,
    (b, ctx) => `Every focused block you protect for ${ctx.concept} puts you miles ahead of people who just passively watch videos at 2x speed. ${b.source} reminds us that big results come from boring, honest habits done when nobody is watching. Keep honoring the basics in ${ctx.moduleName}.`,
    (b, ctx) => `At ${ctx.pct}% of the syllabus, your biggest advantage is not rushing to finish first; it is actually understanding what you watch. ==Pairing ${b.author}'s mindset with ${ctx.subjectName} ensures you are wiring real problem-solving skills that hold up under exam pressure.==`,
    (b, ctx) => `Think of ${ctx.moduleName} like the foundation of a house. When you give "${ctx.title}" proper attention and apply ${ctx.concept}, later chapters in CS stop feeling scary because your basics actually hold weight. That is the quiet compounding ${b.source} talks about.`,
    (b, ctx) => `On tired evenings when you think one lecture won't make a difference, remember how ${b.source} looks at long journeys. One solved example, one caught mistake, and one short recall note today stack up quietly over months into a rock-solid rank.`,
    (b, ctx) => `There is a big difference between feeling busy and actually learning. Inside ${ctx.moduleName}, ${ctx.concept} asks you to pause when a step feels blurry instead of just nodding along. ==That tiny 30-second pause to ask "why?" is where real learning happens.==`,
    (b, ctx) => `Strong engineers share a simple respect for basics. Instead of hunting for fancy shortcuts across ${ctx.subjectName}, they use ideas like ${b.source} to make core concepts second nature. Finishing lecture ${ctx.lecInMod} of ${ctx.totalInMod} with that attitude is real progress.`
  ];

  const STORY_REFLECTIONS = [
    (ctx) => `Notice there was zero drama in that breakthrough: just steady attention, catching mistakes honestly, and not giving up early. Bring that calm to ${ctx.moduleName} today.`,
    (ctx) => `Here is how to use that at your desk: stop judging your whole GATE prep by one tough evening, and just make this ${ctx.subjectName} session clean and honest.`,
    (ctx) => `Months from now, you'll look back and realize that ordinary days spent working through "${ctx.title}" were the exact days that built your rank.`,
    (ctx) => `Real confidence isn't loud. ==It is simply knowing you tested yourself on hard questions and didn't look away when things got tricky.==`,
    (ctx) => `Stay curious during ${ctx.moduleName}. People who genuinely want to see how things work under the hood always outlast people who only chase checkboxes.`,
    (ctx) => `Every clean repetition makes your recall a little sharper, so when revision month arrives, everything comes back twice as fast.`,
    (ctx) => `Even when you feel like you didn't learn much in one day, your skill is quietly growing across all ${ctx.remaining} lectures ahead.`,
    (ctx) => `Keep your plan simple, your mistake log honest, and your sleep protected. That combination never fails over a long exam journey.`,
    (ctx) => `==Small, honest sessions like this one stop exam-month panic before it ever starts.==`,
    (ctx) => `You don't need perfect, high-energy days to crack GATE. You just need to keep showing up cleanly on normal ones.`
  ];

  const MATH_SECOND_LAYERS = [
    (ctx) => `In a timed 3-hour exam, your brain gets tired fast. When core ${ctx.subjectName} patterns are practiced well, your mind stays fresh enough to spot sneaky twists without rushing.`,
    (ctx) => `==A quick 10-second sanity check with boundary values or a small input during practice saves you from painful negative marks later.==`,
    (ctx) => `Short, regular review beats last-minute cramming because your brain locks memories in while you sleep. Give ${ctx.moduleName} a 2-minute recall tomorrow morning and it will stick twice as well.`,
    (ctx) => `Top scorers aren't human calculators; they just keep their rough work tidy, name variables clearly, and avoid silly assumptions.`,
    (ctx) => `Solving 3 to 5 GATE PYQs right after a ${ctx.subjectName} topic trains your understanding and shows you exactly how questions get framed.`,
    (ctx) => `Respect your own energy: tackle hard concepts when your mind is fresh, log mistakes without beating yourself up, and stop before fatigue ruins your focus.`,
    (ctx) => `When you know how to derive a key formula from scratch instead of mugging it up, even a brand-new question on exam day becomes solvable.`,
    (ctx) => `==Realistic daily targets keep your motivation alive for months, while crazy unsustainable goals usually burn you out by week three.==`
  ];

  const PERSPECTIVE_PARAS = [
    (b, ctx) => `Zooming out for a second: at ${ctx.pct}% completion, you are building way more than marks for one exam morning. Every tough concept you master in ${ctx.subjectName} upgrades how you think as an engineer for life.`,
    (b, ctx) => `==The syllabus only feels overwhelming when you try to carry all ${ctx.remaining} remaining lectures in your head at once.== Carry only today's block after "${ctx.title}", and the whole path stays doable.`,
    (b, ctx) => `Remember why you started tracking your prep: to prove to yourself that patient, structured effort can beat a huge goal. Every ticked lecture in ${ctx.moduleName} is proof that you keep your word.`,
    (b, ctx) => `Never underestimate how good it feels to finish a session cleanly. Combining ${b.source} with your daily tracker replaces vague anxiety with real, visible progress.`,
    (b, ctx) => `As you finish this ${ctx.subjectName} block, give yourself credit for the quiet effort behind that tick. Nobody sees you sitting alone tracing examples in ${ctx.moduleName}, yet those quiet hours are what create top ranks.`,
    (b, ctx) => `==Whether today felt super smooth or a bit tough, finishing "${ctx.title}" moved you forward== and brought your target one real step closer.`
  ];

  const STAGE_OPENERS = [
    (ctx) => `Nice work! Checking off "${ctx.title}" puts you at ${ctx.lecInMod} of ${ctx.totalInMod} in ${ctx.moduleName} (${ctx.subjectName}), lifting your overall syllabus to ${ctx.pct}%.`,
    (ctx) => `With "${ctx.title}" done, ${ctx.moduleName} is ${ctx.lecInMod}/${ctx.totalInMod} complete, with ${ctx.remaining} lectures left across the syllabus.`,
    (ctx) => `You just locked in "${ctx.title}" in ${ctx.subjectName}, moving cleanly through ${ctx.moduleName} to ${ctx.pct}% total coverage.`,
    (ctx) => `Finishing "${ctx.title}" marks lecture ${ctx.lecInMod} of ${ctx.totalInMod} in ${ctx.moduleName}, showing steady progress in ${ctx.subjectName} even on ordinary days.`,
    (ctx) => `Another solid step in ${ctx.subjectName}: "${ctx.title}" is complete, leaving ${ctx.remaining} lectures ahead on your GATE roadmap.`,
    (ctx) => `You gave "${ctx.title}" real focus today, advancing ${ctx.moduleName} (${ctx.lecInMod} of ${ctx.totalInMod}) and pushing your syllabus to ${ctx.pct}%.`,
    (ctx) => `Lecture ${ctx.lecInMod} of ${ctx.totalInMod} in ${ctx.moduleName} is wrapped up! "${ctx.title}" moves ${ctx.subjectName} forward and puts you at ${ctx.pct}% overall.`,
    (ctx) => `One more clean tick in ${ctx.subjectName}: "${ctx.title}" is done, bringing your overall progress to ${ctx.pct}% with ${ctx.remaining} to go.`
  ];

  const PRACTICAL_ACTIONS = [
    (ctx, b) => `Before closing your notebook for ${ctx.moduleName}, ==${b.tactic}==, and write two quick lines summarizing "${ctx.title}" in your own words.`,
    (ctx, b) => `Take one minute to star any tricky edge case from "${ctx.title}". As ${b.source} suggests, ==${b.tactic}==.`,
    (ctx, b) => `Let this ${ctx.subjectName} session settle with some water and a short stretch, then ==${b.tactic}== when you start your next block.`,
    (ctx, b) => `Tomorrow, pair "${ctx.title}" with 3 GATE PYQs from ${ctx.moduleName}, and remember: ==${b.tactic}==.`,
    (ctx, b) => `Leave a one-line note on your ${ctx.subjectName} page so tomorrow starts in five seconds, and ==${b.tactic}==.`,
    (ctx, b) => `Keep the rhythm you just set in ${ctx.moduleName}: ==${b.tactic}==, and watch how smoothly the next ${ctx.remaining} lectures go.`,
    (ctx, b) => `Test one tiny example from "${ctx.title}" (like n = 2 or a base case) without looking at your notes, and ==${b.tactic}==.`,
    (ctx, b) => `If something in ${ctx.moduleName} felt slightly blurry, mark just that one spot with a question mark and ==${b.tactic}==.`,
    (ctx, b) => `Close the video tab, grab a blank rough sheet, and write the main formula or rule from "${ctx.title}" from memory. ==${b.tactic}==.`,
    (ctx, b) => `Add any silly mistake you caught during ${ctx.moduleName} to your error notebook, then ==${b.tactic}==.`,
    (ctx, b) => `Before moving to lecture ${Math.min(ctx.totalInMod, ctx.lecInMod + 1)} of ${ctx.totalInMod}, ==${b.tactic}== so today's idea doesn't fade.`,
    (ctx, b) => `Try explaining the core idea of "${ctx.title}" out loud in 30 seconds as if teaching a friend, then ==${b.tactic}==.`,
    (ctx, b) => `When you revise ${ctx.subjectName} this weekend, spend 5 minutes on ${ctx.moduleName} first and ==${b.tactic}==.`,
    (ctx, b) => `Don't jump straight to another heavy task. Take a 3-minute breather, and next time you open ${ctx.moduleName}, ==${b.tactic}==.`,
    (ctx, b) => `Spot one trap condition from "${ctx.title}" that could cost 2 marks in GATE, write it in the margin, and ==${b.tactic}==.`,
    (ctx, b) => `Use ${b.author}'s advice right away on ${ctx.moduleName}: ==${b.tactic}==, and trust the ${ctx.pct}% progress you have already built.`
  ];

  const CLOSING_REFLECTIONS = [
    "Take a slow breath, feel good about the honest work you put in, and carry this calm pace into your next session.",
    "Close this card with quiet confidence: you didn't wait for a perfect mood, you showed up and moved forward.",
    "Rest your eyes for a few minutes, drink some water, and trust that days like today are quietly building a great result.",
    "Small promises kept when nobody is watching build real confidence on exam day. Well done winning this block.",
    "Keep your notes clean, your pace sustainable, and your curiosity alive. You are right on track.",
    "Real momentum is quiet: one honest lecture, one quick revision, and a rested mind ready for tomorrow.",
    "You honored your goal today without chasing distractions. Protect your energy and keep stacking calm wins.",
    "Consistency is just deciding that today's small promise matters. Great job finishing this block cleanly.",
    "Even if today felt a little slow, you still showed up and finished. Those are the days that build real grit.",
    "Step away from the screen for a couple of minutes. Your brain keeps organizing what you just learned while you rest.",
    "No need to stress about the whole syllabus tonight. You handled today's piece, and that is enough.",
    "Every time you finish a block instead of procrastinating, studying gets a tiny bit easier tomorrow.",
    "Be proud of the focus you protected today. Steady effort beats last-minute panic every single time.",
    "Your future self in February is going to thank you for not skipping this session today.",
    "Keep it simple: understand the concept, solve a few PYQs, get good sleep, and repeat tomorrow.",
    "One more brick laid cleanly in your GATE foundation. Take a breather and enjoy the progress."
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
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      if (pool[0] === lastConcept && pool.length > 1) {
        const tmp = pool[0]; pool[0] = pool[1]; pool[1] = tmp;
      }
      for (let i = 0; i < pool.length && out.length < count; i++) {
        out.push(pool[i]);
        lastConcept = pool[i];
      }
    }
    return out;
  }

  function pickUniqueParagraph(usedParagraphs, buildFn, seedBase) {
    for (let k = 0; k < 60; k++) {
      const p = String(buildFn(k, mulberry32(seedBase + k * 7919)) || '').trim();
      if (!p) continue;
      const h = hashText(p);
      if (!usedParagraphs.has(h)) {
        usedParagraphs.add(h);
        return p;
      }
    }
    const fallback = String(buildFn(999, mulberry32(seedBase + 99991)) || '').trim();
    usedParagraphs.add(hashText(fallback));
    return fallback;
  }

  function composeUniqueEntryParagraphs(ctx, b, seed, usedParagraphs) {
    const p1 = pickUniqueParagraph(usedParagraphs, (k, rng) => {
      const fn = STAGE_OPENERS[(ctx.idx + k + Math.floor(rng() * STAGE_OPENERS.length)) % STAGE_OPENERS.length];
      return fn(ctx);
    }, seed + 11);

    const p2 = pickUniqueParagraph(usedParagraphs, (k, rng) => {
      const fn = BOOK_FRAMES[(ctx.idx + k * 3 + Math.floor(rng() * BOOK_FRAMES.length)) % BOOK_FRAMES.length];
      const elab = BOOK_DEEP_ELABS[(ctx.idx * 5 + k * 7 + Math.floor(rng() * BOOK_DEEP_ELABS.length)) % BOOK_DEEP_ELABS.length];
      return `${fn(b, ctx)} ${elab(b, ctx)}`;
    }, seed + 23);

    const p3 = pickUniqueParagraph(usedParagraphs, (k, rng) => {
      const sf = STORY_FRAMES[(ctx.idx + k * 5 + Math.floor(rng() * STORY_FRAMES.length)) % STORY_FRAMES.length];
      const st = STORY_TAILS[(ctx.idx + k * 7 + Math.floor(rng() * STORY_TAILS.length)) % STORY_TAILS.length];
      const sr = STORY_REFLECTIONS[(ctx.idx * 3 + k * 11 + Math.floor(rng() * STORY_REFLECTIONS.length)) % STORY_REFLECTIONS.length];
      return `${sf(b, ctx, st(ctx))} ${sr(ctx)}`;
    }, seed + 37);

    const p4 = pickUniqueParagraph(usedParagraphs, (k, rng) => {
      const lead = MATH_AND_TOPPER_LEADS[(ctx.idx + k + Math.floor(rng() * MATH_AND_TOPPER_LEADS.length)) % MATH_AND_TOPPER_LEADS.length];
      const core = MATH_AND_TOPPER_CORES[(ctx.idx * 3 + k * 5 + Math.floor(rng() * MATH_AND_TOPPER_CORES.length)) % MATH_AND_TOPPER_CORES.length];
      const layer = MATH_SECOND_LAYERS[(ctx.idx * 5 + k * 9 + Math.floor(rng() * MATH_SECOND_LAYERS.length)) % MATH_SECOND_LAYERS.length];
      const closer = MATH_AND_TOPPER_CLOSERS[(ctx.idx * 7 + k * 11 + Math.floor(rng() * MATH_AND_TOPPER_CLOSERS.length)) % MATH_AND_TOPPER_CLOSERS.length];
      return `${lead} ${core}. ${layer(ctx)} ${closer(ctx)}`;
    }, seed + 53);

    const p5 = pickUniqueParagraph(usedParagraphs, (k, rng) => {
      const persp = PERSPECTIVE_PARAS[(ctx.idx * 7 + k * 3 + Math.floor(rng() * PERSPECTIVE_PARAS.length)) % PERSPECTIVE_PARAS.length];
      return persp(b, ctx);
    }, seed + 61);

    const p6 = pickUniqueParagraph(usedParagraphs, (k, rng) => {
      const act = PRACTICAL_ACTIONS[(ctx.idx + k * 3 + Math.floor(rng() * PRACTICAL_ACTIONS.length)) % PRACTICAL_ACTIONS.length](ctx, b);
      const ref = CLOSING_REFLECTIONS[(ctx.idx * 5 + k * 7 + Math.floor(rng() * CLOSING_REFLECTIONS.length)) % CLOSING_REFLECTIONS.length];
      return `${act} ${ref}`;
    }, seed + 71);

    return `${p1}\n\n${p2}\n\n${p3}\n\n${p4}\n\n${p5}\n\n${p6}`;
  }

  function buildBonusEntries(n, usedParagraphs) {
    const specs = [
      { key: 'first_ever', title: 'First Lecture Complete', concept: 'courage to start', collection: 'Effort & Grit', bookIdx: 0, text: 'You checked off your very first lecture, the single hardest step of any marathon is moving from zero to one. Every big rank begins with one ordinary evening where you chose to start.' },
      { key: 'first_today', title: 'First Win of the Day', concept: 'daily rhythm', collection: 'Consistency', bookIdx: 15, text: 'Your first lecture of the day is in the bag! Breaking morning inertia early lowers friction for everything else you tackle today.' },
      { key: 'day_2', title: 'Two in a Day', concept: 'momentum', collection: 'Consistency', bookIdx: 21, text: 'Two lectures completed in one day! Stacking a second block turns intention into real daily momentum.' },
      { key: 'day_3', title: 'Three in a Day', concept: 'deep work', collection: 'Deep Focus', bookIdx: 3, text: 'Three lectures finished in a single day, you protected real uninterrupted hours and let your focus compound.' },
      { key: 'day_4', title: 'Four in a Day', concept: 'steady cadence', collection: 'Deep Focus', bookIdx: 11, text: 'Four lectures in one day! You balanced intensity and pacing cleanly without rushing through the concepts.' },
      { key: 'day_5', title: 'Five in a Day', concept: 'mental stamina', collection: 'Effort & Grit', bookIdx: 1, text: 'Five lectures completed today! That kind of sustained mental stamina comes from steady daily conditioning.' },
      { key: 'day_6', title: 'Six in a Day', concept: 'systems thinking', collection: 'Consistency', bookIdx: 13, text: 'Six lectures in a single day! Your energy management and focus blocks are firing on all cylinders.' },
      { key: 'day_8', title: 'Eight in a Day', concept: 'endurance', collection: 'Effort & Grit', bookIdx: 29, text: 'Eight lectures completed today, pause after this block to hydrate, stretch, and let your memory consolidate.' },
      { key: 'day_10', title: 'Ten-Lecture Marathon', concept: 'focus', collection: 'Deep Focus', bookIdx: 24, text: 'Ten lectures in one day is extraordinary output! Be sure to pair this big push with real sleep tonight so the circuits lock in.' },
      { key: 'day_12', title: 'Twelve-Lecture Surge', concept: 'protecting energy', collection: 'Rest & Recovery', bookIdx: 39, text: 'Twelve lectures in a single day! Honor this huge effort with genuine rest tonight so tomorrow stays sharp.' },
      { key: 'streak_2', title: '2-Day Spark', concept: 'small promises', collection: 'Consistency', bookIdx: 22, text: 'Two days in a row! Repeating yesterday’s win is how a single good session becomes a habit.' },
      { key: 'streak_3', title: '3-Day Momentum', concept: 'consistency', collection: 'Consistency', bookIdx: 0, text: 'Three consecutive days of showing up! The first three days prove your daily study system works.' },
      { key: 'streak_5', title: '5-Day Workweek', concept: 'daily rhythm', collection: 'Consistency', bookIdx: 12, text: 'Five straight days of steady progress! You carried your focus cleanly across an entire study week.' },
      { key: 'streak_7', title: '7-Day Unbroken Week', concept: 'momentum', collection: 'Consistency', bookIdx: 21, text: 'Seven straight days! A full week of consistency means studying has shifted from negotiation to routine.' },
      { key: 'streak_10', title: '10-Day Rhythm', concept: 'patience', collection: 'Calm Mastery', bookIdx: 31, text: 'Ten consecutive days of honest effort! Your preparation now has real rhythm and poise.' },
      { key: 'streak_14', title: 'Two-Week Chain', concept: 'identity', collection: 'Consistency', bookIdx: 0, text: 'Fourteen days straight! Two full weeks proves you keep promises to yourself even when evenings get busy.' },
      { key: 'streak_21', title: '21-Day Habit Forge', concept: 'compounding', collection: 'Consistency', bookIdx: 22, text: 'Twenty-one consecutive days! Three weeks of steady reps has wired studying into your daily identity.' },
      { key: 'streak_30', title: '30-Day Habit Lock', concept: 'compounding', collection: 'Consistency', bookIdx: 55, text: 'Thirty consecutive days of study looks ordinary on any single afternoon and extraordinary across a full month.' },
      { key: 'streak_45', title: '45-Day Iron Pace', concept: 'grit', collection: 'Effort & Grit', bookIdx: 1, text: 'Forty-five straight days of discipline! You are outlasting every short-lived burst around you.' },
      { key: 'streak_50', title: '50-Day Iron Chain', concept: 'grit', collection: 'Effort & Grit', bookIdx: 23, text: 'Fifty straight days puts you in rare company, keep your pace calm, sustainable, and proud.' },
      { key: 'streak_75', title: '75-Day Mastery', concept: 'long horizon', collection: 'Exam Poise', bookIdx: 35, text: 'Seventy-five consecutive days! Quiet, unhurried compounding is now working strongly in your favor.' },
      { key: 'streak_100', title: '100-Day Legend', concept: 'long horizon', collection: 'Exam Poise', bookIdx: 28, text: 'One hundred consecutive days means discipline has become second nature to you. Trust your system all the way.' },
      { key: 'streak_120', title: '120-Day Steadfast', concept: 'resilience', collection: 'Exam Poise', bookIdx: 30, text: 'One hundred and twenty straight days! Months of calm consistency have built unshakeable exam poise.' },
      { key: 'streak_150', title: '150-Day Pillar', concept: 'craftsmanship', collection: 'Engineer\'s Craft', bookIdx: 44, text: 'One hundred and fifty days in a row, your daily craft is a model of patient, deliberate engineering.' },
      { key: 'streak_180', title: '180-Day Half-Year', concept: 'self-trust', collection: 'Exam Poise', bookIdx: 52, text: 'Half a year of unbroken daily dedication! Few aspirants ever build a foundation this durable.' },
      { key: 'streak_200', title: '200-Day Monument', concept: 'process over rank', collection: 'Exam Poise', bookIdx: 55, text: 'Two hundred consecutive days! You have turned long-horizon preparation into an art form.' },
      { key: 'module_done', title: 'Module Completed', concept: 'finishing loops', collection: 'Calm Mastery', bookIdx: 7, text: 'You just finished an entire module cleanly! Closing complete learning loops creates real exam competence.' },
      { key: 'module_5_done', title: '5 Modules Complete', concept: 'systems thinking', collection: 'Calm Mastery', bookIdx: 16, text: 'Five complete modules conquered! Your chapter-by-chapter system is turning syllabus weight into steady wins.' },
      { key: 'module_10_done', title: '10 Modules Complete', concept: 'revision discipline', collection: 'Calm Mastery', bookIdx: 47, text: 'Ten modules completely finished! Pair this milestone with a crisp short-notes pass across your favorite chapters.' },
      { key: 'course_done', title: 'Subject Completed', concept: 'craftsmanship', collection: 'Engineer\'s Craft', bookIdx: 46, text: 'Finishing 100% of an entire GATE subject took dozens of focused hours, celebrate this milestone properly!' },
      { key: 'subject_2_done', title: '2 Subjects Mastered', concept: 'pattern recognition', collection: 'Engineer\'s Craft', bookIdx: 48, text: 'Two full GATE subjects complete! Notice how core concepts across subjects are already reinforcing one another.' },
      { key: 'subject_3_done', title: '3 Subjects Mastered', concept: 'quiet confidence', collection: 'Exam Poise', bookIdx: 49, text: 'Three entire subjects finished! Your syllabus command is becoming concrete and measurable.' },
      { key: 'subject_5_done', title: '5 Subjects Mastered', concept: 'exam poise', collection: 'Exam Poise', bookIdx: 50, text: 'Five full subjects completed! Nearly half the GATE CSE landscape is now in your solved toolkit.' },
      { key: 'comeback', title: 'Strong Comeback', concept: 'courage to restart', collection: 'Comeback', bookIdx: 25, text: 'Returning after a missed day without guilt saves an entire preparation season. Welcome back, let’s keep moving.' },
      { key: 'comeback_strong', title: 'Resilient Return', concept: 'adaptability', collection: 'Comeback', bookIdx: 30, text: 'Every setback only measures how quickly you return to your desk. Glad to see you back in rhythm.' },
      { key: 'late_night', title: 'Late-Night Owl', concept: 'solitude', collection: 'Deep Focus', bookIdx: 37, text: 'You stayed with your work in the late-night calm while everyone else scrolled. Wrap up soon and let deep sleep consolidate what you learned.' },
      { key: 'night_owl_2', title: 'Midnight Scholar', concept: 'sleep', collection: 'Rest & Recovery', bookIdx: 39, text: 'Quiet midnight focus got one more lecture done, now protect your sleep so your brain wires tonight’s notes cleanly.' },
      { key: 'early_morning', title: 'Early-Bird Focus', concept: 'clarity over speed', collection: 'Calm Mastery', bookIdx: 32, text: 'Starting before the world wakes up gives your mind an uncluttered canvas for deep analytical work.' },
      { key: 'morning_focus_2', title: 'Dawn Deep Block', concept: 'single-tasking', collection: 'Deep Focus', bookIdx: 54, text: 'Winning the early morning hour sets a calm, unhurried tone for your entire day.' },
      { key: 'weekend', title: 'Weekend Dedication', concept: 'delayed gratification', collection: 'Effort & Grit', bookIdx: 51, text: 'Putting part of your weekend into your craft keeps weekday pressure calm and builds quiet confidence.' },
      { key: 'milestone_5', title: '5 Lectures Logged', concept: 'tiny wins', collection: 'Consistency', bookIdx: 0, text: 'Five lectures complete! You have built your initial runway and proved you can finish what you start.' },
      { key: 'milestone_10', title: '10 Lectures Logged', concept: 'showing up tired', collection: 'Consistency', bookIdx: 4, text: 'Double digits! Ten lectures down means your study routine is officially off the ground.' },
      { key: 'milestone_15', title: '15 Lectures Logged', concept: 'respecting basics', collection: 'Engineer\'s Craft', bookIdx: 6, text: 'Fifteen lectures complete! Notice how clean fundamentals make each new video easier to follow.' },
      { key: 'milestone_25', title: '25 Lectures Logged', concept: 'small promises', collection: 'Consistency', bookIdx: 22, text: 'Twenty-five lectures complete! Each small completed session is compounding into real momentum.' },
      { key: 'milestone_35', title: '35 Lectures Logged', concept: 'active recall', collection: 'Calm Mastery', bookIdx: 5, text: 'Thirty-five lectures done! Keep pairing completed videos with quick closed-book recall.' },
      { key: 'milestone_50', title: '50 Lectures Logged', concept: 'steady rhythm', collection: 'Consistency', bookIdx: 26, text: 'Fifty lectures proves you are here for the full journey, not just the first week.' },
      { key: 'milestone_75', title: '75 Lectures Strong', concept: 'deliberate practice', collection: 'Deep Focus', bookIdx: 9, text: 'Seventy-five lectures complete! Your problem-solving stamina is growing noticeably stronger.' },
      { key: 'milestone_100', title: '100 Lectures Club', concept: 'perseverance', collection: 'Effort & Grit', bookIdx: 1, text: 'Triple digits! One hundred lectures means you have built genuine, durable study momentum.' },
      { key: 'milestone_125', title: '125 Lectures Logged', concept: 'first principles', collection: 'Engineer\'s Craft', bookIdx: 40, text: 'One hundred and twenty-five lectures done! Your command of first principles is widening steadily.' },
      { key: 'milestone_150', title: '150 Lectures Deep', concept: 'pattern recognition', collection: 'Deep Focus', bookIdx: 48, text: 'At 150 lectures, ideas across C, mathematics, and systems are beginning to reinforce one another.' },
      { key: 'milestone_175', title: '175 Lectures Built', concept: 'clean notes', collection: 'Calm Mastery', bookIdx: 10, text: 'One hundred and seventy-five lectures complete! Clean notes and PYQ checks turn this depth into marks.' },
      { key: 'milestone_200', title: '200 Lectures Milestone', concept: 'resilience', collection: 'Effort & Grit', bookIdx: 38, text: 'Two hundred lectures represents real, durable depth, keep pairing curiosity with patient practice.' },
      { key: 'milestone_225', title: '225 Lectures Steady', concept: 'error logs', collection: 'Calm Mastery', bookIdx: 2, text: 'Two hundred and twenty-five lectures complete! Every mistake logged calmly now is a mark saved in February.' },
      { key: 'milestone_250', title: '250 Lectures Strong', concept: 'ownership', collection: 'Calm Mastery', bookIdx: 9, text: 'Quarter-thousand lectures! Structured mental models grow sharper with every deliberate rep.' },
      { key: 'milestone_275', title: '275 Lectures Sharp', concept: 'accuracy first', collection: 'Exam Poise', bookIdx: 41, text: 'Two hundred and seventy-five lectures done! Keep favoring accuracy and edge-case checks over speed.' },
      { key: 'milestone_300', title: '300 Lectures Conquered', concept: 'quiet confidence', collection: 'Exam Poise', bookIdx: 43, text: 'Three hundred lectures gives you real substance to stand on, test yourself honestly and trust your craft.' },
      { key: 'milestone_350', title: '350 Lectures Solid', concept: 'queue discipline', collection: 'Engineer\'s Craft', bookIdx: 45, text: 'Three hundred and fifty lectures complete! Halfway through the mountain and moving with calm precision.' },
      { key: 'milestone_400', title: '400 Lectures Force', concept: 'accuracy first', collection: 'Exam Poise', bookIdx: 7, text: 'At 400 lectures, your focus on accuracy, PYQs, and edge cases pays huge dividends.' },
      { key: 'milestone_450', title: '450 Lectures Driven', concept: 'mental stamina', collection: 'Effort & Grit', bookIdx: 24, text: 'Four hundred and fifty lectures complete! Your endurance through dense subjects is unmistakable.' },
      { key: 'milestone_500', title: '500 Lectures Elite', concept: 'self-trust', collection: 'Effort & Grit', bookIdx: 52, text: 'Five hundred lectures! Very few aspirants ever reach this milestone with honest notes and calm poise.' },
      { key: 'milestone_550', title: '550 Lectures Ready', concept: 'exam poise', collection: 'Exam Poise', bookIdx: 50, text: 'Five hundred and fifty lectures complete! You are entering the final stretch with real technical depth.' },
      { key: 'milestone_600', title: '600 Lectures Summit', concept: 'exam poise', collection: 'Exam Poise', bookIdx: 28, text: 'Six hundred lectures done, the summit is right ahead! Trust the groundwork you laid.' },
      { key: 'milestone_625', title: '625 Lectures Peak', concept: 'calm under pressure', collection: 'Exam Poise', bookIdx: 37, text: 'Six hundred and twenty-five lectures complete! Stay unhurried and crisp through the final chapters.' },
      { key: 'milestone_650', title: '650 Lectures Complete', concept: 'gratitude', collection: 'Exam Poise', bookIdx: 55, text: 'Six hundred and fifty lectures! What an extraordinary stretch of patient, honest engineering work.' },
      { key: 'halfway', title: 'Syllabus Halfway Point', concept: 'adaptability', collection: 'Calm Mastery', bookIdx: 35, text: 'You just crossed the 50% halfway mark! Crossing the middle turns momentum permanently in your favor.' },
      { key: 'final_50', title: 'Final 50 Lectures', concept: 'single-tasking', collection: 'Deep Focus', bookIdx: 3, text: 'Fewer than fifty lectures remain across the entire syllabus! Stay calm and finish each remaining concept cleanly.' },
      { key: 'final_25', title: 'Final 25 Lectures', concept: 'stack frame focus', collection: 'Deep Focus', bookIdx: 17, text: 'Only twenty-five lectures left! Keep one clean focus block at a time and enjoy the finish.' },
      { key: 'final_10', title: 'Final 10 Lectures', concept: 'gratitude', collection: 'Exam Poise', bookIdx: 55, text: 'Single digits left! Ten lectures away from 100% syllabus coverage, finish with calm pride.' }
    ];

    // Add 32 percentage milestones (total = 100)
    const allPctPoints = [2, 5, 8, 10, 12, 15, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40, 42, 45, 48, 50, 52, 55, 58, 60, 65, 70, 75, 80, 85, 90, 95, 100];
    allPctPoints.forEach((pct, idx) => {
      specs.push({
        key: `pct_${pct}`,
        title: `${pct}% Syllabus Milestone`,
        concept: CONCEPT_POOL[(pct * 3 + idx) % CONCEPT_POOL.length],
        collection: COLLECTIONS[idx % COLLECTIONS.length],
        bookIdx: (idx * 3 + 5) % BOOKS_AND_INTERVIEWS.length,
        text: `You just crossed ${pct}% of the entire GATE CSE syllabus! Reaching ${pct}% proves your daily system is compounding steadily, carry this exact calm focus into the next milestone.`
      });
    });

    // Add 100 more diverse achievable milestones across 7 bases (total = 200)
    const extraSpecs = [
      // 1. Time-of-day & Day-of-week Rhythms (12)
      { key: 'time_dawn_6', title: '6 AM Starter', concept: 'clarity over speed', collection: 'Calm Mastery', bookIdx: 32, text: 'Finishing a lecture before 7 AM gives you a quiet lead before the rest of the day begins.' },
      { key: 'time_morning_8', title: 'Morning Block', concept: 'deep work', collection: 'Deep Focus', bookIdx: 3, text: 'Completing a lecture in the crisp morning window protects your sharpest analytical hours.' },
      { key: 'time_midday_12', title: 'Noon Focus', concept: 'single-tasking', collection: 'Deep Focus', bookIdx: 17, text: 'Using the midday hour for a clean lecture turns an ordinary afternoon into real progress.' },
      { key: 'time_afternoon_15', title: 'Afternoon Push', concept: 'showing up tired', collection: 'Effort & Grit', bookIdx: 29, text: 'Pushing through the mid-afternoon dip builds the steady grit that carries full-length mock tests.' },
      { key: 'time_evening_18', title: 'Evening Anchor', concept: 'daily rhythm', collection: 'Consistency', bookIdx: 15, text: 'Locking in an evening lecture turns post-sunset hours into your reliable daily anchor.' },
      { key: 'time_prime_20', title: 'Night Prime Block', concept: 'solitude', collection: 'Deep Focus', bookIdx: 11, text: 'An uncluttered 8–10 PM study block lets complex proofs and code settle cleanly.' },
      { key: 'dow_mon', title: 'Monday Momentum', concept: 'courage to start', collection: 'Consistency', bookIdx: 0, text: 'Starting the week with a completed Monday lecture sets the tone for the next six days.' },
      { key: 'dow_tue', title: 'Tuesday Traction', concept: 'steady cadence', collection: 'Consistency', bookIdx: 21, text: 'Tuesday traction proves Monday was not a one-off burst, your week is already rolling.' },
      { key: 'dow_wed', title: 'Midweek Bridge', concept: 'patience', collection: 'Calm Mastery', bookIdx: 31, text: 'Showing up on Wednesday bridges the early-week spark straight into a strong weekend.' },
      { key: 'dow_thu', title: 'Thursday Drive', concept: 'momentum', collection: 'Effort & Grit', bookIdx: 1, text: 'Thursday effort separates people who coast into Friday from people who finish strong.' },
      { key: 'dow_fri', title: 'Friday Finish', concept: 'finishing loops', collection: 'Calm Mastery', bookIdx: 14, text: 'Closing a lecture on Friday leaves your mind light and proud heading into the weekend.' },
      { key: 'dow_sun', title: 'Sunday Edge', concept: 'delayed gratification', collection: 'Effort & Grit', bookIdx: 51, text: 'Investing a quiet Sunday session gives you an effortless head start on Monday morning.' },

      // 2. Active Study-Days Count (10)
      { key: 'active_days_3', title: '3 Active Days', concept: 'small promises', collection: 'Consistency', bookIdx: 22, text: 'Three distinct days of study logged! Every calendar mark is proof that you keep showing up.' },
      { key: 'active_days_7', title: '7 Active Days', concept: 'daily rhythm', collection: 'Consistency', bookIdx: 0, text: 'Seven separate study days completed! Your tracker is filling with real, honest checkmarks.' },
      { key: 'active_days_14', title: '14 Active Days', concept: 'identity', collection: 'Consistency', bookIdx: 21, text: 'Fourteen active study days! Regardless of gaps, you keep returning to the desk.' },
      { key: 'active_days_21', title: '21 Active Days', concept: 'compounding', collection: 'Consistency', bookIdx: 22, text: 'Twenty-one active days logged! Studying is no longer an experiment, it is part of your life.' },
      { key: 'active_days_30', title: '30 Active Days', concept: 'long horizon', collection: 'Exam Poise', bookIdx: 19, text: 'Thirty full days of study logged across your journey, patient effort is compounding quietly.' },
      { key: 'active_days_45', title: '45 Active Days', concept: 'perseverance', collection: 'Effort & Grit', bookIdx: 1, text: 'Forty-five active study days! Look how far steady, unglamorous sessions have carried you.' },
      { key: 'active_days_60', title: '60 Active Days', concept: 'craftsmanship', collection: 'Engineer\'s Craft', bookIdx: 9, text: 'Sixty days of active learning! Two months of real desk hours sit behind your concepts now.' },
      { key: 'active_days_90', title: '90 Active Days', concept: 'resilience', collection: 'Exam Poise', bookIdx: 28, text: 'Ninety active study days! Three months of showing up builds real confidence under exam pressure.' },
      { key: 'active_days_120', title: '120 Active Days', concept: 'self-trust', collection: 'Exam Poise', bookIdx: 52, text: 'One hundred and twenty active days logged! Your preparation rests on a deep, proven foundation.' },
      { key: 'active_days_150', title: '150 Active Days', concept: 'process over rank', collection: 'Exam Poise', bookIdx: 55, text: 'One hundred and fifty days of honest study! You have earned genuine trust in your process.' },

      // 3. Subject Breadth & Completion (16)
      { key: 'subj_quarter', title: 'Subject 25% Done', concept: 'respecting basics', collection: 'Engineer\'s Craft', bookIdx: 6, text: 'Crossing 25% in a subject means its core vocabulary is no longer foreign, you are inside it.' },
      { key: 'subj_half', title: 'Subject Halfway', concept: 'pattern recognition', collection: 'Calm Mastery', bookIdx: 48, text: 'Halfway through an entire GATE subject! Ideas inside this subject are starting to connect.' },
      { key: 'subj_three_quarter', title: 'Subject 75% Done', concept: 'finishing loops', collection: 'Exam Poise', bookIdx: 41, text: 'Three-quarters of a subject complete! Only the final stretch stands between you and mastery.' },
      { key: 'breadth_1', title: '1st Subject Opened', concept: 'curiosity', collection: 'Engineer\'s Craft', bookIdx: 4, text: 'You opened your first GATE subject, every big tree grows from one clean first branch.' },
      { key: 'breadth_3', title: '3 Subjects Explored', concept: 'systems thinking', collection: 'Engineer\'s Craft', bookIdx: 40, text: 'You have active progress across three different subjects! Notice how concepts cross-pollinate.' },
      { key: 'breadth_5', title: '5 Subjects Explored', concept: 'adaptability', collection: 'Calm Mastery', bookIdx: 39, text: 'Five different GATE subjects touched! Your mental map of Computer Science is widening fast.' },
      { key: 'breadth_8', title: '8 Subjects Explored', concept: 'long horizon', collection: 'Engineer\'s Craft', bookIdx: 44, text: 'Eight subjects underway! You are building balanced familiarity across almost the entire syllabus.' },
      { key: 'breadth_10', title: '10 Subjects Explored', concept: 'ownership', collection: 'Exam Poise', bookIdx: 49, text: 'Ten subjects active! No corner of the GATE CSE syllabus feels intimidating anymore.' },
      { key: 'subject_4_done', title: '4 Subjects Mastered', concept: 'quiet confidence', collection: 'Exam Poise', bookIdx: 46, text: 'Four entire GATE subjects completed! That is serious, measurable syllabus command.' },
      { key: 'subject_6_done', title: '6 Subjects Mastered', concept: 'perseverance', collection: 'Effort & Grit', bookIdx: 23, text: 'Six complete subjects finished! More than half the subjects are now in your solved column.' },
      { key: 'subject_7_done', title: '7 Subjects Mastered', concept: 'exam poise', collection: 'Exam Poise', bookIdx: 50, text: 'Seven full subjects conquered! Your revision notes now span most of the exam blueprint.' },
      { key: 'subject_8_done', title: '8 Subjects Mastered', concept: 'craftsmanship', collection: 'Engineer\'s Craft', bookIdx: 47, text: 'Eight subjects 100% done! You are operating at top-tier preparation discipline.' },
      { key: 'subject_9_done', title: '9 Subjects Mastered', concept: 'accuracy first', collection: 'Exam Poise', bookIdx: 42, text: 'Nine complete subjects finished! Keep your PYQ accuracy sharp as the finish line nears.' },
      { key: 'subject_10_done', title: '10 Subjects Mastered', concept: 'self-trust', collection: 'Exam Poise', bookIdx: 52, text: 'Ten subjects mastered! Only one final subject separates you from total syllabus completion.' },
      { key: 'subject_11_done', title: 'All Subjects Mastered', concept: 'gratitude', collection: 'Exam Poise', bookIdx: 55, text: 'Every single GATE CSE subject is 100% complete! Take a deep breath, you finished the entire mountain.' },
      { key: 'aptitude_done', title: 'Aptitude Mastered', concept: 'accuracy first', collection: 'Exam Poise', bookIdx: 43, text: 'General Aptitude 100% complete! Those fifteen high-yield marks are now yours to protect.' },

      // 4. Module / Chapter Milestones (12)
      { key: 'module_2_done', title: '2 Modules Complete', concept: 'tiny wins', collection: 'Consistency', bookIdx: 7, text: 'Two full modules closed! Finishing chapters cleanly beats leaving ten half-watched folders.' },
      { key: 'module_3_done', title: '3 Modules Complete', concept: 'momentum', collection: 'Consistency', bookIdx: 16, text: 'Three modules 100% done! Your chapter completion streak is building real confidence.' },
      { key: 'module_15_done', title: '15 Modules Complete', concept: 'clean notes', collection: 'Calm Mastery', bookIdx: 10, text: 'Fifteen chapters finished! Every closed module is one fewer topic to worry about later.' },
      { key: 'module_20_done', title: '20 Modules Complete', concept: 'active recall', collection: 'Calm Mastery', bookIdx: 6, text: 'Twenty modules complete! Pair this win with a quick formula-sheet scan of earlier chapters.' },
      { key: 'module_25_done', title: '25 Modules Complete', concept: 'compounding', collection: 'Engineer\'s Craft', bookIdx: 22, text: 'Twenty-five modules conquered! Quarter-century of finished chapters sitting in your toolkit.' },
      { key: 'module_30_done', title: '30 Modules Complete', concept: 'systems thinking', collection: 'Calm Mastery', bookIdx: 14, text: 'Thirty modules completely done! Nearly half the chapters in the syllabus are checked off.' },
      { key: 'module_35_done', title: '35 Modules Complete', concept: 'mental stamina', collection: 'Effort & Grit', bookIdx: 29, text: 'Thirty-five chapters finished! Your sustained chapter-by-chapter execution is paying off.' },
      { key: 'module_40_done', title: '40 Modules Complete', concept: 'quiet confidence', collection: 'Exam Poise', bookIdx: 48, text: 'Forty modules complete! You have turned massive syllabus volume into forty neat, closed loops.' },
      { key: 'module_45_done', title: '45 Modules Complete', concept: 'endurance', collection: 'Effort & Grit', bookIdx: 24, text: 'Forty-five chapters finished! Stay calm and methodical through the remaining modules.' },
      { key: 'module_50_done', title: '50 Modules Complete', concept: 'mastery', collection: 'Exam Poise', bookIdx: 9, text: 'Fifty complete modules! That is rare, disciplined execution across the GATE CSE curriculum.' },
      { key: 'module_60_done', title: '60 Modules Complete', concept: 'calm under pressure', collection: 'Exam Poise', bookIdx: 37, text: 'Sixty modules finished! Just a handful of chapters remain before 100% syllabus coverage.' },
      { key: 'module_all_done', title: 'All Modules Complete', concept: 'gratitude', collection: 'Exam Poise', bookIdx: 55, text: 'Every single chapter across the entire syllabus is 100% complete! Extraordinary dedication.' },

      // 5. Study Hours Watched (16)
      { key: 'hours_1', title: '1 Hour Invested', concept: 'courage to start', collection: 'Consistency', bookIdx: 0, text: 'Your first full hour of GATE CSE lectures is logged! Every hundred-hour craft begins with hour one.' },
      { key: 'hours_5', title: '5 Hours Invested', concept: 'small promises', collection: 'Consistency', bookIdx: 15, text: 'Five hours of focused learning completed! You are building real study-desk endurance.' },
      { key: 'hours_10', title: '10 Hours Invested', concept: 'deep work', collection: 'Deep Focus', bookIdx: 3, text: 'Ten hours of lectures watched! Ten intentional hours already put you ahead of casual intentions.' },
      { key: 'hours_20', title: '20 Hours Invested', concept: 'deliberate practice', collection: 'Deep Focus', bookIdx: 7, text: 'Twenty hours invested, notice how fast new concepts click once you cross the initial 20-hour mark.' },
      { key: 'hours_35', title: '35 Hours Invested', concept: 'steady cadence', collection: 'Consistency', bookIdx: 13, text: 'Thirty-five hours of structured study! Your daily attention span is visibly lengthening.' },
      { key: 'hours_50', title: '50 Hours Invested', concept: 'patience', collection: 'Calm Mastery', bookIdx: 31, text: 'Fifty hours of honest lecture study! Half a hundred hours of genuine mental reps.' },
      { key: 'hours_75', title: '75 Hours Invested', concept: 'compounding', collection: 'Consistency', bookIdx: 22, text: 'Seventy-five hours watched! Your early fundamentals are now compounding into faster comprehension.' },
      { key: 'hours_100', title: '100 Hours Club', concept: 'grit', collection: 'Effort & Grit', bookIdx: 1, text: 'One hundred hours of GATE CSE lectures! Triple-digit study hours is real, undeniable work.' },
      { key: 'hours_150', title: '150 Hours Deep', concept: 'first principles', collection: 'Engineer\'s Craft', bookIdx: 40, text: 'One hundred and fifty hours logged! You have built serious stamina for dense technical material.' },
      { key: 'hours_200', title: '200 Hours Strong', concept: 'resilience', collection: 'Effort & Grit', bookIdx: 30, text: 'Two hundred hours of focused study! Few learners ever invest two hundred honest hours in their craft.' },
      { key: 'hours_300', title: '300 Hours Scholar', concept: 'craftsmanship', collection: 'Engineer\'s Craft', bookIdx: 9, text: 'Three hundred hours of deep study! Your engineering intuition is noticeably sharper now.' },
      { key: 'hours_400', title: '400 Hours Force', concept: 'endurance', collection: 'Effort & Grit', bookIdx: 29, text: 'Four hundred hours logged! You have proven you can sustain high-level technical focus over months.' },
      { key: 'hours_500', title: '500 Hours Elite', concept: 'long horizon', collection: 'Exam Poise', bookIdx: 35, text: 'Five hundred hours of study! Half a thousand hours of deliberate work sits behind your rank goal.' },
      { key: 'hours_650', title: '650 Hours Peak', concept: 'quiet confidence', collection: 'Exam Poise', bookIdx: 49, text: 'Six hundred and fifty hours invested! Your depth across theory and systems is unmistakable.' },
      { key: 'hours_800', title: '800 Hours Titan', concept: 'self-trust', collection: 'Exam Poise', bookIdx: 52, text: 'Eight hundred hours of lectures! You are in the final stretch of an extraordinary marathon.' },
      { key: 'hours_900', title: '900 Hours Legend', concept: 'process over rank', collection: 'Exam Poise', bookIdx: 55, text: 'Nine hundred hours of honest preparation! Carry this calm mastery straight into the exam hall.' },

      // 6. Rolling Volume & Multi-Session Habits (8)
      { key: 'two_days_2plus', title: 'Back-to-Back 2+', concept: 'momentum', collection: 'Consistency', bookIdx: 21, text: 'Two or more lectures both yesterday and today! Back-to-back multi-lecture days accelerate syllabus speed.' },
      { key: 'three_days_2plus', title: '3-Day Double-Up', concept: 'mental stamina', collection: 'Effort & Grit', bookIdx: 23, text: 'Three straight days of 2+ lectures! You are stacking serious daily volume with calm control.' },
      { key: 'week_10_lecs', title: '10 Lecs in 7 Days', concept: 'steady rhythm', collection: 'Consistency', bookIdx: 12, text: 'Ten lectures completed in the last seven days! Double-digit weekly pace keeps you right on track.' },
      { key: 'week_15_lecs', title: '15 Lecs in 7 Days', concept: 'deep work', collection: 'Deep Focus', bookIdx: 3, text: 'Fifteen lectures in seven days! That is a crisp, high-output study week.' },
      { key: 'week_20_lecs', title: '20 Lecs in 7 Days', concept: 'systems thinking', collection: 'Effort & Grit', bookIdx: 13, text: 'Twenty lectures in a single week! Your schedule and energy management are working together cleanly.' },
      { key: 'week_25_lecs', title: '25 Lecs in 7 Days', concept: 'endurance', collection: 'Effort & Grit', bookIdx: 24, text: 'Twenty-five lectures in seven days, protect your sleep and revision notes so all twenty-five stick!' },
      { key: 'comeback_3', title: 'Bounce-Back Veteran', concept: 'courage to restart', collection: 'Comeback', bookIdx: 25, text: 'Every time life interrupted, you came back to your desk without drama. Returning is a superpower.' },
      { key: 'weekend_both', title: 'Full Weekend Sweep', concept: 'delayed gratification', collection: 'Effort & Grit', bookIdx: 51, text: 'Lectures completed on both Saturday and Sunday! A full weekend sweep builds huge Monday confidence.' },

      // 7. Granular Percentage & Lecture Checkpoints (26)
      { key: 'milestone_2', title: '2 Lectures Logged', concept: 'tiny wins', collection: 'Consistency', bookIdx: 0, text: 'Two lectures down, the hardest inertia is already behind you.' },
      { key: 'milestone_3', title: '3 Lectures Logged', concept: 'small promises', collection: 'Consistency', bookIdx: 22, text: 'Three lectures complete! Your first trio of wins is officially on the board.' },
      { key: 'milestone_20', title: '20 Lectures Logged', concept: 'steady cadence', collection: 'Consistency', bookIdx: 11, text: 'Twenty lectures complete! Your study routine is finding its natural pace.' },
      { key: 'milestone_40', title: '40 Lectures Logged', concept: 'active recall', collection: 'Calm Mastery', bookIdx: 6, text: 'Forty lectures finished! Keep testing yourself on key ideas before moving to the next folder.' },
      { key: 'milestone_60', title: '60 Lectures Logged', concept: 'error logs', collection: 'Calm Mastery', bookIdx: 2, text: 'Sixty lectures done! Every subtle concept you clarify today saves marks in the exam.' },
      { key: 'milestone_90', title: '90 Lectures Logged', concept: 'perseverance', collection: 'Effort & Grit', bookIdx: 1, text: 'Ninety lectures complete! Triple digits are right around the corner.' }
    ];

    const extraPctPoints = [1, 3, 4, 6, 7, 9, 11, 14, 16, 24, 33, 66, 72, 78, 82, 88, 92, 96, 98, 99];
    extraPctPoints.forEach((pct, idx) => {
      extraSpecs.push({
        key: `pct_${pct}`,
        title: `${pct}% Syllabus Checkpoint`,
        concept: CONCEPT_POOL[(pct * 7 + idx + 11) % CONCEPT_POOL.length],
        collection: COLLECTIONS[(idx + 2) % COLLECTIONS.length],
        bookIdx: (idx * 5 + 9) % BOOKS_AND_INTERVIEWS.length,
        text: `You reached ${pct}% of the entire GATE CSE syllabus! Every single percentage point represents real concepts understood and retained.`
      });
    });

    extraSpecs.forEach(sp => specs.push(sp));

    return specs.map((sp, i) => {
      const b = BOOKS_AND_INTERVIEWS[sp.bookIdx % BOOKS_AND_INTERVIEWS.length];
      const ctx = {
        idx: n + i,
        title: sp.title,
        subjectName: 'GATE CSE',
        moduleName: 'your GATE CSE prep',
        lecInMod: i + 1,
        totalInMod: specs.length,
        pct: sp.key.startsWith('pct_') ? sp.key.replace('pct_', '') : 'milestone',
        remaining: Math.max(0, n - i),
        concept: sp.concept
      };
      const seed = (n + i + 1) * 1301 + 97;
      const p1 = pickUniqueParagraph(usedParagraphs, () => sp.text, seed);
      const p2 = pickUniqueParagraph(usedParagraphs, (k, rng) => `${BOOK_FRAMES[(ctx.idx + k * 3 + Math.floor(rng() * BOOK_FRAMES.length)) % BOOK_FRAMES.length](b, ctx)} ${BOOK_DEEP_ELABS[(ctx.idx * 5 + k * 7) % BOOK_DEEP_ELABS.length](b, ctx)}`, seed + 17);
      const p3 = pickUniqueParagraph(usedParagraphs, (k, rng) => `${STORY_FRAMES[(ctx.idx + k * 5 + Math.floor(rng() * STORY_FRAMES.length)) % STORY_FRAMES.length](b, ctx, STORY_TAILS[(ctx.idx + k * 7) % STORY_TAILS.length](ctx))} ${STORY_REFLECTIONS[(ctx.idx * 3 + k * 11) % STORY_REFLECTIONS.length](ctx)}`, seed + 31);
      const p4 = pickUniqueParagraph(usedParagraphs, (k, rng) => {
        const lead = MATH_AND_TOPPER_LEADS[(ctx.idx + k + Math.floor(rng() * MATH_AND_TOPPER_LEADS.length)) % MATH_AND_TOPPER_LEADS.length];
        const core = MATH_AND_TOPPER_CORES[(ctx.idx * 3 + k * 5 + Math.floor(rng() * MATH_AND_TOPPER_CORES.length)) % MATH_AND_TOPPER_CORES.length];
        const layer = MATH_SECOND_LAYERS[(ctx.idx * 5 + k * 9) % MATH_SECOND_LAYERS.length];
        const closer = MATH_AND_TOPPER_CLOSERS[(ctx.idx * 7 + k * 11 + Math.floor(rng() * MATH_AND_TOPPER_CLOSERS.length)) % MATH_AND_TOPPER_CLOSERS.length];
        return `${lead} ${core}. ${layer(ctx)} ${closer(ctx)}`;
      }, seed + 47);
      const p5 = pickUniqueParagraph(usedParagraphs, (k, rng) => `${PRACTICAL_ACTIONS[(ctx.idx + k * 3 + Math.floor(rng() * PRACTICAL_ACTIONS.length)) % PRACTICAL_ACTIONS.length](ctx, b)} ${CLOSING_REFLECTIONS[(ctx.idx * 5 + k * 7) % CLOSING_REFLECTIONS.length]}`, seed + 67);

      return {
        id: `bonus_${sp.key}`,
        index: n + i,
        isBonus: true,
        bonusKey: sp.key,
        title: sp.title,
        concept: sp.concept,
        collection: sp.collection,
        sourceTitle: b.source,
        text: `${p1}\n\n${p2}\n\n${p3}\n\n${p4}\n\n${p5}`,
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
    const usedParagraphs = new Set();
    const recentFirst8 = [];
    const entries = [];

    for (let i = 0; i < n; i++) {
      const lec = lectures[i];
      const concept = conceptOrder[i];
      const collection = COLLECTIONS[i % COLLECTIONS.length];
      const pct = (((i + 1) / Math.max(1, n)) * 100).toFixed(1);
      const remaining = Math.max(0, n - (i + 1));

      const ctx = {
        idx: i,
        title: lec.title,
        subjectName: lec.subjectName,
        moduleName: lec.moduleName,
        lecInMod: lec.lecInMod,
        totalInMod: lec.totalInMod,
        pct,
        remaining,
        concept
      };

      const book = BOOKS_AND_INTERVIEWS[(i * 11 + Math.floor(i / BOOKS_AND_INTERVIEWS.length)) % BOOKS_AND_INTERVIEWS.length];
      let text = '';
      let attempt = 0;

      while (attempt < 20) {
        const candidate = composeUniqueEntryParagraphs(ctx, book, i * 977 + attempt * 131 + 29, usedParagraphs);
        const h = hashText(candidate);
        const f8 = firstEightWords(candidate);
        if (!usedHashes.has(h) && recentFirst8.indexOf(f8) === -1) {
          text = candidate;
          break;
        }
        attempt++;
      }

      if (!text) {
        text = composeUniqueEntryParagraphs(ctx, book, i * 1999 + 77, usedParagraphs);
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

    const bonus = buildBonusEntries(n, usedParagraphs);
    const all = entries.concat(bonus);

    if (all.length !== n + 200 && typeof console !== 'undefined' && console.warn) {
      console.warn(`[MotivationBank] Expected ${n + 200} entries, got ${all.length}`);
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
