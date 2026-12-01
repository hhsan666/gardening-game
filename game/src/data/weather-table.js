// Weather kinds and how likely each is in each season. evap: mm the topsoil loses in a day;
// rain: mm it gains; temp: the day's warmth in °C on top of the season's; frost: a hard frost
// the night before; wind: tall crops can lodge.
export const WEATHER = {
  sun: { id: 'sun', name: 'Sunny', evap: 4.0, rain: 0, temp: 4 },
  cloud: { id: 'cloud', name: 'Cloudy', evap: 1.6, rain: 0, temp: 0 },
  rain: { id: 'rain', name: 'Rain', evap: 0.4, rain: 9, temp: -2 },
  storm: { id: 'storm', name: 'Storm', evap: 0.2, rain: 22, temp: -3, wind: true },
  heat: { id: 'heat', name: 'Heatwave', evap: 6.5, rain: 0, temp: 9 },
  frost: { id: 'frost', name: 'Frost', evap: 1.0, rain: 0, temp: -9, frost: true },
  snow: { id: 'snow', name: 'Snow', evap: 0.2, rain: 3, temp: -8, frost: true, blanket: true },
};

/** [kind, chance] for each season; each row sums to 1. */
export const WEATHER_ODDS = [
  [['sun', 0.34], ['cloud', 0.28], ['rain', 0.28], ['storm', 0.04], ['frost', 0.06]],
  [['sun', 0.45], ['heat', 0.18], ['cloud', 0.14], ['rain', 0.15], ['storm', 0.08]],
  [['sun', 0.24], ['cloud', 0.3], ['rain', 0.28], ['storm', 0.1], ['frost', 0.08]],
  [['cloud', 0.34], ['rain', 0.18], ['frost', 0.3], ['snow', 0.18]],
];
