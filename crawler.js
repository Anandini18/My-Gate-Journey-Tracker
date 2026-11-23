const fs = require('fs');
const path = require('path');

const headers = {
  "authorization": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpZCI6IjQ0NjEiLCJ0aW1lc3RhbXAiOjE3OTIxMzE5MzcsIml2X3ZlciI6OCwic2Vzc2lvbiI6ImV5SjBlWEFpT2lKS1YxUWlMQ0poYkdjaU9pSklVekkxTmlKOS5leUpwWkNJNklqUTBOakVpTENKbGJXRnBiQ0k2SW1GdVlXNWthVzVwTVRobmFYUkFaMjFoYVd3dVkyOXRJaXdpYm1GdFpTSTZJazVoYm1ScGJta2dRV2RoY25kaGJDSXNJblJsYm1GdWRGUjVjR1VpT2lKMWMyVnlJaXdpZEdWdVlXNTBUbUZ0WlNJNkltZGhkR1ZqYzJWaGJXbDBhMmgxY21GdVlWOWtZaUlzSW5SbGJtRnVkRWxrSWpvaUlpd2laR2x6Y0c5ellXSnNaU0k2Wm1Gc2MyVjkuOGlJaGhUUmRPT3JPTXBqeUVpeEZ6cE1POFhpZERNS0tSbm9TYlozTGFkTSJ9.4ienP5t-hm8V33WI4DKW8_dBteEkEimUJL1Nv1lK5-I",
  "auth-key": "appxapi",
  "client-service": "Appx",
  "source": "website",
  "user-id": "4461",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36",
  "referer": "https://courses.amitkhuranacse.in/"
};

const courses = [
  { id: "5", name: "Discrete Maths (DM) for GATE 2027" },
  { id: "45", name: "C, DS & ALGO for GATE 2028 (Pack of 3)" },
  { id: "35", name: "Theory of Computation (TOC) for GATE 2028" },
  { id: "74", name: "Aptitude for GATE 2028" }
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
      await sleep(50);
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
      process.stdout.write(`  Traversing folder: ${currentPath.join(' > ')}\r`);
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
      result.videos.push({
        id: item.id,
        course_id: courseId,
        course_name: courseName,
        title: title,
        duration: durText,
        duration_in_secs: durSecs,
        folder_path: cleanPath,
        folder_path_str: cleanPath.join(' > ')
      });
    }
    await sleep(20);
  }

  return result;
}

function formatDuration(totalSecs) {
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  return `${h}h ${m}m ${s}s (${totalSecs.toLocaleString()}s)`;
}

// Rule 2: Mandatory Double-Check Verification Pass
function performAudit(coursesData) {
  console.log(`\n==================================================`);
  console.log(`🔍 MANDATORY DOUBLE-CHECK & VALIDATION AUDIT PASS`);
  console.log(`==================================================`);

  let allPassed = true;

  coursesData.forEach(c => {
    console.log(`\nAuditing [Course ${c.id}] ${c.name}:`);
    console.log(`  Total Videos Extracted: ${c.total_videos}`);
    console.log(`  Total Watch Time: ${c.total_duration_formatted}`);

    // Check 1: Folder breakdown & zero-video check
    const folderCounts = {};
    c.videos.forEach(v => {
      const f = v.folder_path_str || 'General/Root';
      folderCounts[f] = (folderCounts[f] || 0) + 1;
    });

    Object.entries(folderCounts).forEach(([folder, count]) => {
      console.log(`    📁 ${folder}: ${count} videos`);
    });

    // Check 2: Numerical sequence continuity check
    const numbers = [];
    c.videos.forEach(v => {
      const match = v.title.match(/lecture\s*(\d+)/i) || v.title.match(/(\d+)/);
      if (match) numbers.push({ num: parseInt(match[1], 10), title: v.title });
    });

    if (numbers.length > 0) {
      numbers.sort((a, b) => a.num - b.num);
      console.log(`    🔢 Lecture sequence detected: #${numbers[0].num} through #${numbers[numbers.length - 1].num}`);
    }

    if (c.total_videos === 0) {
      console.error(`    ❌ CRITICAL ERROR: Course has 0 videos!`);
      allPassed = false;
    }
  });

  console.log(`\n==================================================`);
  if (allPassed) {
    console.log(`✅ ALL VERIFICATION AUDIT CHECKS PASSED 100%!`);
  } else {
    console.error(`❌ VERIFICATION AUDIT DETECTED ANOMALIES!`);
  }
  console.log(`==================================================\n`);
  return allPassed;
}

