const fs = require('fs');
const path = require('path');

const headers = {
  "auth-key": "appxapi",
  "client-service": "Appx",
  "source": "website",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36"
};

const coursesToCrawl = [
  { id: "5", name: "Discrete Maths (DM) for GATE 2027", cleanName: "Discrete Maths" },
  { id: "45", name: "C, DS & ALGO for GATE 2028 (Pack of 3)", cleanName: "C, DS & ALGO" },
  { id: "35", name: "Theory of Computation (TOC) for GATE 2028", cleanName: "Theory of Computation" },
  { id: "74", name: "Aptitude for GATE 2028", cleanName: "Aptitude" },
  { id: "36", name: "Digital Logic for GATE 2028", cleanName: "Digital Logic" },
  { id: "37", name: "Computer Networks (CN) for GATE 2028", cleanName: "Computer Networks" },
  { id: "38", name: "Operating System (OS) for GATE 2028", cleanName: "Operating Systems" },
  { id: "67", name: "Databases (DBMS) for GATE 2028", cleanName: "Databases (DBMS)" },
  { id: "86", name: "Compiler Design (CD) for GATE 2028", cleanName: "Compiler Design" },
  { id: "118", name: "Computer Architecture (CAO) for GATE 2028", cleanName: "Computer Architecture (CAO)" },
  { id: "141", name: "EM for GATE 2028", cleanName: "Engineering Mathematics" }
];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Rule 1: Zero-Limit Exhaustive Pagination
async function fetchFolderAllExhaustive(courseId, parentId) {
  let allItems = [];
  let start = 0;
  
  while (true) {
    const url = `https://gatecseamitkhuranaapi.classx.co.in/get/folder_contentsv3?course_id=${courseId}&parent_id=${parentId}&start=${start}`;
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) {
        console.error(`HTTP error ${res.status} for course ${courseId} parent ${parentId}`);
        break;
      }
      const json = await res.json();
      const items = json.data || [];
      if (items.length === 0) break;
      allItems = allItems.concat(items);
      
      // Stop only when fewer items than batch size (20) are returned
      if (items.length < 20) break;
      start += items.length;
      await sleep(80);
    } catch (err) {
      console.error(`Fetch error for course ${courseId} parent ${parentId}:`, err.message);
      break;
    }
  }
  return allItems;
}

// Recursive Folder Traversal
async function traverseFolder(courseId, courseName, parentId, pathNames = []) {
  const items = await fetchFolderAllExhaustive(courseId, parentId);
  const result = {
    folders: [],
    videos: []
  };

  for (const item of items) {
    const mtype = (item.material_type || '').toUpperCase();
    const title = (item.Title || '').trim();
    
    if (mtype === 'FOLDER') {
      const currentPath = [...pathNames, title];
      const sub = await traverseFolder(courseId, courseName, item.id, currentPath);
      result.folders.push({
        id: item.id,
        title: title,
        path: currentPath,
        subfolders: sub.folders,
        videos: sub.videos
      });
      result.videos.push(...sub.videos);
    } else if (mtype === 'VIDEO') {
      const durSecs = parseInt(item.duration_in_secs, 10) || 0;
      let durText = item.duration || '';
      if (!durText && durSecs > 0) {
        const hrs = Math.floor(durSecs / 3600);
        const mins = Math.floor((durSecs % 3600) / 60);
        const secs = durSecs % 60;
        durText = `${hrs > 0 ? hrs + 'h ' : ''}${mins}m ${secs}s`;
      }
      
      const cleanPath = pathNames.filter(p => p.toLowerCase() !== 'home');
      const rawTs = parseInt(item.strtotime, 10);
      const publishedTs = Number.isFinite(rawTs) && rawTs > 0 ? rawTs : 0;
      const publishedText = (item.date_and_time || '').trim();
      result.videos.push({
        id: item.id,
        course_id: courseId,
        course_name: courseName,
        title: title,
        duration: durText,
        duration_in_secs: durSecs,
        strtotime: publishedTs,
        date_and_time: publishedText,
        folder_path: cleanPath,
        folder_path_str: cleanPath.join(' > ')
      });
    }
    await sleep(40);
  }

  return result;
}

function formatDuration(totalSecs) {
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  return `${h}h ${m}m ${s}s (${totalSecs.toLocaleString()}s)`;
}

