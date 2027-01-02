export async function getExchangeRate(req, res) {
  try {
    const url = 'https://open.er-api.com/v6/latest/USD';
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) {
      throw new Error(`Exchange API responded with status ${response.status}`);
    }

    const data = await response.json();
    const rate = data.rates?.KZT;

    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error('Invalid KZT rate in response');
    }

    res.json({ base: 'USD', currency: 'KZT', rate });
  } catch (error) {
    console.error('Exchange rate error:', error.message);
    res.status(502).json({
      message: 'Exchange rate service unavailable.'
    });
  }
}
