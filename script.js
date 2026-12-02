
const container = document.getElementById("news-container");
const searchInput = document.getElementById("searchInput");
const paginationContainer = document.createElement("div");

paginationContainer.id = "pagination";
container.insertAdjacentElement("afterend", paginationContainer);


const API_URL = "http://127.0.0.1:5000/api/news";

const newsPerPage = 6;
let currentPage = 1;
let currentCategory = "all";
let searchText = "";
let totalPages = 1;

const categoryImages = {
    Technology: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
    Business: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
    Sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",
    Politics: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800",
    Entertainment: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800",
    Health: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800"
};


const categoryMapping = {
    all: "",
    india: "Politics",
    business: "Business",
    technology: "Technology",
    sports: "Sports",
    entertainment: "Entertainment"
};

async function getNews(category = currentCategory, page = 1) {
    currentCategory = category;
    currentPage = page;

    document.querySelectorAll("#categories button").forEach(button => {
        button.classList.toggle(
            "active",
            button.getAttribute("onclick")?.includes(`'${category}'`)
        );
    });

    container.innerHTML = "<p>Loading news...</p>";
    paginationContainer.innerHTML = "";

    const params = new URLSearchParams({
        page: currentPage,
        limit: newsPerPage
    });

    if (searchText) {
        params.append("search", searchText);
    }

    const selectedCategory = categoryMapping[currentCategory];

    if (selectedCategory) {
        params.append("category", selectedCategory);
    }

    try {
        const response = await fetch(`${API_URL}?${params}`);

        if (!response.ok) {
            throw new Error("Unable to load news");
        }

        const data = await response.json();

        totalPages = data.total_pages;

        displayNews(data.news);
        renderPagination(data.total);

    } catch (error) {
        console.error(error);
        container.innerHTML = `
            <p>Unable to load news. Please check whether the Flask backend is running.</p>
        `;
    }
}

function displayNews(newsList) {
    container.innerHTML = "";

    if (!newsList || newsList.length === 0) {
        container.innerHTML = "<h3>No news found!</h3>";
        return;
    }

    newsList.forEach(news => {
        const card = document.createElement("div");
        card.className = "news-card";

        const image = news.image || categoryImages[news.category] ||
            "https://picsum.photos/800/450";

        const img = document.createElement("img");
        img.src = image;
        img.alt = "News photo";
        img.onerror = function () {
            this.onerror = null;
            this.src = "https://picsum.photos/800/450";
        };

        const heading = document.createElement("h3");
        heading.textContent = news.title;

        const description = document.createElement("p");
        description.textContent = news.description || "No description available";

        const category = document.createElement("p");
        category.textContent = "Category: " + news.category;

        const author = document.createElement("p");
        author.textContent = "Author: " + (news.author || "Daily News Desk");

        const detailButton = document.createElement("button");
        detailButton.className = "detail-btn";
        detailButton.textContent = "View Details";

        detailButton.addEventListener("click", function () {
            localStorage.setItem("selectedNews", JSON.stringify({
                id: news.id,
                title: news.title,
                description: news.description,
                category: news.category,
                author: news.author,
                urlToImage: image,
                url: ""
            }));

            window.location.href = "detail.html";
        });

        card.appendChild(img);
        card.appendChild(heading);
        card.appendChild(description);
        card.appendChild(category);
        card.appendChild(author);
        card.appendChild(detailButton);

        container.appendChild(card);
    });
}

function renderPagination(totalNews) {
    paginationContainer.innerHTML = "";

    if (totalPages <= 1) {
        return;
    }

    const previousButton = document.createElement("button");
    previousButton.textContent = "Previous";
    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", function () {
        getNews(currentCategory, currentPage - 1);
    });

    paginationContainer.appendChild(previousButton);

    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    for (let page = startPage; page <= endPage; page++) {
        const button = document.createElement("button");
        button.textContent = page;

        if (page === currentPage) {
            button.classList.add("active");
        }

        button.addEventListener("click", function () {
            getNews(currentCategory, page);
        });

        paginationContainer.appendChild(button);
    }

    const nextButton = document.createElement("button");
    nextButton.textContent = "Next";
    nextButton.disabled = currentPage === totalPages;

    nextButton.addEventListener("click", function () {
        getNews(currentCategory, currentPage + 1);
    });

    paginationContainer.appendChild(nextButton);

    const info = document.createElement("p");
    info.textContent = `Page ${currentPage} of ${totalPages} | Total News: ${totalNews}`;
    paginationContainer.appendChild(info);
}


let searchTimer;

searchInput.addEventListener("input", function () {
    searchText = searchInput.value.trim();
    clearTimeout(searchTimer);

    searchTimer = setTimeout(function () {
        getNews(currentCategory, 1);
    }, 400);
});

// Load all news when website opens
getNews("all", 1);