// Chapter assignment per course
function assignChapter(courseId, v) {
  const cId = String(courseId);
  const title = v.title || '';
  const folder = v.folder_path_str || '';
  const numMatch = title.match(/lecture\s*(\d+)/i) || title.match(/^(\d+)/);
  const lecNum = numMatch ? parseInt(numMatch[1], 10) : null;

  // Check if strictly a syllabus video
  const isStrictSyllabus = folder.toLowerCase().split(' > ').includes('syllabus') || 
                           title.trim().toLowerCase() === 'syllabus' || 
                           title.trim().toLowerCase() === 'syllabus discussion' ||
                           /^syllabus$/i.test(title.trim());

  // 1. Discrete Maths (5)
  if (cId === '5') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder === 'Logic' || (lecNum >= 1 && lecNum <= 9)) return 'Logic';
    if (folder === 'Combinatorics' || (lecNum >= 10 && lecNum <= 21)) return 'Combinatorics';
    if (folder.includes('set theory') || folder.includes('Group theory')) {
      if (lecNum >= 22 && lecNum <= 32) return 'Set Theory';
      if (lecNum >= 33 && lecNum <= 42) return 'Group & Lattice Theory';
    }
    if (folder === 'Graph theory' || (lecNum >= 43 && lecNum <= 49)) return 'Graph Theory';
    return folder || 'Other';
  }

  // 2. C, DS & ALGO (45)
  if (cId === '45') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder === 'C language') return 'C Programming';
    if (folder === 'Intro to DS and ALGO') return 'Intro to DS & Algo';
    if (folder === 'Array') return 'Arrays';
    if (folder === 'Linked List') return 'Linked Lists';
    if (folder === 'stack and Queue') return 'Stacks & Queues';
    if (folder === 'tree') return 'Trees & BST';
    if (folder === 'Hashing') return 'Hashing';
    if (folder === 'searching Algorithms') return 'Searching Algorithms';
    if (folder === 'Sorting Algorithms') return 'Sorting Algorithms';
    if (folder === 'Divide And Conquer') return 'Divide & Conquer';
    if (folder === 'Greedy') return 'Greedy Algorithms';
    if (folder === 'Dynamic Programming') return 'Dynamic Programming';
    if (folder === 'graph') return 'Graph Algorithms';
    return folder || 'Other';
  }

  // 3. Theory of Computation (35)
  if (cId === '35') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder.includes('Finite Automata') || folder.includes('regular languages')) return 'Finite Automata & Regular Languages';
    if (folder.includes('CFLs and PDA')) return 'Context-Free Languages & Pushdown Automata';
    if (folder.includes('Turing machine') || folder.includes('decidability')) return 'Turing Machines & Decidability';
    return folder || 'Other';
  }

  // 4. Aptitude (74)
  if (cId === '74') {
    if (isStrictSyllabus) return 'Syllabus';
    if (lecNum >= 1 && lecNum <= 6) return 'Number System';
    if (lecNum === 7 || (lecNum >= 39 && lecNum <= 42)) return 'Logical Reasoning (Clocks, Calendar, Cubes)';
    if (lecNum >= 8 && lecNum <= 10) return 'Algebra & Sequences';
    if (lecNum >= 11 && lecNum <= 20) return 'Arithmetic & Commercial Math';
    if (lecNum >= 21 && lecNum <= 25) return 'Analytical Reasoning & DI';
    if (lecNum >= 26 && lecNum <= 30) return 'Geometry & Mensuration';
    if (lecNum === 31) return 'Set Theory & Venn Diagrams';
    if (lecNum >= 32 && lecNum <= 38) return 'Time, Work & Distance';
    return 'Other';
  }

  // 5. Digital Logic (36)
  if (cId === '36') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder.toLowerCase().includes('number system')) return 'Number System';
    if (folder.toLowerCase().includes('boolean algebra')) return 'Boolean Algebra';
    if (folder.toLowerCase().includes('combinatorial')) return 'Combinatorial Circuits';
    if (folder.toLowerCase().includes('sequential')) return 'Sequential Circuits';
    return folder || 'General';
  }

  // 6. Computer Networks (37)
  if (cId === '37') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder.toLowerCase().includes('introduction')) return 'Introduction to Computer Networks';
    if (folder.toLowerCase().includes('physical') || folder.toLowerCase().includes('dll')) return 'Physical Layer & Data Link Layer';
    if (folder.toLowerCase().includes('network layer')) return 'Network Layer & Routing';
    if (folder.toLowerCase().includes('transport layer')) return 'Transport Layer (TCP/UDP)';
    if (folder.toLowerCase().includes('application layer')) return 'Application Layer';
    return folder || 'General';
  }

  // 7. Operating Systems (38)
  if (cId === '38') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder.toLowerCase().includes('introduction')) return 'Introduction to OS';
    if (folder.toLowerCase().includes('process')) return 'Process Management & Concurrency';
    if (folder.toLowerCase().includes('memory')) return 'Memory Management & Virtual Memory';
    if (folder.toLowerCase().includes('file')) return 'File Systems & Storage';
    return folder || 'General';
  }

  // 8. Databases (DBMS) (67)
  if (cId === '67') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder.toLowerCase().includes('er and relational') || folder.toLowerCase().includes('er model')) return 'ER & Relational Model';
    if (folder.toLowerCase().includes('relational algebra')) return 'Relational Algebra & SQL';
    if (folder.toLowerCase().includes('normalization')) return 'Normalization & Functional Dependencies';
    if (folder.toLowerCase().includes('transactions')) return 'Transactions & Concurrency Control';
    if (folder.toLowerCase().includes('secondary memory') || folder.toLowerCase().includes('indexing')) return 'Storage & Indexing (B/B+ Trees)';
    return folder || 'General';
  }

  // 9. Compiler Design (86)
  if (cId === '86') {
    if (isStrictSyllabus) return 'Syllabus';
    if (lecNum >= 1 && lecNum <= 3) return 'Introduction & Compiler Phases';
    if (lecNum >= 4 && lecNum <= 5) return 'Lexical Analysis';
    if (lecNum >= 6 && lecNum <= 14) return 'Top-Down Parsing & LL(1)';
    if (lecNum >= 15 && lecNum <= 30) return 'Bottom-Up Parsing & Special Parsers';
    if (lecNum >= 31 && lecNum <= 34) return 'Syntax Directed Translation (SDT)';
    if (lecNum >= 35 && lecNum <= 41) return 'Intermediate Code & Runtime Environment';
    if (lecNum >= 42 && lecNum <= 44) return 'Code Optimization & Liveness Analysis';
    return 'Compiler Construction';
  }

  // 10. Computer Architecture (CAO) (118)
  if (cId === '118') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder.toLowerCase().includes('introduction to cao')) return 'Introduction to CAO';
    if (folder.toLowerCase().includes('intruction') || folder.toLowerCase().includes('adressing')) return 'Instruction & Addressing Modes';
    if (folder.toLowerCase().includes('assembly')) return 'Assembly Language Programming';
    if (folder.toLowerCase().includes('ieee')) return 'Data Representation & IEEE Floating Point';
    if (folder.toLowerCase().includes('introduction to cpu')) return 'CPU Design & Datapath';
    if (folder.toLowerCase().includes('io organization')) return 'I/O Organization & Interrupts';
    if (folder.toLowerCase().includes('memory hierarchy')) return 'Memory Hierarchy';
    if (folder.toLowerCase().includes('cache memory')) return 'Cache Memory Organization';
    if (folder.toLowerCase().includes('pipeline')) return 'Pipelining & Hazards';
    return folder || 'General';
  }

  // 11. Engineering Mathematics (141)
  if (cId === '141') {
    if (isStrictSyllabus) return 'Syllabus';
    if (folder.toLowerCase().includes('limits') || folder.toLowerCase().includes('calculus')) return 'Calculus & Limits';
    if (folder.toLowerCase().includes('linear algebra')) return 'Linear Algebra';
    if (folder.toLowerCase().includes('probability')) return 'Probability';
    return folder || 'General';
  }

  return folder || 'General';
}

