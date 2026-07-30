import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: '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',
  baseURL: 'https://integrate.api.nvidia.com/v1',
});

async function testNvidia() {
  console.log("Calling Nvidia...");
  try {
    const completion = await openai.chat.completions.create({
      model: "meta/llama-3.3-70b-instruct",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "Say hello!" }
      ],
      temperature: 0.2,
      top_p: 0.7,
      max_tokens: 1024,
      stream: false
    });
    console.log("Response:", completion.choices[0]?.message?.content);
  } catch (err) {
    console.error("Error:", err);
  }
}

testNvidia();
