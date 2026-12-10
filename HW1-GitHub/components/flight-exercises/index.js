import {removeValues, sortFlightWords} from "../../modules/flightAlgorithms.js";

export class FlightExercises {
    render(airlineDetails, airlineFlights) {
        airlineDetails.insertAdjacentHTML("beforeend", `
            <section class="airline-details mt-4" aria-labelledby="flight-exercises-heading">
                <h2 id="flight-exercises-heading" class="h4">Домашнее задание</h2>
                <form class="card card-body mb-3" id="flight-exclusions">
                    <h3 class="h5">2.13 Исключение рейсов</h3>
                    <fieldset class="mb-3">
                        <legend class="fs-6">Отметьте номера рейсов, которые нужно исключить</legend>
                    </fieldset>
                    <button class="btn btn-primary align-self-start" type="submit">Исключить отмеченные рейсы</button>
                    <output class="mt-3" aria-live="polite"></output>
                </form>
                <form class="card card-body" id="flight-word-order">
                    <h3 class="h5">3.4 Сортировка букв и слов</h3>
                    <label for="flight-cities" class="form-label">Названия городов</label>
                    <input id="flight-cities" class="form-control mb-3" type="text">
                    <button class="btn btn-primary align-self-start" type="submit">Отсортировать</button>
                    <output class="mt-3" aria-live="polite"></output>
                </form>
            </section>
        `);

        const flightExclusions = airlineDetails.querySelector("#flight-exclusions");
        const flightChoices = flightExclusions.querySelector("fieldset");
        const flightNumbers = airlineFlights.map(flight => flight.number);
        for (const flightNumber of new Set(flightNumbers)) {
            const flightLabel = document.createElement("label");
            flightLabel.className = "form-check";
            const flightCheckbox = document.createElement("input");
            flightCheckbox.className = "form-check-input";
            flightCheckbox.name = "excludedFlight";
            flightCheckbox.type = "checkbox";
            flightCheckbox.value = flightNumber;
            flightLabel.append(flightCheckbox, flightNumber);
            flightChoices.append(flightLabel);
        }
        flightExclusions.addEventListener("submit", event => {
            event.preventDefault();
            const exclusions = new FormData(flightExclusions).getAll("excludedFlight");
            const remainingFlights = removeValues(flightNumbers, ...exclusions);
            flightExclusions.querySelector("output").textContent = remainingFlights.length
                ? "Остались рейсы: " + remainingFlights.join(", ")
                : "Рейсов не осталось.";
        });

        const flightWordOrder = airlineDetails.querySelector("#flight-word-order");
        const flightCities = flightWordOrder.querySelector("input");
        flightCities.value = [...new Set(airlineFlights.map(flight => flight.destination))].join(" ");
        flightWordOrder.addEventListener("submit", event => {
            event.preventDefault();
            const sortedCities = sortFlightWords(flightCities.value);
            flightWordOrder.querySelector("output").textContent = sortedCities || "Введите названия городов.";
        });
    }
}
