export function removeValues(flightValues, ...excludedValues) {
    const excludedFlights = new Set(excludedValues);
    const remainingFlights = [];
    const flightIterator = flightValues.values();
    let flight = flightIterator.next();

    while (!flight.done) {
        if (!excludedFlights.has(flight.value)) remainingFlights.push(flight.value);
        flight = flightIterator.next();
    }

    return remainingFlights;
}

const destinationCollator = new Intl.Collator("ru", {sensitivity: "variant"});

export function sortFlightWords(destinationLine) {
    const destinationWords = destinationLine.normalize("NFC").match(/\p{L}+/gu) ?? [];
    const sortedDestinations = destinationWords.map(destinationWord =>
        [...destinationWord.toLocaleLowerCase("ru")].sort(destinationCollator.compare).join("")
    );
    sortedDestinations.sort(destinationCollator.compare);
    return sortedDestinations.map(destinationWord =>
        destinationWord[0].toLocaleUpperCase("ru") + destinationWord.slice(1)
    ).join(" ");
}
