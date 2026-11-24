
const form = document.getElementById("searchForm");

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const query = document.getElementById("query").value;

    fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
            console.log("TV Series Information:");

            data.forEach(item => {
                console.log("Name:", item.show.name);
                console.log("Language:", item.show.language);
                console.log("Genres:", item.show.genres);
                console.log("Premiered:", item.show.premiered);
                console.log("Rating:", item.show.rating.average);
                console.log("Summary:", item.show.summary);
                console.log("-------------------------");
            });
        })
        .catch(error => {
            console.error("Error fetching TV series:", error);
        });
});
