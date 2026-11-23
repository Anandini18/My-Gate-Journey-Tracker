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

async function checkRoots() {
  for (const c of courses) {
    const url = `https://gatecseamitkhuranaapi.classx.co.in/get/folder_contentsv3?course_id=${c.id}&parent_id=-1&start=0`;
    const res = await fetch(url, { headers });
    const data = await res.json();
    console.log(`Course: ${c.name} (id: ${c.id}) -> Root items:`, data.data?.map(i => ({ id: i.id, title: i.Title, type: i.material_type })));
  }
}

checkRoots();
