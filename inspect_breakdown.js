const headers = {
  "authorization": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpZCI6IjQ0NjEiLCJ0aW1lc3RhbXAiOjE3OTIxMzE5MzcsIml2X3ZlciI6OCwic2Vzc2lvbiI6ImV5SjBlWEFpT2lKS1YxUWlMQ0poYkdjaU9pSklVekkxTmlKOS5leUpwWkNJNklqUTBOakVpTENKbGJXRnBiQ0k2SW1GdVlXNWthVzVwTVRobmFYUkFaMjFoYVd3dVkyOXRJaXdpYm1GdFpTSTZJazVoYm1ScGJta2dRV2RoY25kaGJDSXNJblJsYm1GdWRGUjVjR1VpT2lKMWMyVnlJaXdpZEdWdVlXNTBUbUZ0WlNJNkltZGhkR1ZqYzJWaGJXbDBhMmgxY21GdVlWOWtZaUlzSW5SbGJtRnVkRWxrSWpvaUlpd2laR2x6Y0c5ellXSnNaU0k2Wm1Gc2MyVjkuOGlJaGhUUmRPT3JPTXBqeUVpeEZ6cE1POFhpZERNS0tSbm9TYlozTGFkTSJ9.4ienP5t-hm8V33WI4DKW8_dBteEkEimUJL1Nv1lK5-I",
  "auth-key": "appxapi",
  "client-service": "Appx",
  "source": "website",
  "user-id": "4461",
  "User-Agent": "Mozilla/5.0"
};

const courses = [
  { id: "5", name: "Discrete Maths (DM) for GATE 2027" },
  { id: "45", name: "C, DS & ALGO for GATE 2028 (Pack of 3)" },
  { id: "35", name: "Theory of Computation (TOC) for GATE 2028" },
  { id: "74", name: "Aptitude for GATE 2028" }
];

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchAll(courseId, parentId) {
  let all = [];
  let start = 0;
  while (true) {
    const url = "https://gatecseamitkhuranaapi.classx.co.in/get/folder_contentsv3?course_id=" + courseId + "&parent_id=" + parentId + "&start=" + start;
    const res = await fetch(url, { headers });
    const json = await res.json();
    const items = json.data || [];
    if (items.length === 0) break;
    all.push(...items);
    if (items.length < 20) break;
    start += items.length;
    await sleep(40);
  }
  return all;
}

async function inspectCourseFolders(courseId, parentId) {
  const items = await fetchAll(courseId, parentId);
  for (const item of items) {
    if (item.material_type === 'FOLDER') {
      const subItems = await fetchAll(courseId, item.id);
      const vids = subItems.filter(i => i.material_type === 'VIDEO');
      const files = subItems.filter(i => i.material_type !== 'VIDEO' && i.material_type !== 'FOLDER');
      console.log(`  Folder: "${item.Title}" -> Videos: ${vids.length}, Files: ${files.length}`);
    } else if (item.material_type === 'VIDEO') {
      // direct video in root
    }
  }
}

async function run() {
  for (const c of courses) {
    console.log(`=== ${c.name} ===`);
    // root is Home (first folder)
    const roots = await fetchAll(c.id, "-1");
    for (const r of roots) {
      if (r.material_type === 'FOLDER') {
        await inspectCourseFolders(c.id, r.id);
      }
    }
  }
}
run();
