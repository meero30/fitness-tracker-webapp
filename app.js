// Base URL for API requests
const baseUrl = 'http://localhost:3000';

// Global variables
let userId = localStorage.getItem('userId');

// DOM Elements
const authForms = document.getElementById('authForms');
const mainContent = document.getElementById('mainContent');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Event Listeners
document.getElementById('loginBtn').addEventListener('click', login);
document.getElementById('registerBtn').addEventListener('click', register);
document.getElementById('logoutBtn').addEventListener('click', logout);
document.getElementById('showRegister').addEventListener('click', showRegisterForm);
document.getElementById('showLogin').addEventListener('click', showLoginForm);
document.getElementById('saveProfile').addEventListener('click', updateProfile);
document.getElementById('addFood').addEventListener('click', logCalories);
document.getElementById('logWorkout').addEventListener('click', logWorkout);
document.getElementById('logSteps').addEventListener('click', logSteps);






// Check if user is logged in on page load
window.addEventListener('load', () => {
    if (userId) {
        showMainContent();
        fetchUserData();
    }
});

// Authentication functions
async function login() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch(`${baseUrl}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (data.message === 'Login successful') {
            userId = data.userId;
            localStorage.setItem('userId', userId);
            showMainContent();
            fetchUserData();
        } else {
            alert('Login failed. Please check your credentials.');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Login failed. Please check your credentials.');
    }
}

async function register() {
    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;

    try {
        const response = await fetch(`${baseUrl}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Registration failed, account is taken already');
        }

        const data = await response.json();

        if (data.message === 'User registered successfully') {
            userId = data.userId;
            localStorage.setItem('userId', userId);
            showMainContent();
            fetchUserData();
        } else {
            alert('Registration failed. Please try again.');
        }
    } catch (error) {
        console.error('Error:', error);
        alert(`An error occurred: ${error.message}`);
    }
}

function logout() {
    userId = null;
    localStorage.removeItem('userId');
    showAuthForms();
}

// UI functions
function showAuthForms() {
    authForms.classList.remove('d-none');
    mainContent.classList.add('d-none');
}

function showMainContent() {
    authForms.classList.add('d-none');
    mainContent.classList.remove('d-none');
}

function showRegisterForm() {
    loginForm.classList.add('d-none');
    registerForm.classList.remove('d-none');
}

function showLoginForm() {
    registerForm.classList.add('d-none');
    loginForm.classList.remove('d-none');
}

// Data fetching and update functions
async function fetchUserData() {
    try {
        const response = await fetch(`${baseUrl}/api/user/${userId}`);
        const userData = await response.json();
        updateUI(userData);
    } catch (error) {
        console.error('Error fetching user data:', error);
    }
}

async function updateProfile() {
    const name = document.getElementById('name').value;
    const height = document.getElementById('height').value;
    const weight = document.getElementById('weight').value;
    const sex = document.getElementById('sex').value;

    try {
        const response = await fetch(`${baseUrl}/api/user/${userId}/update-profile`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, height, weight, sex }),
        });
        const data = await response.json();
        if (data.message === 'Profile updated successfully') {
            alert('Profile updated successfully');
            fetchUserData();
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('An error occurred while updating your profile.');
    }
}

async function logCalories() {
    const food = document.getElementById('foodItem').value.trim();
    const amount = document.getElementById('calories').value;

    // Check if the food is empty
    if (!food) {
        alert('Please enter a food item.');
        return;
    }

    // Check if the amount is a valid number
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid positive number for the calories.');
        return;
    }

    try {
        const response = await fetch(`${baseUrl}/api/user/${userId}/log-calories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ food, amount }),
        });
        const data = await response.json();
        if (data.message === 'Calories logged successfully') {
            alert('Calories logged successfully');
            fetchUserData();
        }
    } catch (error) {
        console.error('Error logging calories:', error);
        alert('An error occurred while logging calories.');
    }
}

// Modify logWorkout function to include calorie calculation
async function logWorkout() {
    const type = document.getElementById('workoutType').value;
    const duration = parseInt(document.getElementById('workoutDuration').value);
	const weight = document.getElementById('weight').value; // Fetch the user's weight
	
    if (!type || isNaN(duration) || duration <= 0) {
        alert('Please enter valid workout details.');
        return;
    }

    const calories_burned_temp = calculateWorkoutCalories(type, duration, weight);
	const calories_burned = Math.round(calories_burned_temp);

    try {
        const response = await fetch(`${baseUrl}/api/user/${userId}/log-workout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, duration, calories_burned}),
        });

        const data = await response.json();
        if (data.message === 'Workout logged successfully') {
            alert('Workout logged successfully');
            fetchUserData();
        }
    } catch (error) {
        console.error('Error logging workout:', error);
        alert('An error occurred while logging your workout.');
    }
}

async function logSteps() {
    const count = parseInt(document.getElementById('stepsInput').value);
    if (isNaN(count) || count <= 0) {
        alert('Please enter a valid number of steps.');
        return;
    }

    try {
        const response = await fetch(`${baseUrl}/api/user/${userId}/log-steps`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ count }),
        });

        const data = await response.json();
        if (data.message === 'Steps logged successfully') {
            alert('Steps logged successfully');
            fetchUserData();
        }
    } catch (error) {
        console.error('Error logging steps:', error);
        alert('An error occurred while logging steps.');
    }
}

