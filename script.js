// Initialize data from localStorage or use defaults
let workouts = JSON.parse(localStorage.getItem('workouts')) || [];
let meals = JSON.parse(localStorage.getItem('meals')) || [];
let waterIntake = parseInt(localStorage.getItem('waterIntake')) || 0;

// Timer variables
let timerInterval = null;
let timerState = {
    isRunning: false,
    isPaused: false,
    currentPhase: 'ready', // ready, work, rest
    timeRemaining: 0,
    currentRound: 0,
    totalRounds: 0
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('workoutDate').value = today;
    document.getElementById('mealDate').value = today;
    
    // Load saved data
    loadWorkouts();
    loadMeals();
    updateWaterDisplay();
    updateCharts();
    
    // Setup navigation toggle
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });
    
    // Close mobile menu when clicking a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
        });
    });
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});

// BMI Calculator
function calculateBMI() {
    const weight = parseFloat(document.getElementById('weight').value);
    const height = parseFloat(document.getElementById('height').value);
    const resultDiv = document.getElementById('bmiResult');
    
    if (!weight || !height || weight <= 0 || height <= 0) {
        resultDiv.innerHTML = '<p class="result warning">Please enter valid weight and height values.</p>';
        return;
    }
    
    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(2);
    
    let category = '';
    let className = '';
    
    if (bmi < 18.5) {
        category = 'Underweight';
        className = 'warning';
    } else if (bmi >= 18.5 && bmi < 25) {
        category = 'Normal weight';
        className = 'success';
    } else if (bmi >= 25 && bmi < 30) {
        category = 'Overweight';
        className = 'warning';
    } else {
        category = 'Obese';
        className = 'danger';
    }
    
    resultDiv.innerHTML = `
        <div class="result ${className}">
            <h3>Your BMI: ${bmi}</h3>
            <p>Category: ${category}</p>
        </div>
    `;
}

// Workout Tracker
function addWorkout() {
    const name = document.getElementById('workoutName').value.trim();
    const sets = parseInt(document.getElementById('sets').value);
    const reps = parseInt(document.getElementById('reps').value);
    const date = document.getElementById('workoutDate').value;
    
    if (!name || !sets || !reps || !date) {
        alert('Please fill in all workout fields');
        return;
    }
    
    const workout = {
        id: Date.now(),
        name,
        sets,
        reps,
        date,
        timestamp: new Date().toISOString()
    };
    
    workouts.unshift(workout);
    localStorage.setItem('workouts', JSON.stringify(workouts));
    
    // Clear form
    document.getElementById('workoutName').value = '';
    document.getElementById('sets').value = '';
    document.getElementById('reps').value = '';
    
    loadWorkouts();
    updateCharts();
}

function loadWorkouts() {
    const workoutList = document.getElementById('workoutList');
    
    if (workouts.length === 0) {
        workoutList.innerHTML = '<p class="small">No workouts recorded yet. Add your first workout!</p>';
        return;
    }
    
    workoutList.innerHTML = '<h3>Recent Workouts</h3>' + workouts.map(workout => `
        <div class="list-item">
            <div class="list-item-content">
                <strong>${workout.name}</strong><br>
                ${workout.sets} sets × ${workout.reps} reps<br>
                <small>${new Date(workout.date).toLocaleDateString()}</small>
            </div>
            <div class="list-item-actions">
                <button class="delete-btn" onclick="deleteWorkout(${workout.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function deleteWorkout(id) {
    workouts = workouts.filter(w => w.id !== id);
    localStorage.setItem('workouts', JSON.stringify(workouts));
    loadWorkouts();
    updateCharts();
}

// Meal Planner
function addMeal() {
    const name = document.getElementById('mealName').value.trim();
    const calories = parseInt(document.getElementById('calories').value);
    const mealType = document.getElementById('mealType').value;
    const date = document.getElementById('mealDate').value;
    
    if (!name || !calories || !date) {
        alert('Please fill in all meal fields');
        return;
    }
    
    const meal = {
        id: Date.now(),
        name,
        calories,
        mealType,
        date,
        timestamp: new Date().toISOString()
    };
    
    meals.unshift(meal);
    localStorage.setItem('meals', JSON.stringify(meals));
    
    // Clear form
    document.getElementById('mealName').value = '';
    document.getElementById('calories').value = '';
    
    loadMeals();
    updateCharts();
}

function loadMeals() {
    const mealList = document.getElementById('mealList');
    const today = new Date().toISOString().split('T')[0];
    
    // Calculate today's total calories
    const todaysMeals = meals.filter(m => m.date === today);
    const totalCalories = todaysMeals.reduce((sum, meal) => sum + meal.calories, 0);
    
    // Update calorie summary
    document.getElementById('totalCalories').textContent = totalCalories;
    const calorieProgress = document.getElementById('calorieProgress');
    const percentage = Math.min((totalCalories / 2000) * 100, 100);
    calorieProgress.style.width = percentage + '%';
    
    if (meals.length === 0) {
        mealList.innerHTML = '<p class="small">No meals recorded yet. Start tracking your nutrition!</p>';
        return;
    }
    
    mealList.innerHTML = '<h3>Recent Meals</h3>' + meals.map(meal => `
        <div class="list-item">
            <div class="list-item-content">
                <strong>${meal.name}</strong> - ${meal.calories} kcal<br>
                <small>${meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)} | ${new Date(meal.date).toLocaleDateString()}</small>
            </div>
            <div class="list-item-actions">
                <button class="delete-btn" onclick="deleteMeal(${meal.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function deleteMeal(id) {
    meals = meals.filter(m => m.id !== id);
    localStorage.setItem('meals', JSON.stringify(meals));
    loadMeals();
    updateCharts();
}

