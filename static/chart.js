let featureChart = null;

function renderChart(features) {
    const canvas = document.getElementById('featureChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (featureChart) {
        featureChart.destroy();
    }

    const labels = features.map(f => f.dimension);
    const values = features.map(f => f.percentage);

    const colors = [
        'rgba(77,255,195,0.8)',
        'rgba(124,109,250,0.8)',
        'rgba(250,109,154,0.8)',
        'rgba(250,199,117,0.8)',
        'rgba(93,202,165,0.8)',
    ];

    featureChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Confidence %',
                data: values,
                backgroundColor: colors,
                borderColor: colors.map(c => c.replace('0.8', '1')),
                borderWidth: 1,
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => `${ctx.parsed.y.toFixed(2)}%`
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#7a7a99',
                        font: { size: 10 },
                        maxRotation: 30
                    },
                    grid: { color: 'rgba(255,255,255,0.04)' }
                },
                y: {
                    ticks: {
                        color: '#7a7a99',
                        font: { size: 11 },
                        callback: val => val + '%'
                    },
                    grid: { color: 'rgba(255,255,255,0.04)' }
                }
            }
        }
    });
}