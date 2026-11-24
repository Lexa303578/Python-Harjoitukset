
const API_KEY = "";

const GEOCODING_URL = "https://api.digitransit.fi/geocoding/v1/search";
const ROUTING_URL = "https://api.digitransit.fi/routing/v2/hsl/gtfs/v1";

const SCHOOL_ADDRESS = "Karaportti 2, Espoo, Finland";

const map = L.map("map").setView([60.2, 24.8], 11);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

let routeLayer = L.layerGroup().addTo(map);

async function getCoordinates(address) {

    const response = await fetch(
        `${GEOCODING_URL}?text=${encodeURIComponent(address)}`,
        {
            headers: {
                "digitransit-subscription-key": API_KEY
            }
        }
    );

    if (!response.ok) {
        throw new Error("Address search failed: " + response.status);
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
        throw new Error("Address not found: " + address);
    }

    const coordinates = data.features[0].geometry.coordinates;

    return {
        lon: coordinates[0],
        lat: coordinates[1]
    };
}

function decodePolyline(encoded) {

    let points = [];
    let index = 0;
    let lat = 0;
    let lon = 0;

    while (index < encoded.length) {

        let result = 0;
        let shift = 0;
        let byte;

        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);

        const deltaLat = (result & 1)
            ? ~(result >> 1)
            : (result >> 1);

        lat += deltaLat;

        result = 0;
        shift = 0;

        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);

        const deltaLon = (result & 1)
            ? ~(result >> 1)
            : (result >> 1);

        lon += deltaLon;

        points.push([lat / 1e5, lon / 1e5]);
    }

    return points;
}

const form = document.getElementById("routeForm");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const address = document.getElementById("address").value;
    const info = document.getElementById("info");

    info.textContent = "Searching for route...";

    routeLayer.clearLayers();

    try {

        const origin = await getCoordinates(address);
        const destination = await getCoordinates(SCHOOL_ADDRESS);

        const query = `
        {
            planConnection(
                origin: {
                    location: {
                        coordinate: {
                            latitude: ${origin.lat},
                            longitude: ${origin.lon}
                        }
                    }
                    label: "Starting address"
                }
                destination: {
                    location: {
                        coordinate: {
                            latitude: ${destination.lat},
                            longitude: ${destination.lon}
                        }
                    }
                    label: "Karaportti 2, Espoo"
                }
                first: 1
            ) {
                edges {
                    node {
                        start
                        end
                        legs {
                            mode
                            legGeometry {
                                points
                            }
                        }
                    }
                }
            }
        }`;

        const response = await fetch(ROUTING_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "digitransit-subscription-key": API_KEY
            },

            body: JSON.stringify({
                query: query
            })
        });

        if (!response.ok) {
            throw new Error("Routing request failed: " + response.status);
        }

        const result = await response.json();

        if (result.errors) {
            throw new Error(result.errors[0].message);
        }

        const itineraries = result.data.planConnection.edges;

        if (itineraries.length === 0) {
            info.textContent = "No route found.";
            return;
        }

        const route = itineraries[0].node;

        const startTime = new Date(route.start).toLocaleTimeString(
            "fi-FI",
            { hour: "2-digit", minute: "2-digit" }
        );

        const endTime = new Date(route.end).toLocaleTimeString(
            "fi-FI",
            { hour: "2-digit", minute: "2-digit" }
        );

        info.innerHTML = `
            <strong>From:</strong> ${address}<br>
            <strong>To:</strong> ${SCHOOL_ADDRESS}<br>
            <strong>Departure:</strong> ${startTime}<br>
            <strong>Arrival:</strong> ${endTime}
        `;

        L.marker([origin.lat, origin.lon])
            .addTo(routeLayer)
            .bindPopup("Starting address");

        L.marker([destination.lat, destination.lon])
            .addTo(routeLayer)
            .bindPopup("Karaportti 2, Espoo");

        route.legs.forEach(leg => {

            if (leg.legGeometry && leg.legGeometry.points) {

                const coordinates = decodePolyline(
                    leg.legGeometry.points
                );

                L.polyline(coordinates, {
                    color: "blue",
                    weight: 5
                }).addTo(routeLayer);
            }

        });

        const bounds = routeLayer.getBounds();

        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [30, 30] });
        }

    } catch (error) {

        console.error(error);
        info.textContent = "Error: " + error.message;

    }

});