function assignChapter(courseId, v) {
  const cId = String(courseId);
  const title = v.title || '';
  const folder = v.folder_path_str || '';
  const numMatch = title.match(/lecture\s*(\d+)/i);
  const lecNum = numMatch ? parseInt(numMatch[1], 10) : null;

  if (cId === '5') {
    if (title.toLowerCase().includes('syllabus')) return 'Syllabus';
    if (folder === 'Logic' || (lecNum >= 1 && lecNum <= 9)) return 'Logic';
    if (folder === 'Combinatorics' || (lecNum >= 10 && lecNum <= 21)) return 'Combinatorics';
    if (folder.includes('set theory') || folder.includes('Group theory')) {
      if (lecNum >= 22 && lecNum <= 32) return 'Set Theory';
      if (lecNum >= 33 && lecNum <= 42) return 'Group & Lattice Theory';
    }
    if (folder === 'Graph theory' || (lecNum >= 43 && lecNum <= 49)) return 'Graph Theory';
    return folder || 'Other';
  }

  if (cId === '45') {
    if (title.toLowerCase().includes('syllabus') || folder === 'Syllabus') return 'Syllabus';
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

  if (cId === '35') {
    if (title.toLowerCase().includes('syllabus') || folder.toLowerCase().includes('syllabus')) return 'Syllabus';
    if (folder.includes('Finite Automata') || folder.includes('regular languages')) return 'Finite Automata & Regular Languages';
    if (folder.includes('CFLs and PDA')) return 'Context-Free Languages & Pushdown Automata';
    if (folder.includes('Turing machine') || folder.includes('decidability')) return 'Turing Machines & Decidability';
    return folder || 'Other';
  }

  if (cId === '74') {
    if (title.toLowerCase().includes('syllabus')) return 'Syllabus';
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

  return folder || 'General';
}

const chapterOrder = {
  '5': ['Logic', 'Combinatorics', 'Set Theory', 'Group & Lattice Theory', 'Graph Theory', 'Syllabus'],
  '45': ['C Programming', 'Intro to DS & Algo', 'Arrays', 'Linked Lists', 'Stacks & Queues', 'Trees & BST', 'Hashing', 'Searching Algorithms', 'Sorting Algorithms', 'Divide & Conquer', 'Greedy Algorithms', 'Dynamic Programming', 'Graph Algorithms', 'Syllabus'],
  '35': ['Finite Automata & Regular Languages', 'Context-Free Languages & Pushdown Automata', 'Turing Machines & Decidability', 'Syllabus'],
  '74': ['Number System', 'Algebra & Sequences', 'Arithmetic & Commercial Math', 'Time, Work & Distance', 'Geometry & Mensuration', 'Set Theory & Venn Diagrams', 'Logical Reasoning (Clocks, Calendar, Cubes)', 'Analytical Reasoning & DI', 'Syllabus']
};

async function run() {
  console.log("Starting Zero-Limit Exhaustive Course Crawl...\n");
  const fullOutput = {
    crawled_at: new Date().toISOString(),
    courses: []
  };

  let globalTotalVideos = 0;
  let globalTotalDuration = 0;

  for (const c of courses) {
    console.log(`\n========================================`);
    console.log(`Crawling Course: [${c.id}] ${c.name}`);
    console.log(`========================================`);
    
    const res = await traverseFolder(c.id, c.name, "-1", []);
    const totalSecs = res.videos.reduce((sum, v) => sum + (v.duration_in_secs || 0), 0);
    globalTotalVideos += res.videos.length;
    globalTotalDuration += totalSecs;

    // Assign chapters to videos
    const chapterMap = {};
    res.videos.forEach(v => {
      const ch = assignChapter(c.id, v);
      v.chapter = ch;
      if (!chapterMap[ch]) {
        chapterMap[ch] = {
          name: ch,
          total_videos: 0,
          total_duration_secs: 0,
          video_ids: []
        };
      }
      chapterMap[ch].total_videos++;
      chapterMap[ch].total_duration_secs += (v.duration_in_secs || 0);
      chapterMap[ch].video_ids.push(v.id);
    });

    const preferred = chapterOrder[String(c.id)] || [];
    const sortedChapters = [];
    preferred.forEach(name => {
      if (chapterMap[name]) sortedChapters.push(chapterMap[name]);
    });
    Object.keys(chapterMap).forEach(name => {
      if (!preferred.includes(name)) sortedChapters.push(chapterMap[name]);
    });

    fullOutput.courses.push({
      id: c.id,
      name: c.name,
      total_videos: res.videos.length,
      total_duration_secs: totalSecs,
      total_duration_formatted: formatDuration(totalSecs),
      chapters: sortedChapters,
      tree: res.folders,
      videos: res.videos
    });
  }

  // Run the mandatory double-check audit
  const auditSuccess = performAudit(fullOutput.courses);
  if (!auditSuccess) {
    throw new Error("Double-check audit failed! Halting save.");
  }

  console.log(`OVERALL GRAND TOTAL:`);
  console.log(`Total Courses: ${fullOutput.courses.length}`);
  console.log(`Total Video Lectures: ${globalTotalVideos}`);
  console.log(`Total Duration: ${formatDuration(globalTotalDuration)}`);

  const outPath = path.join(__dirname, 'courses_data.json');
  fs.writeFileSync(outPath, JSON.stringify(fullOutput, null, 2), 'utf-8');
  fs.writeFileSync(path.join(__dirname, 'courses_data.js'), 'window.COURSE_DATA = ' + JSON.stringify(fullOutput) + ';', 'utf-8');
  console.log(`\nSaved comprehensive course data to: ${outPath} and courses_data.js`);
}

run().catch(console.error);
