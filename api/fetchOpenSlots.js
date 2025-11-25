//fetching the list of interviews at a location in a given date period


export const fetchOpenSlots = ({ locationId, startDate, endDate }) => {
    return new Promise((resolve, reject) => {
        fetch(`https://ttp.cbp.dhs.gov/schedulerapi/locations/${locationId}/slots?startTimestamp=${startDate}T00:00:00&endTimestamp=${endDate}T00:00:00`)
            .then(response => response.json())
            .then(data => data.filter(slot => slot.active > 0))
            .then(data => resolve(data))
            .catch(error => reject(error))
    })
}