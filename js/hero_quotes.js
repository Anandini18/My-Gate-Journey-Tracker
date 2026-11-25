/**
 * hero_quotes.js - World-Famous Philosophical & Success Quotes for the Home Hero Section
 * Curated from renowned philosophers, classic books, scientists, and achievers.
 * Advances daily based on days remaining to GATE CSE 2028.
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GATE_HERO_QUOTES = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  return [
    {
      id: 0,
      text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit. The secret of your future is hidden in your daily routine, and every disciplined hour compounds into mastery.",
      author: "Aristotle (Nicomachean Ethics)"
    },
    {
      id: 1,
      text: "You have power over your mind—not outside events. Realize this, and you will find strength. When you arise in the morning, think of what a precious privilege it is to be alive, to think, to enjoy, to love, and to build something worthy.",
      author: "Marcus Aurelius — Meditations"
    },
    {
      id: 2,
      text: "Arise, awake, and stop not until the goal is reached. Take up one idea. Make that one idea your life—think of it, dream of it, live on that idea. Let the brain, muscles, nerves, every part of your body be full of that idea, and this is the way to success.",
      author: "Swami Vivekananda"
    },
    {
      id: 3,
      text: "It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult. True freedom belongs to the mind that refuses to be shaken by temporary discomfort on the road to mastery.",
      author: "Seneca — Letters from a Stoic"
    },
    {
      id: 4,
      text: "Success is not final, failure is not fatal: it is the courage to continue that counts. Continuous effort—not strength or intelligence—is the key to unlocking our true potential.",
      author: "Winston Churchill"
    },
    {
      id: 5,
      text: "How long are you going to wait before you demand the best for yourself? You are no longer a child, but a person capable of choosing excellence today. Decide what you want to be, and do what you have to do.",
      author: "Epictetus — Discourses"
    },
    {
      id: 6,
      text: "You have the right to work, but never to the fruit of work. Let not the fruits of action be your motive, nor let your attachment be to inaction. Perform your duty with an even mind, abandoning anxiety about the outcome.",
      author: "The Bhagavad Gita (2.47)"
    },
    {
      id: 7,
      text: "Everything can be taken from a person but one thing: the last of the human freedoms—to choose one's attitude in any given set of circumstances, to choose one's own way when everything else feels uncertain.",
      author: "Viktor E. Frankl — Man's Search for Meaning"
    },
    {
      id: 8,
      text: "It is not the critic who counts; not the one who points out how the strong person stumbles. The credit belongs to the one who is actually in the arena, whose face is marred by dust and sweat and blood, who strives valiantly and knows great enthusiasms.",
      author: "Theodore Roosevelt"
    },
    {
      id: 9,
      text: "A dream does not become reality through magic; it takes sweat, determination, and hard work. The heights by great minds reached and kept were not attained by sudden flight, but while their companions slept, they were toiling upward in the night.",
      author: "Henry Wadsworth Longfellow & Colin Powell"
    },
    {
      id: 10,
      text: "I learned that courage was not the absence of fear, but the triumph over it. The brave person is not the one who does not feel afraid, but the one who conquers that fear and keeps climbing after every fall.",
      author: "Nelson Mandela — Long Walk to Freedom"
    },
    {
      id: 11,
      text: "What you get by achieving your goals is not as important as what you become by achieving your goals. Go confidently in the direction of your dreams, and live the life you have imagined.",
      author: "Henry David Thoreau — Walden"
    },
    {
      id: 12,
      text: "The mind is everything. What you think you become. As a single footstep will not make a path on the earth, so a single thought will not make a pathway in the mind; to make a deep physical path, we walk again and again.",
      author: "Gautama Buddha & Henry David Thoreau"
    },
    {
      id: 13,
      text: "Genius is one percent inspiration and ninety-nine percent perspiration. Our greatest weakness lies in giving up; the most certain way to succeed is always to try just one more time.",
      author: "Thomas A. Edison"
    },
    {
      id: 14,
      text: "Life is not easy for any of us. But what of that? We must have perseverance and above all confidence in ourselves. We must believe that we are gifted for something and that this thing, at whatever cost, must be attained.",
      author: "Marie Curie"
    },
    {
      id: 15,
      text: "Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment. If you light a lamp for somebody else, it will also brighten your own path.",
      author: "Gautama Buddha"
    },
    {
      id: 16,
      text: "He who has a why to live for can bear almost any how. That which does not kill us makes us stronger, and out of the quietest struggles are forged the sharpest minds.",
      author: "Friedrich Nietzsche"
    },
    {
      id: 17,
      text: "A journey of a thousand miles begins with a single step. He who conquers others is strong; he who conquers himself is mighty. Do the difficult things while they are easy and the great things while they are small.",
      author: "Lao Tzu — Tao Te Ching"
    },
    {
      id: 18,
      text: "There is nothing noble in being superior to your fellow person; true nobility is being superior to your former self. Every day is a chance to outgrow who you were yesterday.",
      author: "Ernest Hemingway"
    },
    {
      id: 19,
      text: "The impediment to action advances action. What stands in the way becomes the way. Never let the future disturb you; you will meet it, if you have to, with the same weapons of reason which today arm you against the present.",
      author: "Marcus Aurelius — Meditations"
    },
    {
      id: 20,
      text: "As a person thinketh in their heart, so are they. Circumstances do not make the person; they reveal them to themselves. Calmness of mind is one of the beautiful jewels of wisdom and the result of long and patient effort in self-control.",
      author: "James Allen — As a Man Thinketh"
    },
    {
      id: 21,
      text: "You must not lose faith in humanity—or in yourself. Be the change that you wish to see in the world. Strength does not come from physical capacity; it comes from an indomitable will.",
      author: "Mahatma Gandhi"
    },
    {
      id: 22,
      text: "Study while others are sleeping; work while others are loafing; prepare while others are playing; and dream while others are wishing. Whatever the mind can conceive and believe, it can achieve.",
      author: "William Arthur Ward & Napoleon Hill"
    },
    {
      id: 23,
      text: "There is no substitute for hard work. I do not think there is any thrill that can go through the human heart like that felt by the inventor as they see some creation of the brain unfolding to success.",
      author: "Nikola Tesla"
    },
    {
      id: 24,
      text: "If you want to conquer fear, do not sit home and think about it. Go out and get busy. Success is getting what you want; happiness is wanting what you get, and discipline bridges the distance between them.",
      author: "Dale Carnegie"
    },
    {
      id: 25,
      text: "It does not matter how slowly you go as long as you do not stop. Our greatest glory is not in never falling, but in rising every time we fall.",
      author: "Confucius"
    },
    {
      id: 26,
      text: "I have not failed. I have just found ten thousand ways that will not work. Many of life's failures are people who did not realize how close they were to success when they gave up.",
      author: "Thomas A. Edison"
    },
    {
      id: 27,
      text: "The first and greatest victory is to conquer yourself; to be conquered by yourself is of all things most shameful and vile. Excellence is never an accident; it is the result of high intention and sincere effort.",
      author: "Plato"
    },
    {
      id: 28,
      text: "I know of no more encouraging fact than the unquestionable ability of a person to elevate their life by a conscious endeavor. If one advances confidently in the direction of their dreams, they will meet with a success unexpected in common hours.",
      author: "Henry David Thoreau — Walden"
    },
    {
      id: 29,
      text: "You can't cross the sea merely by standing and staring at the water. Faith is the bird that feels the light and sings when the dawn is still dark.",
      author: "Rabindranath Tagore"
    },
    {
      id: 30,
      text: "Today is your day! Your mountain is waiting, so get on your way. You have brains in your head and feet in your shoes; you can steer yourself in any direction you choose.",
      author: "Dr. Seuss — Oh, the Places You'll Go!"
    },
    {
      id: 31,
      text: "We suffer more often in imagination than in reality. Luck is what happens when preparation meets opportunity, so prepare every single day as though your moment is already at the door.",
      author: "Seneca — Letters from a Stoic"
    },
    {
      id: 32,
      text: "Do not pray for an easy life; pray for the strength to endure a difficult one. Knowing is not enough, we must apply; willing is not enough, we must do.",
      author: "Bruce Lee"
    },
    {
      id: 33,
      text: "There is nothing impossible to him who will try. Remember, no one can make you feel inferior without your consent, and the future belongs to those who believe in the beauty of their dreams.",
      author: "Alexander the Great & Eleanor Roosevelt"
    },
    {
      id: 34,
      text: "The only limit to our realization of tomorrow will be our doubts of today. Let us move forward with strong and active faith, knowing that persistence turns impossible mountains into walkable paths.",
      author: "Franklin D. Roosevelt"
    },
    {
      id: 35,
      text: "Nothing in this world can take the place of persistence. Talent will not; nothing is more common than unsuccessful people with talent. Genius will not; unrewarded genius is almost a proverb. Persistence and determination alone are omnipotent.",
      author: "Calvin Coolidge"
    },
    {
      id: 36,
      text: "In the middle of difficulty lies opportunity. Learn from yesterday, live for today, hope for tomorrow. The important thing is not to stop questioning and never lose a holy curiosity.",
      author: "Albert Einstein"
    },
    {
      id: 37,
      text: "Your time is limited, so don't waste it living someone else's life. Have the courage to follow your heart and intuition; they somehow already know what you truly want to become.",
      author: "Steve Jobs"
    },
    {
      id: 38,
      text: "The two most important warriors are patience and time. All everything that I understand, I understand only because I love—and great works are performed not by strength, but by perseverance.",
      author: "Leo Tolstoy — War and Peace"
    },
    {
      id: 39,
      text: "I hated every minute of training, but I said, 'Don't quit. Suffer now and live the rest of your life as a champion.' Champions aren't made in the gyms; they are made from something deep inside them—a desire, a dream, a vision.",
      author: "Muhammad Ali"
    },
    {
      id: 40,
      text: "You may encounter many defeats, but you must not be defeated. In fact, it may be necessary to encounter the defeats so you can know who you are, what you can rise from, and how you can still come out of it.",
      author: "Maya Angelou"
    },
    {
      id: 41,
      text: "Think of yourself as dead. You have lived your life. Now take what's left and live it properly. Waste no more time arguing about what a good person should be—be one.",
      author: "Marcus Aurelius — Meditations"
    },
    {
      id: 42,
      text: "Do not wait to strike till the iron is hot, but make it hot by striking. Nothing great was ever achieved without enthusiasm, and every great work begins with an unwavering decision.",
      author: "William Butler Yeats & Ralph Waldo Emerson"
    },
    {
      id: 43,
      text: "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment. What lies behind us and what lies before us are tiny matters compared to what lies within us.",
      author: "Ralph Waldo Emerson"
    },
    {
      id: 44,
      text: "There is only one way to avoid criticism: do nothing, say nothing, and be nothing. Whatever you are, be a good one, and give the world the best you have.",
      author: "Aristotle & Abraham Lincoln"
    },
    {
      id: 45,
      text: "If I have seen further, it is by standing on the shoulders of giants. Patience, persistence, and perspiration make an unbeatable combination for success.",
      author: "Isaac Newton & Napoleon Hill"
    },
    {
      id: 46,
      text: "There is nothing outside of yourself that can ever enable you to get better, stronger, richer, quicker, or smarter. Everything is within. Everything exists. Seek nothing outside of yourself.",
      author: "Miyamoto Musashi — The Book of Five Rings"
    },
    {
      id: 47,
      text: "Victorious warriors win first and then go to war, while defeated warriors go to war first and then seek to win. Opportunities multiply as they are seized.",
      author: "Sun Tzu — The Art of War"
    },
    {
      id: 48,
      text: "You were born with potential. You were born with goodness and trust. You were born with ideals and dreams. You were born with greatness. You were born with wings—you are not meant for crawling, so don't. You have wings. Learn to use them and fly.",
      author: "Rumi"
    },
    {
      id: 49,
      text: "I am not a product of my circumstances. I am a product of my decisions. Until you make the unconscious conscious, it will direct your life and you will call it fate.",
      author: "Stephen R. Covey & Carl Jung"
    },
    {
      id: 50,
      text: "I do not fear the person who has practiced ten thousand kicks once, but I fear the person who has practiced one kick ten thousand times. Long-term consistency beats short-term intensity.",
      author: "Bruce Lee"
    },
    {
      id: 51,
      text: "Don't judge each day by the harvest you reap, but by the seeds that you plant. Character cannot be developed in ease and quiet; only through experience of trial and suffering can the soul be strengthened and ambition inspired.",
      author: "Robert Louis Stevenson & Helen Keller"
    },
    {
      id: 52,
      text: "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action. Great dreams of great dreamers are always transcended when backed by sweat and integrity.",
      author: "Dr. A.P.J. Abdul Kalam"
    },
    {
      id: 53,
      text: "You have to dream before your dreams can come true. If you want to shine like a sun, first burn like a sun. Excellence is a continuous process and not an accident.",
      author: "Dr. A.P.J. Abdul Kalam"
    },
    {
      id: 54,
      text: "When you want something, all the universe conspires in helping you to achieve it. It is the possibility of having a dream come true that makes life interesting.",
      author: "Paulo Coelho — The Alchemist"
    },
    {
      id: 55,
      text: "Pain is temporary. It may last a minute, or an hour, or a day, or a year, but eventually it will subside and something else will take its place. If I quit, however, it lasts forever.",
      author: "Lance Armstrong"
    },
    {
      id: 56,
      text: "I have always found that if I keep working hard, things work out. Study hard what interests you the most in the most undisciplined, irreverent, and original manner possible.",
      author: "Richard P. Feynman"
    },
    {
      id: 57,
      text: "First say to yourself what you would be; and then do what you have to do. No great thing is created suddenly, any more than a bunch of grapes or a fig. Give it time to blossom, grow, and ripen.",
      author: "Epictetus — Discourses"
    },
    {
      id: 58,
      text: "The secret of change is to focus all of your energy not on fighting the old, but on building the new. The unexamined life is not worth living.",
      author: "Socrates"
    },
    {
      id: 59,
      text: "To dare is to lose one's footing momentarily. Not to dare is to lose oneself. Courage is the power to let go of the familiar and step boldly into the work that transforms you.",
      author: "Soren Kierkegaard"
    },
    {
      id: 60,
      text: "The privilege of a lifetime is to become who you truly are. Who looks outside, dreams; who looks inside, awakes.",
      author: "Carl Jung"
    },
    {
      id: 61,
      text: "Every great achievement is the victory of persistence over resistance. Give me six hours to chop down a tree and I will spend the first four sharpening the axe.",
      author: "Abraham Lincoln"
    },
    {
      id: 62,
      text: "Success seems to be connected with action. Successful people keep moving. They make mistakes, but they don't quit. Never confuse a single defeat with a final defeat.",
      author: "Conrad Hilton & F. Scott Fitzgerald"
    },
    {
      id: 63,
      text: "Man cannot discover new oceans unless he has the courage to lose sight of the shore. Doubt kills more dreams than failure ever will.",
      author: "Andre Gide & Suzy Kassem"
    },
    {
      id: 64,
      text: "The gem cannot be polished without friction, nor a person perfected without trials. Embrace the difficulty of today—it is shaping the strength you will need tomorrow.",
      author: "Seneca"
    },
    {
      id: 65,
      text: "What we fear doing most is usually what we most need to do. A person's success in life can usually be measured by the number of uncomfortable conversations and difficult hours they are willing to endure.",
      author: "Tim Ferriss & Ralph Waldo Emerson"
    },
    {
      id: 66,
      text: "Action may not always bring happiness, but there is no happiness without action. Do not wait; the time will never be just right. Start where you stand and work with whatever tools you may have at your command.",
      author: "William James & Napoleon Hill"
    },
    {
      id: 67,
      text: "All our dreams can come true, if we have the courage to pursue them. The way to get started is to quit talking and begin doing.",
      author: "Walt Disney"
    },
    {
      id: 68,
      text: "You gain strength, courage, and confidence by every experience in which you really stop to look fear in the face. You must do the thing you think you cannot do.",
      author: "Eleanor Roosevelt"
    },
    {
      id: 69,
      text: "It is never too late to be what you might have been. Every morning we are born again; what we do today is what matters most.",
      author: "George Eliot & Gautama Buddha"
    },
    {
      id: 70,
      text: "Hardships often prepare ordinary people for an extraordinary destiny. Keep your face always toward the sunshine—and shadows will fall behind you.",
      author: "C.S. Lewis & Walt Whitman"
    },
    {
      id: 71,
      text: "When we are no longer able to change a situation, we are challenged to change ourselves. Between stimulus and response there is a space; in that space is our power to choose our response.",
      author: "Viktor E. Frankl — Man's Search for Meaning"
    },
    {
      id: 72,
      text: "Do not go where the path may lead, go instead where there is no path and leave a trail. Make each day your masterpiece.",
      author: "Ralph Waldo Emerson & John Wooden"
    },
    {
      id: 73,
      text: "Failure is simply the opportunity to begin again, this time more intelligently. Whether you think you can, or you think you can't—you're right.",
      author: "Henry Ford"
    },
    {
      id: 74,
      text: "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus.",
      author: "Alexander Graham Bell"
    },
    {
      id: 75,
      text: "Believe you can and you're halfway there. Far and away the best prize that life offers is the chance to work hard at work worth doing.",
      author: "Theodore Roosevelt"
    },
    {
      id: 76,
      text: "The only person you are destined to become is the person you decide to be. Never give up on a dream just because of the time it will take to accomplish it; the time will pass anyway.",
      author: "Ralph Waldo Emerson & Earl Nightingale"
    },
    {
      id: 77,
      text: "Don't wish it were easier; wish you were better. Don't wish for less problems; wish for more skills. Don't wish for less challenge; wish for more wisdom.",
      author: "Jim Rohn"
    },
    {
      id: 78,
      text: "We must all suffer from one of two pains: the pain of discipline or the pain of regret. The difference is discipline weighs ounces while regret weighs tons.",
      author: "Jim Rohn"
    },
    {
      id: 79,
      text: "Discipline is the bridge between goals and accomplishment. Success is nothing more than a few simple disciplines, practiced every day.",
      author: "Jim Rohn"
    },
    {
      id: 80,
      text: "Success isn't always about greatness. It's about consistency. Consistent hard work leads to success, and greatness will come naturally in its wake.",
      author: "Dwayne Johnson"
    },
    {
      id: 81,
      text: "You don't have to be great to start, but you have to start to be great. Small daily improvements over time lead to stunning results.",
      author: "Zig Ziglar & Robin Sharma"
    },
    {
      id: 82,
      text: "The secret of getting ahead is getting started. The secret of getting started is breaking your complex overwhelming tasks into small manageable tasks, and starting on the first one.",
      author: "Mark Twain"
    },
    {
      id: 83,
      text: "Twenty years from now you will be more disappointed by the things that you didn't do than by the ones you did do. So throw off the bowlines, sail away from the safe harbor, explore, dream, discover.",
      author: "Mark Twain"
    },
    {
      id: 84,
      text: "I find that the harder I work, the more luck I seem to have. Opportunity is missed by most people because it is dressed in overalls and looks like work.",
      author: "Thomas Jefferson & Thomas Edison"
    },
    {
      id: 85,
      text: "Do the best you can until you know better. Then when you know better, do better. Nothing will work unless you do.",
      author: "Maya Angelou"
    },
    {
      id: 86,
      text: "You miss one hundred percent of the shots you don't take. I've failed over and over and over again in my life, and that is why I succeed.",
      author: "Wayne Gretzky & Michael Jordan"
    },
    {
      id: 87,
      text: "Obstacles don't have to stop you. If you run into a wall, don't turn around and give up. Figure out how to climb it, go through it, or work around it.",
      author: "Michael Jordan"
    },
    {
      id: 88,
      text: "The roots of education are bitter, but the fruit is sweet. Educating the mind without educating the heart is no education at all.",
      author: "Aristotle"
    },
    {
      id: 89,
      text: "An investment in knowledge pays the best interest. Tell me and I forget, teach me and I may remember, involve me and I learn.",
      author: "Benjamin Franklin"
    },
    {
      id: 90,
      text: "Energy and persistence conquer all things. Never leave that till tomorrow which you can do today.",
      author: "Benjamin Franklin"
    },
    {
      id: 91,
      text: "Live as if you were to die tomorrow. Learn as if you were to live forever. Satisfaction lies in the effort, not in the attainment; full effort is full victory.",
      author: "Mahatma Gandhi"
    },
    {
      id: 92,
      text: "When you reach the end of your rope, tie a knot in it and hang on. Always bear in mind that your own resolution to succeed is more important than any other one thing.",
      author: "Franklin D. Roosevelt & Abraham Lincoln"
    },
    {
      id: 93,
      text: "I will prepare and some day my chance will come. Whatever you do, do it well, and never let the noise of others' opinions drown out your own inner voice.",
      author: "Abraham Lincoln & Steve Jobs"
    },
    {
      id: 94,
      text: "Perseverance is not a long race; it is many short races one after the other. Step by step, hour by hour, day by day, the impossible becomes inevitable.",
      author: "Walter Elliot"
    },
    {
      id: 95,
      text: "A great oak is only a little nut that held its ground. Mighty things from small beginnings grow, when watered daily with patience and resolve.",
      author: "Traditional Proverb"
    },
    {
      id: 96,
      text: "True greatness consists in being great in little things. How we spend our days is, of course, how we spend our lives.",
      author: "Samuel Johnson & Annie Dillard"
    },
    {
      id: 97,
      text: "Do not fear mistakes—there are none, only lessons waiting to be decoded. Every expert was once a beginner who refused to quit when things got confusing.",
      author: "Miles Davis & Helen Hayes"
    },
    {
      id: 98,
      text: "Self-belief and hard work will always earn you success. Be relentless in your pursuit of what sets your soul on fire, and let your dedication speak louder than your doubts.",
      author: "Virat Kohli"
    },
    {
      id: 99,
      text: "It always seems impossible until it's done. Do not judge me by my successes; judge me by how many times I fell down and got back up again.",
      author: "Nelson Mandela"
    },
    {
      id: 100,
      text: "The best way to predict the future is to create it. Your destiny is shaped in your moments of decision, not by the circumstances you inherited.",
      author: "Peter Drucker & Tony Robbins"
    },
    {
      id: 101,
      text: "Start by doing what's necessary; then do what's possible; and suddenly you are doing the impossible. Great achievements require time, patience, and quiet courage.",
      author: "Francis of Assisi"
    },
    {
      id: 102,
      text: "The soul becomes dyed with the color of its thoughts. Dwell on the beauty of life, watch the stars, and see yourself running with them.",
      author: "Marcus Aurelius — Meditations"
    },
    {
      id: 103,
      text: "Begin at once to live, and count each separate day as a separate life. A mind troubled by doubt cannot focus on the course to victory.",
      author: "Seneca & Arthur Golden"
    },
    {
      id: 104,
      text: "No person is free who is not master of himself. Wealth consists not in having great possessions, but in having few wants and a disciplined spirit.",
      author: "Epictetus — Discourses"
    },
    {
      id: 105,
      text: "When a person has a clear vision and works toward it with undivided attention, even the steepest mountain yields a foothold. Keep moving forward, and do not look back except to learn.",
      author: "Swami Vivekananda"
    },
    {
      id: 106,
      text: "The difference between a successful person and others is not a lack of strength, not a lack of knowledge, but rather a lack in will. Grit is passion and perseverance for very long-term goals.",
      author: "Vince Lombardi & Angela Duckworth"
    },
    {
      id: 107,
      text: "Perfection is not attainable, but if we chase perfection we can catch excellence. Winners never quit and quitters never win.",
      author: "Vince Lombardi"
    },
    {
      id: 108,
      text: "One half of knowing what you want is knowing what you must give up before you get it. Greatness demands sacrifice, focus, and an unwillingness to settle for average.",
      author: "Sidney Howard"
    },
    {
      id: 109,
      text: "You cannot swim for new horizons until you have courage to lose sight of the shore. Every breakthrough begins with the decision to keep going when quitting feels easier.",
      author: "William Faulkner"
    },
    {
      id: 110,
      text: "What is to give light must endure burning. Out of the darkest nights emerge the brightest dawns, and out of your hardest study sessions emerges your sharpest self.",
      author: "Viktor E. Frankl"
    },
    {
      id: 111,
      text: "Knowledge is power, but enthusiasm pulls the switch. The more that you read, the more things you will know; the more that you learn, the more places you'll go.",
      author: "Sir Francis Bacon & Dr. Seuss"
    },
    {
      id: 112,
      text: "To climb steep hills requires slow pace at first. Wisely and slow; they stumble that run fast. Build your foundation deep before you build it tall.",
      author: "William Shakespeare"
    },
    {
      id: 113,
      text: "We know what we are, but know not what we may be. Our doubts are traitors, and make us lose the good we oft might win by fearing to attempt.",
      author: "William Shakespeare"
    },
    {
      id: 114,
      text: "Nothing is particularly hard if you divide it into small jobs. Great results can be achieved with small forces when they are applied consistently in one direction.",
      author: "Henry Ford & Sun Tzu"
    },
    {
      id: 115,
      text: "There is no royal road to geometry—or to any true mastery. What we acquire with the greatest labor is always what we value and retain the deepest.",
      author: "Euclid"
    },
    {
      id: 116,
      text: "I never teach my pupils; I only attempt to provide the conditions in which they can learn. True understanding comes when you wrestle with a problem until its structure becomes transparent.",
      author: "Albert Einstein"
    },
    {
      id: 117,
      text: "It is not that I'm so smart, it's just that I stay with problems longer. Never regard study as a duty, but as the enviable opportunity to learn to know the liberating influence of beauty in the realm of the spirit.",
      author: "Albert Einstein"
    },
    {
      id: 118,
      text: "Success is the sum of small efforts, repeated day in and day out. You don't need to see the whole staircase—just take the first step in faith.",
      author: "Robert Collier & Martin Luther King Jr."
    },
    {
      id: 119,
      text: "If you can't fly then run, if you can't run then walk, if you can't walk then crawl, but whatever you do you have to keep moving forward.",
      author: "Martin Luther King Jr."
    },
    {
      id: 120,
      text: "Darkness cannot drive out darkness; only light can do that. The ultimate measure of a person is not where they stand in moments of comfort and convenience, but where they stand at times of challenge.",
      author: "Martin Luther King Jr."
    },
    {
      id: 121,
      text: "The cave you fear to enter holds the treasure you seek. Follow your bliss and the universe will open doors where there were only walls.",
      author: "Joseph Campbell — The Hero with a Thousand Faces"
    },
    {
      id: 122,
      text: "Be patient toward all that is unsolved in your heart and try to love the questions themselves. Live the questions now, and perhaps you will gradually, without noticing it, live along some distant day into the answer.",
      author: "Rainer Maria Rilke — Letters to a Young Poet"
    },
    {
      id: 123,
      text: "One must still have chaos in oneself to be able to give birth to a dancing star. Become who you are, and never trade your highest standard for easy comfort.",
      author: "Friedrich Nietzsche — Thus Spoke Zarathustra"
    },
    {
      id: 124,
      text: "A strong mind hopes, and always has cause to hope. He who is brave is free, and he who refuses to surrender his focus commands his own destiny.",
      author: "Thomas Carlyle & Seneca"
    },
    {
      id: 125,
      text: "In order to succeed, your desire for success should be greater than your fear of failure. Don't let what you cannot do interfere with what you can do.",
      author: "Bill Cosby & John Wooden"
    },
    {
      id: 126,
      text: "Make it your daily habit to compete only with your own potential. Do not let yesterday take up too much of today—show up, execute cleanly, and let your work speak.",
      author: "Will Rogers"
    },
    {
      id: 127,
      text: "What we think, or what we know, or what we believe is, in the end, of little consequence. The only consequence is what we do.",
      author: "John Ruskin"
    },
    {
      id: 128,
      text: "The secret of success is constancy to purpose. Great minds have purposes; others have wishes. Little minds are tamed and subdued by misfortune, but great minds rise above it.",
      author: "Benjamin Disraeli & Washington Irving"
    },
    {
      id: 129,
      text: "Desire is the starting point of all achievement, not a hope, not a wish, but a keen pulsating desire which transcends everything. Every adversity carries with it the seed of an equivalent or greater benefit.",
      author: "Napoleon Hill — Think and Grow Rich"
    },
    {
      id: 130,
      text: "You are the master of your fate, you are the captain of your soul. Out of the night that covers me, black as the pit from pole to pole, I thank whatever gods may be for my unconquerable soul.",
      author: "William Ernest Henley — Invictus"
    },
    {
      id: 131,
      text: "If you can dream—and not make dreams your master; if you can think—and not make thoughts your aim; if you can fill the unforgiving minute with sixty seconds' worth of distance run, yours is the Earth and everything that's in it.",
      author: "Rudyard Kipling — If"
    },
    {
      id: 132,
      text: "The future belongs to those who learn more skills and combine them in creative ways. Mastery is not a destination; it is a way of traveling through every single day.",
      author: "Robert Greene — Mastery"
    },
    {
      id: 133,
      text: "Every person who wins in any undertaking must be willing to burn their ships and cut all sources of retreat. Only by so doing can one be sure of maintaining that state of mind known as a burning desire to win.",
      author: "Napoleon Hill — Think and Grow Rich"
    },
    {
      id: 134,
      text: "To attain any assured and permanent success, you must be willing to pay the price in quiet, unglamorous hours of preparation. Real confidence is simply the memory of earned competence.",
      author: "Booker T. Washington"
    },
    {
      id: 135,
      text: "Success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome while trying to succeed.",
      author: "Booker T. Washington"
    },
    {
      id: 136,
      text: "The wound is the place where the Light enters you. What you seek is seeking you—keep knocking on the door of knowledge until it swings wide open.",
      author: "Rumi"
    },
    {
      id: 137,
      text: "Let yourself be silently drawn by the strange pull of what you really love; it will not lead you astray. Stop acting so small—you are the universe in ecstatic motion.",
      author: "Rumi"
    },
    {
      id: 138,
      text: "Where there is a will, there is a way. If there is a chance in a million that you can do something, anything, to keep what you want from ending, do it.",
      author: "Pauline Kael"
    },
    {
      id: 139,
      text: "Great things are done by a series of small things brought together. I am seeking, I am striving, I am in it with all my heart.",
      author: "Vincent van Gogh"
    },
    {
      id: 140,
      text: "If you hear a voice within you say 'you cannot paint,' then by all means paint, and that voice will be silenced. Action cures fear, and persistence silences every doubt.",
      author: "Vincent van Gogh"
    },
    {
      id: 141,
      text: "There is no passion to be found playing small—in settling for a life that is less than the one you are capable of living. Rise above mediocrity and claim the excellence waiting for you.",
      author: "Nelson Mandela"
    },
    {
      id: 142,
      text: "When one door of happiness closes, another opens; but often we look so long at the closed door that we do not see the one which has been opened for us. Keep your eyes on what you can build next.",
      author: "Helen Keller"
    },
    {
      id: 143,
      text: "Alone we can do so little; together we can do so much, yet the battle for self-mastery begins in the quiet solitude of your own commitment. Never bend your head; always hold it high and look the world straight in the eye.",
      author: "Helen Keller"
    },
    {
      id: 144,
      text: "The best time to plant a tree was twenty years ago. The second best time is now. Do not wait for tomorrow to become the person you promised yourself you would be.",
      author: "Chinese Proverb"
    },
    {
      id: 145,
      text: "Fall seven times, stand up eight. Vision without action is a daydream, while action without vision is a nightmare—unite both and you become unstoppable.",
      author: "Japanese Proverb"
    },
    {
      id: 146,
      text: "Do not be embarrassed by your failures, learn from them and start again. Every setback is data, and every correction brings you closer to the target.",
      author: "Richard Branson"
    },
    {
      id: 147,
      text: "The only impossible journey is the one you never begin. Keep your thoughts on the things you want to achieve, and away from the fears you want to avoid.",
      author: "Tony Robbins"
    },
    {
      id: 148,
      text: "In the long run, we shape our lives, and we shape ourselves. The process never ends until we die, and the choices we make are ultimately our own responsibility.",
      author: "Eleanor Roosevelt"
    },
    {
      id: 149,
      text: "You are never too old to set another goal or to dream a new dream. What seems to us as bitter trials are often blessings in disguise.",
      author: "C.S. Lewis & Oscar Wilde"
    },
    {
      id: 150,
      text: "I can accept failure, everyone fails at something. But I can't accept not trying. Some people want it to happen, some wish it would happen, others make it happen.",
      author: "Michael Jordan"
    },
    {
      id: 151,
      text: "A river cuts through rock, not because of its power, but because of its persistence. Keep showing up even on the days when your progress feels invisible.",
      author: "Jim Watkins"
    },
    {
      id: 152,
      text: "Quality is not an act, it is a habit. The highest reward for a person's toil is not what they get for it, but what they become by it.",
      author: "Aristotle & John Ruskin"
    },
    {
      id: 153,
      text: "He who would learn to fly one day must first learn to stand and walk and run and climb and dance; one cannot fly into flying. Respect every foundational step.",
      author: "Friedrich Nietzsche"
    },
    {
      id: 154,
      text: "Great souls have wills; feeble ones have only wishes. Focus on making yourself stronger than your excuses, and your goals will inevitably surrender.",
      author: "Chinese Proverb"
    },
    {
      id: 155,
      text: "Don't count the days, make the days count. I don't measure a person's success by how high they climb, but how high they bounce when they hit bottom.",
      author: "Muhammad Ali & George S. Patton"
    },
    {
      id: 156,
      text: "Everything you've ever wanted is on the other side of fear. If you're going through hell, keep going—why would you stop there?",
      author: "George Addair & Winston Churchill"
    },
    {
      id: 157,
      text: "The man who moves a mountain begins by carrying away small stones. Do not despise small beginnings, for they are the seed of every monumental triumph.",
      author: "Confucius"
    },
    {
      id: 158,
      text: "When you cease to dream, you cease to live. Hold fast to dreams, for if dreams die, life is a broken-winged bird that cannot fly.",
      author: "Langston Hughes"
    },
    {
      id: 159,
      text: "Success is walking from failure to failure with no loss of enthusiasm. Courage is what it takes to stand up and speak; courage is also what it takes to sit down and listen—and to study when nobody is watching.",
      author: "Winston Churchill"
    },
    {
      id: 160,
      text: "Nothing is worth doing unless the consequences may be serious. Aim at heaven and you will get earth thrown in; aim at earth and you will get neither.",
      author: "George Bernard Shaw & C.S. Lewis"
    },
    {
      id: 161,
      text: "Life shrinks or expands in proportion to one's courage. You will never do anything in this world without courage—it is the greatest quality of the mind next to honor.",
      author: "Anais Nin & Aristotle"
    },
    {
      id: 162,
      text: "Strength and growth come only through continuous effort and struggle. The brick walls are there for a reason—they give us a chance to show how badly we want something.",
      author: "Napoleon Hill & Randy Pausch"
    },
    {
      id: 163,
      text: "It is our choices that show what we truly are, far more than our abilities. Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.",
      author: "J.K. Rowling"
    },
    {
      id: 164,
      text: "There is no elevator to success—you have to take the stairs. And every single step you climb builds the stamina to stay at the summit once you arrive.",
      author: "Zig Ziglar"
    },
    {
      id: 165,
      text: "What a man can be, he must be. This need we may call self-actualization—the relentless drive to realize every ounce of potential buried inside you.",
      author: "Abraham Maslow"
    },
    {
      id: 166,
      text: "Do not let what you cannot do interfere with what you can do. Be more concerned with your character than your reputation, because your character is what you really are.",
      author: "John Wooden"
    },
    {
      id: 167,
      text: "True wisdom is knowing what you do not know. The only true wisdom is in knowing that every question you struggle through today expands the frontier of your mind.",
      author: "Socrates & Confucius"
    },
    {
      id: 168,
      text: "The path to paradise begins in hell, and the path to mastery begins in confusion. Stay with the confusion long enough, and clarity will reward your patience.",
      author: "Dante Alighieri"
    },
    {
      id: 169,
      text: "Beware the barrenness of a busy life. Focus on deep, meaningful work rather than shallow motion; one hour of pure concentration outweighs ten hours of distraction.",
      author: "Socrates & Cal Newport"
    },
    {
      id: 170,
      text: "You do not rise to the level of your goals; you fall to the level of your systems. Every action you take is a vote for the type of person you wish to become.",
      author: "James Clear — Atomic Habits"
    },
    {
      id: 171,
      text: "Habits are the compound interest of self-improvement. The same way that money multiplies through compound interest, the effects of your habits multiply as you repeat them every day.",
      author: "James Clear — Atomic Habits"
    },
    {
      id: 172,
      text: "We are often disappointed because results are not linear. When you finally break through the Plateau of Latent Potential, people will call it an overnight success—ignoring the months of silent effort that made it possible.",
      author: "James Clear — Atomic Habits"
    },
    {
      id: 173,
      text: "If you spend too much time thinking about a thing, you'll never get it done. Make at least one definite move daily toward your goal, and momentum will carry you further than motivation ever could.",
      author: "Bruce Lee"
    },
    {
      id: 174,
      text: "Nothing ever goes away until it has taught us what we need to know. Every difficult problem you solve today is one less obstacle standing between you and your dream.",
      author: "Pema Chodron"
    },
    {
      id: 175,
      text: "To laugh often and much; to win the respect of intelligent people; to appreciate beauty; to find the best in others; to know even one life has breathed easier because you have lived—this is to have succeeded.",
      author: "Ralph Waldo Emerson"
    },
    {
      id: 176,
      text: "We are all in the gutter, but some of us are looking at the stars. Keep your standards sky-high, even when your surroundings tempt you to settle.",
      author: "Oscar Wilde"
    },
    {
      id: 177,
      text: "A ship in harbor is safe, but that is not what ships are built for. Step out into deep waters, embrace the challenge, and trust the craft you are building.",
      author: "John A. Shedd"
    },
    {
      id: 178,
      text: "Fortune favors the bold. He who is not courageous enough to take risks will accomplish nothing in life.",
      author: "Virgil & Muhammad Ali"
    },
    {
      id: 179,
      text: "Do not fear to be eccentric in opinion, for every opinion now accepted was once eccentric. Think independently, verify rigorously, and trust your own disciplined reasoning.",
      author: "Bertrand Russell"
    },
    {
      id: 180,
      text: "The greatest discovery of all time is that a person can change their future by merely changing their attitude. Right thinking combined with right action is invincible.",
      author: "Oprah Winfrey & William James"
    },
    {
      id: 181,
      text: "Realize deeply that the present moment is all you have. Make the now the primary focus of your life, and pour your full awareness into the task right in front of you.",
      author: "Eckhart Tolle — The Power of Now"
    },
    {
      id: 182,
      text: "When you do things from your soul, you feel a river moving in you, a joy. Do not be satisfied with the stories that come before you—unfold your own myth.",
      author: "Rumi"
    },
    {
      id: 183,
      text: "The world breaks everyone, and afterward, some are strong at the broken places. Every scar from hard preparation becomes armor on the day that matters.",
      author: "Ernest Hemingway — A Farewell to Arms"
    },
    {
      id: 184,
      text: "It is hard to fail, but it is worse never to have tried to succeed. In any moment of decision, the best thing you can do is the right thing, and the worst thing you can do is nothing.",
      author: "Theodore Roosevelt"
    },
    {
      id: 185,
      text: "You must do the things you think you cannot do. Life was meant to be lived, and curiosity must be kept alive; one must never, for whatever reason, turn one's back on learning.",
      author: "Eleanor Roosevelt"
    },
    {
      id: 186,
      text: "To be great is to be misunderstood, yet the brave soul stays true to its course. Insist on yourself; never imitate—every heart vibrates to that iron string of authenticity.",
      author: "Ralph Waldo Emerson — Self-Reliance"
    },
    {
      id: 187,
      text: "A great mind becomes a fort that no external circumstance can conquer. Protect your focus, guard your time, and feed your intellect only with what strengthens it.",
      author: "Marcus Aurelius — Meditations"
    },
    {
      id: 188,
      text: "Difficulties strengthen the mind, as labor does the body. True happiness is to enjoy the present without anxious dependence upon the future.",
      author: "Seneca"
    },
    {
      id: 189,
      text: "Wealth is not his that has it, but his that enjoys it—and wisdom belongs not to the one who reads passively, but to the one who practices relentlessly.",
      author: "Benjamin Franklin & Epictetus"
    },
    {
      id: 190,
      text: "Even if you fall on your face, you're still moving forward. Progress is rarely a straight line, but every honest effort pushes the needle in your favor.",
      author: "Victor Kiam"
    },
    {
      id: 191,
      text: "There are no shortcuts to any place worth going. Give yourself permission to be a student for as long as it takes to become a master.",
      author: "Beverly Sills"
    },
    {
      id: 192,
      text: "Keep away from people who try to belittle your ambitions. Small people always do that, but the really great make you feel that you, too, can become great.",
      author: "Mark Twain"
    },
    {
      id: 193,
      text: "The secret to living well and longer is: eat half, walk double, laugh triple, and love without measure—and never let your curiosity grow old.",
      author: "Tibetan Proverb"
    },
    {
      id: 194,
      text: "The power of imagination makes us infinite. When we strive to become better than we are, everything around us becomes better too.",
      author: "John Muir & Paulo Coelho"
    },
    {
      id: 195,
      text: "Success is liking yourself, liking what you do, and liking how you do it. Do your work with your whole heart, and you will succeed—there is so little competition there.",
      author: "Maya Angelou & Elbert Hubbard"
    },
    {
      id: 196,
      text: "If you want to lift yourself up, lift up someone else. Yet remember that you cannot pour from an empty cup—build your own strength first through daily discipline.",
      author: "Booker T. Washington"
    },
    {
      id: 197,
      text: "Nothing is impossible, the word itself says 'I'm possible'! With self-discipline, almost anything is possible when you refuse to abandon your post.",
      author: "Audrey Hepburn & Theodore Roosevelt"
    },
    {
      id: 198,
      text: "I would rather die of passion than of boredom. Live out of your imagination, not your history, and let every day be a fresh canvas for excellence.",
      author: "Vincent van Gogh & Stephen R. Covey"
    },
    {
      id: 199,
      text: "The man who has confidence in himself gains the confidence of others. Stand firm in your preparation, and walk into every challenge knowing you earned your place.",
      author: "Hasidic Proverb"
    },
    {
      id: 200,
      text: "Look up at the stars and not down at your feet. Try to make sense of what you see, and wonder about what makes the universe exist. Be curious—however difficult life may seem, there is always something you can do and succeed at.",
      author: "Stephen Hawking"
    },
    {
      id: 201,
      text: "Intelligence is the ability to adapt to change. Work gives you meaning and purpose, and life is empty without it—never give up, no matter how steep the climb.",
      author: "Stephen Hawking"
    },
    {
      id: 202,
      text: "The greatest enemy of knowledge is not ignorance, it is the illusion of knowledge. Test what you think you know until it stands unshakable under pressure.",
      author: "Daniel J. Boorstin"
    },
    {
      id: 203,
      text: "To achieve great things, two things are needed: a plan, and not quite enough time. Urgency sharpens focus, and focus turns hours into breakthroughs.",
      author: "Leonard Bernstein"
    },
    {
      id: 204,
      text: "You cannot hope to build a better world without improving the individuals. Each of us must work for our own improvement, and at the same time share a general responsibility for all humanity.",
      author: "Marie Curie"
    },
    {
      id: 205,
      text: "Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less.",
      author: "Marie Curie"
    },
    {
      id: 206,
      text: "Science is not only a disciple of reason, but also one of romance and passion. The deeper you look into any subject, the more wondrous and conquerable it becomes.",
      author: "Stephen Hawking"
    },
    {
      id: 207,
      text: "All truths are easy to understand once they are discovered; the point is to discover them. Patience and deep thought unlock every mystery.",
      author: "Galileo Galilei"
    },
    {
      id: 208,
      text: "The highest form of pure thought is in mathematics, and the highest form of personal power is self-mastery. Train your mind daily until clarity becomes second nature.",
      author: "Plato"
    },
    {
      id: 209,
      text: "Do not wait for leaders; do it alone, person to person. Be faithful in small things because it is in them that your strength lies.",
      author: "Mother Teresa"
    },
    {
      id: 210,
      text: "The best way to find yourself is to lose yourself in the service of a great purpose. When your goal is bigger than your comfort, fatigue loses its power over you.",
      author: "Mahatma Gandhi"
    },
    {
      id: 211,
      text: "Never stop fighting until you arrive at your destined place—that is, the unique you. Have an aim in life, continuously acquire knowledge, work hard, and have perseverance to realize the great life.",
      author: "Dr. A.P.J. Abdul Kalam"
    },
    {
      id: 212,
      text: "Man needs his difficulties because they are necessary to enjoy success. Look at the sky—we are not alone, and the whole universe is friendly to those who dream and work.",
      author: "Dr. A.P.J. Abdul Kalam"
    },
    {
      id: 213,
      text: "All power is within you; you can do anything and everything. Believe in that, do not believe that you are weak; stand up and express the divinity within you.",
      author: "Swami Vivekananda"
    },
    {
      id: 214,
      text: "Talk to yourself at least once in a day, otherwise you may miss meeting an excellent person in this world. In a conflict between the heart and the brain, follow your highest conviction.",
      author: "Swami Vivekananda"
    },
    {
      id: 215,
      text: "Take risks in your life: if you win, you can lead; if you lose, you can guide. Do not let small failures convince you to abandon a grand ambition.",
      author: "Swami Vivekananda"
    },
    {
      id: 216,
      text: "The real voyage of discovery consists not in seeking new landscapes, but in having new eyes. Every chapter you revisit with fresh curiosity reveals depths you missed before.",
      author: "Marcel Proust"
    },
    {
      id: 217,
      text: "And, when you want something, all the universe conspires in helping you to achieve it. Never give up on your Personal Legend, even when the desert seems endless.",
      author: "Paulo Coelho — The Alchemist"
    },
    {
      id: 218,
      text: "Tell your heart that the fear of suffering is worse than the suffering itself. And no heart has ever suffered when it goes in search of its dreams.",
      author: "Paulo Coelho — The Alchemist"
    },
    {
      id: 219,
      text: "To be fully alive, fully human, and completely awake is to be continually thrown out of the nest. Welcome the discomfort of growth—it proves you are still ascending.",
      author: "Pema Chodron"
    },
    {
      id: 220,
      text: "Don't let the fear of losing be greater than the excitement of winning. Play to win, prepare to dominate, and respect the craft every single day.",
      author: "Robert Kiyosaki"
    },
    {
      id: 221,
      text: "Amateurs sit and wait for inspiration; the rest of us just get up and go to work. Inspiration exists, but it has to find you working.",
      author: "Stephen King & Pablo Picasso"
    },
    {
      id: 222,
      text: "Action is the foundational key to all success. Don't watch the clock; do what it does—keep going, one focused second at a time.",
      author: "Pablo Picasso & Sam Levenson"
    },
    {
      id: 223,
      text: "Success is not the key to happiness. Happiness is the key to success. If you love what you are doing—and take pride in your craft—you will be successful.",
      author: "Albert Schweitzer"
    },
    {
      id: 224,
      text: "A creative person is motivated by the desire to achieve, not by the desire to beat others. Compete with the highest standard of excellence you can imagine.",
      author: "Ayn Rand"
    },
    {
      id: 225,
      text: "The question isn't who is going to let me; it's who is going to stop me. Take ownership of your ambition and let no excuse stand in your path.",
      author: "Ayn Rand — The Fountainhead"
    },
    {
      id: 226,
      text: "It takes twenty years to make an overnight success. Be patient with the process, ruthless with your effort, and faithful to the daily bricklaying.",
      author: "Eddie Cantor"
    },
    {
      id: 227,
      text: "If you work on something a little bit every day, you end up with something that is massive. Consistency turns ordinary talent into extraordinary results.",
      author: "Kenneth Goldsmith"
    },
    {
      id: 228,
      text: "The only way to do great work is to love what you do. If you haven't found it yet, keep looking—don't settle, and throw your whole heart into mastery.",
      author: "Steve Jobs"
    },
    {
      id: 229,
      text: "Greatness is not a function of circumstance. Greatness, it turns out, is largely a matter of conscious choice and discipline.",
      author: "Jim Collins — Good to Great"
    },
    {
      id: 230,
      text: "You must never confuse faith that you will prevail in the end—which you can never afford to lose—with the discipline to confront the most brutal facts of your current reality.",
      author: "Jim Collins — Good to Great"
    },
    {
      id: 231,
      text: "Deep work is the superpower of our age. To produce at your peak level, you need to work for extended periods with full concentration on a single task free from distraction.",
      author: "Cal Newport — Deep Work"
    },
    {
      id: 232,
      text: "Clarity about what matters provides clarity about what does not. What we choose to focus on and what we choose to ignore defines the quality of our work.",
      author: "Cal Newport — Deep Work"
    },
    {
      id: 233,
      text: "The impediment to action advances action; what stands in the way becomes the way. Turn every obstacle upside down and use it as fuel for your ascent.",
      author: "Ryan Holiday — The Obstacle Is the Way"
    },
    {
      id: 234,
      text: "Ego is the enemy of what you want and of what you have: of mastering a craft, of real creative insight, of working well with others, of building loyalty and support, of longevity.",
      author: "Ryan Holiday — Ego Is the Enemy"
    },
    {
      id: 235,
      text: "Stillness is the key to thinking clearly, seeing the whole board, and making your best decisions under pressure. Quiet the noise, sit down, and do the work.",
      author: "Ryan Holiday — Stillness Is the Key"
    },
    {
      id: 236,
      text: "Our lives begin to end the day we become silent about things that matter—and our potential begins to wake the day we commit fully to our craft.",
      author: "Martin Luther King Jr."
    },
    {
      id: 237,
      text: "The most common way people give up their power is by thinking they don't have any. Reclaim your time, sharpen your mind, and build your future deliberately.",
      author: "Alice Walker"
    },
    {
      id: 238,
      text: "Go as far as you can see; when you get there, you'll be able to see further. Do not ask for the whole map before taking the first resolute step.",
      author: "Thomas Carlyle"
    },
    {
      id: 239,
      text: "The true test of character is not how much we know how to do, but how we behave when we don't know what to do. Stay calm, analyze, and keep moving.",
      author: "John Holt"
    },
    {
      id: 240,
      text: "To achieve what you have never achieved before, you must become someone you have never been before. Growth always lives just beyond your current comfort zone.",
      author: "Brian Tracy"
    }
  ];
}));
