// DOM Elements
const jobForm = document.getElementById("jobForm");
const jobTableBody = document.getElementById("jobTableBody");
const emptyState = document.getElementById("emptyState");
const statusFilter = document.getElementById("statusFilter");
const sortBy = document.getElementById("sortBy");
const toast = document.getElementById("toast");
const totalApplicationsEl = document.getElementById("totalApplications");
const interviewCountEl = document.getElementById("interviewCount");
const offerCountEl = document.getElementById("offerCount");
const currentYearEl = document.getElementById("currentYear");

// Application state
let editingIndex = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set current year in footer
    currentYearEl.textContent = new Date().getFullYear();
    
    // Set today's date as default for the date input
    document.getElementById('dateApplied').valueAsDate = new Date();
    
    // Load applications and update stats
    loadApplications();
    updateStats();
    
    // Add event listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Form submission
    jobForm.addEventListener("submit", handleFormSubmit);
    
    // Filters
    statusFilter.addEventListener('change', loadApplications);
    sortBy.addEventListener('change', loadApplications);
}

// Load applications from localStorage
function loadApplications() {
    const jobs = getApplications();
    const statusFilterValue = statusFilter.value;
    const sortByValue = sortBy.value;
    
    // Filter applications
    let filteredJobs = jobs;
    if (statusFilterValue !== 'all') {
        filteredJobs = jobs.filter(job => job.status === statusFilterValue);
    }
    
    // Sort applications
    filteredJobs = sortApplications(filteredJobs, sortByValue);
    
    renderApplications(filteredJobs);
}

function getApplications() {
    return JSON.parse(localStorage.getItem("jobs")) || [];
}

function saveApplications(jobs) {
    localStorage.setItem("jobs", JSON.stringify(jobs));
}

function sortApplications(jobs, sortByValue) {
    return jobs.sort((a, b) => {
        switch (sortByValue) {
            case 'newest':
                return new Date(b.dateApplied) - new Date(a.dateApplied);
            case 'oldest':
                return new Date(a.dateApplied) - new Date(b.dateApplied);
            case 'company':
                return a.company.localeCompare(b.company);
            default:
                return 0;
        }
    });
}

function renderApplications(jobs) {
    jobTableBody.innerHTML = "";
    
    if (jobs.length === 0) {
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    jobs.forEach((job, index) => {
        const row = createApplicationRow(job, index);
        jobTableBody.appendChild(row);
    });
}

function createApplicationRow(job, index) {
    const row = document.createElement("tr");
    
    // Format date
    const formattedDate = formatDate(job.dateApplied);
    
    // Determine status class
    const statusClass = getStatusClass(job.status);
    
    row.innerHTML = `
        <td>${job.company}</td>
        <td>${job.position}</td>
        <td>${formattedDate}</td>
        <td><span class="status-badge ${statusClass}">${job.status}</span></td>
        <td>
            <div class="action-buttons">
                <button class="action-btn edit-btn" onclick="editApplication(${index})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="action-btn delete-btn" onclick="deleteApplication(${index})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </td>
    `;
    
    return row;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getStatusClass(status) {
    const statusClasses = {
        'Applied': 'status-applied',
        'Interview Scheduled': 'status-interview',
        'Offer Received': 'status-offer',
        'Rejected': 'status-rejected'
    };
    
    return statusClasses[status] || 'status-applied';
}

// Update statistics
function updateStats() {
    const jobs = getApplications();
    totalApplicationsEl.textContent = jobs.length;
    
    const interviewCount = jobs.filter(job => job.status === 'Interview Scheduled').length;
    const offerCount = jobs.filter(job => job.status === 'Offer Received').length;
    
    interviewCountEl.textContent = interviewCount;
    offerCountEl.textContent = offerCount;
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const company = document.getElementById("company").value.trim();
    const position = document.getElementById("position").value.trim();
    const dateApplied = document.getElementById("dateApplied").value;
    const status = document.getElementById("status").value;

    if (!company || !position || !dateApplied) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    const newJob = { company, position, dateApplied, status };
    const jobs = getApplications();

    if (editingIndex !== null) {
        // Update existing application
        jobs[editingIndex] = newJob;
        showToast('Application updated successfully!');
        editingIndex = null;
    } else {
        // Add new application
        jobs.push(newJob);
        showToast('Application added successfully!');
    }

    saveApplications(jobs);
    resetForm();
    loadApplications();
    updateStats();
}

// Reset form
function resetForm() {
    jobForm.reset();
    document.getElementById('dateApplied').valueAsDate = new Date();
    editingIndex = null;
    
    // Update button text if editing
    const submitButton = jobForm.querySelector('button[type="submit"]');
    submitButton.innerHTML = '<i class="fas fa-plus"></i> Add Application';
}

// Delete application
function deleteApplication(index) {
    if (confirm('Are you sure you want to delete this application?')) {
        const jobs = getApplications();
        jobs.splice(index, 1);
        saveApplications(jobs);
        loadApplications();
        updateStats();
        showToast('Application deleted successfully!', 'error');
        
        // If we're deleting the application being edited, reset the form
        if (editingIndex === index) {
            resetForm();
        }
    }
}

// Edit application
function editApplication(index) {
    const jobs = getApplications();
    const job = jobs[index];
    
    // Populate form with job data
    document.getElementById("company").value = job.company;
    document.getElementById("position").value = job.position;
    document.getElementById("dateApplied").value = job.dateApplied;
    document.getElementById("status").value = job.status;
    
    // Set editing state
    editingIndex = index;
    
    // Update button text
    const submitButton = jobForm.querySelector('button[type="submit"]');
    submitButton.innerHTML = '<i class="fas fa-save"></i> Update Application';
    
    showToast('Application loaded for editing');
    
    // Scroll to form
    document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
}

// Show toast notification
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Export/Import functionality (bonus feature)
function exportApplications() {
    const jobs = getApplications();
    const dataStr = JSON.stringify(jobs, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'job-applications.json';
    link.click();
    
    URL.revokeObjectURL(url);
    showToast('Applications exported successfully!');
}

function importApplications(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const jobs = JSON.parse(e.target.result);
            if (Array.isArray(jobs)) {
                const currentJobs = getApplications();
                const mergedJobs = [...currentJobs, ...jobs];
                saveApplications(mergedJobs);
                loadApplications();
                updateStats();
                showToast('Applications imported successfully!');
            } else {
                showToast('Invalid file format', 'error');
            }
        } catch (error) {
            showToast('Error importing applications', 'error');
        }
    };
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
}


