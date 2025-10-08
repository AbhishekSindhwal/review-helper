document.getElementById("summarizeBtn").addEventListener("click", async () => {
  console.log("Summarize button clicked!");

  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tab = tabs[0];

    console.log("Executing script in tab:", tab.url);

    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        func: () => {
          const title = document.getElementById("productTitle")?.innerText || "Unknown Product";
          const price = document.querySelector(".a-price .a-offscreen")?.innerText || "Unknown Price";
          const reviews = Array.from(document.querySelectorAll(".review-text-content span"))
            .slice(0, 5)
            .map((r) => r.innerText.trim());

          return { title, price, reviews };
        },
      },
      async (results) => {
        if (!results || !results[0]) {
          console.error("No results from content script");
          return;
        }

        const product = results[0].result;
        console.log("Extracted product data:", product);

        try {
          const response = await fetch("http://localhost:5000/summarize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product }),
          });

          console.log("Response status:", response.status);
          const data = await response.json();
          console.log("Data received:", data);

          const summary =
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No summary available.";

          document.getElementById("summary").innerText = summary;
        } catch (err) {
          console.error("Error while calling backend:", err);
          document.getElementById("summary").innerText =
            "Error fetching summary. Check console logs.";
        }
      }
    );
  }); 
});
