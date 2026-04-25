const API_URL = '/api/rates';

// LAS 12 MONEDAS CONFIGURADAS
const currencies = [
    { code: 'USD', name: 'Dólar Estadounidense', flag: 'us' },
    { code: 'EUR', name: 'Euro Comunidad Europea', flag: 'eu' },
    { code: 'GBP', name: 'Libra Esterlina', flag: 'gb' },
    { code: 'JPY', name: 'Yen Japonés', flag: 'jp' },
    { code: 'CAD', name: 'Dólar Canadiense', flag: 'ca' },
    { code: 'CHF', name: 'Franco Suizo', flag: 'ch' },
    { code: 'MXN', name: 'Peso Mexicano', flag: 'mx' },
    { code: 'BRL', name: 'Real Brasileño', flag: 'br' },
    { code: 'CNY', name: 'Yuan Chino', flag: 'cn' },
    { code: 'AUD', name: 'Dólar Australiano', flag: 'au' },
    { code: 'COP', name: 'Peso Colombiano', flag: 'co' },
    { code: 'CLP', name: 'Peso Chileno', flag: 'cl' }
];

let ratesInDOP = {};
let chart;

async function init() {
    try {
        const res = await fetch(API_URL);
        const json = await res.json();
        
        if (!json.data) throw new Error("Terminal Offline");

        const data = json.data;
        // Tasa base DOP (El API suele devolver valor de 1 USD en DOP)
        const usdToDop = data['DOP'] || 59.20;

        // Calcular tasas de las 12 monedas respecto al DOP
        currencies.forEach(c => {
            if (c.code === 'USD') {
                ratesInDOP['USD'] = usdToDop;
            } else {
                // Formula: (DOP / Valor_Moneda_en_USD)
                ratesInDOP[c.code] = usdToDop / (data[c.code] || 1);
            }
        });

        renderCards();
        populateSelect();
        updateConversion();
        initChart('USD');
    } catch (e) {
        console.error("Critical Error:", e);
        document.getElementById('cardsGrid').innerHTML = `
            <div class="col-span-full text-center p-10 border border-red-500 bg-red-500/10 orbitron">
                <i class="fas fa-exclamation-triangle mb-4 text-4xl"></i><br>
                ERROR_DE_CONEXION: SISTEMA_OPERATIVO_DAÑADO
            </div>`;
    }
}

function renderCards() {
    const grid = document.getElementById('cardsGrid');
    grid.innerHTML = currencies.map(c => `
        <div class="cyber-card p-6 rounded-xl cursor-pointer group" onclick="updateChart('${c.code}')">
            <div class="scanline"></div>
            <div class="flex justify-between items-start mb-4">
                <div class="w-10 h-6 overflow-hidden border border-gray-700">
                    <img src="https://flagcdn.com/w80/${c.flag}.png" class="w-full h-full object-cover">
                </div>
                <span class="orbitron text-[10px] text-cyan-400 group-hover:text-white transition-colors">${c.code}</span>
            </div>
            <p class="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">${c.name}</p>
            <div class="text-2xl font-bold text-white mt-1 orbitron">
                <span class="text-[10px] text-purple-500 mr-1">RD$</span>${ratesInDOP[c.code].toFixed(2)}
            </div>
            <div class="mt-4 h-1 w-full bg-gray-900">
                <div class="h-full bg-cyan-400 shadow-[0_0_10px_#00f2ff]" style="width: ${Math.random() * 100}%"></div>
            </div>
        </div>
    `).join('');
}

function populateSelect() {
    const sel = document.getElementById('fromCurrency');
    sel.innerHTML = currencies.map(c => `<option value="${c.code}">${c.code} - ${c.name}</option>`).join('');
}

function updateConversion() {
    const val = parseFloat(document.getElementById('calcInput').value) || 0;
    const code = document.getElementById('fromCurrency').value;
    const total = val * ratesInDOP[code];
    document.getElementById('resultValue').innerText = total.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
}

function initChart(code) {
    const options = {
        series: [{ 
            name: 'Market Value', 
            data: Array.from({length:10}, () => ratesInDOP[code] + (Math.random() - 0.5)) 
        }],
        chart: { 
            type: 'area', 
            height: 300, 
            toolbar: {show:false}, 
            foreColor: '#00f2ff',
            fontFamily: 'Rajdhani'
        },
        colors: ['#bc13fe'],
        stroke: { curve: 'stepline', width: 2 },
        fill: { 
            type: 'gradient', 
            gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0 } 
        },
        grid: { borderColor: '#111', strokeDashArray: 4 },
        xaxis: { 
            categories: ['00h','02h','04h','06h','08h','10h','12h','14h','16h','18h'],
            axisBorder: { show: false }
        },
        yaxis: { labels: { formatter: (val) => 'RD$ ' + val.toFixed(2) } }
    };
    if(chart) chart.destroy();
    chart = new ApexCharts(document.querySelector("#mainChart"), options);
    chart.render();
}

function updateChart(code) {
    document.getElementById('chartBadge').innerText = `${code} / DOP`;
    // Simulamos movimiento de mercado basado en el precio actual
    const newData = Array.from({length:10}, () => ratesInDOP[code] + (Math.random() - 0.5));
    chart.updateSeries([{ name: 'Market Value', data: newData }]);
}

function toggleModal() {
    document.getElementById('bioModal').classList.toggle('hidden');
}

// Event Listeners
document.getElementById('calcInput').addEventListener('input', updateConversion);
document.getElementById('fromCurrency').addEventListener('change', updateConversion);

// Inicializar
init();