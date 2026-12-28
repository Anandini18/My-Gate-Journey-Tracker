/**
 * motivation_bank.js - Self-Contained GATE CSE Motivation Cards & Milestone Bank
 * Each card is a self-contained object about ONE specific idea from ONE source.
 * Cards with needsCheck: true are kept hidden from live rotation until verified.
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.MotivationBank = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const DECK_STORAGE_KEY = 'gt_mtv_deck_v1';

  const CARDS = [
  {
    "id": "card_atomic_habits_1",
    "source": "Atomic Habits",
    "author": "James Clear",
    "ideaName": "The Two-Minute Rule",
    "situation": "Backlog piling up",
    "idea": "Starting a big habit often fails because the opening step feels too heavy. Scaling any routine down to a two-minute gateway action removes that friction. Instead of trying to read for an hour, you commit only to reading one page. Once the starting ritual becomes automatic, you can expand the session later, because a habit must be established before it can be improved.",
    "gateApply": "When your OS or DBMS backlog hits twenty unwatched lectures, sitting down for a three-hour catch-up block feels exhausting. Shrink the start to two minutes: open the next video, write the lecture title on a blank page, and solve one warmup question from yesterday's notes. Getting past the desk-entry wall is the real hurdle; once the notebook is open, continuing through a full block is much easier.",
    "seniorTalk": "A massive backlog makes you freeze because you picture all twenty hours at once. Stop negotiating with the whole pile. Just win the first two minutes at your desk and let the session grow from there.",
    "highlight": "==Shrink the start to two minutes so resistance has nothing to push against.==",
    "quote": "\"A habit must be established before it can be improved.\" — James Clear, Atomic Habits",
    "needsCheck": true,
    "checkNote": "Verify exact quote wording in Atomic Habits Chapter 10/13.",
    "takeaways": [
      "Lower the entry barrier on tired days instead of skipping the day altogether.",
      "Separate the skill of showing up from the goal of finishing a marathon session."
    ],
    "tip": "Before closing {lectureName}, write the exact first question number for tomorrow's {chapterName} session.",
    "courseIds": [
      "38",
      "67"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for The Two-Minute Rule"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_atomic_habits_2",
    "source": "Atomic Habits",
    "author": "James Clear",
    "ideaName": "Plateau of Latent Potential",
    "situation": "Comparing yourself with others",
    "idea": "Ice sitting in a cold room at twenty-five degrees does not melt as you warm the room to twenty-six, twenty-nine, or thirty-one. Then at thirty-two degrees, it suddenly melts. Results from daily habits behave the same way: early effort looks invisible while work is being stored underneath, until a visible breakthrough arrives much later. Stopping right at thirty-one degrees wastes all the heating work done before the phase change.",
    "gateApply": "Suppose you spend three weeks drilling Pointer Arithmetic and Recursion in C, yet your friend seems to solve tree problems faster. Your early hours are not wasted; they are warming the room before the melt. Keep logging your trace tables for linked lists and recursion trees. When Dynamic Programming starts, that stored pointer and recursion fluency suddenly pays off across harder problems.",
    "seniorTalk": "Comparing your chapter two against someone else's chapter eight is unfair to yourself. Early effort feels invisible on purpose. Keep stacking clean days, and give your work enough time to cross its melting point.",
    "highlight": "==Your early chapters warm the room long before the ice melts.==",
    "quote": "Key idea: Habits often appear to make no difference until you cross a critical threshold. (James Clear, Atomic Habits)",
    "needsCheck": true,
    "takeaways": [
      "Judge a study week by whether your system ran, not by instant score jumps.",
      "Quitting during the flat early phase forfeits the compounding waiting right after it."
    ],
    "tip": "Write down one tiny concept in {subject} that feels clearer today than it did last week.",
    "checkNote": "Verify exact Plateau of Latent Potential wording in Atomic Habits Chapter 1.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Plateau of Latent Potential"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_atomic_habits_3",
    "source": "Atomic Habits",
    "author": "James Clear",
    "ideaName": "Environment Design & Cue Removal",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Self-control in the moment is unreliable when temptations sit right in your line of sight. Making good cues obvious and bad cues invisible shapes behavior with far less effort. In a hospital cafeteria study cited in the book, moving bottled water to eye level and placing soda in out-of-the-way baskets shifted drink choices without a single lecture. Good habits thrive when the right cue sits directly in front of you and temptations stay hidden.",
    "gateApply": "If you open YouTube to check one explanation on Deadlocks and end up watching unrelated videos for forty minutes, willpower is not the issue. Your study environment is loaded with distraction cues. Put your phone in another room before starting a Computer Networks or TOC lecture, log out of entertainment accounts in your study browser, and keep only the lecture player and rough notebook open.",
    "seniorTalk": "Fighting your phone every ten minutes drains focus you need for hard numericals. Don't test your willpower at the desk. Make the distraction annoying to reach and the notebook effortless to open.",
    "highlight": "==Design your desk so distractions take effort and studying is the easy default.==",
    "quote": "Key idea: Environment shapes behavior more reliably than in-the-moment willpower. (James Clear, Atomic Habits)",
    "needsCheck": true,
    "checkNote": "Verify exact details of the Anne Thorndike Massachusetts General Hospital cafeteria study cited in Atomic Habits.",
    "takeaways": [
      "Keep your phone in another room rather than face-down beside your notebook.",
      "Use a separate browser profile strictly for lectures and PYQ portals."
    ],
    "tip": "Right after {lectureName}, remove one distraction cue from your desk before your next {subject} block.",
    "courseIds": [
      "35",
      "37"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Environment Design & Cue Removal"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_grit_1",
    "source": "Grit",
    "author": "Angela Duckworth",
    "ideaName": "Effort Counts Twice",
    "situation": "Skipping a subject out of fear",
    "idea": "Natural talent helps you pick up early steps, yet effort counts twice in the long run. First, talent multiplied by effort builds skill; second, skill multiplied by effort turns skill into achievement. At West Point's grueling Beast Barracks initiation, high-school ranks and SAT scores failed to predict who stayed, while perseverance over time predicted survival.",
    "gateApply": "Many students avoid Compiler Design or Computer Architecture because they feel they aren't 'hardware' or 'theory' people. That early discomfort is just unbuilt skill, not a permanent ceiling. If you put steady hours into Pipelining hazards or LR(1) parsing tables, that effort first builds the skill, and then turns it into reliable GATE marks while others leave those chapters blank.",
    "seniorTalk": "You don't need to be naturally gifted at every CSE subject. Most rankers had one or two subjects they hated at first. Put the reps in on your weakest topic; effort builds the skill you think you lack.",
    "highlight": "==A tough start only means the skill isn't built yet, not that you lack ceiling.==",
    "quote": "Key idea: Talent times effort builds skill, and skill times effort produces real achievement. (Angela Duckworth, Grit)",
    "needsCheck": true,
    "takeaways": [
      "Struggling in week one of a new subject means skill hasn't been built yet.",
      "Avoiding a tough subject guarantees you leave easy 1-mark questions on the table."
    ],
    "tip": "Pick one scary sub-topic in {chapterName} and spend ten minutes outlining its basic terms.",
    "checkNote": "Verify West Point Beast Barracks grit study details in Grit Chapter 1.",
    "courseIds": [
      "86",
      "118"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Effort Counts Twice"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 topic",
        "Solve 3 basics",
        "Build momentum"
      ],
      "alt": "Flow for starting an avoided subject with 3 basic questions"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_grit_2",
    "source": "Grit",
    "author": "Angela Duckworth",
    "ideaName": "The Hard Thing Rule",
    "situation": "College or job leaving only tired hours",
    "idea": "In the book's family rule, everyone picks one hard thing requiring daily practice, nobody quits mid-season on a bad day, and switching is allowed only after a finished cycle. For example, a child learning cello cannot quit after a frustrating Tuesday rehearsal; they finish the semester first. That boundary stops temporary frustration from dictating long-term choices.",
    "gateApply": "When college labs or office sprints leave you only an hour at night, dropping a tough Digital Logic or TOC chapter mid-way feels tempting. Keep a personal rule: never quit a chapter in the middle of a tired Tuesday. Finish the current module—say, Sequential Circuits up to counters—even if it takes three short nights. You can reassess your schedule once the module is wrapped up.",
    "seniorTalk": "Tired evenings make every subject look twice as hard as it actually is. Don't make big quitting decisions when you are exhausted. Finish the small block you started, sleep, and judge tomorrow with a fresh head.",
    "highlight": "==Never quit a tough chapter on a tired night; finish the block first.==",
    "quote": "Key idea: Commit to finishing one defined cycle before deciding whether to change direction. (Angela Duckworth, Grit)",
    "needsCheck": true,
    "checkNote": "Verify exact wording of the Hard Thing Rule description in Grit.",
    "takeaways": [
      "Separate bad-mood fatigue from genuine schedule problems.",
      "Finishing a small module on busy weeks keeps your confidence intact."
    ],
    "tip": "Define the exact stopping point for {lectureName} in {chapterName} so tonight stays realistic.",
    "courseIds": [
      "35",
      "36"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for The Hard Thing Rule"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_mindset_2",
    "source": "Mindset",
    "author": "Carol S. Dweck",
    "ideaName": "The Power of Not Yet",
    "situation": "Understood the lecture but blanked on the PYQ",
    "idea": "Grading failure as 'not yet' instead of a dead end keeps learners on a growth curve. In a school program described in the book, students who hadn't mastered a unit received 'Not Yet' rather than a failing mark. That small shift signaled they were still on a learning path, rather than hitting a wall that ended their effort. Struggle stops feeling like a permanent verdict.",
    "gateApply": "When you watch a Graph Algorithms video on Dijkstra or Bellman-Ford and still miss three out of five GATE PYQs, don't label yourself 'bad at Algorithms'. Write 'Not yet' at the top of that page. Check which single step tripped you—relaxation order, negative-weight cycles, or priority-queue updates—and re-solve those three questions two days later without notes. Re-solving it cold proves the gap closed.",
    "seniorTalk": "Missing PYQs right after finishing a lecture feels discouraging, as if the last two hours were wasted. They weren't. You just found the exact gap between watching and solving. Fix that one step and try again.",
    "highlight": "==Missing a PYQ after a lecture means not yet, not never.==",
    "quote": "Key idea: Treating a setback as 'not yet' keeps you on a learning curve instead of quitting. (Carol S. Dweck, Mindset)",
    "needsCheck": true,
    "checkNote": "Verify details of the Chicago high school 'Not Yet' grading example in Mindset / TED talk.",
    "takeaways": [
      "Pinpoint the exact step where a solution broke instead of blaming your ability.",
      "Re-attempting missed PYQs 48 hours later turns frustration into real mastery."
    ],
    "tip": "Mark one concept from {lectureName} that still feels shaky as 'Not yet' to revisit in 48 hours.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Growth view",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Growth view"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pause video",
        "Try 2 min",
        "Check gap",
        "Re-solve cold"
      ],
      "alt": "Flow from pausing the lecture to solving the PYQ cold"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_deep_work_1",
    "source": "Deep Work",
    "author": "Cal Newport",
    "ideaName": "Attention Residue",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Switching quickly from a hard task to check a message and then switching back is not free. Research by Sophie Leroy cited in the book shows that part of your attention remains stuck on the previous task, creating attention residue that lowers performance on the next one. Even a ten-second glance at a notification leaves your focus fragmented for minutes afterward.",
    "gateApply": "Imagine solving a multi-step Probability or Cache Mapping numerical while glancing at Telegram or WhatsApp every few minutes. Even brief checks leave attention residue, so you forget carry-overs, misread cache offset bits, or lose track of conditional cases. Put your phone on airplane mode for a single 45-minute block on one topic and notice how much cleaner your rough work becomes.",
    "seniorTalk": "You might think checking a message for five seconds costs nothing. In reality, it breaks the mental stack you built for a hard question. Protect one clean 45-minute block and keep your focus intact.",
    "highlight": "==A five-second message check fragments the next twenty minutes of reasoning.==",
    "quote": "Key idea: Switching attention to a quick check leaves residue that lowers performance on the next task. (Cal Newport, Deep Work)",
    "needsCheck": true,
    "takeaways": [
      "Batch all messages and group chats into breaks between study blocks.",
      "A single uninterrupted 45-minute block beats two hours of fragmented desk time."
    ],
    "tip": "Before your next {subject} block after {lectureName}, put your phone out of reach for 40 minutes.",
    "checkNote": "Verify Sophie Leroy attention residue study details in Deep Work Chapter 1.",
    "courseIds": [
      "118",
      "141"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Attention Residue",
        "Steady gain"
      ],
      "alt": "Flow of Attention Residue"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_deep_work_2",
    "source": "Deep Work",
    "author": "Cal Newport",
    "ideaName": "The Shutdown Ritual",
    "situation": "College or job leaving only tired hours",
    "idea": "Working late into the night without a clean stopping boundary blurs rest and study, leaving your brain tired the next morning. A fixed shutdown ritual—reviewing what you finished, writing tomorrow's starting plan, and closing your workspace—signals your mind to stop ruminating. That mental rest lets your cognitive stamina recover for the next day's deep block. Without that closing ritual, unfinished worries follow you into rest and sleep.",
    "gateApply": "When college or work leaves you studying from 9 PM to 11 PM, stretching past midnight to squeeze in one more DBMS Normalization lecture wrecks tomorrow's focus. End cleanly at 11 PM: jot down the exact slide or PYQ number where you stopped, close all tabs, and go to sleep. Tomorrow night you will start in ten seconds without wasting energy.",
    "seniorTalk": "Studying until you pass out feels heroic for two days and ruins the rest of the week. Stop on schedule, write tomorrow's first step, and let your brain actually rest overnight.",
    "highlight": "==A clean shutdown ritual protects tomorrow's focus better than exhausted late-night cramming.==",
    "quote": "Key idea: Ending work at a fixed time with tomorrow's plan written down restores cognitive stamina. (Cal Newport, Deep Work)",
    "needsCheck": true,
    "checkNote": "Verify exact Shutdown Ritual framing in Deep Work Rule #4.",
    "takeaways": [
      "Write tomorrow's exact starting point before closing your notebook.",
      "Guilt-free rest prevents burnout during long multi-month preparation."
    ],
    "tip": "Write down the exact next video or PYQ for {chapterName} before closing {lectureName} tonight.",
    "courseIds": [
      "67"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of The Shutdown Ritual"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_deep_work_3",
    "source": "Deep Work",
    "author": "Cal Newport",
    "ideaName": "Embrace Boredom",
    "situation": "Spending too long on one question",
    "idea": "Reaching for stimulation the second you feel bored trains your brain to reject slow thinking. To reverse that, the book suggests scheduling internet blocks—say, waiting in a grocery line without pulling out your phone—so your mind rebuilds tolerance for boredom. Sitting calmly with mild discomfort is what lets you hold complex chains of thought together.",
    "gateApply": "Hard GATE questions in Operating Systems synchronization or Theory of Computation decidability often feel dull and slow for the first three minutes while you set up the model. If you jump to the solution PDF the moment your brain gets bored, you never build exam stamina. Sit with a tough question for five quiet minutes, sketch the states or semaphore trace, and let your mind settle.",
    "seniorTalk": "Most people don't quit a hard question because they can't solve it; they quit because the first three minutes feel boring. Stay with the discomfort a little longer and your brain will engage.",
    "highlight": "==Don't reach for the solution the second a hard problem feels slow.==",
    "quote": "Key idea: Resisting instant distraction during dull moments strengthens your capacity for deep concentration. (Cal Newport, Deep Work)",
    "needsCheck": true,
    "checkNote": "Verify framing of Rule #2 Embrace Boredom in Deep Work.",
    "takeaways": [
      "Wait at least five minutes before opening any hint or solution.",
      "Practicing boredom tolerance during study carries directly into a 3-hour exam."
    ],
    "tip": "During your next practice set for {subject}, wait five full minutes before checking any solution.",
    "courseIds": [
      "35",
      "38"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Embrace Boredom",
        "Steady gain"
      ],
      "alt": "Flow of Embrace Boredom"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Stuck 5 min",
        "Plug n = 2",
        "Eliminate options",
        "Verify survivor"
      ],
      "alt": "Flow for breaking out of a stuck question"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_mind_for_numbers_1",
    "source": "A Mind for Numbers",
    "author": "Barbara Oakley",
    "ideaName": "Focused vs. Diffuse Mode",
    "situation": "Spending too long on one question",
    "idea": "The brain switches between two modes: Focused Mode for tight, step-by-step analysis, and Diffuse Mode for relaxed, big-picture connections. Pushing Focused Mode harder on a problem where you are stuck triggers the Einstellung effect, trapping you in the wrong approach. Stepping away for a short walk lets Diffuse Mode reset your perspective and spot a fresh angle. Switching modes deliberately solves knots that brute force misses.",
    "gateApply": "Suppose you are stuck for fifteen minutes on a Probability Bayes' theorem setup or a tricky Linear Algebra rank proof. Staring harder at the same wrong equation keeps you trapped in tunnel vision. Mark the question, stand up for five minutes of water or walking without your phone, and come back with a blank sheet. Often the flaw in your initial assumption jumps out immediately.",
    "seniorTalk": "Forcing a stuck problem for thirty straight minutes doesn't make you disciplined; it just locks you into the same mistake. Step back for five minutes, clear your head, and look again.",
    "highlight": "==When tunnel vision hits, a five-minute screen-free break resets your problem-solving angle.==",
    "quote": "Key idea: Alternating focused analysis with relaxed breaks lets your subconscious untangle stuck problems. (Barbara Oakley, A Mind for Numbers)",
    "needsCheck": true,
    "takeaways": [
      "Never spend a break scrolling your phone; that blocks Diffuse Mode.",
      "Switching to a blank sheet after a short walk breaks mental tunnel vision."
    ],
    "tip": "After {lectureName}, take a 5-minute screen-free walk if anything in {chapterName} felt tangled.",
    "checkNote": "Verify Focused vs Diffuse Mode framing in A Mind for Numbers Chapter 2.",
    "courseIds": [
      "141"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Deliberate",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Deliberate"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Stuck 5 min",
        "Plug n = 2",
        "Eliminate options",
        "Verify survivor"
      ],
      "alt": "Flow for breaking out of a stuck question"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_mind_for_numbers_2",
    "source": "A Mind for Numbers",
    "author": "Barbara Oakley",
    "ideaName": "Chunking Core Concepts",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Working memory holds only about four slots, so memorizing disconnected facts breaks down under load. A chunk bundles related steps by meaning—just as experienced musicians read an entire musical phrase as one unit rather than separate notes. Once ideas are bound together by why they work, one mental slot holds an entire chain.",
    "gateApply": "Two months after finishing Computer Networks, trying to remember every TCP congestion window rule separately feels impossible. Instead, chunk the whole mechanism into one story: slow start doubles until ssthresh, congestion avoidance adds one MSS, and triple duplicate ACK halves it. Once you own that single mental chunk, you can reconstruct every TCP numerical without memorizing ten separate cases. One clean story beats ten loose rules.",
    "seniorTalk": "Forgetting an old subject happens when you stored twenty loose formulas instead of two or three clear ideas. Rebuild the core story of the chapter, and the formulas will follow naturally.",
    "highlight": "==Compress scattered formulas into one connected story so your memory can hold them.==",
    "quote": "Key idea: True chunks compress complex steps into single unified ideas that free up working memory. (Barbara Oakley, A Mind for Numbers)",
    "needsCheck": true,
    "checkNote": "Verify exact chunking definition wording in A Mind for Numbers Chapter 4.",
    "takeaways": [
      "Group related formulas around one underlying physical or algorithmic mechanism.",
      "One solid mental chunk takes far less effort to revise than ten isolated rules."
    ],
    "tip": "Compress {lectureName} into one 2-line 'big picture' summary at the top of your {chapterName} page.",
    "courseIds": [
      "37"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "Chunking Core Concepts"
          ]
        }
      ],
      "alt": "Grouping focus for Chunking Core Concepts"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_mind_for_numbers_3",
    "source": "A Mind for Numbers",
    "author": "Barbara Oakley",
    "ideaName": "Illusion of Competence",
    "situation": "Understood the lecture but blanked on the PYQ",
    "idea": "Looking at a solved solution or highlighting a page creates a false sense of mastery because the answer sits right in front of you. For example, watching someone solve a calculus integral feels effortless until you face a blank exam page alone. Only solving a problem cold with the book closed tests real recall.",
    "gateApply": "Watching an instructor derive Master Theorem cases or K-Map prime implicants feels completely clear on screen. Yet when a GATE question asks you to simplify a 4-variable Boolean expression with don't-cares on your own, you hesitate. Close the video right after a worked example, copy just the question onto rough paper, and solve it from scratch without peeking. Writing it cold exposes every hidden hesitation.",
    "seniorTalk": "Nodding along with a good teacher is the easiest trap in GATE prep. Understanding someone else's solution is step one. Proving you can write it yourself with the screen off is step two.",
    "highlight": "==Understanding a teacher's solution is not the same as solving it yourself.==",
    "quote": "Key idea: Having a solution in front of you tricks your brain into mistaking recognition for mastery. (Barbara Oakley, A Mind for Numbers)",
    "needsCheck": true,
    "checkNote": "Verify exact phrasing of Illusion of Competence in A Mind for Numbers.",
    "takeaways": [
      "Highlight sparingly; excessive highlighting replaces active thinking.",
      "Re-solve at least one example from each video with the screen paused."
    ],
    "tip": "Pick one solved example from {lectureName} and re-do it on blank paper without looking.",
    "courseIds": [
      "36"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pause video",
        "Try 2 min",
        "Check gap",
        "Re-solve cold"
      ],
      "alt": "Flow from pausing the lecture to solving the PYQ cold"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_learning_how_to_learn_1",
    "source": "Learning How to Learn",
    "author": "Barbara Oakley & Terrence Sejnowski",
    "ideaName": "Spaced Repetition & Sleep",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Cramming ten hours into a single day builds fragile connections that wash away quickly. Spacing shorter reviews across days gives your brain time between sessions to strengthen synapses during sleep. Overnight rest clears metabolic waste and cements the patterns you practiced while awake, making spaced recall far more durable than marathon cramming. Short sessions spread across days build stronger links than one exhausted sitting.",
    "gateApply": "If you finished Discrete Maths Set Theory and Group Theory in August and never looked back, October revision feels like starting over. Instead of a 6-hour panic marathon, spend 15 minutes every Saturday morning recalling group axioms and poset properties before starting new topics. Three short spaced touches keep an old subject warm while you move forward. Fifteen focused minutes beats a six-hour panic.",
    "seniorTalk": "You don't forget old subjects because you have a bad memory. You forget them because you never gave your brain a second touch after finishing the chapter.",
    "highlight": "==Short spaced touches keep an old subject alive far better than one panic marathon.==",
    "quote": "\"Testing yourself is worth far more than re-reading.\" — Barbara Oakley & Terrence Sejnowski, Learning How to Learn",
    "needsCheck": true,
    "checkNote": "Verify exact quote attribution in Learning How to Learn.",
    "takeaways": [
      "Schedule 15-minute weekend touchpoints for subjects finished over a month ago.",
      "Sleeping after a study block helps consolidate what you practiced."
    ],
    "tip": "Set a 10-minute recall check for {chapterName} two days from now in your study log.",
    "courseIds": [
      "5"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of Spaced Repetition & Sleep"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_ultralearning_1",
    "source": "Ultralearning",
    "author": "Scott H. Young",
    "ideaName": "Directness Over Proxy Work",
    "situation": "Last weeks before the exam: revise or learn new?",
    "idea": "Directness means learning by doing the exact thing you want to get good at, rather than comfortable proxy activities. Reading about swimming or summarizing notes feels productive, yet it transfers poorly to the real test. If the target is solving timed problems, your study hours should look as close to timed problem-solving as possible. Real skill grows fastest when practice mirrors the actual test.",
    "gateApply": "In the final weeks before GATE, rewriting pretty notes or re-watching full 90-minute videos is comfortable proxy work. The actual exam tests solving mixed 1-mark and 2-mark questions under a three-hour clock. Spend your final weeks revising short trap sheets and solving timed PYQ sets across subjects. If you still have a small high-yield topic left, pair a quick read directly with its PYQs.",
    "seniorTalk": "In the last month, neat notebooks won't write your exam for you. Practicing timed questions feels harder than re-reading notes, which is exactly why it moves your score. Do what the exam actually tests.",
    "highlight": "==Spend the final weeks doing the exact task the exam tests: timed questions.==",
    "quote": "\"Directness is learning by directly doing the thing you want to become good at.\" — Scott H. Young, Ultralearning",
    "needsCheck": true,
    "checkNote": "Verify exact quote wording in Ultralearning Chapter 4.",
    "takeaways": [
      "Measure final-month prep by mixed timed questions solved, not pages re-read.",
      "Only add a new topic late if you have time to solve its PYQs too."
    ],
    "tip": "Solve two timed PYQs related to {lectureName} in {subject} right after this video.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "New fringe topic",
        "Wet mortar",
        "Shaky recall"
      ],
      "right": [
        "Core short notes",
        "Mixed PYQs",
        "Solid marks"
      ],
      "alt": "Comparing late new topics against polishing core subjects"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_ultralearning_2",
    "source": "Ultralearning",
    "author": "Scott H. Young",
    "ideaName": "Drilling the Bottleneck",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Repeating an entire routine wastes time on steps you already know while your weak link stays broken. In his language and coding projects, he used drilling: isolating one weak piece—like pronunciation tones or syntax—and practicing just that slice with fast feedback before plugging it back into the whole task.",
    "gateApply": "If you lose six marks per mock to NAT rounding errors, signed-overflow slips in C, or off-by-one indexing in arrays, taking more full mocks alone won't fix the leak. Pull out fifteen NAT and C-output questions, drill only those carefully for thirty minutes, and verify every sign and decimal rule. Once that single bottleneck is clean, your overall mock accuracy climbs immediately.",
    "seniorTalk": "Losing marks to silly slips hurts more than not knowing the topic. Don't just tell yourself 'I'll be careful next time.' Drill the exact type of slip for thirty minutes until it stops happening.",
    "highlight": "==Isolate your single biggest mark-leaking mistake and drill just that knot.==",
    "quote": "Key idea: Breaking a complex skill down to drill its weakest sub-step accelerates mastery. (Scott H. Young, Ultralearning)",
    "needsCheck": true,
    "checkNote": "Verify Principle 4 Drill framing in Ultralearning.",
    "takeaways": [
      "Practice your most frequent error type in focused 20-minute bursts.",
      "Targeted drills fix leaks faster than taking back-to-back full mocks."
    ],
    "tip": "Check {lectureName} for one boundary condition or sign trap you could misread in a NAT.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Drilling the Bottleneck"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_art_of_learning_1",
    "source": "The Art of Learning",
    "author": "Josh Waitzkin",
    "ideaName": "Making Smaller Circles",
    "situation": "Skipping a subject out of fear",
    "idea": "Beginners often try to memorize dozens of complex scenarios at once and end up overwhelmed. Studying a tiny fundamental position—like a chess endgame with just three pieces—reveals the core principles clearly. Once you feel how those few pieces interact, you can scale up to full complexity without feeling lost. Depth on a tiny model beats skimming dozens of complex variations.",
    "gateApply": "Operating Systems Deadlocks or DBMS Concurrency Control looks huge when you try to memorize every theorem together. Shrink the circle: take a two-transaction schedule with two data items, and trace conflict serializability and view serializability by hand. Once that tiny 2x2 schedule makes total sense, 4-transaction GATE schedules become routine. Small traces make big schedules feel straightforward. That habit turns intimidating system topics into simple, manageable building blocks.",
    "seniorTalk": "Big chapters only look scary from the outside. Shrink the problem down to two variables or two states, master that tiny case completely, and the full chapter opens up. Start tiny and build up cleanly.",
    "highlight": "==Master a tiny 2-element example first, and the full chapter stops looking scary.==",
    "quote": "\"The key to pursuing excellence is to embrace an organic, long-term learning process.\" — Josh Waitzkin, The Art of Learning",
    "needsCheck": true,
    "checkNote": "Verify exact quote wording in The Art of Learning.",
    "takeaways": [
      "Shrink intimidating topics down to the smallest non-trivial example first.",
      "Deeply understanding one base mechanism beats skimming ten variations."
    ],
    "tip": "Draw the smallest possible 2-step example for the main idea in {lectureName}.",
    "courseIds": [
      "38",
      "67"
    ],
    "ideaDiagram": {
      "type": "linkedList",
      "pointer": "ptr ->",
      "nodes": [
        "Base case",
        "Next step",
        "End"
      ],
      "alt": "Linked structure showing Making Smaller Circles"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 topic",
        "Solve 3 basics",
        "Build momentum"
      ],
      "alt": "Flow for starting an avoided subject with 3 basic questions"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_art_of_learning_2",
    "source": "The Art of Learning",
    "author": "Josh Waitzkin",
    "ideaName": "Using Adversity as Training",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Waiting for silent, ideal conditions makes you fragile when real life gets noisy. During chess tournaments, when opponents tapped pens or noisy heaters rattled, he trained himself to use those disruptions as triggers to sharpen focus rather than excuses to lose composure. Turning imperfect conditions into training keeps you steady under pressure.",
    "gateApply": "In a real exam hall, someone coughs, an invigilator walks by, or the mouse feels stiff. If you only ever study in dead silence with zero friction, small annoyances will rattle you. When household noise or a slow afternoon hits during your study block, practice returning your eyes to the rough sheet calmly instead of throwing away the whole hour.",
    "seniorTalk": "Perfect study conditions are rare, and the exam center won't be a silent library either. Learning to refocus after a small interruption is a real skill you can practice today.",
    "highlight": "==Practice returning calmly to your rough sheet when conditions aren't ideal.==",
    "quote": "Key idea: Using imperfect conditions as training builds composure when stakes are high. (Josh Waitzkin, The Art of Learning)",
    "needsCheck": true,
    "checkNote": "Verify framing of 'Making Sandwiches' / adversity training in The Art of Learning.",
    "takeaways": [
      "Don't scrap a whole study hour just because the first ten minutes got interrupted.",
      "Calm recovery after a distraction is a skill you will use on exam day."
    ],
    "tip": "If interrupted during {chapterName} today, take one breath and resume from your last line in {lectureName}.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Using Adversity as",
        "Steady gain"
      ],
      "alt": "Flow of Using Adversity as Training"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_peak_1",
    "source": "Peak",
    "author": "Anders Ericsson & Robert Pool",
    "ideaName": "Deliberate Practice vs. Naive Practice",
    "situation": "Low mock score",
    "idea": "Repeating what you already know—called naive practice—leads to a quick plateau, like an experienced driver whose skill stops improving after year two despite thousands of miles. Deliberate practice targets specific weaknesses just outside your comfort zone, uses immediate feedback, and adjusts your method so mental representations keep sharpening.",
    "gateApply": "Solving fifty easy Digital Logic K-Map questions you already get right feels good, yet your mock score stays stuck at 32. Switch to deliberate practice: pick the ten Computer Networks IPv4 subnetting or Pipelining hazard questions you keep missing, check the exact step where your logic broke, and re-solve similar problems until your mental model is clear. Fixing ten missed problems beats fifty easy ones.",
    "seniorTalk": "Comfortable practice protects your ego, not your score. If your mock marks haven't budged in a month, stop repeating easy chapters and spend thirty minutes on the exact questions you hate.",
    "highlight": "==Repeating what you already know feels productive, yet only targeted struggle raises your score.==",
    "quote": "\"The right sort of practice carried out over a sufficient period of time leads to improvement.\" — Anders Ericsson, Peak",
    "needsCheck": true,
    "checkNote": "Verify exact quote wording in Peak Chapter 1.",
    "takeaways": [
      "Count how many uncomfortable problems you fixed, not just total questions solved.",
      "Immediate feedback on errors is essential for building sharper mental models."
    ],
    "tip": "Pick one weak question type from your last mock or PYQ set and solve three examples carefully.",
    "courseIds": [
      "36",
      "37",
      "118"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Deliberate Practice vs. Naive Practice"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_peak_2",
    "source": "Peak",
    "author": "Anders Ericsson & Robert Pool",
    "ideaName": "Building Mental Representations",
    "situation": "Understood the lecture but blanked on the PYQ",
    "idea": "Experts don't just memorize isolated facts; they build structured mental representations that let them see patterns at a glance. A chess master sees relationships between pieces rather than thirty-two separate squares. Building those internal maps takes active comparison between what you expected and what actually happened. Good mental pictures let you spot mistakes before they compound. Those internal maps let experts spot subtle traps before they even finish reading.",
    "gateApply": "In Trees and Heaps, beginners memorize insert and delete code line by line and still get lost on GATE tree-property questions. Instead, build a visual map of invariants: BST means in-order is sorted; Max-Heap means every parent dominates its children. When a tricky question asks about array indices or worst-case height, you reason straight from the invariant. Strong invariants hold up even on twisted questions.",
    "seniorTalk": "If you forget code syntax, don't panic. Focus on the visual picture and the rule that never breaks inside the data structure. Clear mental pictures survive exam stress much better than memorized lines.",
    "highlight": "==Learn the visual invariant of a structure rather than memorizing isolated lines.==",
    "quote": "Key idea: Experts rely on structured mental representations to spot patterns and catch errors quickly. (Anders Ericsson, Peak)",
    "needsCheck": true,
    "checkNote": "Verify exact mental representations phrasing in Peak Chapter 3.",
    "takeaways": [
      "Ask what property stays true after every step of an algorithm.",
      "Sketching the state diagram builds stronger recall than reading text alone."
    ],
    "tip": "Sketch one visual diagram or invariant for the core concept in {lectureName}.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "Building Mental Representations"
          ]
        }
      ],
      "alt": "Grouping focus for Building Mental Representations"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pause video",
        "Try 2 min",
        "Check gap",
        "Re-solve cold"
      ],
      "alt": "Flow from pausing the lecture to solving the PYQ cold"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_only_study_guide_1",
    "source": "The Only Study Guide You'll Ever Need",
    "author": "Jade Bowler",
    "ideaName": "Blurting for Honest Recall",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Reading over neat notes tricks you into thinking you remember everything on the page. With blurting, you close your notebook, write every fact you recall on a blank sheet—say, all cell organelles from memory—and then open the book with a second pen color to fill in what you missed.",
    "gateApply": "When revising DBMS Normalization or OS Page Replacement two months later, don't read your notebook from page one. Grab a blank sheet, set a five-minute timer, and blurt out 2NF, 3NF, BCNF definitions and lossless-join rules. Open your notes with a red pen to add what you forgot. Next week, you only need to review the red ink. Focus only on what you missed.",
    "seniorTalk": "Re-reading old notebooks puts you to sleep and hides what you forgot. Spend five minutes dumping everything onto blank paper first. Seeing the gaps in red ink makes revision twice as fast.",
    "highlight": "==Blurt on blank paper first, then use a second pen to expose what you forgot.==",
    "quote": "Key idea: Writing everything you remember before checking notes reveals your true blind spots. (Jade Bowler, The Only Study Guide You'll Ever Need)",
    "needsCheck": true,
    "checkNote": "Verify blurting method description in The Only Study Guide You'll Ever Need.",
    "takeaways": [
      "Five minutes of blank-paper recall beats thirty minutes of passive reading.",
      "Reviewing only the missed parts cuts revision time down sharply."
    ],
    "tip": "Take a blank sheet after {lectureName} and blurt the key points of {chapterName} in three minutes.",
    "courseIds": [
      "38",
      "67"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Blurting for Honest Recall"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Drop",
          "items": [
            "Self-doubt",
            "Comparison"
          ]
        },
        {
          "label": "Keep",
          "items": [
            "Next question",
            "Clean notes"
          ]
        }
      ],
      "alt": "Dropping self-doubt and keeping focus on the next question"
    }
  },
  {
    "id": "card_only_study_guide_2",
    "source": "The Only Study Guide You'll Ever Need",
    "author": "Jade Bowler",
    "ideaName": "Guilt-Free Rest & Burnout Prevention",
    "situation": "College or job leaving only tired hours",
    "idea": "Studying with constant guilt during breaks means you neither learn well nor rest well. Scheduling deliberate downtime—where you close the books without shame—lets your energy recharge so your actual study blocks stay sharp. Sustainable multi-month prep depends on protecting rest just as seriously as protecting study hours. Rested minds retain complex ideas far better than exhausted ones. Protecting downtime keeps your curiosity alive across demanding multi-month schedules.",
    "gateApply": "If you work or attend college all day and spend Sunday evening feeling guilty for taking two hours off, Monday's Operating Systems or Algorithms session suffers too. Pick one clean 90-minute evening block on busy days, give it full attention, and then close your desk guilt-free. Rested focus on 90 minutes beats four half-asleep hours. Protect your sleep and recovery every week.",
    "seniorTalk": "Half-studying while scrolling and half-resting while feeling guilty is the fastest path to burnout. Give your short block honest effort, then close the book and rest without apology. Rest well so tomorrow stays sharp.",
    "highlight": "==Guilt-free rest keeps multi-month preparation alive when your schedule is tight.==",
    "quote": "Key idea: Deliberate, guilt-free rest protects the energy needed for sustained study over months. (Jade Bowler, The Only Study Guide You'll Ever Need)",
    "needsCheck": true,
    "checkNote": "Verify exact rest/burnout chapter framing in Jade Bowler's book.",
    "takeaways": [
      "A sharp 90-minute block beats four distracted, exhausted hours.",
      "Schedule your off-hours deliberately so breaks don't feel like failure."
    ],
    "tip": "After finishing {lectureName}, decide your exact stop time tonight so your rest stays guilt-free.",
    "courseIds": [
      "45",
      "38"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Deliberate",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Deliberate"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_straight_a_1",
    "source": "How to Become a Straight-A Student",
    "author": "Cal Newport",
    "ideaName": "Pseudo-Work Elimination",
    "situation": "Backlog piling up",
    "idea": "Total hours spent at a desk mean little if focus is low. The book frames output as Time Spent multiplied by Intensity of Focus—so one focused library hour without chat tabs produces more real problem-set progress than three distracted dorm hours with a TV running in the background.",
    "gateApply": "Suppose you sit at your desk for five hours trying to clear a C Programming and Data Structures backlog, yet keep switching tabs and chatting. Your intensity is near zero, so the backlog barely moves. Cut the target to two crisp 50-minute high-intensity blocks—one for watching, one for solving five PYQs—and watch how much faster the backlog shrinks. Clean blocks beat long, scattered evenings.",
    "seniorTalk": "Ten hours of half-awake desk time is just pseudo-work. It makes you feel tired without moving the needle. Two sharp 50-minute blocks with zero tabs open will clear more backlog than a whole sloppy evening.",
    "highlight": "==Cut distracted tabs so ninety intense minutes replace four sloppy evening hours.==",
    "quote": "Key idea: Work accomplished equals time spent multiplied by intensity of focus. (Cal Newport, How to Become a Straight-A Student)",
    "needsCheck": true,
    "checkNote": "Verify exact formula wording in How to Become a Straight-A Student Part 1.",
    "takeaways": [
      "Short high-intensity blocks clear backlogs faster than long unfocused marathons.",
      "Measure your day by focused blocks completed, not desk-clock hours."
    ],
    "tip": "Run one strict 45-minute zero-tab block for {subject} right after {lectureName}.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "Pseudo-Work Elimination"
          ]
        }
      ],
      "alt": "Grouping focus for Pseudo-Work Elimination"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_straight_a_2",
    "source": "How to Become a Straight-A Student",
    "author": "Cal Newport",
    "ideaName": "The Quiz-and-Recall Method",
    "situation": "Understood the lecture but blanked on the PYQ",
    "idea": "Passive review means reading notes until they feel familiar. The quiz-and-recall method turns your notes into question prompts and forces you to explain the answer out loud or on paper without peeking. Struggling to reconstruct the explanation exposes weak spots right away, long before an exam tests them. Testing yourself early turns passive notes into usable knowledge. Prompt-based review turns passive notebooks into fast, reliable recall tools.",
    "gateApply": "Instead of writing long paragraphs during a Computer Networks lecture on CSMA/CD or Distance Vector Routing, write three questions in the margin: 'Why is minimum frame size 2 * Tp * B?' or 'Why does count-to-infinity happen?'. The next day, answer those three questions on rough paper without opening the notebook, then check only what you missed. Answering cold reveals what actually stuck.",
    "seniorTalk": "Notes are useless if you only read them like a storybook. Turn every topic into two or three sharp 'why' questions and test yourself before moving on. That is how lectures turn into marks.",
    "highlight": "==Turn every lecture into two 'why' questions and answer them without peeking.==",
    "quote": "Key idea: Active self-quizzing exposes gaps far earlier than passive review. (Cal Newport, How to Become a Straight-A Student)",
    "needsCheck": true,
    "checkNote": "Verify Quiz-and-Recall terminology in How to Become a Straight-A Student.",
    "takeaways": [
      "Write question prompts in your note margins instead of copying every word.",
      "Explaining 'why' a condition exists prevents formula mix-ups in MCQs."
    ],
    "tip": "Write two 'why' questions in the margin of your {lectureName} notes for tomorrow's recall.",
    "courseIds": [
      "37"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of The Quiz-and-Recall Method"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pause video",
        "Try 2 min",
        "Check gap",
        "Re-solve cold"
      ],
      "alt": "Flow from pausing the lecture to solving the PYQ cold"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_win_at_college_1",
    "source": "How to Win at College",
    "author": "Cal Newport",
    "ideaName": "Ask the Big Question in Notes",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Students often copy every slide and formula without capturing the central problem a topic solves. In technical classes, writing the big question—such as 'Why does this algorithm beat brute force?'—at the top of the page keeps the forest visible through the trees when you revise weeks later.",
    "gateApply": "Two months after studying OS Virtual Memory, seeing a page full of TLB formulas feels alien if you forgot what problem they solve. Put one big question at the top of the page: 'How do we translate virtual addresses fast without blowing up memory size?'. That single line anchors page tables, multi-level paging, and effective access time together. One clear question anchors the entire page.",
    "seniorTalk": "When you forget an old chapter, it is usually because you lost the big question it was answering. Anchor each topic to the problem it solves, and the details come back much easier.",
    "highlight": "==Anchor every chapter to the one big problem it was invented to solve.==",
    "quote": "Key idea: Capturing the central question behind a topic keeps details organized for later recall. (Cal Newport, How to Win at College)",
    "needsCheck": true,
    "checkNote": "Verify exact note-taking tip in How to Win at College.",
    "takeaways": [
      "Start each chapter's notes with a one-sentence problem statement.",
      "Context makes formulas easier to reconstruct if you forget a detail."
    ],
    "tip": "Write the one central problem solved by {lectureName} at the top of your {chapterName} page.",
    "courseIds": [
      "38"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of Ask the Big Question in Notes"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_productivity_project_1",
    "source": "The Productivity Project",
    "author": "Chris Bailey",
    "ideaName": "Matching Hard Work to Peak Energy",
    "situation": "College or job leaving only tired hours",
    "idea": "Time, attention, and energy are three separate resources. Putting your hardest analytical work into your lowest-energy hours wastes both time and morale, even if the clock says you studied for two hours. Tracking when your mind feels sharpest and assigning tough thinking to that window multiplies output without adding extra hours. Protecting your sharpest hours for hard thinking prevents wasted afternoons.",
    "gateApply": "If you come back drained from college or work at 8 PM, forcing yourself to learn new Dynamic Programming recurrences or Automata proofs at night leads to slow frustration. Instead, protect 45 minutes in the early morning before classes for new heavy concepts, and use tired evening hours for lighter tasks like reviewing flashcards or organizing your mistake log. Match task difficulty to your energy.",
    "seniorTalk": "You can't fight a dead battery with sheer stubbornness. Save your sharpest 45 minutes of the day for the hardest subject, and use tired hours for lighter review. Use peak hours for heavy thinking.",
    "highlight": "==Match your hardest GATE concepts to your sharpest energy window, not leftover hours.==",
    "quote": "Key idea: Managing time, attention, and energy together matters more than working longer hours. (Chris Bailey, The Productivity Project)",
    "needsCheck": true,
    "checkNote": "Verify exact framing of time/attention/energy in The Productivity Project.",
    "takeaways": [
      "Do new derivations and tough PYQs when your mind is freshest.",
      "Save tired evening slots for note cleanup, flashcards, or revising easy formulas."
    ],
    "tip": "Solve 2 timed PYQs on {lectureName} in {chapterName} without notes and log any mistake in one line.",
    "courseIds": [
      "45",
      "35"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "Matching Hard Work"
          ]
        }
      ],
      "alt": "Grouping focus for Matching Hard Work to Peak Energy"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_productivity_project_2",
    "source": "The Productivity Project",
    "author": "Chris Bailey",
    "ideaName": "The Rule of Three",
    "situation": "Backlog piling up",
    "idea": "Writing a twelve-item daily list feels ambitious in the morning and discouraging by night when nine items remain unchecked. Picking just three meaningful wins before the day starts forces clear prioritization. Focusing on three concrete outcomes keeps you moving forward without drowning in an endless checklist. Finishing three concrete priorities builds real momentum by evening. Clear daily limits keep your attention sharp instead of scattering across twelve half-done chores.",
    "gateApply": "When your GATE backlog spans three subjects, writing 'finish CN, revise DBMS, solve 40 Algo PYQs, watch 4 OS lectures' guarantees failure by dinner. Pick just three realistic wins for the day: finish one OS Scheduling lecture, solve eight PYQs on it, and revise one page of Discrete Logic. Three completed wins beat twelve half-started tasks. Small realistic lists beat giant ones.",
    "seniorTalk": "An overloaded to-do list creates fake guilt every single night. Cut your daily plan down to three concrete wins you can actually finish, and build momentum from checking all three off.",
    "highlight": "==Three finished wins today beat twelve half-started tasks on an impossible list.==",
    "quote": "Key idea: Choosing three clear daily priorities prevents overwhelm and drives real completion. (Chris Bailey, The Productivity Project)",
    "needsCheck": true,
    "checkNote": "Verify Rule of 3 framing in The Productivity Project.",
    "takeaways": [
      "Cap your daily study plan at three concrete, finishable tasks.",
      "Finishing a smaller plan builds far more momentum than failing a huge one."
    ],
    "tip": "Write down just three realistic study wins for tomorrow, starting with {chapterName}.",
    "courseIds": [
      "5",
      "37",
      "38",
      "67"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "The Rule of"
          ]
        }
      ],
      "alt": "Grouping focus for The Rule of Three"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_gtd_1",
    "source": "Getting Things Done",
    "author": "David Allen",
    "ideaName": "Closing Open Loops",
    "situation": "Backlog piling up",
    "idea": "Unfinished tasks become open loops that keep tugging at your attention even while you try to focus elsewhere. Writing each one down in a trusted system and defining the next physical action stops that noise: 'Sort out taxes' stays vague and avoided, while 'Find last year's tax form' is concrete enough to start.",
    "gateApply": "'Revise OS' is an open loop, not an action, which is why you keep postponing it every week. Replace it with 'solve 5 PYQs on Round Robin and draw each Gantt chart'. Now your brain knows exactly when you have started and when you are done, freeing up working memory for the lecture in front of you. Concrete steps get started right away.",
    "seniorTalk": "That heavy feeling at night is often not the syllabus itself. It is twenty half-decisions you are carrying in your head. Put them on paper as concrete actions so you stop juggling them.",
    "highlight": "==If you can't picture yourself doing it, it isn't a next action yet.==",
    "quote": "\"Your mind is for having ideas, not holding them.\" — David Allen, Getting Things Done",
    "needsCheck": false,
    "takeaways": [
      "Write concrete actions with a question count, not broad subject names.",
      "Keep one trusted task list instead of scattering reminders across five places."
    ],
    "tip": "Before closing {lectureName}, write tomorrow's exact starting task: 'Solve 5 PYQs on {chapterName}' on your rough sheet.",
    "courseIds": [
      "38"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Vague task",
        "Sort out taxes",
        "Stays avoided"
      ],
      "right": [
        "Next action",
        "Find last form",
        "Easy to start"
      ],
      "alt": "Comparing a vague task like sort out taxes against a concrete next action"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Revise OS (vague)",
        "Solve 5 Round Robin",
        "Draw Gantt charts",
        "Clear finish"
      ],
      "alt": "Turning Revise OS into solving 5 Round Robin PYQs and drawing Gantt charts"
    },
    "seniorDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "In your head",
          "items": [
            "20 half-decisions",
            "Nighttime stress"
          ]
        },
        {
          "label": "On paper",
          "items": [
            "Next actions",
            "Calm focus"
          ]
        }
      ],
      "alt": "Sorting half-decisions out of your head onto paper"
    }
  },
  {
    "id": "card_eat_that_frog_1",
    "source": "Eat That Frog!",
    "author": "Brian Tracy",
    "ideaName": "Tackling the Hardest Task First",
    "situation": "Skipping a subject out of fear",
    "idea": "Leaving your hardest task for later drains energy all morning because you keep dreading it. Eating that 'frog' first thing—like drafting a tough report before opening email—creates immediate relief and momentum, making every smaller task afterward feel much lighter.",
    "gateApply": "If you dread Computer Architecture Pipelining or Compiler Design SDT, pushing it to 9 PM guarantees you will find an excuse to skip it. Start your day with thirty minutes on that exact scary chapter before touching your favorite subject. Once the hardest thirty minutes are done, the rest of your study day flows with zero dread. Start your weakest topic first thing.",
    "seniorTalk": "Putting off the subject you fear makes it grow bigger in your head all day. Knock out thirty minutes of it first thing, and watch how fast the dread disappears.",
    "highlight": "==Do thirty minutes of your most dreaded topic first so it stops hanging over your day.==",
    "quote": "Key idea: Finishing your hardest, most important task first thing generates momentum for the entire day. (Brian Tracy, Eat That Frog!)",
    "needsCheck": true,
    "checkNote": "Verify exact quote vs paraphrase in Eat That Frog!.",
    "takeaways": [
      "Dreading a task for hours costs more energy than actually starting it.",
      "Move your weakest subject to your first study slot of the day."
    ],
    "tip": "Schedule your next tough {subject} topic as the very first block tomorrow morning.",
    "courseIds": [
      "86",
      "118"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Tackling the Hardest",
        "Steady gain"
      ],
      "alt": "Flow of Tackling the Hardest Task First"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 topic",
        "Solve 3 basics",
        "Build momentum"
      ],
      "alt": "Flow for starting an avoided subject with 3 basic questions"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_7_habits_1",
    "source": "The 7 Habits of Highly Effective People",
    "author": "Stephen R. Covey",
    "ideaName": "Quadrant II: Important, Not Urgent",
    "situation": "Last weeks before the exam: revise or learn new?",
    "idea": "Tasks fall into four quadrants based on urgency and importance. Urgent crises demand immediate attention, while Quadrant II holds important, non-urgent work like planning, preventive maintenance, and deep skill building. Neglecting Quadrant II turns tomorrow's small tasks into last-minute emergencies; protecting it keeps crises from piling up. Planned maintenance keeps small issues from growing into urgent disasters. Consistent upkeep prevents urgent fire-fighting from taking over your week.",
    "gateApply": "Waiting until three weeks before GATE to revise old subjects turns calm review into a Quadrant I panic emergency. Right now, treat weekly revision and mistake-log checks as non-negotiable Quadrant II work. In the final weeks, focus on revising your core subjects and mock error logs rather than chasing brand-new low-weightage topics at the cost of your main marks. Protect weekly review before crunch time.",
    "seniorTalk": "Exam-month panic is usually the bill for skipping calm weekly revision earlier. Protect your revision blocks now, and in the final weeks prioritize consolidating what you already know. Calm weekly reviews prevent last-month panic.",
    "highlight": "==Preventive revision today stops exam-month panic before it ever forms.==",
    "quote": "Key idea: Investing in important, non-urgent preparation prevents constant last-minute crises. (Stephen R. Covey, The 7 Habits of Highly Effective People)",
    "needsCheck": true,
    "checkNote": "Verify Quadrant II framing in The 7 Habits Habit 3.",
    "takeaways": [
      "Schedule revision before it becomes an emergency.",
      "In the final weeks, consolidating core marks beats chasing unfamiliar fringe topics."
    ],
    "tip": "Block 20 minutes this weekend strictly for revising an earlier {subject} chapter.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "Quadrant II Important"
          ]
        }
      ],
      "alt": "Grouping focus for Quadrant II: Important, Not Urgent"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "New fringe topic",
        "Wet mortar",
        "Shaky recall"
      ],
      "right": [
        "Core short notes",
        "Mixed PYQs",
        "Solid marks"
      ],
      "alt": "Comparing late new topics against polishing core subjects"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_7_habits_2",
    "source": "The 7 Habits of Highly Effective People",
    "author": "Stephen R. Covey",
    "ideaName": "Circle of Influence vs. Circle of Concern",
    "situation": "Comparing yourself with others",
    "idea": "Everyone has a wide Circle of Concern—things you worry about, like weather, rumors, or what other people are doing—and a smaller Circle of Influence containing things you can actually affect. Pouring energy into your Circle of Concern leaves you anxious and drained; focusing on your Circle of Influence steadily expands what you can control. Directing attention toward controllable actions lowers stress and builds agency.",
    "gateApply": "Worrying about how many mocks toppers have finished, how tough this year's GATE paper might be, or how fast peers post scores in Telegram groups sits inside your Circle of Concern. None of it adds a single mark. Shift your attention back to your Circle of Influence: today's DBMS B+ Tree lecture, five clean PYQs, and reviewing yesterday's mistakes. Stick to your own study log.",
    "seniorTalk": "You cannot control the paper difficulty or anyone else's rank. Every minute spent comparing yourself in group chats steals focus from the only thing that moves your score: your own next hour.",
    "highlight": "==Put your energy into your own next hour, not into other people's mock scores.==",
    "quote": "Key idea: Focusing on what you can directly control expands your effectiveness and reduces anxiety. (Stephen R. Covey, The 7 Habits of Highly Effective People)",
    "needsCheck": true,
    "checkNote": "Verify Circle of Influence framing in The 7 Habits Habit 1.",
    "takeaways": [
      "Mute noisy rank-prediction threads during heavy study weeks.",
      "Measure progress only against your own log from last week."
    ],
    "tip": "Solve 2 timed PYQs on {lectureName} in {chapterName} without notes and log any mistake in one line.",
    "courseIds": [
      "45",
      "67"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Circle of Influence",
        "Steady gain"
      ],
      "alt": "Flow of Circle of Influence vs. Circle of Concern"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_one_thing_1",
    "source": "The ONE Thing",
    "author": "Gary Keller & Jay Papasan",
    "ideaName": "The Domino Effect",
    "situation": "Backlog piling up",
    "idea": "A single domino can knock down another domino that is fifty percent larger, and in a short sequence that chain reaction topples something massive. Trying to push ten big targets forward at once scatters your force and moves none of them. Lining up the single most important domino first lets each finished step make the next one easier. Sequential focus compounds faster than scattered effort across ten fronts.",
    "gateApply": "When your GATE backlog spans C, DS, OS, and CN, jumping between all four subjects in one day leaves every chapter half-done. Line up one domino first: finish your remaining C Pointers and Recursion lectures, because that exact skill unlocks Linked Lists, Trees, and Graph traversals right after. One finished foundation makes the next three chapters much lighter. Finish one dependency before opening another.",
    "seniorTalk": "Trying to fix four backlogs in one afternoon just leaves you exhausted with nothing finished. Pick the one foundational chapter that unlocks the rest, knock it down first, and then move on.",
    "highlight": "==Knock down the one foundational chapter first so the rest become easier.==",
    "quote": "Key idea: Extraordinary results come from lining up the right first domino in sequence rather than multitasking. (Gary Keller, The ONE Thing)",
    "needsCheck": true,
    "checkNote": "Verify domino chain framing in The ONE Thing Chapter 2.",
    "takeaways": [
      "Finish one foundational dependency before splitting attention across multiple subjects.",
      "Sequential focus beats juggling four partial chapters."
    ],
    "tip": "Identify the single next chapter in {subject} after {chapterName} that will unlock the most topics.",
    "courseIds": [
      "45",
      "37",
      "38"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "The Domino Effect",
        "Steady gain"
      ],
      "alt": "Flow of The Domino Effect"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_essentialism_1",
    "source": "Essentialism",
    "author": "Greg McKeown",
    "ideaName": "Less But Better",
    "situation": "Last weeks before the exam: revise or learn new?",
    "idea": "The non-essentialist tries to say yes to everything and makes a millimeter of progress in a hundred directions—like a cluttered closet overflowing with clothes you never wear. The essentialist deliberately discards low-value noise to make deep progress on the vital few tasks that actually move the needle.",
    "gateApply": "With three weeks left before GATE, trying to start a brand-new reference textbook or watch ten extra marathon playlists spreads your memory thin. Say no to extra sources. Focus strictly on your core short notes, your mistake notebook, and the highest-weightage chapters across OS, DBMS, CN, Algo, and Maths. Protecting depth in the vital few beats shallow panic. Stick to your core notes and PYQs.",
    "seniorTalk": "In the final weeks, saying no to new resources feels scary, like you are missing out. In reality, knowing 80% of the syllabus deeply scores way higher than half-remembering 100%.",
    "highlight": "==Say no to extra resources late in prep so your core subjects stay sharp.==",
    "quote": "Key idea: Deliberately cutting non-essential clutter creates room for deep mastery of the vital few. (Greg McKeown, Essentialism)",
    "needsCheck": true,
    "checkNote": "Verify Essentialism phrasing.",
    "takeaways": [
      "Stick to one trusted note set and PYQs instead of hunting new playlists late.",
      "Depth on high-weightage subjects protects your score under exam stress."
    ],
    "tip": "Close any extra unused PDFs for {subject} and stick to your primary notes for {lectureName}.",
    "courseIds": [
      "37",
      "38",
      "67"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Deliberate",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Deliberate"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "New fringe topic",
        "Wet mortar",
        "Shaky recall"
      ],
      "right": [
        "Core short notes",
        "Mixed PYQs",
        "Solid marks"
      ],
      "alt": "Comparing late new topics against polishing core subjects"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_four_thousand_weeks_1",
    "source": "Four Thousand Weeks",
    "author": "Oliver Burkeman",
    "ideaName": "Embracing Finitude",
    "situation": "Comparing yourself with others",
    "idea": "An average human life spans roughly eighty years, so trying to clear every possible task before feeling calm is a losing game. Accepting that limit forces honest choices—like picking two meaningful projects and letting the inbox stay imperfect—so you can give real presence to what matters today.",
    "gateApply": "Someone online will have solved more test series, watched a different coaching batch, or read extra textbooks. You have finite hours before exam day, and you cannot do every resource on the internet. Accept that limit calmly, commit to finishing your chosen syllabus and PYQs well, and give today's study block your full presence without FOMO. Choosing depth in your own plan beats endless comparison.",
    "seniorTalk": "The fear of missing some secret resource never ends if you let it run your schedule. You don't need to do everything. You just need to do your own plan properly.",
    "highlight": "==Let other resources stay unwatched so your chosen plan gets finished properly.==",
    "quote": "Key idea: Accepting your finite limits lets you focus calmly on what actually matters today. (Oliver Burkeman, Four Thousand Weeks)",
    "needsCheck": true,
    "checkNote": "Verify Four Thousand Weeks phrasing.",
    "takeaways": [
      "One completed syllabus with PYQs beats three half-watched coaching courses.",
      "Letting go of FOMO frees up energy for actual learning."
    ],
    "tip": "Commit to your current notes for {chapterName} without searching for another source today.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_indistractable_1",
    "source": "Indistractable",
    "author": "Nir Eyal",
    "ideaName": "Internal Triggers & the 10-Minute Rule",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Most distraction does not start with an external ping; it starts with an internal trigger like boredom, confusion, or self-doubt that your brain tries to escape. Using the ten-minute rule, when you feel the urge to check your phone or switch tabs, you tell yourself you can give in after ten more minutes of focus. Usually, the urge passes before the timer ends.",
    "gateApply": "Midway through a dense Theory of Computation Turing Machine reduction or DBMS B+ Tree deletion case, confusion hits and your hand reaches for your phone. Notice that internal discomfort without judging it. Set a ten-minute timer and promise yourself you can check your phone only when it rings. By minute six, the mental fog usually clears and the urge is gone.",
    "seniorTalk": "You rarely pick up your phone because something urgent happened. You pick it up because a tough concept made you uncomfortable for ten seconds. Wait ten minutes before giving in.",
    "highlight": "==Wait ten focused minutes before giving in to any distraction urge.==",
    "quote": "Key idea: Distraction starts with internal discomfort; surfing the urge for ten minutes lets it pass. (Nir Eyal, Indistractable)",
    "needsCheck": true,
    "checkNote": "Verify 10-Minute Rule phrasing in Indistractable Chapter 4.",
    "takeaways": [
      "Name the feeling—boredom or confusion—when your hand reaches for your phone.",
      "Surfing a ten-minute timer trains your brain to stay with hard problems."
    ],
    "tip": "Use the 10-minute rule if you feel stuck during your next {subject} practice after {lectureName}.",
    "courseIds": [
      "45",
      "35",
      "67"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Internal Triggers the",
        "Steady gain"
      ],
      "alt": "Flow of Internal Triggers & the 10-Minute Rule"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_power_of_habit_1",
    "source": "The Power of Habit",
    "author": "Charles Duhigg",
    "ideaName": "Keystone Habits",
    "situation": "College or job leaving only tired hours",
    "idea": "Not every habit carries equal weight. A keystone habit is one small, steady routine that quietly triggers positive chain reactions across sleep, focus, and daily structure. Tracking one simple daily behavior—like logging meals or making your bed—often spills over into better discipline in unrelated parts of the day. One reliable daily anchor makes surrounding habits easier to maintain. Small daily anchors stabilize your energy even during unpredictable weeks.",
    "gateApply": "When college or work makes your days unpredictable, trying to overhaul your entire 24-hour routine at once collapses in three days. Pick one keystone habit: solving five Maths or Aptitude questions at the exact same morning time before checking messages. That single anchor stabilizes your morning rhythm and makes sitting down for evening core CS blocks far easier. Keep one small morning anchor steady.",
    "seniorTalk": "You don't need to fix your whole life in one weekend. Lock in one small daily anchor—like five morning questions—and let the rest of your schedule organize around it. One tiny anchor steadies the whole week.",
    "highlight": "==Lock in five morning questions and let the rest of your routine organize around them.==",
    "quote": "Key idea: A single keystone habit creates positive ripple effects across unrelated parts of your day. (Charles Duhigg, The Power of Habit)",
    "needsCheck": true,
    "checkNote": "Verify keystone habits framing in The Power of Habit Chapter 4.",
    "takeaways": [
      "Start with one fixed daily anchor instead of a rigid hour-by-hour timetable.",
      "A small morning win lowers friction for evening study blocks."
    ],
    "tip": "Pick one fixed 15-minute daily anchor in {subject} that survives even your busiest day.",
    "courseIds": [
      "74"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Keystone Habits"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_compound_effect_1",
    "source": "The Compound Effect",
    "author": "Darren Hardy",
    "ideaName": "The Magic Penny Principle",
    "situation": "Backlog piling up",
    "idea": "If offered three million dollars today or a single penny that doubles every day for thirty-one days, the penny looks laughable for the first two weeks. By day twenty-one it is still small, yet by day thirty-one it crosses ten million dollars. Small daily choices look meaningless in week one, then pull dramatically ahead over months. Consistent tiny edges beat dramatic bursts over any long stretch.",
    "gateApply": "Watching one extra lecture and solving five extra PYQs a day looks tiny when you still have a hundred videos left. Over ninety days, that quiet margin equals ninety lectures and 450 PYQs—easily two full GATE subjects. Don't dismiss a 45-minute session just because it feels small tonight; let the calendar do the multiplying. Forty-five clean minutes add up fast.",
    "seniorTalk": "People overestimate what they can cram in one weekend and underestimate what one clean hour a day builds over three months. Keep stacking the small blocks even when they feel tiny.",
    "highlight": "==Small daily study margins look tiny in week one and massive after ninety days.==",
    "quote": "Key idea: Small, smart choices repeated steadily compound into dramatic long-term separation. (Darren Hardy, The Compound Effect)",
    "needsCheck": true,
    "checkNote": "Verify Magic Penny example details in The Compound Effect Chapter 1.",
    "takeaways": [
      "Never skip a 45-minute session just because you don't have three free hours.",
      "Track daily counts over months rather than expecting instant leaps."
    ],
    "tip": "Log today's {lectureName} progress and add five quick questions in {subject} to keep the streak alive.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of The Magic Penny Principle"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_discipline_equals_freedom_1",
    "source": "Discipline Equals Freedom",
    "author": "Jocko Willink",
    "ideaName": "Action Before Motivation",
    "situation": "College or job leaving only tired hours",
    "idea": "Motivation is an emotion that shifts with sleep and weather, whereas discipline is a decision you execute regardless of mood. Getting up on time and finishing your hardest workout or task early—before negotiating with excuses—buys real freedom from guilt for the rest of the day.",
    "gateApply": "After a long day of lectures or work, waiting until you 'feel motivated' to open Computer Networks Subnetting means your notebook stays shut until bedtime. Start anyway with a low commitment: open the rough pad, draw one CIDR mask table, and solve two questions. Nine times out of ten, momentum shows up five minutes after you begin. Open the rough pad and start.",
    "seniorTalk": "If you wait to feel inspired before studying, you will study twice a week. Start tired, start slow, and let the act of solving the first question wake your brain up.",
    "highlight": "==Don't wait to feel motivated; start the first question and momentum will follow.==",
    "quote": "Key idea: Discipline relies on action rather than fleeting emotion, creating freedom afterward. (Jocko Willink, Discipline Equals Freedom)",
    "needsCheck": true,
    "checkNote": "Verify exact quote vs paraphrase in Discipline Equals Freedom.",
    "takeaways": [
      "Treat study start times like appointments, not mood-based choices.",
      "Getting the first problem onto paper beats waiting for energy."
    ],
    "tip": "Set a fixed start time for your next {chapterName} block and begin before checking your mood.",
    "courseIds": [
      "37"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of Action Before Motivation"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_cant_hurt_me_1",
    "source": "Can't Hurt Me",
    "author": "David Goggins",
    "ideaName": "The Cookie Jar",
    "situation": "Low mock score",
    "idea": "When setback doubts hit, your mind replays only the current failure and forgets past grit. Reaching into a mental Cookie Jar—recalling specific past moments you survived, like finishing a grueling race or passing a brutal test—reminds you that discomfort is temporary and survivable.",
    "gateApply": "When a mock score drops to 26 and your brain whispers that GATE CSE is out of reach, reach into your Cookie Jar. Remember the week you finally understood C pointers, the 60-hour OS module you finished, or the tough Discrete Maths proof you cracked after three tries. You already have proof of hard work in your own tracker. Remember the hard chapters behind you.",
    "seniorTalk": "One low mock score has a way of erasing months of hard work from your memory. Look back at the tough chapters you already conquered—you are stronger than today's scorecard makes you feel.",
    "highlight": "==When a mock stings, remember the hard chapters you already conquered.==",
    "quote": "Key idea: Drawing on past obstacles you overcame builds resilience when new setbacks hit. (David Goggins, Can't Hurt Me)",
    "needsCheck": true,
    "checkNote": "Verify Cookie Jar concept framing in Can't Hurt Me.",
    "takeaways": [
      "Keep a small list of tough topics you mastered for low-confidence days.",
      "One bad test does not erase months of completed chapters."
    ],
    "tip": "Solve 2 timed PYQs on {lectureName} in {chapterName} without notes and log any mistake in one line.",
    "courseIds": [
      "5",
      "38"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "The Cookie Jar",
        "Steady gain"
      ],
      "alt": "Flow of The Cookie Jar"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_willpower_instinct_1",
    "source": "The Willpower Instinct",
    "author": "Kelly McGonigal",
    "ideaName": "Self-Compassion Beats Guilt",
    "situation": "Backlog piling up",
    "idea": "People assume harsh self-criticism keeps them disciplined, yet psychology research discussed in the book suggests the opposite. Beating yourself up after a slip spikes stress and shame, which triggers another round of avoidance and procrastination. Speaking to yourself like a supportive friend after a setback lowers stress and helps you restart faster. Treating slips with calm realism keeps small setbacks from spiraling.",
    "gateApply": "If you wasted two days and your DBMS backlog grew, spending an hour hating yourself for being lazy only pushes you back onto YouTube to numb the guilt. Treat the slip neutrally: 'I missed two days, today is Thursday, let's clear one lecture and six PYQs.' Drop the drama and restart cleanly. Drop the guilt and start today's block. A calm reset today beats an hour of guilt.",
    "seniorTalk": "Self-hatred never cleared a single GATE backlog. All it does is make opening the book feel even heavier. Forgive the missed day in ten seconds and just start today's block.",
    "highlight": "==Guilt fuels more procrastination; neutral self-kindness gets you back to the desk faster.==",
    "quote": "Key idea: Self-compassion after a setback lowers stress and speeds up recovery better than guilt. (Kelly McGonigal, The Willpower Instinct)",
    "needsCheck": true,
    "checkNote": "Verify exact self-compassion study framing in The Willpower Instinct Chapter 7.",
    "takeaways": [
      "Drop the guilt spiral after missed days; it only delays restarting.",
      "Talk to yourself about missed targets the way you would advise a friend."
    ],
    "tip": "If you missed a target this week, write a calm reset plan for {chapterName} right after {lectureName}.",
    "courseIds": [
      "67"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_war_of_art_1",
    "source": "The War of Art",
    "author": "Steven Pressfield",
    "ideaName": "Showing Up Like a Pro",
    "situation": "Skipping a subject out of fear",
    "idea": "An invisible force called Resistance pushes back hardest right before meaningful work—showing up as sudden tiredness, tidying your desk, or hunting for better tools. A professional writer sits down at the desk at the same hour every morning regardless of mood, treating Resistance as an expected part of the job.",
    "gateApply": "Notice how right before opening TOC Pumping Lemma or COA Cache Coherence, you suddenly feel like reorganizing folders, cleaning your keyboard, or searching for 'best GATE strategy' videos. That is Resistance, not a schedule problem. Recognize the stall tactic, close the browser, and force yourself to write the first line of notes. Write the first line and push through. Once the first line is written, focus settles quickly.",
    "seniorTalk": "The urge to reorganize your study table right before a tough chapter is universal. Laugh at the stall tactic, open the tough chapter anyway, and the resistance fades in ten minutes.",
    "highlight": "==Sudden urges to clean or plan right before a tough topic are just stall tactics.==",
    "quote": "\"The amateur waits for inspiration. The professional shows up every day.\" — Steven Pressfield, The War of Art",
    "needsCheck": true,
    "checkNote": "Verify exact quote wording in The War of Art Part 2.",
    "takeaways": [
      "Spot procrastination disguised as 'organizing' or 'planning' before hard subjects.",
      "Sitting down for ten minutes breaks the invisible resistance."
    ],
    "tip": "Spot any stall tactic right now and start one concrete question in {subject} after {lectureName}.",
    "courseIds": [
      "35",
      "118"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 topic",
        "Solve 3 basics",
        "Build momentum"
      ],
      "alt": "Flow for starting an avoided subject with 3 basic questions"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_goals_1",
    "source": "Goals!",
    "author": "Brian Tracy",
    "ideaName": "Clarity & Written Deadlines",
    "situation": "Last weeks before the exam: revise or learn new?",
    "idea": "Vague wishes stay in the background while specific, written targets with deadlines guide daily choices. Putting a clear target and date on paper forces you to break a giant goal into weekly steps and check whether your current pace actually fits the calendar. Specific dates turn distant ambitions into manageable weekly checkpoints. Written plans keep daily choices aligned with your real timeline and priorities.",
    "gateApply": "In the final weeks, saying 'I will revise everything and maybe finish Compiler Design' leaves you drifting between topics. Write an exact two-week ledger: 'Days 1-4: revise OS + 30 PYQs; Days 5-8: revise DBMS + 30 PYQs; skip low-yield extra topics.' Written limits protect your highest-return subjects before exam day. Follow your written sheet instead of mood. Clear dates remove guesswork on busy evenings.",
    "seniorTalk": "A vague wish in the last month creates daily panic. Put exact dates against each subject's revision on one sheet of paper, and follow the sheet instead of your morning mood.",
    "highlight": "==Put exact dates on each subject's revision so you stop guessing every morning.==",
    "quote": "Key idea: Written goals with concrete deadlines turn vague wishes into actionable daily steps. (Brian Tracy, Goals!)",
    "needsCheck": true,
    "checkNote": "Verify exact quote vs paraphrase in Goals!.",
    "takeaways": [
      "Write your remaining weeks down as subject-by-subject revision blocks.",
      "Deadlines expose quickly whether a new topic is worth starting late."
    ],
    "tip": "Write a target completion date for {chapterName} in {subject} at the top of your notes.",
    "courseIds": [
      "38",
      "67",
      "86"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Clarity Written Deadlines",
        "Steady gain"
      ],
      "alt": "Flow of Clarity & Written Deadlines"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "New fringe topic",
        "Wet mortar",
        "Shaky recall"
      ],
      "right": [
        "Core short notes",
        "Mixed PYQs",
        "Solid marks"
      ],
      "alt": "Comparing late new topics against polishing core subjects"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_obstacle_1",
    "source": "The Obstacle Is the Way",
    "author": "Ryan Holiday",
    "ideaName": "Perception Before Action",
    "situation": "Low mock score",
    "idea": "When something goes wrong, the first wave of panic adds a dramatic story onto the raw event—like a general panicking over bad weather instead of reading the terrain. Stripping away emotion lets you inspect the obstacle calmly and turn that exact difficulty into your training ground.",
    "gateApply": "Suppose a sectional test in Algorithms gives you 9 out of 25 because Dynamic Programming state transitions threw you off. Panic says 'I'm doomed in Algo'. Objective perception says 'I missed three DP state definitions and ran out of time on one graph question'. Now the obstacle itself points straight to your next two study sessions. Use missed topics as your study guide.",
    "seniorTalk": "A bad test hurts only as much as the panic story you attach to it. Strip out the drama, look at the three topics you missed, and let that test tell you what to practice next.",
    "highlight": "==Strip out the panic story and let the obstacle point to your next practice step.==",
    "quote": "\"The impediment to action advances action. What stands in the way becomes the way.\" — Marcus Aurelius (via Ryan Holiday, The Obstacle Is the Way)",
    "needsCheck": false,
    "takeaways": [
      "Separate the raw score from emotional stories about your future.",
      "Treat your lowest-scoring sectional topic as your clearest roadmap."
    ],
    "tip": "Pick 2 PYQs from {chapterName} that look tricky, attempt them for 4 minutes each, and log the exact step that tripped you.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Raw obstacle",
        "Strip out panic",
        "Train on gap"
      ],
      "alt": "Cycle of seeing the raw obstacle, stripping panic, and training on the gap"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Panic story",
          "items": [
            "Doomed in Algo",
            "Zero progress"
          ]
        },
        {
          "label": "Objective facts",
          "items": [
            "3 DP states missed",
            "Next drill target"
          ]
        }
      ],
      "alt": "Separating emotional panic from the 3 missed DP states"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Test",
          "label": "9/25 in Algo"
        },
        {
          "day": "Review",
          "label": "Find 3 DP gaps"
        },
        {
          "day": "Next",
          "label": "Drill those 3"
        }
      ],
      "alt": "Timeline from low test score to reviewing 3 DP gaps and drilling them"
    }
  },
  {
    "id": "card_endure_1",
    "source": "Endure",
    "author": "Alex Hutchinson",
    "ideaName": "The Brain's Safety Governor",
    "situation": "Spending too long on one question",
    "idea": "Endurance research suggests the brain acts like a conservative safety governor, sending signals of fatigue or 'I can't do this' well before your actual physical or mental capacity is exhausted. Learning to recognize that early alarm without immediately stopping lets you stay steady through demanding stretches of effort. Staying calm during early fatigue lets you access deeper reserves. Recognizing that early fatigue signal helps you stay composed.",
    "gateApply": "Around the two-hour mark of a full GATE mock test, your brain often starts sending heavy fog signals—making even straightforward SQL joins or Boolean simplifications feel exhausting. Recognize that two-hour wall as normal mental fatigue, take three slow breaths, sip water, and read the next 1-mark question word by word. You still have plenty of focus left. Read carefully through the final hour.",
    "seniorTalk": "Feeling fried at hour two of a mock doesn't mean your brain is empty. It is just your internal governor asking for a break. Slow your breathing for ten seconds and keep reading carefully.",
    "highlight": "==Mental fatigue at hour two is an early alarm, not an empty tank.==",
    "quote": "Key idea: The brain signals fatigue well before true capacity runs out; steady composure unlocks more endurance. (Alex Hutchinson, Endure)",
    "needsCheck": true,
    "checkNote": "Verify Central Governor framing in Endure.",
    "takeaways": [
      "Practice full 3-hour mock sittings so the two-hour fog feels familiar.",
      "Use a ten-second breathing reset instead of rushing through the final hour."
    ],
    "tip": "When tired near the end of {lectureName}, pause for three slow breaths before wrapping up {chapterName}.",
    "courseIds": [
      "36",
      "67"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "The Brain's Safety",
        "Steady gain"
      ],
      "alt": "Flow of The Brain's Safety Governor"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Stuck 5 min",
        "Plug n = 2",
        "Eliminate options",
        "Verify survivor"
      ],
      "alt": "Flow for breaking out of a stuck question"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_mans_search_1",
    "source": "Man's Search for Meaning",
    "author": "Viktor E. Frankl",
    "ideaName": "The Space Between Stimulus and Response",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Even in extreme hardship, human beings retain a small space between an external event and their inner response. Instead of reacting automatically with despair or anger when provoked, pausing in that space lets you choose a deliberate attitude and next action.",
    "gateApply": "In GATE, rushing to click option B the instant a number matches your rough calculation is an impulsive reaction—and a classic trap for negative marks. Build a tiny two-second pause between finishing a calculation and clicking Save & Next. Ask: 'Did they ask for minimum or maximum? Bytes or bits? Inclusive or exclusive?' That pause saves 4 to 6 marks per paper.",
    "seniorTalk": "Most negative marks happen in the half-second between finishing the math and clicking the option. Buy yourself two extra seconds to re-read the last line of the question. Two seconds of patience saves real marks.",
    "highlight": "==A two-second pause before clicking Save & Next catches most negative-marking traps.==",
    "quote": "Key idea: Between stimulus and response there is a space to choose your reaction. (Attributed/paraphrased in Viktor E. Frankl tradition, Man's Search for Meaning)",
    "needsCheck": true,
    "checkNote": "Note: The exact quote 'Between stimulus and response...' is famously popularized by Stephen Covey summarizing Frankl, not verbatim in Man's Search for Meaning.",
    "takeaways": [
      "Re-read the final question line (units, sign, min/max) before locking any answer.",
      "Two extra seconds per question costs under two minutes across the whole paper."
    ],
    "tip": "Check one unit or boundary detail in {lectureName} that could trick a rushed reader.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Deliberate",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Deliberate"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_practicing_mind_1",
    "source": "The Practicing Mind",
    "author": "Thomas M. Sterner",
    "ideaName": "Process Over Finished Product",
    "situation": "Comparing yourself with others",
    "idea": "Impatience grows when you stare at the finished product while treating the current step as an obstacle. Learning to play a difficult piano piece slowly, focusing purely on clean finger placement for one bar at a time without rushing to performance speed, makes progress faster and calmer.",
    "gateApply": "Staring at AIR-1 rank lists every night makes today's Operating Systems Page Replacement trace feel painfully slow and pointless. Pull your eyes off the final rank and focus on making today's Belady's anomaly trace clean, accurate, and error-free. Paradoxically, caring about the quality of today's rep is what produces high scores later. Keep your rough work clean and unhurried. Focused rough work today builds reliable accuracy later.",
    "seniorTalk": "Obsessing over your final rank every day doesn't make it arrive faster—it just makes studying miserable. Care about making today's rough work clean, and let the score take care of itself.",
    "highlight": "==Care about the quality of today's rough work instead of staring at final ranks.==",
    "quote": "Key idea: Focusing on the present rep rather than impatiently staring at the end goal removes frustration. (Thomas M. Sterner, The Practicing Mind)",
    "needsCheck": true,
    "checkNote": "Verify phrasing in The Practicing Mind.",
    "takeaways": [
      "Treat neat rough work and accurate tracing as wins on their own.",
      "Checking rank predictors daily drains focus from actual preparation."
    ],
    "tip": "Focus purely on doing clean, unhurried notes for this single {chapterName} block after {lectureName}.",
    "courseIds": [
      "38",
      "141"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_5am_club_1",
    "source": "The 5 AM Club",
    "author": "Robin Sharma",
    "ideaName": "Protecting the Quiet Morning Hour",
    "situation": "College or job leaving only tired hours",
    "idea": "Before the rest of the household wakes up and messages start arriving, there is a quiet window with zero social friction. Using that first hour for your highest-priority learning—split into movement, reflection, and study—gives you a calm win before daily obligations hijack your schedule. Winning that early window protects your focus before distractions pile up. Quiet early hours give your best thinking room before the day gets noisy.",
    "gateApply": "If college labs or office shifts eat your entire afternoon and evening, trying to learn new Digital Logic Counters or Probability distributions at 10 PM leaves you nodding off. Wake up fifty minutes earlier, skip checking your phone, and finish one crisp lecture or ten PYQs before breakfast. Even if the rest of the day explodes, your main GATE block is already banked.",
    "seniorTalk": "Once the day starts, everyone else's schedule hijacks yours. Stealing fifty quiet minutes in the morning guarantees your GATE prep gets done before college or work can touch it. Own the first fifty minutes of your morning.",
    "highlight": "==Bank one quiet morning study block before the day's obligations begin.==",
    "quote": "Key idea: Protecting the quiet first hour of the morning secures your most important work before distractions start. (Robin Sharma, The 5 AM Club)",
    "needsCheck": true,
    "checkNote": "Verify 20/20/20 Victory Hour framing in The 5 AM Club.",
    "takeaways": [
      "Banking one morning block removes evening guilt on busy college or work days.",
      "Keep your phone untouched during that first quiet morning hour."
    ],
    "tip": "Set out your {subject} notebook tonight so tomorrow's first 40-minute block starts in seconds.",
    "courseIds": [
      "36",
      "141"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_magic_thinking_big_1",
    "source": "The Magic of Thinking Big",
    "author": "David J. Schwartz",
    "ideaName": "Action Cures Fear & Excusitis",
    "situation": "Skipping a subject out of fear",
    "idea": "Putting off a task because you feel anxious feeds 'excusitis'—inventing polished excuses like 'I'm too old' or 'I lack the background' to stay safe. Taking one small step, such as making one phone call or writing one page, breaks the fear right away because action builds confidence.",
    "gateApply": "Students often tell themselves 'I'm bad at Computer Architecture' or 'I don't have a math background for Discrete Logic' without even solving ten basic problems. Those are excuses protecting you from initial confusion. Open the first lecture of that dreaded chapter, solve three easy 1-mark PYQs, and watch the exaggerated fear shrink down to normal size. Three solved basics break the mental block.",
    "seniorTalk": "Waiting until you feel confident to start a scary subject means you will never open it. Start nervous, solve three basic questions, and let action cure the fear. Start small and let action build confidence.",
    "highlight": "==Fear of a tough subject shrinks the moment you solve three basic questions.==",
    "quote": "Key idea: Concrete action cures fear, while hesitation feeds excuses. (David J. Schwartz, The Magic of Thinking Big)",
    "needsCheck": true,
    "checkNote": "Verify exact quote vs paraphrase in The Magic of Thinking Big.",
    "takeaways": [
      "Notice when 'I am not a math person' is just an excuse protecting your comfort.",
      "Early wins in an avoided chapter change how you see the whole subject."
    ],
    "tip": "Pick one topic you've been avoiding in {subject} and solve two basic 1-mark questions on it.",
    "courseIds": [
      "5",
      "118"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Action Cures Fear",
        "Steady gain"
      ],
      "alt": "Flow of Action Cures Fear & Excusitis"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 topic",
        "Solve 3 basics",
        "Build momentum"
      ],
      "alt": "Flow for starting an avoided subject with 3 basic questions"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_think_grow_rich_1",
    "source": "Think and Grow Rich",
    "author": "Napoleon Hill",
    "ideaName": "Definiteness of Purpose & Persistence",
    "situation": "Backlog piling up",
    "idea": "Many people abandon a long-term goal right after their first big setback, assuming temporary defeat means failure. In the book's well-known story, Darby stopped digging for gold just three feet short of the vein, whereas persistence means adjusting your plan and digging through the setback.",
    "gateApply": "Halfway through GATE prep, a two-week illness or semester exams can leave a thirty-lecture backlog across DBMS and CN. That temporary setback does not ruin your attempt unless you quit out of frustration. Recalculate your weekly target, trim low-priority extras, and clear two backlog videos a day until the gap closes. Keep adjusting until the backlog clears. Steady daily progress closes even ugly gaps.",
    "seniorTalk": "Every serious aspirant hits at least one ugly week of semester exams or sickness. The difference isn't who never falls behind—it is who adjusts the plan and keeps going. Adjust the plan instead of abandoning it.",
    "highlight": "==A temporary backlog from exams or sickness is a detour, not a failed attempt.==",
    "quote": "Key idea: Persistence backed by a clear purpose outlasts temporary setbacks. (Napoleon Hill, Think and Grow Rich)",
    "needsCheck": true,
    "checkNote": "Verify phrasing in Think and Grow Rich Chapter 8 (Persistence).",
    "takeaways": [
      "Adjust your weekly plan after an interruption instead of abandoning the goal.",
      "Temporary setbacks only become permanent if you stop."
    ],
    "tip": "Adjust your remaining weekly targets for {chapterName} so any backlog clears steadily.",
    "courseIds": [
      "37",
      "67"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "Definiteness of Purpose"
          ]
        }
      ],
      "alt": "Grouping focus for Definiteness of Purpose & Persistence"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_psychology_of_money_1",
    "source": "The Psychology of Money",
    "author": "Morgan Housel",
    "ideaName": "Room for Error & Staying in the Game",
    "situation": "Last weeks before the exam: revise or learn new?",
    "idea": "Extraordinary long-term outcomes rarely come from one risky all-in bet; they come from avoiding wipeouts and staying in the game. Just as keeping cash reserves prevents a single market drop from forcing you to sell at the bottom, building a margin of safety protects long-term compounding.",
    "gateApply": "Packing your final three weeks with zero buffer—planning ten new lectures a day with no revision time—leaves zero room for error. If one topic takes longer, the whole house collapses into panic. Leave a 20% buffer in your final-month calendar for revision, mock analysis, and sleep so your existing marks stay protected. Buffer slots keep your core subjects protected. Margin in your calendar protects core revision.",
    "seniorTalk": "Plans with zero buffer look impressive on paper and fall apart the moment one chapter runs long. Leave breathing room in your final weeks so your main subjects stay sharp.",
    "highlight": "==Leave a 20% buffer in your schedule so one surprise doesn't derail your week.==",
    "quote": "Key idea: Long-term compounding depends on staying in the game with room for error. (Morgan Housel, The Psychology of Money)",
    "needsCheck": true,
    "checkNote": "Verify Room for Error chapter framing in The Psychology of Money.",
    "takeaways": [
      "Never schedule 100% of your waking hours; keep buffer slots for spillover.",
      "Protecting existing core marks beats gambling on risky last-minute marathons."
    ],
    "tip": "Leave one open catch-up slot in your {subject} plan this week after {lectureName}.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "New fringe topic",
        "Wet mortar",
        "Shaky recall"
      ],
      "right": [
        "Core short notes",
        "Mixed PYQs",
        "Solid marks"
      ],
      "alt": "Comparing late new topics against polishing core subjects"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_success_principles_1",
    "source": "The Success Principles",
    "author": "Jack Canfield",
    "ideaName": "E + R = O (Event + Response = Outcome)",
    "situation": "Low mock score",
    "idea": "Results follow a simple equation: Event plus Response equals Outcome. You rarely control external events—like an unexpected question pattern or a noisy morning—yet you completely own your response. Blaming the event leaves your outcome unchanged; changing your response is the only lever that improves the next result. Owning your response keeps bad luck from deciding your trajectory. Focusing on your next response puts control back in your hands.",
    "gateApply": "Suppose a mock test throws three unexpected multi-select MSQs in Operating Systems and your score drops by eight marks. Complaining that the test series was unfair won't add marks in the real exam. Change your response: study how MSQs test boundary conditions, practice five MSQs from that chapter, and adjust your time budget for tricky questions. Turn surprises into concrete drill targets.",
    "seniorTalk": "Unfair or weird mock papers happen. You can spend the evening venting about the test maker, or spend thirty minutes learning how to handle weird MSQs. Only one of those helps you.",
    "highlight": "==You cannot control tough paper surprises, only how you respond and adapt afterward.==",
    "quote": "Key idea: Event + Response = Outcome; changing your response is what changes future results. (Jack Canfield, The Success Principles)",
    "needsCheck": true,
    "checkNote": "Verify E+R=O framing in The Success Principles Principle 1.",
    "takeaways": [
      "Replace complaints about tough mock papers with one concrete adjustment.",
      "Practice handling unexpected MSQs so surprises don't rattle you."
    ],
    "tip": "Write one concrete adjustment you will make in {chapterName} based on {lectureName}.",
    "courseIds": [
      "38"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_peak_mind_1",
    "source": "Peak Mind",
    "author": "Amishi P. Jha",
    "ideaName": "The Flashlight of Attention",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Attention works like a flashlight beam: wherever you point it, your brain processes deeply, yet stress and fatigue naturally pull that beam off target. Neuroscientist research in the book highlights that short daily focus training—even twelve minutes of noticing drift and gently returning your beam—builds resilience without needing hours of meditation. Returning your attention gently trains focus far better than frustration.",
    "gateApply": "Halfway through a long Engineering Maths Linear Algebra derivation, your mind drifts to dinner, mock ranks, or checking notifications. Don't get angry at yourself for drifting. Notice where your attention flashlight wandered, gently aim it back onto the current matrix row operation, and finish the step. Returning calmly is the mental rep. Calmly bring your eyes back to the equation.",
    "seniorTalk": "Everyone's mind wanders during dense math lectures. Losing focus for five seconds isn't the problem; getting frustrated or grabbing your phone is. Just steer your attention back to the notebook.",
    "highlight": "==Noticing your mind drift and steering it back calmly is the real focus rep.==",
    "quote": "Key idea: Attention is a trainable flashlight; gently returning it when it wanders builds focus resilience. (Amishi P. Jha, Peak Mind)",
    "needsCheck": true,
    "checkNote": "Verify exact 12-minute training framing in Peak Mind.",
    "takeaways": [
      "Expect your mind to wander during dense derivations; just steer it back calmly.",
      "Short daily attention resets work better than forcing marathon focus."
    ],
    "tip": "Before your next {subject} block, take two quiet minutes to clear tabs and aim your focus.",
    "courseIds": [
      "141"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_talent_code_1",
    "source": "The Talent Code",
    "author": "Daniel Coyle",
    "ideaName": "Deep Practice & Myelin",
    "situation": "Understood the lecture but blanked on the PYQ",
    "idea": "Every skill relies on neural circuits wrapped in myelin, an insulating layer that thickens when circuits fire through deep practice. At Brazil's futsal courts or intense music academies profiled in the book, learners practiced at the edge of error—pausing immediately to fix tiny mistakes rather than coasting.",
    "gateApply": "If you only solve GATE PYQs with the formula sheet open beside you, the circuit never fires hard enough to grow. Try solving five Digital Logic Sequential Counter questions closed-book. When you miss a JK flip-flop excitation state, pause, see why your next-state table broke, and re-run it cleanly.",
    "seniorTalk": "Feeling clumsy on your first closed-book PYQs is the exact sensation of your brain wiring the skill. Smooth reading feels nicer, yet struggle-and-fix builds real speed.",
    "highlight": "==Struggling, catching your mistake, and fixing it immediately wires faster recall.==",
    "quote": "Key idea: Deep practice at the edge of error wraps neural circuits in stronger insulation. (Daniel Coyle, The Talent Code)",
    "needsCheck": true,
    "checkNote": "Verify myelin / deep practice explanation in The Talent Code Chapter 1-2.",
    "takeaways": [
      "Solve PYQs closed-book so your brain actually fires the retrieval circuit.",
      "Pause and correct errors right away instead of skipping to the next problem."
    ],
    "tip": "Attempt two closed-book questions from {lectureName} and fix any error immediately.",
    "courseIds": [
      "36"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pause video",
        "Try 2 min",
        "Check gap",
        "Re-solve cold"
      ],
      "alt": "Flow from pausing the lecture to solving the PYQ cold"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_how_we_learn_1",
    "source": "How We Learn",
    "author": "Benedict Carey",
    "ideaName": "Forgetting as a Feature & Interleaving",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Forgetting is not a defect in memory; it acts like a filter that clears clutter while making re-encoded memories stronger. Letting a topic cool slightly before retrieving it forces harder recall, which strengthens retention. Mixing different problem types in one practice session—called interleaving—also trains your brain to pick the right method rather than repeating one template blindly. Mixed practice builds stronger discrimination than repeating one topic.",
    "gateApply": "Solving twenty BFS questions in a row is easy because you already know BFS is the answer before reading. Mix five BFS, five Dijkstra, and five Dynamic Programming PYQs into one practice set two weeks after finishing the chapters. Having to decide which algorithm fits each problem trains the exact skill GATE tests. Cold recognition prepares you for mixed papers.",
    "seniorTalk": "Chapter-wise practice feels safe because you already know which formula to use. Mix questions from two or three old chapters together so your brain practices recognizing the method cold. Mix chapters so your brain learns to choose.",
    "highlight": "==Mix questions from different chapters so you practice choosing the right method cold.==",
    "quote": "Key idea: Slight forgetting before spaced recall and mixing problem types strengthen exam discrimination. (Benedict Carey, How We Learn)",
    "needsCheck": true,
    "checkNote": "Verify interleaving / forgetting theory framing in How We Learn.",
    "takeaways": [
      "Mix 2-3 chapters in one practice set instead of solving 20 identical problems.",
      "Slight forgetting before a revision check makes the memory stronger afterward."
    ],
    "tip": "Pair two questions from {lectureName} with two older questions from {subject} in your next practice.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Forgetting as a Feature & Interleaving"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Drop",
          "items": [
            "Self-doubt",
            "Comparison"
          ]
        },
        {
          "label": "Keep",
          "items": [
            "Next question",
            "Clean notes"
          ]
        }
      ],
      "alt": "Dropping self-doubt and keeping focus on the next question"
    }
  },
  {
    "id": "card_feynman_1",
    "source": "Richard Feynman · Interviews & Lectures",
    "author": "Richard Feynman",
    "ideaName": "Plain-Language Explanation Test",
    "situation": "Understood the lecture but blanked on the PYQ",
    "idea": "Knowing the technical name of a concept is different from understanding how it works. In a famous interview story, he noted that learning the name of a bird in ten languages tells you nothing about the bird itself—just as reciting jargon hides whether you actually grasp the underlying mechanism.",
    "gateApply": "Suppose you can recite 'thrashing occurs when working set exceeds frames' yet miss a GATE OS question on page-fault frequency. Try explaining thrashing to a first-year student in three plain sentences without using jargon. The moment you struggle to explain why CPU utilization drops while disk I/O spikes, you know exactly what to re-check. Simple explanations reveal what needs review.",
    "seniorTalk": "Technical words can fool you into thinking you know a chapter. Try explaining the idea in plain language out loud; wherever you stumble is the exact gap to fix. Translate jargon into simple language today.",
    "highlight": "==Reciting technical terms hides gaps until you translate them into plain words.==",
    "quote": "Key idea: Knowing the name of something is not the same as understanding how it works. (Richard Feynman)",
    "needsCheck": true,
    "checkNote": "Verify exact quote wording from BBC/Feynman 'What's in a Name' anecdote.",
    "takeaways": [
      "Test your grasp of a topic by explaining it in 3 plain sentences without jargon.",
      "Stumbling during a simple explanation pinpoints what to review."
    ],
    "tip": "Explain the core mechanism of {lectureName} in three plain sentences on your rough sheet.",
    "courseIds": [
      "38",
      "118"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Plain-Language Explanation Test",
        "Steady gain"
      ],
      "alt": "Flow of Plain-Language Explanation Test"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pause video",
        "Try 2 min",
        "Check gap",
        "Re-solve cold"
      ],
      "alt": "Flow from pausing the lecture to solving the PYQ cold"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_knuth_1",
    "source": "Donald Knuth · Interviews on Algorithm Craft",
    "author": "Donald Knuth",
    "ideaName": "Hand-Tracing Boundary Cases",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Proving an algorithm works on paper in the abstract can still hide subtle bugs when real edge inputs arrive. Careful programmers hand-trace concrete boundary values—empty lists, single elements, duplicates, or integer limits—to verify behavior step by step. Catching edge-case failures on paper before trusting intuition prevents silent errors. Concrete hand-traces catch edge bugs that abstract proofs miss. Step-by-step paper traces expose subtle off-by-one bugs early.",
    "gateApply": "In C Programming and Data Structures, a GATE question gives a recursive function or linked-list pointer swap and asks for the output or return value. Never eyeball it in your head. Draw the activation stack boxes on rough paper and trace a 1-node list and a 2-node list step by step. Hand-tracing catches off-by-one and null-pointer traps reliably. Paper traces protect easy C marks.",
    "seniorTalk": "Mental tracing of recursion and pointers is where most silly negative marks come from. Draw the boxes on paper for a 2-element input and save yourself two easy marks. Trust paper traces over mental guesswork.",
    "highlight": "==Draw the stack boxes on paper for a 2-element input instead of tracing in your head.==",
    "quote": "\"Beware of bugs in the above code; I have only proved it correct, not tried it.\" — Donald Knuth",
    "needsCheck": false,
    "takeaways": [
      "Trace C recursion and pointer code on paper with tiny inputs.",
      "Check empty, size-1, and duplicate edge cases before locking an answer."
    ],
    "tip": "Take one algorithm or rule from {lectureName} and hand-trace it on paper for an empty input and a size-2 input.",
    "courseIds": [
      "45",
      "67"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Abstract proof",
        "Looks correct",
        "Hides edge bugs"
      ],
      "right": [
        "Paper trace",
        "Empty & size 1",
        "Exposes bugs"
      ],
      "alt": "Abstract proof versus hand-tracing empty and size-1 inputs"
    },
    "gateDiagram": {
      "type": "linkedList",
      "pointer": "head ->",
      "nodes": [
        "Node 1",
        "Node 2",
        "NULL"
      ],
      "alt": "Linked list nodes with head pointer to trace 1-node and 2-node cases"
    },
    "seniorDiagram": {
      "type": "flow",
      "nodes": [
        "Mental guess",
        "Drops null case",
        "Draw stack boxes",
        "Saves 2 marks"
      ],
      "alt": "Moving from mental tracing to drawing stack boxes on paper"
    }
  },
  {
    "id": "card_3b1b_1",
    "source": "Grant Sanderson (3Blue1Brown) · Talks on Math Intuition",
    "author": "Grant Sanderson",
    "ideaName": "Visualizing Before Computing",
    "situation": "Skipping a subject out of fear",
    "idea": "Symbolic formulas are compact shorthand, not the starting point of understanding. When learners memorize symbol manipulation without seeing the visual or geometric picture underneath, every new problem looks like an arbitrary rule. Asking what an equation is doing visually turns dry algebra into an intuitive picture you can reason with. Visual intuition turns dry equations into clear mental models. Geometric intuition makes abstract algebra memorable.",
    "gateApply": "Eigenvalues, determinants, and rank in Linear Algebra feel like dry matrix arithmetic if you only grind formulas. Picture a 2x2 matrix as stretching and rotating space: determinant is area scaling, null space is what gets squashed to zero, and eigenvectors are directions that stay on their span.",
    "seniorTalk": "Math feels dry and intimidating only when it is pure symbol pushing. Spend five minutes picturing what the matrix or probability tree looks like visually, and the formulas make sense. See the geometry before grinding algebra.",
    "highlight": "==Picture what a formula is doing visually before memorizing symbol steps.==",
    "quote": "Key idea: Symbols are shorthand for geometric and visual ideas; seeing the picture makes formulas stick. (Grant Sanderson)",
    "needsCheck": true,
    "checkNote": "Verify exact talk attribution for 3Blue1Brown Essence of Linear Algebra.",
    "takeaways": [
      "Ask what a math formula means geometrically or visually before memorizing it.",
      "Visual intuition helps you spot impossible MCQ options fast."
    ],
    "tip": "Sketch a quick visual picture or graph for the main concept in {lectureName}.",
    "courseIds": [
      "67",
      "141"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 topic",
        "Solve 3 basics",
        "Build momentum"
      ],
      "alt": "Flow for starting an avoided subject with 3 basic questions"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_mirzakhani_1",
    "source": "Maryam Mirzakhani · Clay Math & Stanford Interviews",
    "author": "Maryam Mirzakhani",
    "ideaName": "Slow Thinking & Drawing on Paper",
    "situation": "Spending too long on one question",
    "idea": "Deep mathematical thinking is rarely fast or tidy; in interviews, she compared doing math to being lost in a jungle and drawing diagrams on large sheets of paper to piece together new connections. Giving yourself permission to sketch, explore dead ends, and think slowly without panicking is part of real problem solving. Patient sketching opens paths that staring at equations hides.",
    "gateApply": "When a Theory of Computation DFA minimization or Graph Theory chromatic-number PYQ doesn't yield an answer in thirty seconds, don't freeze and stare at the screen. Grab your rough sheet and start drawing: sketch a 4-vertex counterexample, label degrees, or draw the transition table. Moving your pen uncovers patterns that staring at the monitor hides. Rough diagrams unlock stuck graph problems.",
    "seniorTalk": "Staring at a tough screen question freezes your brain. Put pen to paper and draw the graph or state diagram—even a messy sketch gets your thinking moving again. Put pen to paper and explore.",
    "highlight": "==When stuck staring at the screen, start sketching small diagrams on rough paper.==",
    "quote": "\"It is like being lost in a jungle and trying to use all the knowledge that you can gather to come up with some new tricks.\" — Maryam Mirzakhani",
    "needsCheck": true,
    "checkNote": "Verify exact Clay Mathematics Institute / Stanford interview quote wording.",
    "takeaways": [
      "Never stare at a blank screen for two minutes; sketch something on paper immediately.",
      "Slow exploration on rough paper often reveals a clean shortcut."
    ],
    "tip": "Draw a rough diagram or state sketch for {lectureName} in {chapterName} before closing your notes.",
    "courseIds": [
      "5",
      "35"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Stuck 5 min",
        "Plug n = 2",
        "Eliminate options",
        "Verify survivor"
      ],
      "alt": "Flow for breaking out of a stuck question"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_torvalds_1",
    "source": "Linus Torvalds · TED & Engineering Interviews",
    "author": "Linus Torvalds",
    "ideaName": "Clean Invariants Over Clever Hacks",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Good engineering taste means structuring data and invariants cleanly so special cases disappear naturally. In a TED talk example, he showed how using a pointer-to-pointer when deleting a singly-linked-list node eliminates the separate 'if head node' edge case—simple structure beats messy special-case patches.",
    "gateApply": "In DBMS SQL queries or C linked-list questions, trying to rely on memorized 'special tricks' for every edge case leads to silly mistakes when a NULL value or empty table appears. Anchor yourself in clean invariants: know how SQL three-valued logic handles NULL in `WHERE` vs `COUNT(*)`, and handle head-node updates cleanly. Fundamentals beat fragile shortcuts. Solid rules handle NULL and empty cases.",
    "seniorTalk": "Fancy shortcuts look clever until a single NULL value or edge case flips the answer. Stick to clean, solid fundamentals and you won't fall for cheap exam traps. Rely on clean rules, not fragile tricks.",
    "highlight": "==Clean fundamentals beat fragile shortcuts when an edge case shows up.==",
    "quote": "Key idea: Clean data structures and invariants eliminate whole classes of special-case bugs. (Linus Torvalds)",
    "needsCheck": true,
    "takeaways": [
      "Check how NULL, zero, or empty cases behave in your fundamental rules.",
      "Avoid memorizing brittle shortcuts that break under slight twists."
    ],
    "tip": "Note one edge case where a shortcut fails in {chapterName} and write the clean rule instead.",
    "courseIds": [
      "45",
      "67"
    ],
    "ideaDiagram": {
      "type": "linkedList",
      "pointer": "ptr ->",
      "nodes": [
        "Base case",
        "Next step",
        "End"
      ],
      "alt": "Linked structure showing Clean Invariants Over Clever Hacks"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_jobs_1",
    "source": "Steve Jobs · Stanford Commencement Address",
    "author": "Steve Jobs",
    "ideaName": "Connecting the Dots Backward",
    "situation": "Skipping a subject out of fear",
    "idea": "You rarely see how a seemingly disconnected skill will pay off while you are learning it. In his Stanford address, he recalled auditing a calligraphy class with zero practical career plan, only to find ten years later that it shaped typography on the first Macintosh. Foundational skills connect backward in ways you only recognize later. Patiently learning basics builds tools you will reuse unexpectedly.",
    "gateApply": "When studying Digital Logic Boolean minimization or Discrete Maths Relations feels disconnected from 'real software', it is tempting to skim it. Months later, you suddenly see Boolean logic inside CPU control units, and Equivalence Relations inside Myhill-Nerode theorem in TOC. Trusting every foundational subject now makes later chapters click twice as fast. Strong fundamentals in early subjects quietly power your later chapters too.",
    "seniorTalk": "Every GATE CSE subject quietly feeds into two others later. Don't skip early foundations because they look isolated—you will connect those dots when you reach OS, Compilers, and TOC. Trust foundational subjects even early on.",
    "highlight": "==Early foundations you learn today make two later CSE subjects click faster.==",
    "quote": "\"You can't connect the dots looking forward; you can only connect them looking backwards.\" — Steve Jobs",
    "needsCheck": false,
    "takeaways": [
      "Notice how Discrete Maths and Digital Logic show up inside TOC and COA.",
      "Give foundational chapters proper respect even before seeing their payoff."
    ],
    "tip": "Solve 2 GATE PYQs on {lectureName} without notes and write down the one prerequisite rule from {chapterName} you needed most.",
    "courseIds": [
      "5",
      "35",
      "36",
      "118"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Connecting the Dots",
        "Steady gain"
      ],
      "alt": "Flow of Connecting the Dots Backward"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 topic",
        "Solve 3 basics",
        "Build momentum"
      ],
      "alt": "Flow for starting an avoided subject with 3 basic questions"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_nadella_1",
    "source": "Satya Nadella · Interviews on Culture & Learning",
    "author": "Satya Nadella",
    "ideaName": "Learn-It-All Over Know-It-All",
    "situation": "Comparing yourself with others",
    "idea": "Organizations and individuals stall when they care more about looking smart—the know-it-all posture—than staying curious enough to fix what they don't know. Shifting a major engineering company away from internal turf wars toward open curiosity showed how admitting blind spots early accelerates real growth.",
    "gateApply": "In peer study groups, pretending you already understand Cache Set-Associative mapping or Bayes' Theorem just to avoid looking slow guarantees you carry that gap all the way to exam day. Drop the ego: go back to the basic 15-minute video, ask the naive question, and fix the shaky prerequisite now while nobody is grading you. Fix weak basics while nobody is grading.",
    "seniorTalk": "Nobody gets extra marks for pretending they already know a topic. Be humble enough to re-watch a basic concept today so you don't pay for it on exam day. Drop ego and patch shaky prerequisites.",
    "highlight": "==Drop the ego and fix shaky basics early before they cost you marks.==",
    "quote": "Key idea: The learn-it-all outgrows the know-it-all by staying curious enough to fix weak spots. (Satya Nadella)",
    "needsCheck": true,
    "checkNote": "Verify exact quote attribution ('The learn-it-all does better than the know-it-all') from Satya Nadella / Hit Refresh.",
    "takeaways": [
      "Never hide a weak prerequisite out of embarrassment in front of peers.",
      "Fixing one basic gap today prevents five confused questions later."
    ],
    "tip": "Pick one basic prerequisite in {chapterName} you felt unsure about and review it for five minutes.",
    "courseIds": [
      "118",
      "141"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Growth view",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Growth view"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_pichai_1",
    "source": "Sundar Pichai · Interviews on High-Stakes Calm",
    "author": "Sundar Pichai",
    "ideaName": "Methodical Calm Under Stakes",
    "situation": "Low mock score",
    "idea": "High-pressure moments amplify panic when you react emotionally to every swing. In interviews about leading large product launches under intense scrutiny, he emphasized slowing down to break tense situations into clear, methodical checks so working memory stays steady when noise spikes.",
    "gateApply": "When a mock test starts badly—say your first three questions in TOC or Maths look unfamiliar and your heart rate spikes—panicking ruins the next thirty questions too. Use a calm reset: skip the unfamiliar cluster, mark them for review, and lock onto two straightforward 1-mark questions in DBMS or Aptitude to steady your rhythm. Steady starts protect your entire mock.",
    "seniorTalk": "A tough opening five minutes in a mock doesn't mean the whole paper is ruined. Skip the scary cluster, bag two clean 1-mark questions, and let your pulse settle. Reset calmly and bag two easy questions.",
    "highlight": "==When the opening questions rattle you, skip calmly and bank two easy ones first.==",
    "quote": "Key idea: Methodical calm keeps your reasoning clear when high stakes cause others to rush. (Sundar Pichai)",
    "needsCheck": true,
    "checkNote": "Verify exact interview attribution for Sundar Pichai calm under pressure.",
    "takeaways": [
      "Never judge an entire 3-hour paper by its first three questions.",
      "Have a calm skip-and-reset routine practiced in your mocks."
    ],
    "tip": "Practice skipping any confusing question within 60 seconds in your next {subject} mock.",
    "courseIds": [
      "35",
      "74",
      "67"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_kobe_1",
    "source": "Kobe Bryant · Mamba Mentality Interviews",
    "author": "Kobe Bryant",
    "ideaName": "Respecting Boring Fundamentals",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Elite performance looks flashy on TV, yet in interviews he credited unglamorous basic drills—footwork, jab steps, and watching game film hours before team practice started. Because those simple mechanics were drilled until automatic, high-pressure execution stayed clean without extra mental effort.",
    "gateApply": "Nobody posts proud updates about drilling 2's complement overflow, unit conversions (KB vs KiB), or SQL `GROUP BY` rules. Yet those exact unglamorous fundamentals decide whether you get 55 or 68 in GATE. Spend twenty minutes drilling basic conversions and sign conventions so you execute them cleanly under clock pressure. Clean conversions prevent careless exam slips. Drilling basics removes careless exam-hall slips.",
    "seniorTalk": "Top ranks aren't built on exotic tricks. They are built on boring basics—unit conversions, sign rules, and clean rough work—done so well that you don't slip when the clock ticks.",
    "highlight": "==Boring basics drilled cleanly protect you from silly slips under the exam clock.==",
    "quote": "\"Rest at the end, not in the middle.\" — Kobe Bryant",
    "needsCheck": true,
    "checkNote": "Verify exact quote attribution and Mamba Mentality interview context.",
    "takeaways": [
      "Drill basic unit conversions (bits/bytes, KiB/KB) until they take zero effort.",
      "Clean fundamentals free up brainpower for the hard 2-mark twists."
    ],
    "tip": "Double-check one basic unit or sign convention from {lectureName} in {chapterName}.",
    "courseIds": [
      "36",
      "67"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Respecting Boring Fundamentals",
        "Steady gain"
      ],
      "alt": "Flow of Respecting Boring Fundamentals"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_kipchoge_1",
    "source": "Eliud Kipchoge · Interviews on Pacing & Discipline",
    "author": "Eliud Kipchoge",
    "ideaName": "Sustainable Marathon Pacing",
    "situation": "College or job leaving only tired hours",
    "idea": "Long-distance runners who sprint the first five kilometers burn out before halfway. In interviews, the marathon champion emphasized logging every training run in handwritten notebooks for twenty years with calm, sustainable pacing. Respecting steady pace over months beats erratic all-out bursts. Respecting long-term rhythm keeps both body and mind durable. Patient, sustainable daily effort outlasts dramatic bursts over any long preparation.",
    "gateApply": "Trying to study 12 hours a day in week one alongside college or a job ends in total exhaustion by week three. Pick a pace you can sustain for six straight months—say, 2.5 focused hours on weekdays and 6 hours on weekends. Logging steady, honest hours every week beats one heroic weekend followed by five dead days. Consistent weekly hours win over months.",
    "seniorTalk": "GATE is a multi-month marathon, not a 48-hour hackathon. Find a daily pace you can actually keep on busy weeks, and let steady months do the heavy lifting. Choose a pace you can keep all season.",
    "highlight": "==Pick a daily pace you can sustain for six months, not one dramatic weekend.==",
    "quote": "\"Only the disciplined ones in life are free.\" — Eliud Kipchoge",
    "needsCheck": true,
    "checkNote": "Verify exact Eliud Kipchoge quote and notebook-logging interview reference.",
    "takeaways": [
      "Sustainable weekday hours beat erratic 12-hour weekend binges.",
      "Consistent logging reveals your true sustainable pace."
    ],
    "tip": "Solve 2 timed PYQs on {lectureName} in {chapterName} without notes and log any mistake in one line.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of Sustainable Marathon Pacing"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_naval_1",
    "source": "Naval Ravikant · Interviews on Compounding Knowledge",
    "author": "Naval Ravikant",
    "ideaName": "First-Principles Foundations",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Surface-level memorization expires quickly and forces you to re-learn from scratch every few years. Foundational principles—like basic arithmetic, logic, and clear writing—compound over decades because new skills snap naturally onto solid roots rather than floating in isolation.",
    "gateApply": "If you memorized twenty separate probability formulas for Binomial, Poisson, and Bayes' rule, two months later they all blur together. Instead, re-derive conditional probability from a simple Venn-diagram ratio and understand expectation as a weighted average. First-principles roots let you rebuild forgotten formulas right inside the exam hall. Understanding why beats memorizing twenty formulas. Strong roots keep forgotten formulas easy to rebuild.",
    "seniorTalk": "Memorized formulas vanish the moment you get nervous. Understanding why a rule works takes ten extra minutes today and lets you rebuild it from scratch months later. Invest ten minutes in why the rule holds.",
    "highlight": "==First-principles understanding lets you rebuild forgotten formulas right in the exam hall.==",
    "quote": "\"All the returns in life, whether in wealth, relationships, or knowledge, come from compound interest.\" — Naval Ravikant",
    "needsCheck": true,
    "checkNote": "Verify exact Naval Ravikant quote wording from Almanack / Twitter thread.",
    "takeaways": [
      "Re-derive key formulas from their base definition once instead of just memorizing.",
      "Strong roots make two-month-old subjects easy to revive."
    ],
    "tip": "Write down why the main rule in {lectureName} works in one short line.",
    "courseIds": [
      "141"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "First-Principles Foundations",
        "Steady gain"
      ],
      "alt": "Flow of First-Principles Foundations"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_atomic_habits_4",
    "source": "Atomic Habits",
    "author": "James Clear",
    "ideaName": "Never Miss Twice",
    "situation": "Backlog piling up",
    "idea": "Missing a single day because of travel or illness rarely ruins a long-term habit—just as skipping one gym workout doesn't erase months of training. What breaks momentum is missing a second day in a row, which quietly starts a new habit of skipping.",
    "gateApply": "Suppose college fest duties or a migraine wiped out your study plan yesterday. Don't panic and write off the whole week. Show up today—even if it is just thirty minutes to solve four Automata or Aptitude PYQs—so the chain doesn't break twice.",
    "seniorTalk": "One missed day happens to everyone. Two missed days in a row is how a one-day break turns into a two-week slump. Do even twenty minutes today just to stay in motion.",
    "highlight": "==One missed day is a blip; never miss twice in a row.==",
    "quote": "Key idea: Missing once is an accident, missing twice is the start of a new habit. (James Clear, Atomic Habits)",
    "needsCheck": true,
    "checkNote": "Verify exact 'Never Miss Twice' phrasing in Atomic Habits Chapter 16.",
    "takeaways": [
      "Use a 20-minute minimum session on rough days to avoid two missed days.",
      "Recovering immediately after a skip keeps backlogs small."
    ],
    "tip": "If yesterday was skipped, do just 15 minutes of {chapterName} recall right after {lectureName}.",
    "courseIds": [
      "35",
      "74"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Never Miss Twice"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_grit_3",
    "source": "Grit",
    "author": "Angela Duckworth",
    "ideaName": "Interest + Practice + Purpose",
    "situation": "Comparing yourself with others",
    "idea": "Endurance across years does not come from blind willpower alone; it grows when curiosity meets deliberate practice and personal purpose. Just as a mason laying bricks sees either 'stacking stones' or 'building a cathedral', connecting daily reps to a larger personal aim sustains effort.",
    "gateApply": "When friends around you post flashy internship offers or boast about mock percentiles, chasing GATE purely to beat someone else feels hollow fast. Connect your daily study in OS, Compilers, or Algorithms to genuine curiosity about how systems work and the doors a strong rank opens for you.",
    "seniorTalk": "Studying just to beat someone else's mock score burns you out fast. Remember why you chose this exam for your own future, and stay curious about the CS you are learning.",
    "highlight": "==Personal curiosity and purpose outlast trying to beat someone else's mock score.==",
    "quote": "Key idea: Lasting perseverance grows from curiosity, deliberate practice, and personal purpose. (Angela Duckworth, Grit)",
    "needsCheck": true,
    "checkNote": "Verify four psychological assets of grit in Grit Part 2.",
    "takeaways": [
      "Anchor your prep to your own career goals, not peer bragging rights.",
      "Genuine curiosity about how systems work makes long chapters lighter."
    ],
    "tip": "Note one thing in {lectureName} that actually explains how real {subject} systems work.",
    "courseIds": [
      "45",
      "38",
      "141"
    ],
    "ideaDiagram": {
      "type": "linkedList",
      "pointer": "ptr ->",
      "nodes": [
        "Base case",
        "Next step",
        "End"
      ],
      "alt": "Linked structure showing Interest + Practice + Purpose"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_make_it_stick_2",
    "source": "Make It Stick",
    "author": "Brown, Roediger & McDaniel",
    "ideaName": "Generation Before Explanation",
    "situation": "Understood the lecture but blanked on the PYQ",
    "idea": "Trying to solve a problem before being shown the formula—called generation—primes your brain to notice what is missing. In studies cited in the book, learners who guessed missing word pairs before seeing the answer remembered far more later than those who simply read the complete pairs.",
    "gateApply": "Before hitting play on the solution part of a GATE PYQ walkthrough in Algorithms or DBMS, pause the video for two minutes and attempt the question yourself—even if you only write half an approach. When you resume the video, your brain immediately locks onto the exact step you couldn't see, making the lesson memorable. Two minutes of effort transforms video watching. Pause first, then check the solution.",
    "seniorTalk": "Don't watch solution videos like a movie. Pause for two minutes and try the question first, even badly, so the teacher's fix actually sticks.",
    "highlight": "==Try the problem for two minutes before watching the solution, even if you get stuck.==",
    "quote": "Key idea: Attempting to generate an answer before seeing the solution deepens memory encoding. (Brown, Roediger & McDaniel, Make It Stick)",
    "needsCheck": true,
    "checkNote": "Verify Generation effect chapter framing in Make It Stick.",
    "takeaways": [
      "Pause worked-example videos for two minutes to sketch your own attempt first.",
      "Wrong attempts prime your brain to remember the real fix."
    ],
    "tip": "On the next worked example in {chapterName}, pause for two minutes before viewing the answer.",
    "courseIds": [
      "45",
      "67"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pause video",
        "Try 2 min",
        "Check gap",
        "Re-solve cold"
      ],
      "alt": "Flow from pausing the lecture to solving the PYQ cold"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_indistractable_2",
    "source": "Indistractable",
    "author": "Nir Eyal",
    "ideaName": "Timeboxing Your Calendar",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Without a clear schedule, any unplanned moment turns into default scrolling because your brain doesn't know what it is supposed to be doing. Timeboxing assigns every hour a concrete activity—including planned breaks—so you know at a glance whether you are on track or drifting into distraction. Planned boundaries keep drifting tabs out of your study hours. Clear time boundaries show immediately when you are drifting off track.",
    "gateApply": "Opening your laptop at 4 PM with 'I'll study for a while' invites twenty minutes of YouTube drift before you even pick a subject. Assign exact blocks: '4:00–4:50 PM: COA Cache Mapping PYQs; 4:50–5:00 PM: break; 5:00–5:50 PM: OS lecture.' Clear boundaries keep drift out and protect your breaks too. Clear block plans stop afternoon drift. Planned blocks keep afternoon YouTube drift away.",
    "seniorTalk": "Unplanned study hours often leak into YouTube or scrolling. Give each 50-minute block a specific subject and task before you open your laptop.",
    "highlight": "==Assign each study block a specific subject and task before opening your laptop.==",
    "quote": "Key idea: You cannot call something a distraction unless you know what it is distracting you from. (Nir Eyal, Indistractable)",
    "needsCheck": true,
    "checkNote": "Verify exact quote attribution in Indistractable.",
    "takeaways": [
      "Decide your block's exact topic and end time before sitting down.",
      "Put planned breaks on the schedule so you don't steal break time mid-lecture."
    ],
    "tip": "Write the exact start and end time for your next {subject} block after {lectureName}.",
    "courseIds": [
      "38",
      "118"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Timeboxing Your Calendar",
        "Steady gain"
      ],
      "alt": "Flow of Timeboxing Your Calendar"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_tao_2",
    "source": "Terence Tao · Problem Solving Blog",
    "author": "Terence Tao",
    "ideaName": "Sanity-Checking Your Answer",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Even after deriving a clean expression, experienced problem solvers run quick sanity checks: testing symmetry, checking dimensions or extreme limits, and verifying whether the result makes physical or combinatorial sense. Catching an impossible sign or scaling factor in ten seconds saves an otherwise wasted derivation. Quick limit checks catch hidden sign or scaling mistakes. Running quick boundary checks catches algebra slips before they cost you.",
    "gateApply": "In Probability or Combinatorics NAT questions, suppose your final formula gives a probability of 1.25 or an arrangement count smaller than a single subset. Run a 10-second sanity check: does the answer lie in [0, 1]? Does `n = 1` match manual counting? Checking extreme limits catches algebra slips before you lock the NAT box. Ten seconds of checking saves NAT marks.",
    "seniorTalk": "Finishing a long calculation feels great until a missing factor of 2 costs you the NAT mark. Spend ten seconds checking if your answer makes sense at `n = 1` or `[0, 1]`.",
    "highlight": "==Run a ten-second sanity check on limits and units before locking any NAT answer.==",
    "quote": "Key idea: Testing extreme cases and dimensions catches algebra errors before they cost you. (Terence Tao)",
    "needsCheck": true,
    "checkNote": "Verify paraphrase of Terence Tao's problem-solving sanity check advice.",
    "takeaways": [
      "Verify probabilities lie in [0, 1] and counts are non-negative integers.",
      "Plug in a trivial case like n = 1 to sanity-check closed-form formulas."
    ],
    "tip": "Take one formula from {lectureName} and sanity-check its units or behavior at n = 1.",
    "courseIds": [
      "5",
      "141"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_feynman_2",
    "source": "Richard Feynman · Interviews & Lectures",
    "author": "Richard Feynman",
    "ideaName": "Refusing to Fool Yourself",
    "situation": "Low mock score",
    "idea": "The first principle of honest science is that you must not fool yourself, and you are the easiest person to fool. In his Millikan oil-drop example, later scientists copied earlier flawed numbers out of respect instead of trusting their own honest measurements.",
    "gateApply": "After a mock test, it is tempting to count three lucky MCQ guesses as 'known' and dismiss four conceptual errors as 'just silly slips'. Be brutally honest in your review: mark lucky guesses as wrong in your personal log, and check whether a slip was actually a shaky formula.",
    "seniorTalk": "Nobody else sees your mock review sheet, so there is zero reason to inflate it. Mark lucky guesses as wrong and fix them—your real exam score will thank you. Be strictly honest on your own review sheet.",
    "highlight": "==Count lucky guesses as wrong in your review so real gaps don't hide.==",
    "quote": "\"The first principle is that you must not fool yourself — and you are the easiest person to fool.\" — Richard Feynman",
    "needsCheck": true,
    "checkNote": "Verify exact Caltech 1974 commencement quote wording.",
    "takeaways": [
      "Review lucky guesses with the same strictness as wrong answers.",
      "Stop calling conceptual confusion a 'silly mistake' in your error log."
    ],
    "tip": "Check your last mock or PYQ set for one lucky guess and verify why the right option holds.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Refusing to Fool",
        "Steady gain"
      ],
      "alt": "Flow of Refusing to Fool Yourself"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_oakley_talk_1",
    "source": "Barbara Oakley · Talks on Learning",
    "author": "Barbara Oakley",
    "ideaName": "Start Early, Avoid Cramming",
    "situation": "Last weeks before the exam: revise or learn new?",
    "idea": "Learning technical material works like building a brick wall: you have to let the mortar dry between layers. If you stack all the bricks in one frantic final week, the wall collapses because synapses have not had sleep cycles to solidify. Steady layering ahead of time makes final review calm and solid. Rushed cramming leaves connections fragile under stress. Allowing time between sessions lets neural links solidify properly.",
    "gateApply": "Trying to cram two brand-new subjects in the final ten days before GATE leaves your mortar wet—concepts blur together under exam stress and pull down recall on older subjects too. In the final weeks, prioritize drying and polishing the walls you already built: revise core short notes, formulas, and your mistake log. Polishing existing walls protects core marks. Calm spaced review protects your core subjects.",
    "seniorTalk": "In the last two weeks, cramming a brand-new heavy subject usually hurts more than it helps. Let the mortar dry on your core subjects through calm revision and PYQs. Give your revision layers time to set.",
    "highlight": "==In the final weeks, polish the walls you built instead of stacking wet bricks.==",
    "quote": "Key idea: Knowledge needs time and sleep between layers like mortar drying on a brick wall. (Barbara Oakley)",
    "needsCheck": true,
    "checkNote": "Verify brick-wall metaphor from Learning How to Learn / Barbara Oakley TEDx talk.",
    "takeaways": [
      "Respect sleep and spacing between revision passes in the final weeks.",
      "Solidifying 80% of the syllabus beats cramming an extra 15% with wet mortar."
    ],
    "tip": "Review one short formula sheet from an earlier {subject} chapter after finishing {lectureName}.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "linkedList",
      "pointer": "ptr ->",
      "nodes": [
        "Base case",
        "Next step",
        "End"
      ],
      "alt": "Linked structure showing Start Early, Avoid Cramming"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "New fringe topic",
        "Wet mortar",
        "Shaky recall"
      ],
      "right": [
        "Core short notes",
        "Mixed PYQs",
        "Solid marks"
      ],
      "alt": "Comparing late new topics against polishing core subjects"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_newport_timeblock_1",
    "source": "Cal Newport · Talks on Time-Blocking",
    "author": "Cal Newport",
    "ideaName": "Giving Every Hour a Job",
    "situation": "Backlog piling up",
    "idea": "Reactive days—checking what feels urgent every twenty minutes—burn mental energy on constant micro-decisions. Using a two-column time-block page, you assign each hour a concrete job in the morning and cross out blocks with a fresh column if an unexpected interruption hits.",
    "gateApply": "When your GATE backlog grows, waking up and wondering 'Should I do CN, OS, or Maths right now?' wastes forty minutes before you open a book. Sketch your day on half a notebook page the night before: Maths, then CN lecture, then OS revision.",
    "seniorTalk": "Decision fatigue kills more study hours than laziness. Decide tomorrow's exact blocks tonight on paper so you can sit down and start without debating.",
    "highlight": "==Plan tomorrow's blocks on paper tonight so morning starts with zero friction.==",
    "quote": "Key idea: A planned time-blocked schedule removes decision fatigue and protects deep output. (Cal Newport)",
    "needsCheck": true,
    "checkNote": "Verify Time-Block Planner framing from Cal Newport talks/blog.",
    "takeaways": [
      "Write tomorrow's block schedule in two minutes before sleeping.",
      "If an interruption hits, redraw the remaining blocks instead of scrapping the day."
    ],
    "tip": "Sketch tomorrow's two main study blocks—including {chapterName}—before closing {lectureName}.",
    "courseIds": [
      "37",
      "38"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of Giving Every Hour a Job"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_compound_effect_2",
    "source": "The Compound Effect",
    "author": "Darren Hardy",
    "ideaName": "Tracking Exposes Hidden Leaks",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Most people have no idea where their day goes until they track it honestly. In the book's example, carrying a tiny notepad and writing down every single snack or dollar spent for one week exposes hidden habits immediately—making tiny leaks visible so you can plug them.",
    "gateApply": "If you feel like you studied all week yet only finished three lectures, track every distraction check for just two days on a sticky note. Seeing 'YouTube: 35m, Phone: 25m' in ink is eye-opening, and closing that one tab recovers an extra lecture daily.",
    "seniorTalk": "It is easy to feel busy all day and wonder why the syllabus didn't move. Track your actual distractions for two days on paper—you can't fix a leak you won't measure.",
    "highlight": "==Track your actual distractions for two days on paper so hidden leaks become obvious.==",
    "quote": "Key idea: Tracking small daily behaviors reveals the hidden leaks holding back your progress. (Darren Hardy, The Compound Effect)",
    "needsCheck": true,
    "checkNote": "Verify tracking habit chapter framing in The Compound Effect.",
    "takeaways": [
      "Log distracting breaks for 48 hours to see where study time leaks.",
      "Awareness alone cuts casual phone checks sharply."
    ],
    "tip": "Keep a tally mark on your rough sheet whenever you feel tempted to switch tabs during {subject}.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "cycle",
      "nodes": [
        "Trigger cue",
        "Small action",
        "Keep chain"
      ],
      "alt": "Habit loop for Tracking Exposes Hidden Leaks"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Today",
          "label": "1 clean block"
        },
        {
          "day": "This week",
          "label": "Steady reps"
        },
        {
          "day": "Exam day",
          "label": "Calm recall"
        }
      ],
      "alt": "Timeline from one clean block today to calm recall on exam day"
    }
  },
  {
    "id": "card_psychology_of_money_2",
    "source": "The Psychology of Money",
    "author": "Morgan Housel",
    "ideaName": "Moving the Goalposts Trap",
    "situation": "Comparing yourself with others",
    "idea": "Social comparison is a race with no finish line because there is usually someone ahead on the next rung. Comparing your current progress to people further along shifts your goalposts every week and steals satisfaction from real milestones. Knowing what 'enough' looks like for your own goal keeps your head steady. Defining enough protects your peace and focus over months. Knowing what enough looks like protects calm focus over long stretches.",
    "gateApply": "At 30% syllabus coverage, comparing yourself to someone posting 75% completion in a study group makes your 30% feel worthless. Then at 75%, you compare against someone scoring 80 in mocks. Define your own target—say, steady 85% coverage with solid PYQs and clean revision—and judge yourself strictly against your own plan. Own your weekly plan without chat noise. Stick to your own weekly checklist.",
    "seniorTalk": "There will usually be someone ahead of you in a group chat. If you let them set your mood, you will never feel good about your own progress.",
    "highlight": "==Judge your prep against your own weekly plan, not someone else's highlight reel.==",
    "quote": "Key idea: Social comparison moves the goalposts endlessly; knowing your own target brings steady focus. (Morgan Housel, The Psychology of Money)",
    "needsCheck": true,
    "checkNote": "Verify 'Never Enough' chapter framing in The Psychology of Money.",
    "takeaways": [
      "Define your own completion and accuracy targets instead of chasing group-chat benchmarks.",
      "Celebrate your own weekly wins without comparing them to strangers."
    ],
    "tip": "Write down one personal target for {chapterName} this week and ignore external rank noise.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of Moving the Goalposts Trap"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_peak_mind_2",
    "source": "Peak Mind",
    "author": "Amishi P. Jha",
    "ideaName": "Notice, Name, and Return",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Under stress, working memory shrinks and attention gets hijacked by worry about outcomes—like firefighters or soldiers studied in the book whose accuracy dropped under high-alert cognitive load. Practicing a quick reset—noticing the drift and returning eyes to the immediate task—restores working memory.",
    "gateApply": "During a mock test, worrying about your final percentile mid-paper steals working memory from the question on screen—so you misread 'NOT' in a DBMS MCQ or drop a minus sign in COA. When you catch your mind jumping to score predictions mid-test, name it ('worrying'), look straight at the question text, and read the next word slowly. Read the next word slowly instead of predicting.",
    "seniorTalk": "Thinking about your final rank while solving question #34 is how silly mistakes happen. Notice the worry, drop it, and put 100% of your eyes back on the question in front of you.",
    "highlight": "==Worrying about your rank mid-test steals working memory and causes silly slips.==",
    "quote": "Key idea: Stress hijacks working memory; noticing the drift and returning to the task restores clarity. (Amishi P. Jha, Peak Mind)",
    "needsCheck": true,
    "checkNote": "Verify working memory / stress degradation framing in Peak Mind.",
    "takeaways": [
      "Catch score-prediction thoughts mid-mock and return eyes to the question text.",
      "Calm focus protects working memory for multi-step calculations."
    ],
    "tip": "Next time your mind wanders during {lectureName}, name the thought and return to {chapterName}.",
    "courseIds": [
      "67",
      "118"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Notice Name and",
        "Steady gain"
      ],
      "alt": "Flow of Notice, Name, and Return"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_make_it_stick_3",
    "source": "Make It Stick",
    "author": "Brown, Roediger & McDaniel",
    "ideaName": "Calibration Against Overconfidence",
    "situation": "Low mock score",
    "idea": "Humans are poor judges of what they know until they test themselves objectively. In a study of university learners, students predicted high scores after re-reading chapters smoothly, yet scored poorly compared to peers who tested themselves with short low-stakes quizzes.",
    "gateApply": "Thinking 'I know Operating Systems completely' without taking a timed topic test sets you up for a shock in full mocks. Take a 20-minute mini-quiz right after finishing a chapter. Even if you score 11 out of 20, that honest calibration early in prep tells you which sub-topics need real work months before exam day. Early topic quizzes guide smart revision. Short chapter quizzes keep confidence honest.",
    "seniorTalk": "Thinking you know a chapter is not the same as scoring in it. Take short timed quizzes early so you get honest feedback while there is plenty of time to fix gaps.",
    "highlight": "==Short timed quizzes calibrate what you actually know versus what only feels familiar.==",
    "quote": "Key idea: Objective self-testing calibrates your judgment and exposes blind spots early. (Brown, Roediger & McDaniel, Make It Stick)",
    "needsCheck": true,
    "checkNote": "Verify calibration / illusions of knowing chapter in Make It Stick.",
    "takeaways": [
      "Test every finished chapter with a short timed quiz instead of assuming mastery.",
      "Early low scores are cheap feedback while you still have months left."
    ],
    "tip": "After finishing {chapterName}, take a 15-minute timed mini-quiz on {subject} PYQs.",
    "courseIds": [
      "38"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Active method",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Active method"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_gtd_2",
    "source": "Getting Things Done",
    "author": "David Allen",
    "ideaName": "The Weekly Review",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Any productivity system goes stale unless you run a weekly review—clearing your inbox, checking active project lists, and updating next actions every Friday or Sunday. Without that regular reset, older commitments quietly slip off your radar until they become urgent emergencies.",
    "gateApply": "If you never run a Sunday review, subjects you finished two months ago—like Digital Logic or Discrete Maths—silently vanish from your radar while you focus on new videos. Spend twenty minutes every Sunday scanning your tracker: pick one old chapter that hasn't been touched in three weeks and schedule two 20-minute revision slots for the coming week. Pull one old chapter back each Sunday.",
    "seniorTalk": "A 20-minute Sunday review keeps old subjects from quietly disappearing behind new lectures. Look at your tracker once a week and pull one older chapter back into rotation. Keep older subjects visible every Sunday.",
    "highlight": "==A 20-minute Sunday review keeps two-month-old subjects from quietly disappearing.==",
    "quote": "Key idea: A regular weekly review keeps older commitments visible before they turn into emergencies. (David Allen, Getting Things Done)",
    "needsCheck": true,
    "checkNote": "Verify Weekly Review framing in Getting Things Done.",
    "takeaways": [
      "Check your tracker every Sunday to spot chapters untouched for 3+ weeks.",
      "Pull one older chapter into your weekly plan before starting new marathons."
    ],
    "tip": "Check your tracker right after {lectureName} and pick one older {subject} topic for a quick weekend review.",
    "courseIds": [
      "5",
      "36"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of The Weekly Review"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_essentialism_2",
    "source": "Essentialism",
    "author": "Greg McKeown",
    "ideaName": "The Power of Sleep as an Asset",
    "situation": "College or job leaving only tired hours",
    "idea": "Sacrificing sleep to squeeze in one extra hour of late-night work looks productive in the short term, yet degrades judgment, memory, and focus the entire next day. Protecting sleep is not laziness; it is protecting your primary cognitive asset so every study hour works at full strength. Rested brains solve problems faster and retain more. Well-rested minds spot subtle details and retain complex ideas far better.",
    "gateApply": "Staying up until 2 AM after a full college day to finish an Algorithms lecture leaves you foggy through tomorrow's classes and tomorrow night's PYQ practice. Cut studying at a fixed bedtime, get seven solid hours of sleep, and watch how much sharper your calculation accuracy is tomorrow.",
    "seniorTalk": "Trading sleep for one extra late-night video is a bad loan with high interest the next day. Protect your sleep so the hours you do study actually stick. Sleep is part of your study plan.",
    "highlight": "==Cutting sleep for one late-night video wrecks tomorrow's focus and retention.==",
    "quote": "Key idea: Protecting sleep preserves your primary cognitive asset rather than wasting time. (Greg McKeown, Essentialism)",
    "needsCheck": true,
    "checkNote": "Verify Chapter 8 Sleep framing in Essentialism.",
    "takeaways": [
      "A fixed bedtime protects tomorrow's calculation accuracy.",
      "Six sharp rested hours beat eight foggy sleep-deprived hours."
    ],
    "tip": "Solve 2 timed PYQs on {lectureName} in {chapterName} without notes and log any mistake in one line.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Day 1",
          "label": "Start small"
        },
        {
          "day": "Week 2",
          "label": "Quiet buildup"
        },
        {
          "day": "Later",
          "label": "Clear payoff"
        }
      ],
      "alt": "Timeline of The Power of Sleep as an Asset"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Fresh morning",
          "items": [
            "Hard concepts",
            "New PYQs"
          ]
        },
        {
          "label": "Tired night",
          "items": [
            "Light review",
            "Error log"
          ]
        }
      ],
      "alt": "Matching hard GATE topics to fresh hours and light review to tired hours"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_dweck_mindset_3",
    "source": "Mindset",
    "author": "Carol S. Dweck",
    "ideaName": "Effort Is Not a Sign of Weakness",
    "situation": "Comparing yourself with others",
    "idea": "A fixed view assumes that if you have to work hard, you aren't naturally smart—so struggling feels shameful. In her studies of students learning tough math, those taught that effort grows new neural connections leaned into extra practice reps instead of hiding their mistakes.",
    "gateApply": "Watching a classmate breeze through Dynamic Programming while you need three passes to understand Matrix Chain Multiplication makes you feel inadequate. Remember that needing extra reps is not a verdict on your ceiling. Sit down, trace the DP table row by row for `n = 4`, and build the skill properly. Three slow passes build real DP mastery. Calm repetition turns hard DP tables routine.",
    "seniorTalk": "Needing three passes to understand a hard chapter doesn't mean you are behind in talent. Put in the extra rep calmly—nobody asks on exam day how many tries it took you to learn it.",
    "highlight": "==Needing extra passes on a tough topic is how ability gets built, not proof of weakness.==",
    "quote": "Key idea: Effort is the mechanism that builds ability, not evidence that you lack it. (Carol S. Dweck, Mindset)",
    "needsCheck": true,
    "checkNote": "Verify fixed vs growth mindset effort-belief framing in Mindset.",
    "takeaways": [
      "Stop hiding how many passes a tough topic took you.",
      "Exam day tests what you know now, not how fast you got it the first time."
    ],
    "tip": "Give any confusing part of {lectureName} one extra slow pass without comparing your speed.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Fixed view",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Active method",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Fixed view against Active method"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Group chat noise",
        "Moved goalposts",
        "Anxious"
      ],
      "right": [
        "Own study log",
        "Weekly target",
        "Calm focus"
      ],
      "alt": "Comparing peer comparison against tracking your own weekly plan"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_four_thousand_weeks_2",
    "source": "Four Thousand Weeks",
    "author": "Oliver Burkeman",
    "ideaName": "Settling Into One Task at a Time",
    "situation": "Spending too long on one question",
    "idea": "Rushing mentally through a task because you are already anxious about the next ten things on your list ruins both speed and depth. When you accept that you can only work on one thing at this moment, anxiety drops and you actually finish faster with fewer errors. Single-task presence cuts rushed errors and lowers stress. Focusing on one task at a time lowers stress and prevents rushed slips.",
    "gateApply": "While solving a tough Computer Networks sliding-window numerical, thinking 'I still have three lectures and a mock left today' makes you rush the sequence numbers and miscount frames. Put the rest of the day out of mind for five minutes. Give just this one question clean attention, finish it once, and move on. Finish one question cleanly before glancing ahead. Give the current numerical your full attention.",
    "seniorTalk": "Thinking about three pending chapters while solving one question guarantees careless errors. Park the rest of the list outside your head and finish just the question on your rough sheet.",
    "highlight": "==Park pending tasks outside your head so you finish the current question cleanly.==",
    "quote": "Key idea: Presence with one task at a time lowers anxiety and reduces rushed errors. (Oliver Burkeman, Four Thousand Weeks)",
    "needsCheck": true,
    "checkNote": "Verify Four Thousand Weeks impatience / single-tasking framing.",
    "takeaways": [
      "Never rush a numerical just because other chapters are waiting.",
      "Clean single-task focus finishes faster than anxious multitasking."
    ],
    "tip": "Give the next single practice question in {chapterName} your undivided attention without rushing.",
    "courseIds": [
      "37"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Settling Into One",
        "Steady gain"
      ],
      "alt": "Flow of Settling Into One Task at a Time"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Stuck 5 min",
        "Plug n = 2",
        "Eliminate options",
        "Verify survivor"
      ],
      "alt": "Flow for breaking out of a stuck question"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_knuth_2",
    "source": "Donald Knuth · Interviews on Algorithm Craft",
    "author": "Donald Knuth",
    "ideaName": "Stepping Away From Noise for Deep Focus",
    "situation": "Phone distraction or YouTube drift",
    "idea": "Complex algorithmic work requires holding large structures cleanly in your head without constant interruptions. Famously stepping away from email so he could dedicate uninterrupted attention to writing his algorithm volumes, he showed how protecting long quiet stretches lets deep technical ideas settle cleanly. Long quiet stretches let intricate technical models stay intact. Protecting quiet uninterrupted stretches lets intricate technical structures stay clear in memory.",
    "gateApply": "Studying Compiler Design SDT or OS Synchronization with email, Discord, or YouTube recommendations open splits your mental RAM. Carve out one offline-style 60-minute window with notifications off so your brain can hold the entire state machine together cleanly.",
    "seniorTalk": "You can't hold a complex algorithm or state machine in your head while notifications keep pinging. Give yourself one quiet 60-minute offline window for hard technical topics. Guard one quiet hour for hard topics.",
    "highlight": "==Give complex topics one quiet offline-style hour so your mental RAM stays intact.==",
    "quote": "Key idea: Uninterrupted quiet stretches allow complex algorithmic ideas to settle cleanly. (Donald Knuth)",
    "needsCheck": true,
    "checkNote": "Verify exact details of Knuth's 1990 email hiatus from Stanford interviews.",
    "takeaways": [
      "Treat dense algorithm and compiler sessions like offline deep-focus windows.",
      "Turning off notifications for 60 minutes protects working memory."
    ],
    "tip": "Turn off notifications for your next 45-minute {subject} session after {lectureName}.",
    "courseIds": [
      "38",
      "86"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "Open tabs",
        "Phone nearby",
        "Split RAM"
      ],
      "right": [
        "One tab",
        "Phone away",
        "Clean 45m"
      ],
      "alt": "Comparing distracted multi-tab study with a clean 45-minute block"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_3b1b_2",
    "source": "Grant Sanderson (3Blue1Brown) · Talks on Math Intuition",
    "author": "Grant Sanderson",
    "ideaName": "Why Before What",
    "situation": "Forgot a subject finished two months ago",
    "idea": "Memorizing a chain of steps without knowing why each rule exists makes knowledge brittle the moment time passes. For example, seeing why the determinant measures signed area scaling lets you immediately remember why swapping two rows flips the sign—because it reverses orientation.",
    "gateApply": "Two months after Discrete Maths, memorizing 'equivalence relations are reflexive, symmetric, and transitive' feels dry if you forget why. Think of it as partitioning a set into clean non-overlapping groups: every element belongs to its own group (reflexive), grouping is mutual (symmetric), and groups merge cleanly (transitive). That 'why' keeps it unforgettable. Meaningful partitions outlast dry definitions. Meaningful partitions make set theory stick.",
    "seniorTalk": "Dry definitions evaporate in a few weeks. Ask why a definition needs each condition, and what breaks without it—you will remember it months later without cramming. Ask why each condition is needed.",
    "highlight": "==Ask what breaks if a condition is removed so definitions stick months later.==",
    "quote": "Key idea: Understanding why a definition is shaped a certain way makes it far easier to reconstruct later. (Grant Sanderson)",
    "needsCheck": true,
    "checkNote": "Verify paraphrase of 3Blue1Brown teaching philosophy.",
    "takeaways": [
      "Test what breaks if one condition of a theorem is dropped.",
      "Logical hooks survive long gaps far better than rote lists."
    ],
    "tip": "Ask 'why does this condition matter?' for one rule you learned in {lectureName}.",
    "courseIds": [
      "5"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Why Before What",
        "Steady gain"
      ],
      "alt": "Flow of Why Before What"
    },
    "gateDiagram": {
      "type": "timeline",
      "steps": [
        {
          "day": "Month 1",
          "label": "Finish chapter"
        },
        {
          "day": "Weekends",
          "label": "15m recall"
        },
        {
          "day": "Exam",
          "label": "Stays warm"
        }
      ],
      "alt": "Timeline showing short weekend recalls keeping old chapters warm"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_learning_how_to_learn_2",
    "source": "Learning How to Learn",
    "author": "Barbara Oakley & Terrence Sejnowski",
    "ideaName": "Working Memory Slots",
    "situation": "Silly mistakes, negative marking, NAT errors",
    "idea": "Working memory acts like a tiny mental scratchpad that holds only about four chunks at once. Trying to juggle too many un-chunked numbers, signs, and conditions purely in your head overflows that scratchpad and drops details. Writing intermediate steps onto physical paper frees working memory for reasoning. Offloading steps onto paper prevents mental scratchpad overflow. Offloading intermediate steps onto paper protects your tiny mental scratchpad from overflow.",
    "gateApply": "Trying to evaluate a 3-level nested pointer expression or multi-stage pipeline hazard diagram purely in your head overflows working memory and drops a minus sign or stall cycle. Put every intermediate value, register state, or clock cycle on your rough sheet. Physical paper is cheap; losing 2 marks to mental overflow is expensive. Rough-sheet clarity stops dropped minus signs. Structured rough work prevents dropped signs.",
    "seniorTalk": "Trying to look smart by doing multi-step math in your head is the easiest way to drop a sign. Use your rough sheet for every intermediate step and save your brain for logic.",
    "highlight": "==Write intermediate steps on paper before your four-slot mental scratchpad drops a sign.==",
    "quote": "Key idea: Working memory holds only a few slots; offloading intermediate steps to paper prevents dropped details. (Barbara Oakley & Terrence Sejnowski, Learning How to Learn)",
    "needsCheck": true,
    "checkNote": "Verify exact 4-slot working memory framing in Learning How to Learn.",
    "takeaways": [
      "Write intermediate values down instead of holding three numbers in your head.",
      "Clean, structured rough-sheet columns cut arithmetic slips."
    ],
    "tip": "Write out every intermediate step on paper for the next practice problem in {chapterName}.",
    "courseIds": [
      "45"
    ],
    "ideaDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Noise",
          "items": [
            "Low-value tasks"
          ]
        },
        {
          "label": "Core",
          "items": [
            "Working Memory Slots"
          ]
        }
      ],
      "alt": "Grouping focus for Working Memory Slots"
    },
    "gateDiagram": {
      "type": "buckets",
      "groups": [
        {
          "label": "Concept gap",
          "items": [
            "Re-study rule"
          ]
        },
        {
          "label": "Careless slip",
          "items": [
            "Check units/signs"
          ]
        }
      ],
      "alt": "Sorting mock or NAT errors into concept gaps and careless slips"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_willpower_instinct_2",
    "source": "The Willpower Instinct",
    "author": "Kelly McGonigal",
    "ideaName": "Pause and Plan Under Stress",
    "situation": "Last weeks before the exam: revise or learn new?",
    "idea": "When anxiety spikes, the brain shifts into fight-or-flight mode, pushing you toward frantic, impulsive decisions. A slow breathing pause activates a 'pause-and-plan' response that slows heart rate and restores prefrontal judgment—helping you choose smart priorities instead of reacting blindly. Slowing down for two minutes brings clear planning back online. A short breathing pause restores prefrontal control when stress triggers impulsive rushing.",
    "gateApply": "With two weeks left before GATE, panic tempts you to jump impulsively between ten subjects in one afternoon. Take a two-minute pause-and-plan reset: breathe slowly, list your top three high-weightage revision gaps on paper, and pick one focused 60-minute block.",
    "seniorTalk": "Last-month panic makes you bounce between five books in one hour and retain zero. Take two minutes to breathe, pick one clear revision block, and execute it calmly. Breathe first, then pick one priority.",
    "highlight": "==Pause and plan on paper when final-month panic tempts you to multitask.==",
    "quote": "Key idea: A brief physiological pause restores prefrontal judgment when stress triggers impulsive rushing. (Kelly McGonigal, The Willpower Instinct)",
    "needsCheck": true,
    "checkNote": "Verify Pause-and-Plan response framing in The Willpower Instinct Chapter 2.",
    "takeaways": [
      "Never switch your final-month plan mid-panic; pause and write priorities first.",
      "Calm execution on one block beats frantic jumping across five."
    ],
    "tip": "Write one calm, focused revision priority for {subject} after finishing {lectureName}.",
    "courseIds": [
      "all"
    ],
    "ideaDiagram": {
      "type": "flow",
      "nodes": [
        "Spot friction",
        "Pause and Plan",
        "Steady gain"
      ],
      "alt": "Flow of Pause and Plan Under Stress"
    },
    "gateDiagram": {
      "type": "compare",
      "left": [
        "New fringe topic",
        "Wet mortar",
        "Shaky recall"
      ],
      "right": [
        "Core short notes",
        "Mixed PYQs",
        "Solid marks"
      ],
      "alt": "Comparing late new topics against polishing core subjects"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  },
  {
    "id": "card_eat_that_frog_2",
    "source": "Eat That Frog!",
    "author": "Brian Tracy",
    "ideaName": "Salami-Slicing Big Tasks",
    "situation": "Backlog piling up",
    "idea": "Staring at a giant multi-week project triggers avoidance because the finish line looks too far away. Salami-slicing breaks the project like slicing a large sausage—into thin, single-sitting pieces such as outlining one section today—so finishing one slice gives immediate closure.",
    "gateApply": "Looking at 'Computer Networks: 67 lectures' feels overwhelming when you are starting from zero. Slice it into clean modules: this week is strictly Physical & Data Link Layer (12 lectures). Ignore the remaining 55 until Monday. Finishing one thin slice cleanly gives you real momentum instead of staring at a giant mountain. Focus on one chapter module at a time. Complete one chapter module cleanly before looking ahead.",
    "seniorTalk": "Stop staring at the whole 600-lecture mountain. Slice your prep into one chapter at a time, finish that slice cleanly, and let the mountain shrink on its own. Slice big subjects into single modules.",
    "highlight": "==Slice big subjects into one chapter at a time so you feel real closure.==",
    "quote": "Key idea: Slicing an intimidating project into single-sitting pieces removes overwhelm and builds momentum. (Brian Tracy, Eat That Frog!)",
    "needsCheck": true,
    "checkNote": "Verify Salami Slice method framing in Eat That Frog!.",
    "takeaways": [
      "Focus only on finishing the current chapter slice rather than the whole course count.",
      "Small finished slices build morale faster than giant unfinished goals."
    ],
    "tip": "Focus only on completing the remaining lectures in {chapterName} before looking at the next {subject} chapter.",
    "courseIds": [
      "37"
    ],
    "ideaDiagram": {
      "type": "compare",
      "left": [
        "Passive habit",
        "Feels smooth",
        "Hides gaps"
      ],
      "right": [
        "Pro habit",
        "Tests recall",
        "Builds skill"
      ],
      "alt": "Comparing Passive habit against Pro habit"
    },
    "gateDiagram": {
      "type": "flow",
      "nodes": [
        "Pick 1 module",
        "Watch 1 lec",
        "Solve 5 PYQs",
        "Repeat daily"
      ],
      "alt": "Flow for clearing backlog one module at a time"
    },
    "seniorDiagram": {
      "type": "cycle",
      "nodes": [
        "Honest attempt",
        "Spot the gap",
        "Fix & repeat"
      ],
      "alt": "Cycle of honest attempt, spotting the gap, and fixing it"
    }
  }
];

  const BONUS_SPECS = [
    { key: 'first_ever', title: 'First Lecture Complete', concept: 'courage to start', collection: 'Effort & Grit', text: 'You checked off your first lecture. Moving from zero to one is the hardest hurdle in any long exam journey.' },
    { key: 'first_today', title: 'First Win of the Day', concept: 'daily rhythm', collection: 'Consistency', text: 'First lecture of the day is done. Breaking morning inertia early makes the rest of your study blocks easier to start.' },
    { key: 'day_2', title: 'Two in a Day', concept: 'momentum', collection: 'Consistency', text: 'Two lectures completed in one day. Stacking a second focused block turns intention into real daily output.' },
    { key: 'day_3', title: 'Three in a Day', concept: 'deep work', collection: 'Deep Focus', text: 'Three lectures finished today. You protected uninterrupted hours and let your concentration build.' },
    { key: 'day_4', title: 'Four in a Day', concept: 'steady cadence', collection: 'Deep Focus', text: 'Four lectures in one day. Solid pacing without rushing through the underlying derivations.' },
    { key: 'day_5', title: 'Five in a Day', concept: 'mental stamina', collection: 'Effort & Grit', text: 'Five lectures completed today. That level of stamina comes from steady daily conditioning.' },
    { key: 'day_6', title: 'Six in a Day', concept: 'systems thinking', collection: 'Consistency', text: 'Six lectures in one day. Take a short walk and write down two key takeaways so they stick.' },
    { key: 'day_8', title: 'Eight in a Day', concept: 'endurance', collection: 'Effort & Grit', text: 'Eight lectures completed today. Hydrate, stretch, and give your brain quiet rest to consolidate.' },
    { key: 'day_10', title: 'Ten-Lecture Marathon', concept: 'focus', collection: 'Deep Focus', text: 'Ten lectures in one day is heavy output. Pair this push with proper sleep tonight so the concepts lock in.' },
    { key: 'day_12', title: 'Twelve-Lecture Surge', concept: 'protecting energy', collection: 'Rest & Recovery', text: 'Twelve lectures in one day. Honor this effort with full rest tonight so tomorrow stays sharp.' },
    { key: 'streak_2', title: '2-Day Spark', concept: 'small promises', collection: 'Consistency', text: 'Two days in a row. Repeating yesterday\'s win is how a single good session becomes a routine.' },
    { key: 'streak_3', title: '3-Day Momentum', concept: 'consistency', collection: 'Consistency', text: 'Three straight days of showing up. Your daily study setup is starting to run smoothly.' },
    { key: 'streak_5', title: '5-Day Workweek', concept: 'daily rhythm', collection: 'Consistency', text: 'Five consecutive days of progress across a full study week.' },
    { key: 'streak_7', title: '7-Day Unbroken Week', concept: 'momentum', collection: 'Consistency', text: 'Seven straight days. Studying has shifted from daily negotiation to normal routine.' },
    { key: 'streak_10', title: '10-Day Rhythm', concept: 'patience', collection: 'Calm Mastery', text: 'Ten consecutive days of honest effort. Your preparation now has steady rhythm.' },
    { key: 'streak_14', title: 'Two-Week Chain', concept: 'identity', collection: 'Consistency', text: 'Fourteen days straight. Two full weeks proves you keep promises to yourself even on busy evenings.' },
    { key: 'streak_21', title: '21-Day Habit Forge', concept: 'compounding', collection: 'Consistency', text: 'Twenty-one consecutive days. Three weeks of steady reps has wired studying into your daily schedule.' },
    { key: 'streak_30', title: '30-Day Habit Lock', concept: 'compounding', collection: 'Consistency', text: 'Thirty straight days looks ordinary on any single afternoon and remarkable across a full month.' },
    { key: 'streak_45', title: '45-Day Iron Pace', concept: 'grit', collection: 'Effort & Grit', text: 'Forty-five straight days of steady work. You are outlasting short-lived bursts.' },
    { key: 'streak_50', title: '50-Day Iron Chain', concept: 'grit', collection: 'Effort & Grit', text: 'Fifty consecutive days. Keep your pace calm, sustainable, and proud.' },
    { key: 'streak_75', title: '75-Day Mastery', concept: 'long horizon', collection: 'Exam Poise', text: 'Seventy-five straight days of compounding effort.' },
    { key: 'streak_100', title: '100-Day Legend', concept: 'long horizon', collection: 'Exam Poise', text: 'One hundred consecutive days. Showing up is second nature now.' },
    { key: 'streak_120', title: '120-Day Steadfast', concept: 'resilience', collection: 'Exam Poise', text: 'One hundred and twenty straight days of steady preparation.' },
    { key: 'streak_150', title: '150-Day Pillar', concept: 'craftsmanship', collection: 'Engineer\'s Craft', text: 'One hundred and fifty days in a row of patient, deliberate work.' },
    { key: 'streak_180', title: '180-Day Marathoner', concept: 'endurance', collection: 'Exam Poise', text: 'Half a year of unbroken daily effort. You have built rare exam composure.' },
    { key: 'streak_200', title: '200-Day Unbreakable', concept: 'identity', collection: 'Exam Poise', text: 'Two hundred consecutive days. Your discipline speaks for itself.' },
    { key: 'module_done', title: 'Module Complete', concept: 'finishing loops', collection: 'Engineer\'s Craft', text: 'Chapter module complete! Take ten minutes to summarize the core trap cases before moving on.' },
    { key: 'course_done', title: 'Subject Mastered', concept: 'craftsmanship', collection: 'Engineer\'s Craft', text: 'Full subject complete! Keep it warm with quick weekend PYQ reviews.' },
    { key: 'aptitude_done', title: 'Aptitude Cleared', concept: 'accuracy first', collection: 'Exam Poise', text: 'Aptitude complete! Those 15 marks are a huge anchor on exam day.' },
    { key: 'halfway', title: 'Halfway Across the Syllabus', concept: 'compounding', collection: 'Calm Mastery', text: 'Halfway through the full syllabus! Pair new chapters with quick weekend recalls of earlier ones.' },
    { key: 'final_50', title: 'Final 50 Lectures', concept: 'long horizon', collection: 'Exam Poise', text: 'Only fifty lectures left. Shift extra attention toward mixed PYQs and mock review.' },
    { key: 'final_25', title: 'Final 25 Lectures', concept: 'exam poise', collection: 'Exam Poise', text: 'Twenty-five lectures to go. Keep your pace calm and your error log clean.' },
    { key: 'final_10', title: 'Single-Digit Countdown', concept: 'exam poise', collection: 'Exam Poise', text: 'Ten or fewer lectures remaining. Finish cleanly without rushing.' }
  ];

  // Add remaining milestone keys dynamically so all detectBonusKey keys resolve cleanly
  [2, 3, 5, 10, 15, 20, 25, 35, 40, 50, 60, 75, 90, 100, 125, 150, 175, 200, 225, 250, 275, 300, 350, 400, 450, 500, 550, 600, 625, 650].forEach(m => {
    BONUS_SPECS.push({ key: 'milestone_' + m, title: m + ' Lectures Logged', concept: 'consistency', collection: 'Consistency', text: m + ' lectures completed across your GATE CSE tracker. Keep pairing lectures with PYQs.' });
  });
  for (let p = 1; p <= 100; p++) {
    BONUS_SPECS.push({ key: 'pct_' + p, title: p + '% Syllabus Checkpoint', concept: 'compounding', collection: 'Calm Mastery', text: 'You reached ' + p + '% of the GATE CSE syllabus. Keep earlier chapters warm as you move forward.' });
  }
  [1, 5, 10, 20, 35, 50, 75, 100, 150, 200, 300, 400, 500, 650, 800, 900].forEach(h => {
    BONUS_SPECS.push({ key: 'hours_' + h, title: h + ' Hours Invested', concept: 'deep work', collection: 'Deep Focus', text: h + ' hours of focused lecture time logged. Protect sleep and active recall so those hours stick.' });
  });
  [3, 7, 14, 21, 30, 45, 60, 90, 120, 150].forEach(ad => {
    BONUS_SPECS.push({ key: 'active_days_' + ad, title: ad + ' Active Study Days', concept: 'daily rhythm', collection: 'Consistency', text: ad + ' separate days of real study logged. Showing up across weeks builds lasting command.' });
  });
  [2, 3, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60].forEach(mc => {
    BONUS_SPECS.push({ key: 'module_' + mc + '_done', title: mc + ' Chapters Complete', concept: 'finishing loops', collection: 'Engineer\'s Craft', text: mc + ' chapters completed. Keep a one-page summary sheet for each finished chapter.' });
  });
  BONUS_SPECS.push({ key: 'module_all_done', title: 'All Chapters Complete', concept: 'exam poise', collection: 'Exam Poise', text: 'Every chapter across the syllabus is complete! Focus on mocks, error logs, and calm revision.' });
  [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach(sc => {
    BONUS_SPECS.push({ key: 'subject_' + sc + '_done', title: sc + ' Subjects Finished', concept: 'craftsmanship', collection: 'Engineer\'s Craft', text: sc + ' full subjects completed. Keep older subjects active with weekly mixed PYQ sets.' });
  });
  [1, 3, 5, 8, 10].forEach(bc => {
    BONUS_SPECS.push({ key: 'breadth_' + bc, title: bc + ' Subjects Started', concept: 'curiosity', collection: 'Consistency', text: 'You have started ' + bc + ' subjects. Connect shared ideas across subjects as you study.' });
  });
  [
  {
    "key": "subj_quarter",
    "title": "Subject 25% Done",
    "concept": "respecting basics",
    "collection": "Engineer\\",
    "text": "Crossing 25% in a subject means its core vocabulary is no longer foreign, you are inside it.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "subj_half",
    "title": "Subject Halfway",
    "concept": "pattern recognition",
    "collection": "Calm Mastery",
    "text": "Halfway through an entire GATE subject! Ideas inside this subject are starting to connect.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "subj_three_quarter",
    "title": "Subject 75% Done",
    "concept": "finishing loops",
    "collection": "Exam Poise",
    "text": "Three-quarters of a subject complete! Only the final stretch stands between you and mastery.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "comeback",
    "title": "Strong Comeback",
    "concept": "courage to restart",
    "collection": "Comeback",
    "text": "Returning after a missed day without guilt saves an entire preparation season. Welcome back, let’s keep moving.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "comeback_strong",
    "title": "Resilient Return",
    "concept": "adaptability",
    "collection": "Comeback",
    "text": "Every setback only measures how quickly you return to your desk. Glad to see you back in rhythm.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "comeback_3",
    "title": "Bounce-Back Veteran",
    "concept": "courage to restart",
    "collection": "Comeback",
    "text": "Every time life interrupted, you came back to your desk without drama. Returning is a superpower.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "two_days_2plus",
    "title": "Back-to-Back 2+",
    "concept": "momentum",
    "collection": "Consistency",
    "text": "Two or more lectures both yesterday and today! Back-to-back multi-lecture days accelerate syllabus speed.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "three_days_2plus",
    "title": "3-Day Double-Up",
    "concept": "mental stamina",
    "collection": "Effort & Grit",
    "text": "Three straight days of 2+ lectures! You are stacking serious daily volume with calm control.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "week_10_lecs",
    "title": "10 Lecs in 7 Days",
    "concept": "steady rhythm",
    "collection": "Consistency",
    "text": "Ten lectures completed in the last seven days! Double-digit weekly pace keeps you right on track.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "week_15_lecs",
    "title": "15 Lecs in 7 Days",
    "concept": "deep work",
    "collection": "Deep Focus",
    "text": "Fifteen lectures in seven days! That is a crisp, high-output study week.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "week_20_lecs",
    "title": "20 Lecs in 7 Days",
    "concept": "systems thinking",
    "collection": "Effort & Grit",
    "text": "Twenty lectures in a single week! Your schedule and energy management are working together cleanly.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "week_25_lecs",
    "title": "25 Lecs in 7 Days",
    "concept": "endurance",
    "collection": "Effort & Grit",
    "text": "Twenty-five lectures in seven days, protect your sleep and revision notes so all twenty-five stick!\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "weekend_both",
    "title": "Full Weekend Sweep",
    "concept": "delayed gratification",
    "collection": "Effort & Grit",
    "text": "Lectures completed on both Saturday and Sunday! A full weekend sweep builds huge Monday confidence.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "weekend",
    "title": "Weekend Dedication",
    "concept": "delayed gratification",
    "collection": "Effort & Grit",
    "text": "Putting part of your weekend into your craft keeps weekday pressure calm and builds quiet confidence.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "late_night",
    "title": "Late-Night Owl",
    "concept": "solitude",
    "collection": "Deep Focus",
    "text": "You stayed with your work in the late-night calm while everyone else scrolled. Wrap up soon and let deep sleep consolidate what you learned.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "night_owl_2",
    "title": "Midnight Scholar",
    "concept": "sleep",
    "collection": "Rest & Recovery",
    "text": "Quiet midnight focus got one more lecture done, now protect your sleep so your brain wires tonight’s notes cleanly.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "early_morning",
    "title": "Early-Bird Focus",
    "concept": "clarity over speed",
    "collection": "Calm Mastery",
    "text": "Starting before the world wakes up gives your mind an uncluttered canvas for deep analytical work.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "time_dawn_6",
    "title": "6 AM Starter",
    "concept": "clarity over speed",
    "collection": "Calm Mastery",
    "text": "Finishing a lecture before 7 AM gives you a quiet lead before the rest of the day begins.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "morning_focus_2",
    "title": "Dawn Deep Block",
    "concept": "single-tasking",
    "collection": "Deep Focus",
    "text": "Winning the early morning hour sets a calm, unhurried tone for your entire day.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "time_morning_8",
    "title": "Morning Block",
    "concept": "deep work",
    "collection": "Deep Focus",
    "text": "Completing a lecture in the crisp morning window protects your sharpest analytical hours.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "time_midday_12",
    "title": "Noon Focus",
    "concept": "single-tasking",
    "collection": "Deep Focus",
    "text": "Using the midday hour for a clean lecture turns an ordinary afternoon into real progress.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "time_afternoon_15",
    "title": "Afternoon Push",
    "concept": "showing up tired",
    "collection": "Effort & Grit",
    "text": "Pushing through the mid-afternoon dip builds the steady grit that carries full-length mock tests.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "time_evening_18",
    "title": "Evening Anchor",
    "concept": "daily rhythm",
    "collection": "Consistency",
    "text": "Locking in an evening lecture turns post-sunset hours into your reliable daily anchor.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "time_prime_20",
    "title": "Night Prime Block",
    "concept": "solitude",
    "collection": "Deep Focus",
    "text": "An uncluttered 8–10 PM study block lets complex proofs and code settle cleanly.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "dow_sun",
    "title": "Sunday Edge",
    "concept": "delayed gratification",
    "collection": "Effort & Grit",
    "text": "Investing a quiet Sunday session gives you an effortless head start on Monday morning.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "dow_mon",
    "title": "Monday Momentum",
    "concept": "courage to start",
    "collection": "Consistency",
    "text": "Starting the week with a completed Monday lecture sets the tone for the next six days.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "dow_tue",
    "title": "Tuesday Traction",
    "concept": "steady cadence",
    "collection": "Consistency",
    "text": "Tuesday traction proves Monday was not a one-off burst, your week is already rolling.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "dow_wed",
    "title": "Midweek Bridge",
    "concept": "patience",
    "collection": "Calm Mastery",
    "text": "Showing up on Wednesday bridges the early-week spark straight into a strong weekend.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "dow_thu",
    "title": "Thursday Drive",
    "concept": "momentum",
    "collection": "Effort & Grit",
    "text": "Thursday effort separates people who coast into Friday from people who finish strong.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  },
  {
    "key": "dow_fri",
    "title": "Friday Finish",
    "concept": "finishing loops",
    "collection": "Calm Mastery",
    "text": "Closing a lecture on Friday leaves your mind light and proud heading into the weekend.\n\nUse this momentum well: write down one tricky condition from this chapter and solve two PYQs on it before moving on."
  }
].forEach(item => BONUS_SPECS.push(item));

  // Merge all extra motivation card packs (700+ unique cards total)
  (function mergeExtraPacks() {
    let extras = [];
    if (Array.isArray(root.MOTIVATION_EXTRA_CARDS) && root.MOTIVATION_EXTRA_CARDS.length > 0) {
      extras = root.MOTIVATION_EXTRA_CARDS;
    } else if (typeof require === 'function') {
      for (let i = 1; i <= 6; i++) {
        try {
          const pack = require('./motivation_packs/pack_' + i + '.js');
          if (Array.isArray(pack)) extras = extras.concat(pack);
        } catch (_) {}
      }
    }
    if (extras.length > 0) {
      const seenIds = new Set(CARDS.map(c => c && c.id));
      extras.forEach(c => {
        if (c && c.id && !seenIds.has(c.id)) {
          seenIds.add(c.id);
          CARDS.push(c);
        }
      });
    }
  }());

  function readDeckState() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(DECK_STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && typeof p === 'object') {
            return {
              shownIds: Array.isArray(p.shownIds) ? p.shownIds : [],
              recentSources: Array.isArray(p.recentSources) ? p.recentSources : [],
              lectureCards: p.lectureCards && typeof p.lectureCards === 'object' ? p.lectureCards : {}
            };
          }
        }
      }
    } catch (_) {}
    return { shownIds: [], recentSources: [], lectureCards: {} };
  }

  function writeDeckState(st) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(st));
      }
    } catch (_) {}
  }

  function getLiveCards() {
    // Include all complete cards (all 85 have idea + gateApply + source + ideaName)
    return CARDS.filter(c => c && c.idea && c.gateApply);
  }

  function getCardById(cardId) {
    return CARDS.find(c => c.id === cardId) || null;
  }

  function drawNextCardForLecture(lectureId, courseId) {
    const lid = String(lectureId || '');
    const cid = courseId != null ? String(courseId) : '';
    const live = getLiveCards();
    if (live.length === 0) return null;

    const deck = readDeckState();
    // Deduplicate stale lectureCards that previously mapped multiple lectures to the same card
    const usedIds = new Set();
    let deduped = false;
    Object.keys(deck.lectureCards).forEach(k => {
      const cardId = deck.lectureCards[k];
      if (usedIds.has(cardId)) {
        delete deck.lectureCards[k];
        deduped = true;
      } else {
        usedIds.add(cardId);
      }
    });
    if (deduped) writeDeckState(deck);

    // If this lecture already has a unique card assigned, return it
    if (lid && deck.lectureCards[lid]) {
      const existing = getCardById(deck.lectureCards[lid]);
      if (existing && existing.idea && existing.gateApply) return existing;
    }

    // Never repeat a card until all 85 unique cards have been shown
    let shownSet = new Set(deck.shownIds);
    let unshown = live.filter(c => !shownSet.has(c.id));
    if (unshown.length === 0) {
      shownSet = new Set();
      deck.shownIds = [];
      unshown = live.slice();
    }

    // Prefer a card whose source wasn't used in the last 15 draws
    const recentSources = new Set((deck.recentSources || []).slice(-15));
    const freshSource = unshown.filter(c => !recentSources.has(c.source));
    let pool = freshSource.length > 0 ? freshSource : unshown;

    // Soft-prefer cards tagged for this course (or 'all'), WITHOUT ever repeating a shown card
    if (cid) {
      const subjectPool = pool.filter(c => {
        const cIds = Array.isArray(c.courseIds) ? c.courseIds : ['all'];
        return cIds.includes(cid) || cIds.includes('all');
      });
      if (subjectPool.length > 0) pool = subjectPool;
    }

    const pick = pool[Math.floor(Math.random() * pool.length)];
    deck.shownIds.push(pick.id);
    deck.recentSources.push(pick.source);
    if (deck.recentSources.length > 30) deck.recentSources = deck.recentSources.slice(-30);
    if (lid) deck.lectureCards[lid] = pick.id;
    writeDeckState(deck);
    return pick;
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
      chapters.forEach(ch => {
        if (!ch || ch.isSyllabus) return;
        const chName = String(ch.name || ch.originalName || '').trim();
        if (chName.toLowerCase().includes('syllabus')) return;
        let chVids = [];
        if (Array.isArray(ch.videos) && ch.videos.length > 0) chVids = ch.videos;
        else if (Array.isArray(ch.video_ids) && ch.video_ids.length > 0) chVids = ch.video_ids.map(id => videoById.get(String(id))).filter(Boolean);
        else chVids = videos.filter(v => (v.chapterOriginalName || v.chapterDisplayName || v.chapter) === (ch.originalName || ch.name));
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
            title: String(v.title || 'Lecture ' + (idxInMod + 1))
          });
        });
      });
    });
    return list;
  }

  let cachedBank = null;
  function getBank() {
    if (cachedBank) return cachedBank;
    const lectures = collectOrderedLectures();
    const live = getLiveCards();
    const entries = lectures.map((lec, i) => {
      const card = live.length > 0 ? live[i % live.length] : CARDS[i % CARDS.length];
      return {
        id: 'lec_' + lec.lectureId,
        index: i,
        isBonus: false,
        lectureId: lec.lectureId,
        courseId: lec.courseId,
        subjectName: lec.subjectName,
        moduleName: lec.moduleName,
        lecInMod: lec.lecInMod,
        totalInMod: lec.totalInMod,
        title: lec.title,
        card
      };
    });
    const bonus = BONUS_SPECS.map((sp, i) => ({
      id: 'bonus_' + sp.key,
      index: entries.length + i,
      isBonus: true,
      bonusKey: sp.key,
      title: sp.title,
      concept: sp.concept,
      collection: sp.collection,
      text: sp.text
    }));
    cachedBank = {
      n: entries.length,
      total: entries.length + bonus.length,
      entries,
      bonus,
      all: entries.concat(bonus),
      byLectureId: new Map(entries.map(e => [e.lectureId, e])),
      byBonusKey: new Map(bonus.map(b => [b.bonusKey, b]))
    };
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
    CARDS,
    getLiveCards,
    getCardById,
    drawNextCardForLecture,
    readDeckState,
    writeDeckState,
    getBank,
    getEntryForLecture,
    getBonusEntry,
    collectOrderedLectures
  };
}));