async function calculateBMI() {
    try {
        const response = await fetch(`${baseUrl}/api/user/${userId}/calculate-bmi`);
        const data = await response.json();
        document.getElementById('bmi').textContent = data.bmi;
    } catch (error) {
        console.error('Error calculating BMI:', error);
    }
}

function calculateWorkoutCalories(type, duration, weight) {
    // Simple logic to estimate calories burned based on workout type and duration
    const MET = {
        Running: 10,          // Running
        Cycling: 8,           // Cycling
        Swimming: 9.8,        // Swimming
        'Weight Lifting': 6,  // Weight Lifting
        Yoga: 3,              // Yoga
        Pilates: 3.5,         // Pilates
        Hiking: 7,            // Hiking
        Boxing: 7.5,          // Boxing
        CrossFit: 9.5         // CrossFit
        // Add or adjust MET values as needed
    };

    // Use the original type string without converting to lowercase
    return (MET[type]) * (duration / 60) * weight; // formula
}

// Updates all the three tables
function updateTable(tableId, data, columns) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = ''; // Clear existing rows

    data.forEach(item => {
        const row = document.createElement('tr');
        columns.forEach(col => {
            const cell = document.createElement('td');
            cell.textContent = item[col] || '';
            row.appendChild(cell);
        });
        tbody.appendChild(row);
    });
}

// UI update function
function updateUI(userData) {
	console.log('User Data Received:', userData);
    document.getElementById('name').value = userData.name || '';
    document.getElementById('height').value = userData.height || '';
    document.getElementById('weight').value = userData.weight || '';
    document.getElementById('sex').value = userData.sex || 'Choose...';

    // Update dashboard
    calculateBMI();
    updateCaloriesTotal(userData.calories);
    updateStepsTotal(userData.steps);
	updateCaloriesBurnedTotal(userData.workouts);

 
	
	// Update tables with user data
updateTable('calorieRecordsTable', userData.calories, ['date', 'food', 'amount']);
updateTable('workoutRecordsTable', userData.workouts, ['date', 'type', 'duration', 'calories_burned']);
updateTable('stepsRecordsTable', userData.steps, ['date', 'count']);

	// Set up the event listener for chart type selection
    const chartTypeSelect = document.getElementById('chartType');
    if (chartTypeSelect) {
        chartTypeSelect.addEventListener('change', function() {
            console.log('Chart type changed to:', this.value);
            updateChart(userData, this.value);
        });
    } else {
        console.error('Chart type select element not found');
    }
}

function updateCaloriesTotal(caloriesData) {
    const today = new Date().toDateString();
    const todayCalories = caloriesData
        .filter(entry => new Date(entry.date).toDateString() === today)
        .reduce((total, entry) => total + entry.amount, 0);
    document.getElementById('caloriesTotal').textContent = todayCalories;
}

function updateStepsTotal(stepsData) {
    const today = new Date().toDateString();
    const todaySteps = stepsData
        .filter(entry => new Date(entry.date).toDateString() === today)
        .reduce((total, entry) => total + entry.count, 0);
    document.getElementById('stepsTotal').textContent = todaySteps;
}

function updateCaloriesBurnedTotal(workouts) {
    const today = new Date().toDateString();

    const todayCaloriesBurned = workouts
        .filter(entry => new Date(entry.date).toDateString() === today)
        .reduce((total, entry) => total + entry.calories_burned, 0); // Summing up calories_burned

    document.getElementById('caloriesBurned').textContent = todayCaloriesBurned;
}



// Initialize Chart.js
// Event listener for charts


const ctx = document.getElementById('progressChart').getContext('2d');
let myChart;
const chartMapping = {
    'caloriesVsDays': 'calories',
    'caloriesBurnedVsDay': 'workouts',
    'stepsVsDay': 'steps'
};

function updateChart(userData, chartType) {
    console.log('updateChart function called with chartType:', chartType);
    console.log('chartType type:', typeof chartType);
    console.log('chartMapping:', chartMapping);

    if (!(chartType in chartMapping)) {
        console.error('Invalid chart type. Available types:', Object.keys(chartMapping));
        return;
    }

    const dataKey = chartMapping[chartType];
    console.log('Data Key:', dataKey);

    if (!dataKey) {
        console.error('dataKey is null or undefined');
        return;
    }

    if (typeof userData === 'undefined') {
        console.error('userData is not defined');
        return;
    }

    if (!(dataKey in userData)) {
        console.error(`${dataKey} not found in userData. Available keys:`, Object.keys(userData));
        return;
    }

    const dataEntries = userData[dataKey];
    console.log('Data Entries:', dataEntries);

    if (!Array.isArray(dataEntries)) {
        console.error(`${dataKey} is not an array in userData`);
        return;
    }

    const labels = dataEntries.map(entry => {
        if (!entry.date) {
            console.error('Date missing in entry:', entry);
            return 'Unknown Date';
        }
        return new Date(entry.date).toLocaleDateString();
    });

    const data = dataEntries.map(entry => {
        if (dataKey === 'calories') return entry.amount;
        if (dataKey === 'steps') return entry.count;
        if (dataKey === 'workouts') return entry.calories_burned;
        console.error('Unexpected dataKey:', dataKey);
        return null;
    });

    console.log('Labels:', labels);
    console.log('Data:', data);

    // Clear the previous chart instance if it exists
    if (myChart) {
        myChart.destroy();
    }

    // Create a new chart
    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: chartType.replace(/([A-Z])/g, ' $1').trim(),
                data: data,
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 2,
                fill: false
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: {
                    beginAtZero: true
                },
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}