// Workout Timer
function startTimer() {
    if (timerState.isRunning && !timerState.isPaused) return;
    
    if (!timerState.isRunning) {
        // Initialize timer
        const workTime = parseInt(document.getElementById('workTime').value);
        const restTime = parseInt(document.getElementById('restTime').value);
        const rounds = parseInt(document.getElementById('rounds').value);
        
        if (!workTime || !restTime || !rounds) {
            alert('Please fill in all timer settings');
            return;
        }
        
        timerState.workTime = workTime;
        timerState.restTime = restTime;
        timerState.totalRounds = rounds;
        timerState.currentRound = 1;
        timerState.currentPhase = 'work';
        timerState.timeRemaining = workTime;
        timerState.isRunning = true;
        timerState.isPaused = false;
    } else {
        // Resume from pause
        timerState.isPaused = false;
    }
    
    runTimer();
}

function runTimer() {
    const display = document.getElementById('timerDisplay');
    const label = document.getElementById('timerLabel');
    
    timerInterval = setInterval(() => {
        if (timerState.isPaused) return;
        
        timerState.timeRemaining--;
        
        // Update display
        const minutes = Math.floor(timerState.timeRemaining / 60);
        const seconds = timerState.timeRemaining % 60;
        display.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        // Update label and styling
        if (timerState.currentPhase === 'work') {
            display.className = 'timer-display work';
            label.textContent = `Round ${timerState.currentRound}/${timerState.totalRounds} - WORK!`;
        } else {
            display.className = 'timer-display rest';
            label.textContent = `Round ${timerState.currentRound}/${timerState.totalRounds} - Rest`;
        }
        
        // Phase transition
        if (timerState.timeRemaining <= 0) {
            if (timerState.currentPhase === 'work') {
                // Switch to rest
                timerState.currentPhase = 'rest';
                timerState.timeRemaining = timerState.restTime;
                playSound();
            } else {
                // Switch to next round or finish
                if (timerState.currentRound < timerState.totalRounds) {
                    timerState.currentRound++;
                    timerState.currentPhase = 'work';
                    timerState.timeRemaining = timerState.workTime;
                    playSound();
                } else {
                    // Workout complete
                    finishTimer();
                }
            }
        }
    }, 1000);
}

function pauseTimer() {
    timerState.isPaused = true;
    document.getElementById('timerLabel').textContent = 'PAUSED';
}

function resetTimer() {
    clearInterval(timerInterval);
    timerState = {
        isRunning: false,
        isPaused: false,
        currentPhase: 'ready',
        timeRemaining: 0,
        currentRound: 0,
        totalRounds: 0
    };
    document.getElementById('timerDisplay').textContent = '00:00';
    document.getElementById('timerDisplay').className = 'timer-display';
    document.getElementById('timerLabel').textContent = 'Ready to start';
}

