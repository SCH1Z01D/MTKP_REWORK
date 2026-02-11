// MTKP quote webscript

// This script manages the entire courier quote form functionality
// Responsibilities: Step navigation, form validation, quote calculation,
// parcel management, and user interactions.

// 1. Application State Management
// These are the main state variables used throughout the application.
const appState = {
    currentStep: 1,
    parcelCount: 1,
    quoteID: generateQuoteID(),
    calculations: {
        subtotal: 0,
        fuel_surcharge: 0,
        vat: 0,
        total: 0
    }
};

// 2. DOM Element References
// Step navigation elements
const steps = document.querySelectorAll('.step');// Step indicators at the top of the site
const stepSections = { //Form sections for each step
    1: document.getElementById('step-1'),// Address Details
    2: document.getElementById('step-2'),// Parcel Details
    3: document.getElementById('step-3'),// Quote Summary
};

//Navigation Buttons between steps
const nextToStep2Btn = Document.getElementById('next-to-step-2'); // This should open the second section
const nextToStep3Btn = Document.getElementById('next-to-step-3'); // This should open the third section
const BackToStep1Btn = Document.getElementById('back-to-step-1'); // This should send the user back to the first section
const BackToStep2Btn = Document.getElementById('back-to-step-2'); // This should send the user back to the second section


// Action buttons
const btnRestart = Document.getElementById('start-over'); // This should clear all of the forms data
const confirmQuoteBtn = Document.getElementById('confirm-quote');

// Parcel Management elements
const addParcelBtn = document.getElementById('add-parcel');
const parcelsContainer = document.getElementById('parcels-container');

// Quote display elements
const quoteItemsContainer = document.getElementById('quote-id'); // Quote-ID display
const subtotalElement = document.getElementById('subtotal'); // Subtotal display
const fuelSurchargeElement = document.getElementById('fuel-surcharge'); // Fuel Surcharge display
const vatElement = document.getElementById('vat'); // Vat display
const totalElement = document.getElementById('total'); // Total Price display
const quoteIdElement = document.getElementById('quote-id'); //Quote Id display

// 3. Initialization Function
//Set up the application when the page loads
// Responsible for initial configuration and event binding

function init() {
    setInitialDates();
    // Set this value to the current day

    // Attach all event listeners to interactive elements
    setupEventListeners();

    // Display the initial quote Id
    quoteIdElement.textContent = appState.quoteID;

    // Calculate and display the initial quote (with default values)
    calculateQuote();
}

// 4. Utility Functions
// functions used throughout the site

// Sets today and tomorrow as default dates for collection/delivery
function setInitialDates() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Format dates for HTML date inputs(YYYY-MM-DD)
    const FormDate = (date) => date.toISOString().split('T')[0];

    document.getElementById('collection-date').value = formatDate(today);
    document.getElementById('delivery-date').value = formatDate(tomorrow);
}

// Generate a unique quote ID 
function generateQuoteID() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDay()).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000); //4-digit random

    return `#CP-${year}${month}${day}-${random}`;
}

// 5. Event Listener Management
//Binds all user interactions to their corresponding functions

function setupEventListeners() {
    //Step navigation event handlers
    nextToStep2Btn.addEventListener('click', navigateToStep2);
    nextToStep3Btn.addEventListener('click', navigateToStep3);
    backToStep1Btn.addEventListener('click', () => goToStep(1));
    backToStep2Btn.addEventListener('click', () => goToStep(2));

    // Form action event handlers 
    startOverBtn.addEventListener('click', handleStartOver);
    confirmQuoteBtn.addEventListener('click', handleConfirmQuote);

    // Parcel management event handlers
    addParcelBtn.addEventListener('click', handleAddParcel);

    // Real-time quote calculation triggers
    // Listen for changes in form inputs to update quote instantly
    const formInputs = document.querySelector('.form-control, input[type="radio"]');
    formInputs.forEach(input => {
        input.addEventListener('change', handleFormChange);
    });

    // Step-indicator for click handlers (allow clicking on steps to navigate)
    steps.forEach(step => {
        step.addEventListener('click', handleStepClick);
    });
}