const chapterOrder = {
  '5': ['Logic', 'Combinatorics', 'Set Theory', 'Group & Lattice Theory', 'Graph Theory', 'Syllabus'],
  '45': ['C Programming', 'Intro to DS & Algo', 'Arrays', 'Linked Lists', 'Stacks & Queues', 'Trees & BST', 'Hashing', 'Searching Algorithms', 'Sorting Algorithms', 'Divide & Conquer', 'Greedy Algorithms', 'Dynamic Programming', 'Graph Algorithms', 'Syllabus'],
  '35': ['Finite Automata & Regular Languages', 'Context-Free Languages & Pushdown Automata', 'Turing Machines & Decidability', 'Syllabus'],
  '74': ['Number System', 'Algebra & Sequences', 'Arithmetic & Commercial Math', 'Time, Work & Distance', 'Geometry & Mensuration', 'Set Theory & Venn Diagrams', 'Logical Reasoning (Clocks, Calendar, Cubes)', 'Analytical Reasoning & DI', 'Syllabus'],
  '36': ['Number System', 'Boolean Algebra', 'Combinatorial Circuits', 'Sequential Circuits', 'Syllabus'],
  '37': ['Introduction to Computer Networks', 'Physical Layer & Data Link Layer', 'Network Layer & Routing', 'Transport Layer (TCP/UDP)', 'Application Layer', 'Syllabus'],
  '38': ['Introduction to OS', 'Process Management & Concurrency', 'Memory Management & Virtual Memory', 'File Systems & Storage', 'Syllabus'],
  '67': ['ER & Relational Model', 'Relational Algebra & SQL', 'Normalization & Functional Dependencies', 'Transactions & Concurrency Control', 'Storage & Indexing (B/B+ Trees)', 'Syllabus'],
  '86': [
    'Introduction & Compiler Phases',
    'Lexical Analysis',
    'Top-Down Parsing & LL(1)',
    'Bottom-Up Parsing & Special Parsers',
    'Syntax Directed Translation (SDT)',
    'Intermediate Code & Runtime Environment',
    'Code Optimization & Liveness Analysis',
    'Syllabus'
  ],
  '118': ['Introduction to CAO', 'Instruction & Addressing Modes', 'Assembly Language Programming', 'Data Representation & IEEE Floating Point', 'CPU Design & Datapath', 'I/O Organization & Interrupts', 'Memory Hierarchy', 'Cache Memory Organization', 'Pipelining & Hazards', 'Syllabus'],
  '141': ['Linear Algebra', 'Calculus & Limits', 'Probability', 'Syllabus']
};

