
const form = document.getElementById("searchForm");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const value = document.getElementById("query").value;

    const results = document.getElementById("results");

    results.innerHTML = "";

    fetch(`https://api.tvmaze.com/search/shows?q=${value}`)

        .then(response => response.json())

        .then(data => {

            console.log(data);

            data.forEach(tvShow => {

                const article = document.createElement("article");

                const name = document.createElement("h2");
                name.textContent = tvShow.show.name;

                const link = document.createElement("a");
                link.href = tvShow.show.url;
                link.target = "_blank";
                link.textContent = "View details";

                const image = document.createElement("img");
                image.src = tvShow.show.image?.medium;
                image.alt = tvShow.show.name;

                const summary = document.createElement("div");
                summary.innerHTML = tvShow.show.summary;

                article.appendChild(name);
                article.appendChild(link);

                if (tvShow.show.image?.medium) {
                    article.appendChild(image);
                }

                article.appendChild(summary);

                results.appendChild(article);

            });

        })

        .catch(error => {
            console.log("Error:", error);
        });

});
