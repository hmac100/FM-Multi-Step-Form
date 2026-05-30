
const sidebarContainer = document.querySelector('.step-selector-container')
const formFooter = document.querySelector('.form-footer')
const sidebarIcons = document.querySelectorAll('.select-icon')
const steps = [
  document.querySelector('.step-1-content'),
  document.querySelector('.step-2-content'),
  document.querySelector('.step-3-content'),
  document.querySelector('.step-4-content'),
  document.querySelector('.step-5-content')
]
const planToggle = document.getElementById('plan-toggle')
const monthlyLabel = document.getElementById('monthly-label')
const yearlyLabel = document.getElementById('yearly-label')
const planPrices = document.querySelectorAll('.plan-cost')
const addonPrices = document.querySelectorAll('.addon-cost')
const yearlyBonuses = document.querySelectorAll('.yearly-bonus')

const step4PlanSummary = document.querySelector('.plan-summary')
const step4TotalSummary = document.querySelector('.total-summary-container')

// form
const form  = document.querySelector('.person-details-form')
const formInputs = {
  'name': { regex: /^[a-zA-Z\s\-']{3,}$/, msg: 'Valid name required' }, 
  'email': { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Valid email required' },
  'phone-number': { regex: /^[\d\s+()-]+$/, msg: 'Valid phone format required' }
}

// buttons
const nextStepBtn = document.querySelector('.next-step-btn')
const goBackBtn = document.querySelector('.go-back-btn')
const confirmBtn = document.querySelector('.confirm-btn')

let currentStepIndex = 0


function formValidate(input){
   const formInput = formInputs[input.id]
   // guard clause for other potential inputs
   if(!formInput) return true

   const errorEl = document.getElementById(`${input.id}-error`)
   const val = input.value.trim()
  
  
  const triggerError = (msg) => {
    input.classList.add('error-border')
    errorEl.textContent = msg
    
    //restart CSS animation
    errorEl.classList.remove('show-error') 
    void errorEl.offsetWidth; // force browser to redraw, reset animation
    errorEl.classList.add('show-error')
  };

  if (!val) {
    triggerError('This field is required')
    return false
    
  } else if (!formInput.regex.test(val)) {
    triggerError(formInput.msg)
    return false 
  }
  
  // If valid, clear everything
  input.classList.remove('error-border')
  errorEl.textContent = ''
  errorEl.classList.remove('show-error')
  
  return true
}


function manageSidebarDisabledState() {
  const step1Inputs = document.querySelectorAll('.step-1-content input')
  let isStep1Valid = true

  // Silently check if everything in step 1 passes your regex rules
  step1Inputs.forEach(input => {
    const config = formInputs[input.id]
    const val = input.value.trim()
    if (!val || (config && !config.regex.test(val))) {
      isStep1Valid = false
    }
  });

  // Toggle disabled property ONLY on steps 2, 3, and 4 (index > 0)
  sidebarIcons.forEach((icon, index) => {
    if (index > 0) {
      icon.disabled = !isStep1Valid;
    }
  });
}

form.addEventListener('input', (e) => {
  //  trigger if  event originated from an input inside step 1
  if (e.target.matches('.step-1-content input')) {
    manageSidebarDisabledState()
  }
});
form.addEventListener('focusout', (e) => {
  if (e.target.matches('.step-1-content input')) {
    // triggers  err msg  when clicked away from input
    formValidate(e.target)
  }
});


// Prevent default -  hitting "Enter" 
form.addEventListener('submit', (e) => {
  e.preventDefault();
});

// sidebar navigation
sidebarContainer.addEventListener('click', (e)=> {

  if (e.target.disabled) return;
 if(e.target.classList.contains('select-icon')) {

 // step 1 guard
   if (currentStepIndex === 0) {
     const step1Inputs = document.querySelectorAll('.step-1-content input');
     let isStepValid = true;

     step1Inputs.forEach(input => {
       if (!formValidate(input)) isStepValid = false;
     });
      
     if (!isStepValid) return; // Stop the execution if Step 1 is invalid
   }



  // step number from  data-step attr, convert to zero-based index
   const targetStep = parseInt(e.target.dataset.step)-1
   nextStepNav(targetStep)
 }
})

// toggle monthly-yearly
let yearlyPlan = false
planToggle.addEventListener('click', (e)=> {
 yearlyPlan = e.target.checked

 monthlyLabel.classList.toggle('active', !yearlyPlan)
 yearlyLabel.classList.toggle('active',yearlyPlan)

if(yearlyPlan === true) {
  planPrices.forEach(price => price.textContent = price.dataset.yearly)
  addonPrices.forEach(price => price.textContent = price.dataset.yearly)
  yearlyBonuses.forEach(bonus => bonus.classList.remove('invisible-bonus'))
}
else {
  planPrices.forEach(price => price.textContent = price.dataset.monthly)
  addonPrices.forEach(price => price.textContent = price.dataset.monthly)
  yearlyBonuses.forEach(bonus => bonus.classList.add('invisible-bonus'))
}
})





// nav function
function nextStepNav(targetIndex) { 
currentStepIndex = targetIndex

steps.forEach((step, index) => step.classList.toggle('hidden', index !== currentStepIndex))
 

sidebarIcons.forEach((icon ,index) => {
const activeIndex = Math.min(currentStepIndex,3)
icon.classList.toggle('active', index === activeIndex)
})


goBackBtn.classList.toggle('hidden', currentStepIndex === 0 || currentStepIndex === 4)
nextStepBtn.classList.toggle('hidden', currentStepIndex === 3 || currentStepIndex === 4)
confirmBtn.classList.toggle('hidden', currentStepIndex !== 3)
}

// COMBINED Next Button Logic
nextStepBtn.addEventListener('click', () => {
  // If  Step 1, run validation first
  if (currentStepIndex === 0) {
    const step1Inputs = document.querySelectorAll('.step-1-content input')
    let isStepValid = true

    step1Inputs.forEach(input => {
      if (!formValidate(input)) isStepValid = false;
    });

    // Stop if form invalid
    if (!isStepValid) return
  }

  // If validation passes 
  if (currentStepIndex < steps.length - 1) {
    nextStepNav(currentStepIndex + 1)
  }
if(currentStepIndex === 3) {
updatePlanSummary()
}
});



goBackBtn.addEventListener('click', ()=> {
  if(currentStepIndex > 0) {
    nextStepNav(currentStepIndex - 1)
  }
})

// confirm btn
confirmBtn.addEventListener('click', (e) => {
  e.preventDefault()
  nextStepNav(4)
  formFooter.classList.add('hidden')

})


function updatePlanSummary(){
  //extract plans
const selectedPlanInput = document.querySelector('input[name="plan-costs"]:checked')
const planName = selectedPlanInput ? selectedPlanInput.value : 'Arcade'

const planContainer = selectedPlanInput ? selectedPlanInput.closest('.plan-item') : null
const planPriceElement = planContainer ?planContainer.querySelector('.plan-cost') : null

let planPriceString = ''
if(planPriceElement) {
 planPriceString =  yearlyPlan ? planPriceElement.dataset.yearly : planPriceElement.dataset.monthly

} else {
  planPriceString = yearlyPlan ? '$90/yr' : '$9/mo' // Fallback values
}
 


//extract addons
const checkedAddons = []

const checkedAddonInputs = document.querySelectorAll('input[name="addons"]:checked')

checkedAddonInputs.forEach(input => {
 const addonContainer = input.closest('.addon-item')
 const addonName = addonContainer.querySelector('.addon-title').textContent 
 const addonPriceElement = addonContainer.querySelector('.addon-cost')


let addonPriceString
if(yearlyPlan === true){
  addonPriceString = addonPriceElement.dataset.yearly 
} else {
  addonPriceString = addonPriceElement.dataset.monthly
}

checkedAddons.push({
  name:addonName, 
  price: addonPriceString
})
})


console.log("Selected Plan:", planName)
console.log("Price String:", planPriceString)
console.log("Selected Add-ons:", checkedAddons)


function getNumber(pricestring){
  // \d = "digit"  + = "one or more in a row"
    //  finds  "9" inside "$9/mo" or "90" inside "$90/yr"

 const numberMatch = pricestring.match(/\d+/)
    return numberMatch ? parseInt(numberMatch[0]) : 0;
}
    // convert to  number
    const planPriceNumber = getNumber(planPriceString)

    let totalPrice = planPriceNumber

    // loop through checked addons -add price to total
     checkedAddons.forEach(addon => {
      const addonPriceNumber = getNumber(addon.price)
      totalPrice += addonPriceNumber
     })

    console.log("Final Total Number:", totalPrice)


let summaryHTML = `
  <div class="plan-container">
  <div class="plan-name-change-btn-group"> 
       <h3 class="plan-name">${planName} ${yearlyPlan ? '(Yearly)' : '(Monthly)'}</h3>
       <button class="change-btn">Change</button>
    </div>
      <p class="plan-price">${planPriceString}</p>
    </div>
`


checkedAddons.forEach(addon => {
summaryHTML += `
  <div class="addon-container">
        <p class="addon-name">${addon.name}</p>
        <p class="addon-price">${addon.price}</p>
      </div>
    `
})


const totalHTML = `
  <div class="total-container">
      <p class="total-title">Total ${yearlyPlan ? '(per year)' : '(per month)'}</p>
      <p class="total-price">+$${totalPrice}${yearlyPlan ?'/yr' :'/mo'}</p>
    </div>
`
step4PlanSummary.innerHTML = summaryHTML
step4TotalSummary.innerHTML = totalHTML

}

nextStepNav(0)
manageSidebarDisabledState()

// Change Button Functionality
step4PlanSummary.addEventListener('click', (e) => {
  if (e.target.classList.contains('change-btn')) {
    e.preventDefault();
    nextStepNav(1); // Step 2 index
  }
});

