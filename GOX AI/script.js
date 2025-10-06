// Global variables
let workoutHistory = JSON.parse(localStorage.getItem('workoutHistory')) || [];
let totalWorkouts = 0;
let totalDuration = 0;
let totalCalories = 0;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateProgressStats();
    displayWorkoutHistory();
});

// Initialize app
function initializeApp() {
    // Add smooth scrolling to navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId.startsWith('#')) {
                scrollToSection(targetId.substring(1));
            }
        });
    });

    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// Setup event listeners
function setupEventListeners() {
    // BMI Calculator form submission
    const bmiForm = document.querySelector('.calculator-form');
    if (bmiForm) {
        bmiForm.addEventListener('submit', function(e) {
            e.preventDefault();
            calculateBMI();
        });
    }

    // Progress form submission
    const progressForm = document.querySelector('.progress-form');
    if (progressForm) {
        progressForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addWorkout();
        });
    }

    // Close modal when clicking outside
    const modal = document.getElementById('workout-modal');
    if (modal) {
        window.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
}

// Smooth scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const offsetTop = section.offsetTop - 80; // Account for fixed navbar
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// BMI Calculator
function calculateBMI() {
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);

    if (!height || !weight || height <= 0 || weight <= 0) {
        alert('Please enter valid height and weight values.');
        return;
    }

    const bmi = weight / Math.pow(height / 100, 2);
    const bmiValue = bmi.toFixed(1);
    
    let category, description, colorClass;
    
    if (bmi < 18.5) {
        category = 'Underweight';
        description = 'Consider consulting a healthcare provider for guidance on healthy weight gain.';
        colorClass = 'bmi-underweight';
    } else if (bmi >= 18.5 && bmi < 25) {
        category = 'Normal Weight';
        description = 'Great! You have a healthy weight. Keep up the good work!';
        colorClass = 'bmi-normal';
    } else if (bmi >= 25 && bmi < 30) {
        category = 'Overweight';
        description = 'Consider incorporating regular exercise and a balanced diet.';
        colorClass = 'bmi-overweight';
    } else {
        category = 'Obese';
        description = 'Please consult a healthcare provider for personalized guidance.';
        colorClass = 'bmi-obese';
    }

    // Update BMI result display
    const bmiValueElement = document.getElementById('bmi-value');
    const bmiCategoryElement = document.getElementById('bmi-category');
    const bmiDescriptionElement = document.getElementById('bmi-description');

    bmiValueElement.textContent = bmiValue;
    bmiValueElement.className = `bmi-value ${colorClass}`;
    bmiCategoryElement.textContent = category;
    bmiDescriptionElement.textContent = description;

    // Add animation
    bmiValueElement.style.animation = 'fadeIn 0.6s ease-out';
}

