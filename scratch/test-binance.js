async function run() {
  const symbols = ["BTCUSDT","ETHUSDT","SOLUSDT","ADAUSDT","XRPUSDT","DOTUSDT"];
  // Try binance.us
  try {
    const res = await fetch(`https://api.binance.us/api/v3/ticker/24hr?symbols=${JSON.stringify(symbols)}`);
    const data = await res.json();
    if (data && !data.code) {
      console.log("Success from Binance US:", data);
      return;
    } else {
      console.warn("Binance US error or restriction:", data);
    }
  } catch (err) {
    console.error("Binance US failed:", err.message);
  }

  // Try CoinGecko
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,cardano,ripple,polkadot&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true');
    const data = await res.json();
    console.log("Success from CoinGecko:", data);
  } catch (err) {
    console.error("CoinGecko failed:", err.message);
  }
}
run();