// 6. Step Navigation Logic
// Manages movement between the 3-step form process
// Handle clicks on step indicators on step indicator at the top
function handleStepClick(e) {
    const stepElement = e.currentTarget;
    const stepNumber = parseInt(stepElement.getAttribute('data-step'));

    // Prevent skipping ahead without validation
    if (stepNumber > appState.currentStep) {
        if (appState.currentStep === 1 && !validateStep1()) {
            return; // Don't proceed if step 1 is validation fails
        } else if (appState.currentStep === 2 && !validateStep2()) {
            return; //Don't proceed if step 2 validation fails
        }
    }

    goToStep(stepNumber);
}



function navigateToStep2() {
    //This function should move us to step 2
    if (validateStep1()) {
        goToStep(2);
    }
}

function navigateToStep3() {
    //This function should move us to step 3
    if (validateStep2()) {
        goToStep(3);
    }

}

function goToStep(stepNumber) {
    // This function sends you to the step within the parameters that the users clicked
    appState.currentStep = stepNumber;

    //Hide all form sections
    Object.values(stepSections).forEach(section => {
        section.classList.remove('active');
    }
    )

    // Show the target step section
    stepSections[stepNumber].classList.add('active');

    // Update step indicator visuals
    updateStepIndicators(stepNumber);

    // Calculate quote when reaching step 3
    if (stepNumber === 3) {
        calculateQuote;
    }

    // Smooth scroll to top of form for better UX
    document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
}

// Updates the visual state of step indicators (completed/active)
function updateStepIndicators(currentStep) {
    steps.forEach((step, index) => {
        const stepNumber = index + 1;
        step.classList.remove('active', 'completed');

        // Mark previous steps as completed
        if (stepNumber < currentStep) {
            step.classList.add('completed');
        }
        else if (stepNumber === currentStep) {
            step.classList.add('active');
        }
    })
}

// Triggers quote recalculation on form input changes
function handleFormChange() {
    if (appState.currentStep === 3) {
        calculateQuote();
    }
}

// 7. Parcel Management System
// Handles adding/removing parcels and updating parcel-related data

function handleAddParcel() {
    // This function should add a new parcel form to the parcels container
    appState.parcelCount += 1;
    const newParcelIndex = appState.parcelCount - 1;

    // Create new parcel form HTML
    // This should instead clone the site template and then clear its values
    const newParcelRow = document.createElement('div');
    newParcelRow.classList.add('parcel-row');
    newParcelRow.setAttribute('data-parcel-index', newParcelIndex);

    // Add to the DOM
    parcelsContainer.appendChild(newParcelRow);

    //Bind remove functionality to the new parcel's remove button
    const removeBtn = newParcelRow.querySelector('.remove-parcel-btn');
    removeBtn.addEventListener('click', () => handleRemoveParcel(newParcelIndex));

    // Update parcel numbering
    updateParcelNumbers();

    // Recalculate quote
    if (appState.currentStep === 3) {
        calculateQuote();
    }
}

// Generates the HTML structure for a new parcel form
function createParcelHTML(index) {
    return `
      <div class="parcel-header">
       <div class="parcel-title">Parcel ${index + 1}</div>
       <button type="button" class="remove-parcel-btn">
        <i class="fas fa-times"></i>Remove
        </button>
        </div>

        <div class="form-row">
            <div class="form-group">
                <label for="parcel-type-0">Parcel Type</label>
                    <select id="parcel-type-0" class="form-control">
                        <option value="custom">Custom Parcel</option>
                        <option value="envelope">Document Envelope</option>
                        <option value="small">Small Box</option>
                        <option value="medium">Medium Box</option>
                        <option value="large">Large Box</option>
                        <option value="pallet">Pallet</option>
                    </select>
            </div>
                   
            <div class="form-group">
                <label for="parcel-category-0">Parcel Category</label>
                    <select id="parcel-category-0" class="form-control">
                        <option value="standard">Standard</option>
                        <option value="fragile">Fragile</option>
                        <option value="perishable">Perishable</option>
                        <option value="hazardous">Non-Hazardous</option>
                    </select>
                </div>
           </div>

            <div class="form-row">
                <div class="form-group">
                    <label for="length-0">Length (cm) *</label>
                    <input type="number" id="length-0" class="form-control" min="1" max="200" value="30" required>
                </div>

                <div class="form-group">
                    <label for="width-0">Width (cm) *</label>
                    <input type="number" id="width-0" class="form-control" min="1" max="200" value="20" required>
                </div>

                <div class="form-group">
                    <label for="height-0">Height (cm) *</label>
                    <input type="number" id="height-0" class="form-control" min="1" max="200" value="15" required>
                </div>

                <div class="form-group">
                    <label for="weight-0">Weight (kg) *</label>
                    <input type="number" id="weight-0" class="form-control" min="0.1" max="100" step="0.1" value="2.5" required>
                </div>
                </div>

                <button type="button" class="add-parcel-btn">
                    <i class="fas fa-plus"></i> Add Another Parcel
                </button>
                
                <div class="button-group" style="margin-top: 30px;">
                        <button type="button" class="btn btn-secondary" id="back-to-step-1">Back</button>
                        <button type="button" class="btn btn-primary" id="next-to-step-3">Next</button>
                </div>
    `;
}