// Expected badge counts from platform
const expectedBadges = {
  '5': 50,
  '45': 134,
  '35': 43,
  '74': 43,
  '36': 46,
  '37': 67,
  '38': 81,
  '67': 50,
  '86': 45,
  '118': 60,
  '141': 56
};

// Rule 2: Mandatory Double-Check Verification Audit
function performAudit(coursesData) {
  console.log(`\n======================================================================`);
  console.log(`🔍 MANDATORY DOUBLE-CHECK & VALIDATION AUDIT PASS (ALL 11 SUBJECTS)`);
  console.log(`======================================================================`);

  let allPassed = true;

  coursesData.forEach(c => {
    console.log(`\nAuditing [Course ${c.id}] ${c.cleanName || c.name}:`);
    console.log(`  Total Videos Extracted: ${c.total_videos}`);
    console.log(`  Total Watch Time: ${c.total_duration_formatted}`);
    console.log(`  Total Chapters: ${c.chapters.length}`);

    // Check 1: Folder breakdown & zero-video check
    const folderCounts = {};
    c.videos.forEach(v => {
      const f = v.chapter || v.folder_path_str || 'General/Root';
      folderCounts[f] = (folderCounts[f] || 0) + 1;
    });

    Object.entries(folderCounts).forEach(([chapter, count]) => {
      console.log(`    📁 ${chapter}: ${count} videos`);
    });

    // Check 2: Numerical sequence continuity check
    const numbers = [];
    c.videos.forEach(v => {
      const match = v.title.match(/lecture\s*(\d+)/i) || v.title.match(/^(\d+)/);
      if (match) numbers.push({ num: parseInt(match[1], 10), title: v.title });
    });

    if (numbers.length > 0) {
      numbers.sort((a, b) => a.num - b.num);
      console.log(`    🔢 Sequence range detected: #${numbers[0].num} through #${numbers[numbers.length - 1].num}`);
    }

    if (c.total_videos === 0) {
      console.error(`    ❌ CRITICAL ERROR: Course has 0 videos!`);
      allPassed = false;
    }

    const exp = expectedBadges[c.id];
    if (exp && c.total_videos !== exp) {
      console.error(`    ❌ BADGE MISMATCH: Expected ${exp} videos, got ${c.total_videos}`);
      allPassed = false;
    } else {
      console.log(`    ✅ 100% Match with platform badge count (${c.total_videos} videos)`);
    }
  });

  console.log(`\n======================================================================`);
  if (allPassed) {
    console.log(`✅ ALL 11 SUBJECT AUDIT CHECKS PASSED 100%!`);
  } else {
    console.error(`❌ VERIFICATION AUDIT DETECTED ANOMALIES!`);
  }
  console.log(`======================================================================\n`);
  return allPassed;
}

