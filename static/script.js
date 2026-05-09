const imageInput = document.getElementById('imageInput');
const uploadZone = document.getElementById('uploadZone');
const previewSection = document.getElementById('previewSection');
const preview = document.getElementById('preview');
const extractBtn = document.getElementById('extractBtn');
const loading = document.getElementById('loading');
const statsGrid = document.getElementById('statsGrid');
const resultsSection = document.getElementById('resultsSection');
const downloadBtn = document.getElementById('downloadBtn');

let currentFeatureData = null;

// Drag and drop
uploadZone.addEventListener('dragover', e => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
});

uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
});

uploadZone.addEventListener('drop', e => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) loadImage(file);
});

imageInput.addEventListener('change', function () {
    if (this.files[0]) loadImage(this.files[0]);
});

function loadImage(file) {
    const reader = new FileReader();
    reader.onload = function (e) {
        preview.src = e.target.result;
        document.getElementById('fileName').textContent = file.name;

        uploadZone.style.display = 'none';
        previewSection.style.display = 'block';
        extractBtn.style.display = 'block';
        statsGrid.style.display = 'none';
        resultsSection.style.display = 'none';
        downloadBtn.style.display = 'none';
    };
    reader.readAsDataURL(file);
}

async function extractFeatures() {
    const file = imageInput.files[0];
    if (!file) return;

    loading.style.display = 'block';
    extractBtn.style.display = 'none';
    statsGrid.style.display = 'none';
    resultsSection.style.display = 'none';
    downloadBtn.style.display = 'none';

    const formData = new FormData();
    formData.append('image', file);

    try {
        const response = await fetch('/extract', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        loading.style.display = 'none';

        if (data.error) {
            alert('Error: ' + data.error);
            extractBtn.style.display = 'block';
            return;
        }

        currentFeatureData = data;
        showResults(data);

    } catch (err) {
        loading.style.display = 'none';
        extractBtn.style.display = 'block';
        alert('Got some mistake, Try Again');
    }
}

function showResults(data) {
    // Stats update
    document.getElementById('statDimensions').textContent = data.total_dimensions;
    document.getElementById('statTopValue').textContent = (data.top_value * 100).toFixed(1) + '%';
    document.getElementById('statModel').textContent = 'ViT-Base';

    statsGrid.style.display = 'grid';

    // Feature list
    const list = document.getElementById('featureList');
    list.innerHTML = '';

    data.features.forEach((feat, i) => {
        const div = document.createElement('div');
        div.className = 'feat-item' + (i === 0 ? ' top' : '');
        div.innerHTML = `
            <div class="feat-row">
                <span class="feat-label">${feat.dimension}</span>
                <span class="feat-value">${feat.percentage}%</span>
            </div>
            <div class="bar-track">
                <div class="bar-fill" data-width="${feat.percentage}"></div>
            </div>
        `;
        list.appendChild(div);
    });

    resultsSection.style.display = 'block';

    // Animate bars
    setTimeout(() => {
        document.querySelectorAll('.bar-fill').forEach(bar => {
            const maxWidth = 100;
            const width = Math.min(parseFloat(bar.dataset.width) * 1.5, maxWidth);
            bar.style.width = width + '%';
        });
    }, 100);

    // Chart render
    if (typeof renderChart === 'function') {
        renderChart(data.features);
    }

    extractBtn.style.display = 'block';
    extractBtn.textContent = 'Dobara Extract Karo';
    downloadBtn.style.display = 'block';
}

function downloadJSON() {
    if (!currentFeatureData) return;

    const blob = new Blob([JSON.stringify(currentFeatureData, null, 2)], {
        type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feature_vector.json';
    a.click();
    URL.revokeObjectURL(url);
}