function handleRemoveParcel(index)
{
    // This function should remove the parcel form at the specified index
    const parcelRow = parcelsContainer.querySelector(`.parcel-row[data-parcel-index="${index}"]`);
    if (parcelRow) {
        parcelsContainer.removeChild(parcelRow);
        appState.parcelCount -= 1;

        // Update parcel numbering
        updateParcelNumbers();
        
        // Recalculate quote
        if (appState.currentStep === 3) {
            calculateQuote();
        }
    }
}

// Updates the displayed parcel numbers after addition/removal
function updateParcelNumbers() {
    const parcelRows = document.querySelectorAll('.parcel-row');

    // Updates the parcel's title and form element IDs
    parcelRows.forEach((row, index) => {
        const title = row.querySelector('.parcel-title');
        title.textContent = `Parcel ${index + 1}`;
        row.setAttribute('data-index', index);

        // Update form element IDs to maintain proper label associations
        updateParcelElementsIds(row, index);
    });

    // Show remove button only if more than one parcel exists
    const removeButtons = document.querySelectorAll('.remove-parcel-btn');
    if (appState.parcelCount > 1)
        {
            removeButtons.forEach(btn => {
                btn.style.display = "flex";
            });
        }
    else{
        removeButtons.forEach(btn => {
            btn.style.display = "none";
        });
    }
}

// Updates form elements to maintain html label associations
function updateParcelElementsIds(row, index) {
    // this function should update the values for the row with the new index
    const inputs = row.querySelectorAll('input, select');
    const labels = row.querySelectorAll('label');

    inputs.forEach(input => {
        const oldId = input.id;
        if (oldId) 
        {
            const newId = oldId.replace(/\d+$/, index);
            input.id = newId;
            
            // Update the corresponding label's "for" attribute
            const label = row.querySelector(`label[for="${oldId}"]`);
            if (label) {
                label.setAttribute('for', newId);
            }
        }
    })
}

// 8. Form Action Handlers
// Handles major form actions like resetting and confirming quotes

function handleStartOver() {
    // This function should reset the entire form to its initial state
    if (confirm("Are you sure you want to start over? All data will be lost.")) {
        // Clear all form inputs
        document.querySelectorAll('.form-control').forEach(input => {
            if (input.type !== "radio")
                input.value = "";
        });
    }

    // Reset radio buttons
    document.querySelectorAll('input[name="collection-type"][value="residential"]').checked = true;
    document.querySelectorAll('input[name="delivery-type"][value="residential"]').checked = true;

    //Reset all but the first parcel
    const parcelRows = document.querySelectorAll('.parcel-row');
    parcelRows.forEach((row, index) => {
        if (index > 0) {
            row.remove();
        }
    });

    // Reset first parcel to default values
    document.getElementById('parcel-type-0').value = "custom";
    document.getElementById('parcel-category-0').value = "standard";
    document.getElementById('length-0').value = 30;
    document.getElementById('width-0').value = 20;
    document.getElementById('height-0').value = 15;
    document.getElementById('weight-0').value = 2.5;

    // Reset parcel count
    appState.parcelCount = 1;

    // Reset dates 
    setInitialDates();

    // Update parcel titles
    updateParcelTitles();

    // Generate new quote ID
    appState.quoteID = generateQuoteID();
    quoteIdElement.textContent = appState.quoteID;

    // Reset to step 1
    goToStep(1);
    
    // Recalculate quote
    calculateQuote();   
}