function finishTimer() {
    clearInterval(timerInterval);
    const display = document.getElementById('timerDisplay');
    const label = document.getElementById('timerLabel');
    
    display.textContent = '00:00';
    display.className = 'timer-display';
    label.textContent = '🎉 Workout Complete! Great job!';
    
    timerState.isRunning = false;
    playSound();
    
    // Show notification if permitted
    if (Notification.permission === 'granted') {
        new Notification('Workout Complete!', {
            body: 'Great job! You completed your workout! 💪',
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="75" font-size="75">💪</text></svg>'
        });
    }
}

function playSound() {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Water Intake Tracker
function addWater() {
    waterIntake++;
    localStorage.setItem('waterIntake', waterIntake);
    updateWaterDisplay();
    
    if (waterIntake >= 8) {
        alert('🎉 Congratulations! You reached your daily water goal!');
    }
}

function resetWater() {
    waterIntake = 0;
    localStorage.setItem('waterIntake', waterIntake);
    updateWaterDisplay();
}

function updateWaterDisplay() {
    document.getElementById('waterIntake').textContent = waterIntake;
    const waterProgress = document.getElementById('waterProgress');
    const percentage = Math.min((waterIntake / 8) * 100, 100);
    waterProgress.style.width = percentage + '%';
}

// Progress Charts
let workoutChart = null;
let calorieChart = null;

function updateCharts() {
    // Prepare workout data (last 7 days)
    const last7Days = getLast7Days();
    const workoutData = last7Days.map(date => {
        return workouts.filter(w => w.date === date).length;
    });
    
    // Prepare calorie data (last 7 days)
    const calorieData = last7Days.map(date => {
        const dayMeals = meals.filter(m => m.date === date);
        return dayMeals.reduce((sum, meal) => sum + meal.calories, 0);
    });
    
    const labels = last7Days.map(date => {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    
    // Check if Chart.js is available
    if (typeof Chart === 'undefined') {
        console.log('Chart.js not loaded, using fallback charts');
        showFallbackCharts(labels, workoutData, calorieData);
        return;
    }
    
    // Workout Chart
    const workoutCtx = document.getElementById('workoutChart');
    if (workoutChart) {
        workoutChart.destroy();
    }
    workoutChart = new Chart(workoutCtx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Workouts Per Day',
                data: workoutData,
                backgroundColor: 'rgba(80, 200, 120, 0.6)',
                borderColor: 'rgba(80, 200, 120, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Weekly Workout Activity',
                    font: { size: 16 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
    
    // Calorie Chart
    const calorieCtx = document.getElementById('calorieChart');
    if (calorieChart) {
        calorieChart.destroy();
    }
    calorieChart = new Chart(calorieCtx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Calories',
                data: calorieData,
                backgroundColor: 'rgba(74, 144, 226, 0.2)',
                borderColor: 'rgba(74, 144, 226, 1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Weekly Calorie Intake',
                    font: { size: 16 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function showFallbackCharts(labels, workoutData, calorieData) {
    // Hide canvas elements
    document.getElementById('workoutChart').style.display = 'none';
    document.getElementById('calorieChart').style.display = 'none';
    
    // Show fallback elements
    const workoutFallback = document.getElementById('workoutChartFallback');
    const calorieFallback = document.getElementById('calorieChartFallback');
    workoutFallback.style.display = 'block';
    calorieFallback.style.display = 'block';
    
    // Create workout bar chart
    const maxWorkouts = Math.max(...workoutData, 1);
    let workoutHTML = '<h3 style="text-align: center; margin-bottom: 1rem;">Weekly Workout Activity</h3>';
    workoutHTML += '<div style="display: flex; align-items: flex-end; justify-content: space-around; height: 200px; border-bottom: 2px solid #333;">';
    
    for (let i = 0; i < labels.length; i++) {
        const height = (workoutData[i] / maxWorkouts) * 180;
        workoutHTML += `
            <div style="flex: 1; display: flex; flex-direction: column; align-items: center; margin: 0 5px;">
                <div style="background: linear-gradient(135deg, rgba(80, 200, 120, 0.6), rgba(80, 200, 120, 1)); 
                           width: 100%; 
                           height: ${height || 5}px; 
                           border-radius: 5px 5px 0 0;
                           display: flex;
                           align-items: center;
                           justify-content: center;
                           color: white;
                           font-weight: bold;">
                    ${workoutData[i] || ''}
                </div>
                <small style="margin-top: 5px; font-size: 0.8rem;">${labels[i]}</small>
            </div>
        `;
    }
    workoutHTML += '</div>';
    workoutFallback.innerHTML = workoutHTML;
    
    // Create calorie line chart representation
    const maxCalories = Math.max(...calorieData, 1);
    let calorieHTML = '<h3 style="text-align: center; margin-bottom: 1rem; margin-top: 2rem;">Weekly Calorie Intake</h3>';
    calorieHTML += '<div style="display: flex; align-items: flex-end; justify-content: space-around; height: 200px; border-bottom: 2px solid #333;">';
    
    for (let i = 0; i < labels.length; i++) {
        const height = (calorieData[i] / maxCalories) * 180;
        calorieHTML += `
            <div style="flex: 1; display: flex; flex-direction: column; align-items: center; margin: 0 5px;">
                <div style="background: rgba(74, 144, 226, 0.6); 
                           width: 20px; 
                           height: 20px; 
                           border-radius: 50%;
                           border: 3px solid rgba(74, 144, 226, 1);
                           margin-top: ${180 - height}px;
                           position: relative;">
                    <span style="position: absolute; top: -25px; left: 50%; transform: translateX(-50%); font-weight: bold; white-space: nowrap;">${calorieData[i]}</span>
                </div>
                <small style="margin-top: 5px; font-size: 0.8rem;">${labels[i]}</small>
            </div>
        `;
    }
    calorieHTML += '</div>';
    calorieFallback.innerHTML = calorieHTML;
}

function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toISOString().split('T')[0]);
    }
    return days;
}

// Social Sharing
function shareAchievement() {
    const totalWorkouts = workouts.length;
    const today = new Date().toISOString().split('T')[0];
    const todaysMeals = meals.filter(m => m.date === today);
    const todaysCalories = todaysMeals.reduce((sum, meal) => sum + meal.calories, 0);
    
    const shareText = `💪 My Fitness Progress:\n✓ ${totalWorkouts} total workouts\n✓ ${todaysCalories} calories today\n✓ ${waterIntake}/8 glasses of water\n\nStay healthy, stay strong! #FitnessTracker`;
    
    if (navigator.share) {
        navigator.share({
            title: 'My Fitness Progress',
            text: shareText
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            alert('Progress copied to clipboard! Share it on your favorite social media. 🎉');
        }).catch(err => {
            // Manual fallback
            const textarea = document.createElement('textarea');
            textarea.value = shareText;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            alert('Progress copied to clipboard! Share it on your favorite social media. 🎉');
        });
    }
}

// Workout Reminders
function requestNotificationPermission() {
    if (!('Notification' in window)) {
        alert('This browser does not support notifications');
        return;
    }
    
    Notification.requestPermission().then(permission => {
        const statusDiv = document.getElementById('reminderStatus');
        if (permission === 'granted') {
            statusDiv.innerHTML = '<p class="result success">Notifications enabled! ✓</p>';
            document.getElementById('reminderSettings').style.display = 'block';
        } else {
            statusDiv.innerHTML = '<p class="result warning">Notifications blocked. Please enable them in your browser settings.</p>';
        }
    });
}

function setReminder() {
    if (Notification.permission !== 'granted') {
        alert('Please enable notifications first');
        return;
    }
    
    const reminderTime = document.getElementById('reminderTime').value;
    if (!reminderTime) {
        alert('Please select a time');
        return;
    }
    
    // Save reminder time
    localStorage.setItem('reminderTime', reminderTime);
    
    document.getElementById('reminderStatus').innerHTML = 
        `<p class="result success">Daily reminder set for ${reminderTime}! 🔔</p>`;
    
    // Check reminder every minute
    checkReminder();
    setInterval(checkReminder, 60000);
}

function checkReminder() {
    const reminderTime = localStorage.getItem('reminderTime');
    if (!reminderTime) return;
    
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    if (currentTime === reminderTime && Notification.permission === 'granted') {
        new Notification('Workout Reminder! 💪', {
            body: "It's time for your workout! Let's get moving!",
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="75" font-size="75">💪</text></svg>'
        });
    }
}

// Check reminders on load
if (localStorage.getItem('reminderTime') && Notification.permission === 'granted') {
    document.getElementById('reminderSettings').style.display = 'block';
    setInterval(checkReminder, 60000);
}
