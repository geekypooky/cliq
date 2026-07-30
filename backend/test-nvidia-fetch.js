const apiKey = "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";

async function testFetch() {
  console.log("Fetching Nvidia API directly...");
  try {
    const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "meta/llama-3.3-70b-instruct",
        messages: [{ role: "user", content: "hello" }],
        max_tokens: 100
      })
    });
    const text = await response.text();
    console.log("Status:", response.status);
    console.log("Response:", text);
  } catch (error) {
    console.error("Fetch error:", error);
  }
}

testFetch();
