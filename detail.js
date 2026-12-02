
const detailContainer = document.getElementById("news-detail");

const selectedNews = JSON.parse(localStorage.getItem("selectedNews"));

if (!selectedNews) {
    detailContainer.innerHTML = "<h2>News not found!</h2>";
} else {
    detailContainer.innerHTML = "";

    
    if (selectedNews.urlToImage) {
        const image = document.createElement("img");
        image.src = selectedNews.urlToImage;
        image.alt = "News image";
        image.className = "detail-image";
        detailContainer.appendChild(image);
    }

    
    const title = document.createElement("h1");
    title.textContent = selectedNews.title || "No title available";
    detailContainer.appendChild(title);

   
    const meta = document.createElement("p");
    meta.className = "detail-meta";

    const sourceName = selectedNews.source?.name || "Unknown Source";
    const publishedDate = selectedNews.publishedAt
        ? new Date(selectedNews.publishedAt).toLocaleString()
        : "Date unavailable";

    meta.textContent = `${sourceName} | ${publishedDate}`;
    detailContainer.appendChild(meta);

    
    const description = document.createElement("p");
    description.className = "detail-description";
    description.textContent = selectedNews.description || "No description available.";
    detailContainer.appendChild(description);

    
    const content = document.createElement("p");
    content.className = "detail-content";
    content.textContent = selectedNews.content
        ? selectedNews.content.replace(/\[\+\d+ chars\]/, "")
        : "Full content is not available. Read the complete article on the original website.";
    detailContainer.appendChild(content);

    
    if (selectedNews.url) {
        const originalLink = document.createElement("a");
        originalLink.href = selectedNews.url;
        originalLink.target = "_blank";
        originalLink.rel = "noopener noreferrer";
        originalLink.textContent = "Read Full Article";
        originalLink.className = "original-link";
        detailContainer.appendChild(originalLink);
    }
}