function handleConfirmQuote() {
    // This function should handle the quote confirmation process
    // Send a confirmation email to the user with quote details
    const senderName = document.getElementById('sender-name').value;
    const senderEmail = document.getElementById('sender-email').value;

    // Show  loading state for better UX (not implemented here)
    setTimeout(() => {
        showConfirmationMessage(senderName, senderEmail);
    }, 1000); // Simulate a delay for email sending

    // should send this email via backend service (not implemented here)
    // 
}

function showConfirmationMessage(senderName, senderEmail) {
    // Display a confirmation message to the user
            // Will come back to this function when I set up backend email service

    alert(`Thank you, ${senderName}! Your delivery
        has been confirmed. A confirmation email has been sent to ${senderEmail}. Your quote reference is ${appState.quoteID}.`);
    // Additional logic for quote confirmation can be added here
}

// 9. Quote Calculation Logic
// Computes the quote based on form inputs and updates the display
function validateStep1() {
    const requiredFields = [
        {id: 'collection-address', name: 'Collection Address'},
        {id: 'delivery-address', name: 'Delivery Address'},
        {id: 'sender-email', name: 'Sender Email'},
        {id: 'sender-phone', name: 'Sender Phone'},
        {id: 'collection-date', name: 'Collection Date'},
        {id: 'delivery-date', name: 'Delivery Date'}
    ];

    const missingFields = [];

    //Check each required field 
    requiredFields.forEach(field => {
        const input = document.getElementById(field.id);
        if (!input.value.trim()) {
            missingFields.push(field.name);
        }
    });

    // Validate email format
    const emailInput = document.getElementById('sender-email');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailInput.value && !emailPattern.test(emailInput.value)) {
        alert('Please enter a valid email address.');
        return false;
    }

    return true;
}

function validateStep2(){
    let isValid = true;
    let errorMessage = '';

    for (let i = 0; i < appState.parcelCount; i++) {
        const length = document.getElementById(`length-${i}`).value;
        const width = document.getElementById(`width-${i}`).value;
        const height = document.getElementById(`height-${i}`).value;
        const weight = document.getElementById(`weight-${i}`).value;

        // check for empty values
        if (!length || !width || !height || !weight) {
            isValid = false;
            errorMessage += `Please fill in all dimensions and weight for Parcel ${i + 1}.\n`;
            break; // Skip further validation for this parcel
        }

        const weightNum = parseFloat(weight);

        // weight max value = 100 kg
        if (weightNum > 100)
        {
            isValid = false;
            errorMessage += `Weight for Parcel ${i + 1} exceeds the maximum limit of 100 kg.\n`;
            break;
        }
        else if (weightNum <= 0) {
            isValid = false;
            errorMessage += `Weight for Parcel ${i + 1} must be greater than 0 kg.\n`;
            break;
        }

        // length max value = 200 cm
        const lengthNum = parseFloat(length);

        if (lengthNum > 200) {
            isValid = false;
            errorMessage += `Length for Parcel ${i + 1} exceeds the maximum limit of 200 cm.\n`;
            break;
        }
        else if (lengthNum <= 0) {
            isValid = false;
            errorMessage += `Length for Parcel ${i + 1} must be greater than 0 cm.\n`;
            break;
        }


        // width max value = 200 cm
        const widthNum = parseFloat(width);

        if (widthNum > 200) {
            isValid = false;
            errorMessage += `Width for Parcel ${i + 1} exceeds the maximum limit of 200 cm.\n`;
            break;
        }
        else if (widthNum <= 0) {
            isValid = false;
            errorMessage += `Width for Parcel ${i + 1} must be greater than 0 cm.\n`;
            break;
        }

        // height max value = 200 cm
        const heightNum = parseFloat(height);
        
        if (heightNum > 200) {
            isValid = false;
            errorMessage += `Height for Parcel ${i + 1} exceeds the maximum limit of 200 cm.\n`;
            break;
        }
        else if (heightNum <= 0) {
            isValid = false;
            errorMessage += `Height for Parcel ${i + 1} must be greater than 0 cm.\n`;
            break;
        }

        if (!isValid) {
            alert(errorMessage);
        }
    }
    
    return isValid;
}

