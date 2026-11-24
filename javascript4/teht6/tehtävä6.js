
const form = document.getElementById("searchForm");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const value = document.getElementById("query").value;

    const results = document.getElementById("results");

    results.innerHTML = "";

    fetch(`https://api.chucknorris.io/jokes/search?query=${encodeURIComponent(value)}`)

        .then(response => response.json())

        .then(data => {

            console.log(data);

            data.result.forEach(joke => {

                const article = document.createElement("article");

                const p = document.createElement("p");
                p.textContent = joke.value;

                article.appendChild(p);

                results.appendChild(article);

            });

        })

        .catch(error => {
            console.log("Error:", error);
        });

});
