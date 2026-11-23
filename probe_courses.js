const headers = {
  "authorization": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpZCI6IjQ0NjEiLCJ0aW1lc3RhbXAiOjE3OTIxMzE5MzcsIml2X3ZlciI6OCwic2Vzc2lvbiI6ImV5SjBlWEFpT2lKS1YxUWlMQ0poYkdjaU9pSklVekkxTmlKOS5leUpwWkNJNklqUTBOakVpTENKbGJXRnBiQ0k2SW1GdVlXNWthVzVwTVRobmFYUkFaMjFoYVd3dVkyOXRJaXdpYm1GdFpTSTZJazVoYm1ScGJta2dRV2RoY25kaGJDSXNJblJsYm1GdWRGUjVjR1VpT2lKMWMyVnlJaXdpZEdWdVlXNTBUbUZ0WlNJNkltZGhkR1ZqYzJWaGJXbDBhMmgxY21GdVlWOWtZaUlzSW5SbGJtRnVkRWxrSWpvaUlpd2laR2x6Y0c5ellXSnNaU0k2Wm1Gc2MyVjkuOGlJaGhUUmRPT3JPTXBqeUVpeEZ6cE1POFhpZERNS0tSbm9TYlozTGFkTSJ9.4ienP5t-hm8V33WI4DKW8_dBteEkEimUJL1Nv1lK5-I",
  "auth-key": "appxapi",
  "client-service": "Appx",
  "source": "website",
  "user-id": "4461",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36",
  "referer": "https://courses.amitkhuranacse.in/"
};

async function probe() {
  console.log("Probing course IDs 1 to 100 in batches...");
  const found = [];
  const batchSize = 10;
  
  for (let startId = 1; startId <= 100; startId += batchSize) {
    const promises = [];
    for (let id = startId; id < startId + batchSize && id <= 100; id++) {
      const url = `https://gatecseamitkhuranaapi.classx.co.in/get/folder_contentsv3?course_id=${id}&parent_id=-1&start=0`;
      promises.push(
        fetch(url, { headers })
          .then(res => res.ok ? res.json() : null)
          .then(json => {
            if (json && json.data && json.data.length > 0) {
              const titles = json.data.map(i => i.Title).join(' | ');
              console.log(`FOUND COURSE [ID ${id}]: ${json.data.length} root items -> ${titles}`);
              return { id, count: json.data.length, titles };
            }
            return null;
          })
          .catch(() => null)
      );
    }
    const results = await Promise.all(promises);
    for (const r of results) {
      if (r) found.push(r);
    }
  }
  console.log("\n--- FINISHED PROBING ---");
  console.log("Found courses:", JSON.stringify(found, null, 2));
}

probe();
