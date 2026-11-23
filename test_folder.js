const headers = {
  "authorization": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpZCI6IjQ0NjEiLCJ0aW1lc3RhbXAiOjE3OTIxMzE5MzcsIml2X3ZlciI6OCwic2Vzc2lvbiI6ImV5SjBlWEFpT2lKS1YxUWlMQ0poYkdjaU9pSklVekkxTmlKOS5leUpwWkNJNklqUTBOakVpTENKbGJXRnBiQ0k2SW1GdVlXNWthVzVwTVRobmFYUkFaMjFoYVd3dVkyOXRJaXdpYm1GdFpTSTZJazVoYm1ScGJta2dRV2RoY25kaGJDSXNJblJsYm1GdWRGUjVjR1VpT2lKMWMyVnlJaXdpZEdWdVlXNTBUbUZ0WlNJNkltZGhkR1ZqYzJWaGJXbDBhMmgxY21GdVlWOWtZaUlzSW5SbGJtRnVkRWxrSWpvaUlpd2laR2x6Y0c5ellXSnNaU0k2Wm1Gc2MyVjkuOGlJaGhUUmRPT3JPTXBqeUVpeEZ6cE1POFhpZERNS0tSbm9TYlozTGFkTSJ9.4ienP5t-hm8V33WI4DKW8_dBteEkEimUJL1Nv1lK5-I",
  "auth-key": "appxapi",
  "client-service": "Appx",
  "source": "website",
  "user-id": "4461",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36",
  "referer": "https://courses.amitkhuranacse.in/"
};

async function testFolder() {
  const url = "https://gatecseamitkhuranaapi.classx.co.in/get/folder_contentsv3?course_id=5&parent_id=230&start=0";
  const res = await fetch(url, { headers });
  const data = await res.json();
  console.log("Keys:", Object.keys(data));
  console.log("Item count:", data.data?.length);
  if (data.data && data.data.length > 0) {
    console.log("First item:", {
      id: data.data[0].id,
      title: data.data[0].Title,
      material_type: data.data[0].material_type,
      duration: data.data[0].duration,
      duration_in_secs: data.data[0].duration_in_secs
    });
  }
}

testFolder();
