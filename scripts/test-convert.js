import { convertToModelMessages } from 'ai';
async function run() {
  try {
    const res = await convertToModelMessages([
      { id: "1", role: "user", content: "hello" }
    ]);
    console.log("Success:", res);
  } catch (e) {
    console.log("Error:", e);
  }
}
run();
