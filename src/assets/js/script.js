/**
 * KGE Technologies Portal Interactive Scripts
 */

document.addEventListener('DOMContentLoaded', () => {
    initForm();
    initPreviewTable();
});

// --- Form Submission and Modal ---
function initForm() {
    const form = document.getElementById('verification-form');
    const modal = document.getElementById('pdf-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const submitBtn = form.querySelector('.submit-btn');
    const btnSpan = submitBtn.querySelector('span');

    if (!form || !modal) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Button Loading State (Simulated)
        const originalText = btnSpan.textContent;
        btnSpan.textContent = 'Verifying...';
        submitBtn.style.pointerEvents = 'none';
        submitBtn.style.opacity = '0.8';

        // Simulate network request latency
        setTimeout(() => {
            // Restore Button
            btnSpan.textContent = originalText;
            submitBtn.style.pointerEvents = 'auto';
            submitBtn.style.opacity = '1';

            // Open Modal
            openModal(modal);
            
        }, 800);
    });

    closeModalBtn.addEventListener('click', () => {
        closeModal(modal);
    });

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal);
        }
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal(modal);
        }
    });
}

function openModal(modal) {
    modal.setAttribute('aria-hidden', 'false');
    modal.style.display = 'flex';
    
    // Force reflow
    void modal.offsetWidth;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    
    // Wait for transition to finish before hiding
    setTimeout(() => {
        if (!modal.classList.contains('active')) {
            modal.style.display = 'none';
        }
    }, 300);
}

// --- Live Preview Table ---
function initPreviewTable() {
    // Map: inputId -> previewCellId
    const fields = [
        { inputId: 'fullName',        previewId: 'preview-fullName',        type: 'text' },
        { inputId: 'joiningDate',     previewId: 'preview-joiningDate',     type: 'date' },
        { inputId: 'leavingDate',     previewId: 'preview-leavingDate',     type: 'date' },
        { inputId: 'lastDesignation', previewId: 'preview-lastDesignation', type: 'text' },
    ];

    fields.forEach(({ inputId, previewId, type }) => {
        const input   = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        if (!input || !preview) return;

        const update = () => {
            const raw = input.value.trim();
            if (!raw) {
                preview.textContent = '—';
                preview.classList.remove('filled');
            } else {
                preview.textContent = type === 'date' ? formatDate(raw) : raw;
                preview.classList.add('filled');
            }
        };

        // Update on every keystroke / picker selection
        input.addEventListener('input',  update);
        input.addEventListener('change', update);
    });
}

// Format ISO date string (YYYY-MM-DD) → "11 Jun 2026"
function formatDate(isoString) {
    if (!isoString) return '—';
    const [year, month, day] = isoString.split('-');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${parseInt(day, 10)} ${months[parseInt(month, 10) - 1]} ${year}`;
}