// Workout Details Modal
function showWorkoutDetails(type) {
    const modal = document.getElementById('workout-modal');
    const modalContent = document.getElementById('modal-content');
    
    let content = '';
    
    switch(type) {
        case 'cardio':
            content = `
                <h2>Cardio Workouts</h2>
                <div class="workout-details">
                    <h3>Beginner Cardio Exercises:</h3>
                    <ul>
                        <li><strong>Walking:</strong> 30 minutes daily - Start with 10-minute sessions</li>
                        <li><strong>Jogging:</strong> 20 minutes - Begin with 5-minute intervals</li>
                        <li><strong>Cycling:</strong> 25 minutes - Use stationary or outdoor bike</li>
                        <li><strong>Dancing:</strong> 20 minutes - Follow along with dance videos</li>
                        <li><strong>Swimming:</strong> 20 minutes - Low impact, full body workout</li>
                    </ul>
                    <h3>Tips:</h3>
                    <ul>
                        <li>Start slowly and gradually increase intensity</li>
                        <li>Listen to your body and rest when needed</li>
                        <li>Stay hydrated throughout your workout</li>
                        <li>Warm up for 5 minutes before starting</li>
                    </ul>
                </div>
            `;
            break;
        case 'strength':
            content = `
                <h2>Strength Training</h2>
                <div class="workout-details">
                    <h3>Basic Strength Exercises:</h3>
                    <ul>
                        <li><strong>Push-ups:</strong> 3 sets of 8-12 reps - Start on knees if needed</li>
                        <li><strong>Squats:</strong> 3 sets of 10-15 reps - Keep back straight</li>
                        <li><strong>Lunges:</strong> 3 sets of 8-10 reps each leg</li>
                        <li><strong>Plank:</strong> 3 sets of 30-60 seconds</li>
                        <li><strong>Dumbbell Rows:</strong> 3 sets of 10-12 reps</li>
                    </ul>
                    <h3>Tips:</h3>
                    <ul>
                        <li>Focus on proper form over heavy weights</li>
                        <li>Rest 30-60 seconds between sets</li>
                        <li>Start with bodyweight exercises</li>
                        <li>Gradually increase resistance over time</li>
                    </ul>
                </div>
            `;
            break;
        case 'yoga':
            content = `
                <h2>Yoga & Stretching</h2>
                <div class="workout-details">
                    <h3>Beginner Yoga Poses:</h3>
                    <ul>
                        <li><strong>Mountain Pose:</strong> 1-2 minutes - Foundation pose</li>
                        <li><strong>Downward Dog:</strong> 30-60 seconds - Full body stretch</li>
                        <li><strong>Warrior I:</strong> 30 seconds each side - Strength and balance</li>
                        <li><strong>Child's Pose:</strong> 1-2 minutes - Rest and stretch</li>
                        <li><strong>Cat-Cow Stretch:</strong> 10-15 reps - Spinal mobility</li>
                    </ul>
                    <h3>Benefits:</h3>
                    <ul>
                        <li>Improves flexibility and balance</li>
                        <li>Reduces stress and anxiety</li>
                        <li>Builds core strength</li>
                        <li>Enhances mindfulness and focus</li>
                    </ul>
                </div>
            `;
            break;
    }
    
    modalContent.innerHTML = content;
    modal.style.display = 'block';
}

// Close modal
function closeModal() {
    const modal = document.getElementById('workout-modal');
    modal.style.display = 'none';
}

// Add workout to history
function addWorkout() {
    const workoutType = document.getElementById('workout-type').value;
    const duration = parseInt(document.getElementById('duration').value);
    const calories = parseInt(document.getElementById('calories').value);

    if (!duration || !calories || duration <= 0 || calories <= 0) {
        alert('Please enter valid duration and calories values.');
        return;
    }

    const workout = {
        id: Date.now(),
        type: workoutType,
        duration: duration,
        calories: calories,
        date: new Date().toLocaleDateString(),
        timestamp: new Date()
    };

    workoutHistory.unshift(workout); // Add to beginning of array
    localStorage.setItem('workoutHistory', JSON.stringify(workoutHistory));
    
    updateProgressStats();
    displayWorkoutHistory();
    
    // Clear form
    document.getElementById('duration').value = '';
    document.getElementById('calories').value = '';
    
    // Show success message
    showNotification('Workout added successfully!', 'success');
}

// Update progress statistics
function updateProgressStats() {
    totalWorkouts = workoutHistory.length;
    totalDuration = workoutHistory.reduce((sum, workout) => sum + workout.duration, 0);
    totalCalories = workoutHistory.reduce((sum, workout) => sum + workout.calories, 0);

    document.getElementById('total-workouts').textContent = totalWorkouts;
    document.getElementById('total-duration').textContent = totalDuration + ' min';
    document.getElementById('total-calories').textContent = totalCalories;
}

// Display workout history
function displayWorkoutHistory() {
    const historyList = document.getElementById('history-list');
    
    if (workoutHistory.length === 0) {
        historyList.innerHTML = '<p class="no-workouts">No workouts recorded yet. Start your fitness journey!</p>';
        return;
    }

    historyList.innerHTML = workoutHistory.map(workout => `
        <div class="workout-item">
            <div class="workout-info">
                <div class="workout-type">${workout.type.charAt(0).toUpperCase() + workout.type.slice(1)}</div>
                <div class="workout-details">
                    ${workout.duration} min • ${workout.calories} cal • ${workout.date}
                </div>
            </div>
            <button class="delete-btn" onclick="deleteWorkout(${workout.id})">Delete</button>
        </div>
    `).join('');
}

