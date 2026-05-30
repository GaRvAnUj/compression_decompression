// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
let isDark = false;

themeToggle.addEventListener('click', () => {
    isDark = !isDark;
    document.body.classList.toggle('dark-theme');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
});

// File Upload Drag & Drop
const dropAreas = document.querySelectorAll('.file-drop-area');

dropAreas.forEach(area => {
    const input = area.querySelector('.file-input');
    const label = area.querySelector('.file-label');
    const uploadText = area.querySelector('.upload-text');
    const fileHint = area.querySelector('.file-hint');

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        area.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop area on drag over
    ['dragenter', 'dragover'].forEach(eventName => {
        area.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        area.addEventListener(eventName, unhighlight, false);
    });

    // Handle dropped files
    area.addEventListener('drop', handleDrop, false);

    // Handle file selection
    input.addEventListener('change', handleFiles, false);

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    function highlight() {
        area.classList.add('dragover');
    }

    function unhighlight() {
        area.classList.remove('dragover');
    }

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        input.files = files;
        handleFiles({ target: { files: files } });
    }

    function handleFiles(e) {
        const files = e.target.files;
        if (files.length > 0) {
            const fileName = files[0].name;
            uploadText.textContent = `Selected: ${fileName}`;
            fileHint.textContent = `Size: ${formatFileSize(files[0].size)}`;
            
            // Show success animation
            area.style.borderColor = '#2ecc71';
            area.style.backgroundColor = 'rgba(46, 204, 113, 0.05)';
            
            // Auto submit form after file selection (optional)
            // area.closest('form').submit();
        }
    }
});

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Live Demo Huffman Simulation
const demoText = document.getElementById('demoText');
const originalSize = document.getElementById('originalSize');
const compressedSize = document.getElementById('compressedSize');
const compressionRatio = document.getElementById('compressionRatio');
const binaryOutput = document.getElementById('binaryOutput');

// Simple Huffman simulation for demo
function simulateHuffman(text) {
    if (!text) {
        return {
            original: 0,
            compressed: 0,
            ratio: 0,
            binary: 'Enter some text to see binary output...'
        };
    }

    // Character frequency
    const freq = {};
    for (let char of text) {
        freq[char] = (freq[char] || 0) + 1;
    }

    // Original size (8 bits per char)
    const originalBits = text.length * 8;
    
    // Simulated compression (Huffman typically achieves 40-60% compression)
    // This is just for demonstration
    const compressedBits = Math.round(originalBits * 0.6);
    const ratio = ((originalBits - compressedBits) / originalBits * 100).toFixed(1);

    // Generate dummy binary representation
    let binary = '';
    for (let i = 0; i < Math.min(text.length, 20); i++) {
        binary += text.charCodeAt(i).toString(2).padStart(8, '0') + ' ';
    }
    if (text.length > 20) binary += '...';

    return {
        original: originalBits,
        compressed: compressedBits,
        ratio: ratio,
        binary: binary || 'Binary representation will appear here...'
    };
}

// Update demo on input
demoText.addEventListener('input', () => {
    const result = simulateHuffman(demoText.value);
    
    originalSize.textContent = `${result.original} bits`;
    compressedSize.textContent = `${result.compressed} bits`;
    compressionRatio.textContent = `${result.ratio}%`;
    binaryOutput.textContent = result.binary;
});

// Initialize with default text
demoText.dispatchEvent(new Event('input'));

// Form submission handling with loading state
const forms = document.querySelectorAll('form');
forms.forEach(form => {
    form.addEventListener('submit', (e) => {
        const btn = form.querySelector('button[type="submit"]');
        if (btn) {
            btn.classList.add('loading');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span class="btn-icon">⏳</span><span class="btn-text">Processing...</span>';
            
            // Remove loading state after form submission (will be interrupted by page reload)
            // This is just for the animation to show
            setTimeout(() => {
                btn.classList.remove('loading');
                btn.innerHTML = originalText;
            }, 2000);
        }
    });
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add intersection observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe cards for animation
document.querySelectorAll('.card, .feature-card, .step').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Tooltip for buttons
const buttons = document.querySelectorAll('.action-btn');
buttons.forEach(btn => {
    btn.setAttribute('data-tooltip', 'Click to process file');
});

// Add keyboard shortcuts (optional)
document.addEventListener('keydown', (e) => {
    // Ctrl+C for compress
    if (e.ctrlKey && e.key === 'c') {
        e.preventDefault();
        document.querySelector('.compress-btn')?.click();
    }
    // Ctrl+D for decompress
    if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        document.querySelector('.decompress-btn')?.click();
    }
});

// Show success message after file upload (demo only)
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
        const message = document.createElement('div');
        message.className = 'message success';
        message.textContent = '✅ File processed successfully!';
        document.querySelector('.container').prepend(message);
        
        setTimeout(() => {
            message.remove();
        }, 5000);
    }
});

// Parallax effect for background
document.addEventListener('mousemove', (e) => {
    const spheres = document.querySelectorAll('.gradient-sphere, .gradient-sphere-2');
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    
    spheres.forEach((sphere, index) => {
        const speed = index === 0 ? 20 : 40;
        const moveX = (x - 0.5) * speed;
        const moveY = (y - 0.5) * speed;
        sphere.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });
});