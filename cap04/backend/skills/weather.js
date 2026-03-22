// Capítulo 4 — Skill: consulta meteorológica (Open-Meteo, gratuita)
async function obtenerCoordenadas(ciudad) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es`;
  const res  = await fetch(url);
  const data = await res.json();
  if (!data.results?.length) throw new Error(`Ciudad no encontrada: ${ciudad}`);
  const { latitude, longitude, name, country } = data.results[0];
  return { latitude, longitude, name, country };
}

function interpretarCodigoClima(code) {
  const codigos = {
    0: 'Cielo despejado', 1: 'Mayormente despejado', 2: 'Parcialmente nublado', 3: 'Nublado',
    61: 'Lluvia ligera', 63: 'Lluvia moderada', 65: 'Lluvia intensa',
    80: 'Chubascos', 95: 'Tormenta eléctrica'
  };
  return codigos[code] || 'Condición desconocida';
}

async function getWeather({ ciudad, unidades = 'celsius' }) {
  try {
    const { latitude, longitude, name, country } = await obtenerCoordenadas(ciudad);
    const url  = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    const res  = await fetch(url);
    const data = await res.json();
    const cur  = data.current;

    let temp = cur.temperature_2m;
    if (unidades === 'fahrenheit') temp = (temp * 9 / 5) + 32;

    return {
      success:    true,
      ciudad:     `${name}, ${country}`,
      temperatura: Math.round(temp),
      unidades:   unidades === 'celsius' ? '°C' : '°F',
      condicion:  interpretarCodigoClima(cur.weather_code),
      humedad:    cur.relative_humidity_2m,
      viento_kmh: Math.round(cur.wind_speed_10m)
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

module.exports = { getWeather };