// Delete workout
function deleteWorkout(workoutId) {
    if (confirm('Are you sure you want to delete this workout?')) {
        workoutHistory = workoutHistory.filter(workout => workout.id !== workoutId);
        localStorage.setItem('workoutHistory', JSON.stringify(workoutHistory));
        updateProgressStats();
        displayWorkoutHistory();
        showNotification('Workout deleted successfully!', 'info');
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Add scroll effect to navbar
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(102, 126, 234, 0.95)';
        navbar.style.backdropFilter = 'blur(10px)';
    } else {
        navbar.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        navbar.style.backdropFilter = 'none';
    }
});

// Add intersection observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.workout-card, .tip-card, .workout-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });
});

// Add keyboard navigation support
document.addEventListener('keydown', function(e) {
    // Close modal with Escape key
    if (e.key === 'Escape') {
        closeModal();
    }
    
    // Close mobile menu with Escape key
    if (e.key === 'Escape') {
        const navMenu = document.querySelector('.nav-menu');
        const hamburger = document.querySelector('.hamburger');
        if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    }
});

// Add form validation
function validateForm(formData) {
    const errors = [];
    
    if (!formData.height || formData.height <= 0) {
        errors.push('Please enter a valid height.');
    }
    
    if (!formData.weight || formData.weight <= 0) {
        errors.push('Please enter a valid weight.');
    }
    
    if (!formData.duration || formData.duration <= 0) {
        errors.push('Please enter a valid duration.');
    }
    
    if (!formData.calories || formData.calories <= 0) {
        errors.push('Please enter valid calories.');
    }
    
    return errors;
}

// Add data persistence for BMI calculator
function saveBMIData(bmi, category) {
    const bmiData = {
        bmi: bmi,
        category: category,
        date: new Date().toISOString()
    };
    
    let bmiHistory = JSON.parse(localStorage.getItem('bmiHistory')) || [];
    bmiHistory.unshift(bmiData);
    
    // Keep only last 10 BMI calculations
    if (bmiHistory.length > 10) {
        bmiHistory = bmiHistory.slice(0, 10);
    }
    
    localStorage.setItem('bmiHistory', JSON.stringify(bmiHistory));
}

// Enhanced BMI calculator with data persistence
function calculateBMI() {
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);

    const errors = validateForm({ height, weight });
    if (errors.length > 0) {
        alert(errors.join('\n'));
        return;
    }

    const bmi = weight / Math.pow(height / 100, 2);
    const bmiValue = bmi.toFixed(1);
    
    let category, description, colorClass;
    
    if (bmi < 18.5) {
        category = 'Underweight';
        description = 'Consider consulting a healthcare provider for guidance on healthy weight gain.';
        colorClass = 'bmi-underweight';
    } else if (bmi >= 18.5 && bmi < 25) {
        category = 'Normal Weight';
        description = 'Great! You have a healthy weight. Keep up the good work!';
        colorClass = 'bmi-normal';
    } else if (bmi >= 25 && bmi < 30) {
        category = 'Overweight';
        description = 'Consider incorporating regular exercise and a balanced diet.';
        colorClass = 'bmi-overweight';
    } else {
        category = 'Obese';
        description = 'Please consult a healthcare provider for personalized guidance.';
        colorClass = 'bmi-obese';
    }

    // Save BMI data
    saveBMIData(bmiValue, category);

    // Update BMI result display
    const bmiValueElement = document.getElementById('bmi-value');
    const bmiCategoryElement = document.getElementById('bmi-category');
    const bmiDescriptionElement = document.getElementById('bmi-description');

    bmiValueElement.textContent = bmiValue;
    bmiValueElement.className = `bmi-value ${colorClass}`;
    bmiCategoryElement.textContent = category;
    bmiDescriptionElement.textContent = description;

    // Add animation
    bmiValueElement.style.animation = 'fadeIn 0.6s ease-out';
    
    showNotification('BMI calculated successfully!', 'success');
}