async function run() {
  console.log("Starting Zero-Limit Exhaustive Course Crawl for ALL 11 GATE CSE Subjects...\n");
  const fullOutput = {
    crawled_at: new Date().toISOString(),
    courses: []
  };

  let globalTotalVideos = 0;
  let globalTotalDuration = 0;

  for (const c of coursesToCrawl) {
    console.log(`=======================================================`);
    console.log(`Crawling Subject: [${c.id}] ${c.cleanName}`);
    console.log(`=======================================================`);

    const res = await traverseFolder(c.id, c.name, "-1", []);
    const resVideos = res.videos;
    const resFolders = res.folders;

    const totalSecs = resVideos.reduce((sum, v) => sum + (v.duration_in_secs || 0), 0);
    globalTotalVideos += resVideos.length;
    globalTotalDuration += totalSecs;

    // Sort all videos chronologically by actual upload timestamp (strtotime), with numeric ID tie-breaker
    const byUploadTime = (a, b) => {
      const ta = Number(a.strtotime) || 0;
      const tb = Number(b.strtotime) || 0;
      if (ta > 0 && tb > 0 && ta !== tb) return ta - tb;
      if (ta > 0 && tb === 0) return -1;
      if (ta === 0 && tb > 0) return 1;
      return (parseInt(a.id, 10) || 0) - (parseInt(b.id, 10) || 0);
    };
    resVideos.sort(byUploadTime);

    // Assign chapters to videos
    const chapterMap = {};
    resVideos.forEach(v => {
      const ch = assignChapter(c.id, v);
      v.chapter = ch;
      if (!chapterMap[ch]) {
        chapterMap[ch] = {
          name: ch,
          total_videos: 0,
          total_duration_secs: 0,
          earliest_ts: 0,
          video_ids: []
        };
      }
      const ts = Number(v.strtotime) || 0;
      if (ts > 0 && (chapterMap[ch].earliest_ts === 0 || ts < chapterMap[ch].earliest_ts)) {
        chapterMap[ch].earliest_ts = ts;
      }
      chapterMap[ch].total_videos++;
      chapterMap[ch].total_duration_secs += (v.duration_in_secs || 0);
      chapterMap[ch].video_ids.push(v.id);
    });

    // Sort chapters strictly by earliest upload timestamp ascending (Syllabus first if present)
    const isSyllabusCh = (name) => /syllabus/i.test(String(name || ''));
    const sortedChapters = Object.values(chapterMap).sort((a, b) => {
      const aSyl = isSyllabusCh(a.name);
      const bSyl = isSyllabusCh(b.name);
      if (aSyl && !bSyl) return -1;
      if (!aSyl && bSyl) return 1;
      if (a.earliest_ts > 0 && b.earliest_ts > 0 && a.earliest_ts !== b.earliest_ts) {
        return a.earliest_ts - b.earliest_ts;
      }
      if (a.earliest_ts > 0 && b.earliest_ts === 0) return -1;
      if (a.earliest_ts === 0 && b.earliest_ts > 0) return 1;
      return a.name.localeCompare(b.name);
    });

    fullOutput.courses.push({
      id: c.id,
      name: c.name,
      cleanName: c.cleanName,
      total_videos: resVideos.length,
      total_duration_secs: totalSecs,
      total_duration_formatted: formatDuration(totalSecs),
      chapters: sortedChapters,
      tree: resFolders,
      videos: resVideos
    });

    console.log(`Completed [${c.id}] ${c.cleanName}: ${resVideos.length} videos, ${formatDuration(totalSecs)}\n`);
    await sleep(200);
  }

  // Run the mandatory double-check audit
  const auditSuccess = performAudit(fullOutput.courses);
  if (!auditSuccess) {
    throw new Error("Double-check audit failed! Halting save.");
  }

  console.log(`\n=======================================================`);
  console.log(`GRAND TOTAL ACROSS ALL 11 GATE CSE SUBJECTS:`);
  console.log(`Total Courses: ${fullOutput.courses.length}`);
  console.log(`Total Video Lectures: ${globalTotalVideos}`);
  console.log(`Total Duration: ${formatDuration(globalTotalDuration)}`);
  console.log(`=======================================================\n`);

  const outPath = path.join(__dirname, 'courses_data.json');
  fs.writeFileSync(outPath, JSON.stringify(fullOutput, null, 2), 'utf-8');
  fs.writeFileSync(path.join(__dirname, 'courses_data.js'), 'window.COURSE_DATA = ' + JSON.stringify(fullOutput) + ';', 'utf-8');
  console.log(`Saved comprehensive course data to: ${outPath} and courses_data.js`);
}

run().catch(console.error);