// 10. Quote Calculation Logic
// Computes the quote based on form inputs and updates the display
// Based on dimensions, weight, parcel type/category, distance, and other factors
function calculateQuote() {
    // This function should calculate the quotes based on the form inputs and update the display
    quoteItemsContainer.innerHTML = ''; // Clear previous quote items

    let subtotal = 0;
    const quoteItems = []; // Array to hold the items for the quote summary

    for (let i = 0; i < appState.parcelCount; i++) {
        const parcelType = document.getElementById(`parcel-type-${i}`).value || 'custom';
        const parcelCategory = document.getElementById(`parcel-category-${i}`).value || 'standard';
        const length = parseFloat(document.getElementById(`length-${i}`).value) || 0;
        const width = parseFloat(document.getElementById(`width-${i}`).value) || 0;
        const height = parseFloat(document.getElementById(`height-${i}`).value) || 0;
        const weight = parseFloat(document.getElementById(`weight-${i}`).value) || 0;

        // Calculate parcel volumetric weight (standard formula)
        const volumeWeight = (length * width * height) / 5000; // in kg

        // Determine chargeable weight (greater of actual or volumetric)
        const chargeableWeight = Math.max(weight, volumeWeight);

        // Calculate the base price based on parcel type and category
        let basePrice = calculateBasePrice(parcelType, parcelCategory);

        // Calculate parcel price based on chargeable weight
        const categoryMultiplier = getCategoryMultiplier(parcelCategory);
        
        // Apply distance/surcharge factors
        const distanceFactor = getDistanceFactor();
        
        // Calculate final parcel price
        const parcelPrice = basePrice * categoryMultiplier * distanceFactor;
        subtotal += parcelPrice;
        
        // Store parcel data for display
        quoteItems.push({
            index: i,
            type: parcelType,
            weight: weight,
            price: parcelPrice
        });
    }
    
    // Calculate additional charges
    const fuelSurcharge = subtotal * 0.12; // 12% fuel surcharge (standard)
    const vat = (subtotal + fuelSurcharge) * 0.15; // 15% VAT (South African rate)
    const total = subtotal + fuelSurcharge + vat;
    
    // Update application state with calculations
    appState.calculations = {
        subtotal,
        fuelSurcharge,
        vat,
        total
    };
    
    // Update the UI with calculated prices
    updateQuoteDisplay(quoteItems);
}

// Calculates the items on the parcel types
function calculateBasePrice(parcelType, parcelCategory) {
    // Parcel type base prices
    const priceMap = {
        'custom': 50,
        'envelope': 30,
        'small': 60,
        'medium': 90,
        'large': 120,
        'pallet': 200
    };

    return priceMap[parcelType] || priceMap.custom;    
}

// returns the category multiplier
function getCategoryMultiplier(parcelCategory) {
    const categoryMultipliers = {
        'standard': 1.0,
        'fragile': 1.2,
        'perishable': 1.3,
        'hazardous': 1.5
    };

    return categoryMultipliers[parcelCategory] || categoryMultipliers.standard;
}

// returns the distance factor based on collection and delivery locations
function getDistanceFactor() {
    // For simplicity, return a fixed factor
    // In a real application, this would calculate based on addresses
    return 1.0; // No distance surcharge
}

// Updates the quote display section with calculated values
function updateQuoteDisplay(quoteItems) {
    // Clear previous items
    quoteItemsContainer.innerHTML = '';

    // Add each quote item to the display
    quoteItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.classList.add('quote-item');
        itemElement.innerHTML = `
            <div>Parcel ${item.index + 1} (${item.type}) - Weight: ${item.weight.toFixed(2)} kg</div>
            <div>Price: R${item.price.toFixed(2)}</div>
        `;
        quoteItemsContainer.appendChild(itemElement);
    });

    // Update totals
    subtotalElement.textContent = `R${appState.calculations.subtotal.toFixed(2)}`;
    fuelSurchargeElement.textContent = `R${appState.calculations.fuelSurcharge.toFixed(2)}`;
    vatElement.textContent = `R${appState.calculations.vat.toFixed(2)}`;
    totalElement.textContent = `R${appState.calculations.total.toFixed(2)}`;
}

// 11. Initialize Application
// Initializes the application when everything is filled in
// Start the application when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);
