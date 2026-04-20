const API_URL = 'http://localhost:5000/api';

export const logEnergyData = async (data) => {
  try {
    await fetch(`${API_URL}/energy-log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (error) {
    console.warn('Failed to log energy data to backend:', error);
  }
};

export const fetchPrediction = async (hour) => {
  try {
    const res = await fetch(`${API_URL}/prediction/${hour}`);
    if (res.ok) {
      const data = await res.json();
      return data.predictedTraffic;
    }
  } catch (error) {
    console.warn('Failed to fetch prediction from backend:', error);
  }
  return null;
};
