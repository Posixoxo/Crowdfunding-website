// ==================== INITIALIZATION ====================
const state = {
  totalFunds: 0,
  totalBackers: 0,
  daysLeft: 30,
  goalAmount: 100000,
  pledges: {
    bamboo: { left: 150, minAmount: 25, name: 'Bamboo Stand' },
    black: { left: 100, minAmount: 75, name: 'Black Edition Stand' },
    mahogany: { left: 50, minAmount: 200, name: 'Mahogany Special Edition' }
  }
};

// ==================== ADD REQUIRED STYLES ====================
function addCustomStyles() {
  let styleElement = document.getElementById('crowdfunding-custom-styles');
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = 'crowdfunding-custom-styles';
    document.head.appendChild(styleElement);
  }
  
  styleElement.textContent = `
    /* Hide modals by default */
    .modal-section {
      display: none;
      position: fixed;
      top: 90px;
      left: 0;
      right: 0;
      z-index: 1000;
      max-height: calc(100vh - 100px);
      overflow-y: auto;
      opacity: 0;
      transition: opacity 0.3s ease-in-out;
    }
    
    .modal-section.active {
      display: block;
      opacity: 1;
    }
    
    .success-modal-section {
      display: none;
      position: fixed;
      top: 150px;
      left: 0;
      right: 0;
      z-index: 1000;
      opacity: 0;
      transition: opacity 0.3s ease-in-out;
    }
    
    .success-modal-section.active {
      display: block;
      opacity: 1;
    }
    
    /* Custom radio button color */
    .radio-btn:checked {
      accent-color: hsl(176, 72%, 28%);
    }
    
    /* Selected modal container border */
    .modal-container.selected {
      border: 1px solid hsl(176, 50%, 47%) !important;
    }
    
    /* Selected pledge animation */
    .selected-pledge {
      display: none;
      opacity: 0;
      transition: opacity 0.3s ease-in-out;
    }
    
    .selected-pledge.active {
      display: block;
      opacity: 1;
    }
    
    @media (min-width: 1024px) {
      .modal-section {    
        left: 0;
        right: 0;
        max-width: 60%;
        margin: 90px auto;
      }
      
      .success-modal-section {
        left: 0;
        right: 0;
        max-width: 60%;
        margin: 240px auto;
      }
    }
  `;
}

// ==================== DOM ELEMENTS ====================
const elements = {
  // Project funds
  fundsAccumulation: document.querySelector('.funds-accumulation'),
  numberOfDonators: document.querySelector('.no-of-donators'),
  daysLeftElement: document.querySelector('.days-left'),
  
  // Pledges sections
  pledgesContainers: document.querySelectorAll('.pledges'),
  pledgesLeftElements: document.querySelectorAll('.pledges-left'),
  selectRewardButtons: document.querySelectorAll('.select-reward'),
  
  // Modal sections
  modalSection: document.querySelector('.modal-section'),
  successModalSection: document.querySelector('.success-modal-section'),
  modalOverlay: document.querySelector('.menu-overlay'),
  closeModal: document.querySelector('.o-close'),
  gotItBtn: document.getElementById('gotItBtn'),
  backProjectBtn: document.querySelector('.btn-back-project'),
  
  // Modal containers
  modalContainers: document.querySelectorAll('.modal-container'),
  
  // Radio buttons
  noRewardRadio: document.getElementById('no-reward'),
  rewardRadio: document.getElementById('reward'),
  reward1Radio: document.getElementById('reward1'),
  reward2Radio: document.getElementById('reward2'),
  
  // Selected pledge containers
  selectedPledgeContainers: document.querySelectorAll('.selected-pledge'),
  inputAmounts: document.querySelectorAll('.input-amount'),
  continueButtons: document.querySelectorAll('.continue-btn'),
  
  // Hamburger menu
  hamburger: document.getElementById('hamburger'),
  closeMenu: document.getElementById('close'),
  menuOverlay: document.getElementById('menuOverlay'),
  menuContainer: document.getElementById('menuContainer'),
  
  // Bookmark
  bookmarkMobile: document.getElementById('bookmarkMobile'),
  bookmarkDesktop: document.getElementById('bookmarkDesktop')
};

// ==================== INITIALIZE STATE ====================
function initializeState() {
  // Reset all values
  state.totalFunds = 0;
  state.totalBackers = 0;
  state.daysLeft = 30;
  
  // Update DOM
  updateDisplay();
  updateProgressBar();
  
  // Start countdown timer
  startDaysCountdown();
  
  // Update all pledge stocks
  updatePledgeStocks();
}

// ==================== UPDATE DISPLAY ====================
function updateDisplay() {
  elements.fundsAccumulation.textContent = `$${state.totalFunds.toLocaleString()}`;
  elements.numberOfDonators.textContent = state.totalBackers.toLocaleString();
  elements.daysLeftElement.textContent = state.daysLeft;
}

// ==================== PROGRESS BAR ====================
function updateProgressBar() {
  const progressPercentage = Math.min((state.totalFunds / state.goalAmount) * 100, 100);
  
  let styleElement = document.getElementById('progress-bar-style');
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = 'progress-bar-style';
    document.head.appendChild(styleElement);
  }
  
  styleElement.textContent = `
    .slider::before {
      width: ${progressPercentage}% !important;
    }
  `;
}

// ==================== DAYS COUNTDOWN ====================
function startDaysCountdown() {
  const startTime = Date.now();
  const endTime = startTime + (state.daysLeft * 24 * 60 * 60 * 1000);
  
  setInterval(() => {
    const now = Date.now();
    const timeLeft = endTime - now;
    
    if (timeLeft <= 0) {
      state.daysLeft = 0;
      elements.daysLeftElement.textContent = '0';
      return;
    }
    
    const daysRemaining = Math.ceil(timeLeft / (24 * 60 * 60 * 1000));
    state.daysLeft = daysRemaining;
    elements.daysLeftElement.textContent = daysRemaining;
  }, 1000 * 60 * 60);
}

// ==================== PLEDGE STOCK MANAGEMENT ====================
function updatePledgeStocks() {
  const pledgeData = [
    { index: 0, type: 'bamboo' },
    { index: 1, type: 'black' },
    { index: 2, type: 'mahogany' }
  ];
  
  pledgeData.forEach(({ index, type }) => {
    const leftCount = state.pledges[type].left;
    const pledgeContainer = elements.pledgesContainers[index];
    const pledgeLeftElements = pledgeContainer.querySelectorAll('.pledges-left');
    const selectButtons = pledgeContainer.querySelectorAll('.select-reward');
    
    // Update stock count
    pledgeLeftElements.forEach(el => {
      el.textContent = leftCount;
    });
    
    // Handle out of stock
    if (leftCount <= 0) {
      pledgeContainer.style.opacity = '0.5';
      selectButtons.forEach(btn => {
        btn.textContent = 'Out of Stock';
        btn.disabled = true;
        btn.style.cursor = 'not-allowed';
        btn.style.backgroundColor = 'hsl(0, 0%, 48%)';
      });
    } else {
      pledgeContainer.style.opacity = '1';
      selectButtons.forEach(btn => {
        btn.textContent = 'Select Reward';
        btn.disabled = false;
        btn.style.cursor = 'pointer';
        btn.style.backgroundColor = 'hsl(176, 50%, 47%)';
      });
    }
  });
  
  // Update modal pledge counts
  updateModalPledgeCounts();
}

function updateModalPledgeCounts() {
  // Get all p-left h3 elements in modal containers
  const modalContainers = document.querySelectorAll('.modal-container');
  
  // Update Bamboo Stand (second modal container - index 1)
  if (modalContainers[1]) {
    const bambooH3s = modalContainers[1].querySelectorAll('.p-left h3');
    bambooH3s.forEach(h3 => {
      h3.textContent = state.pledges.bamboo.left;
    });
  }
  
  // Update Black Edition Stand (third modal container - index 2)
  if (modalContainers[2]) {
    const blackH3s = modalContainers[2].querySelectorAll('.p-left h3');
    blackH3s.forEach(h3 => {
      h3.textContent = state.pledges.black.left;
    });
  }
  
  // Update Mahogany Special Edition (fourth modal container - index 3)
  if (modalContainers[3]) {
    const mahoganyH3s = modalContainers[3].querySelectorAll('.p-left h3');
    mahoganyH3s.forEach(h3 => {
      h3.textContent = state.pledges.mahogany.left;
    });
  }
}

// ==================== MODAL MANAGEMENT ====================
function showModal(modalElement) {
  modalElement.classList.add('active');
  elements.modalOverlay.classList.add('active');
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  // Force reflow for animation
  setTimeout(() => {
    modalElement.style.opacity = '1';
  }, 10);
}

function hideModal(modalElement) {
  modalElement.style.opacity = '0';
  
  setTimeout(() => {
    modalElement.classList.remove('active');
    elements.modalOverlay.classList.remove('active');
  }, 300);
}

// ==================== PLEDGE SELECTION ====================
elements.selectRewardButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    if (button.textContent === 'Out of Stock') return;
    
    // Reset all selections first
    resetModalSelections();
    
    // Show modal
    showModal(elements.modalSection);
  });
});

// Back project button opens modal
if (elements.backProjectBtn) {
  elements.backProjectBtn.addEventListener('click', () => {
    resetModalSelections();
    showModal(elements.modalSection);
  });
}

// ==================== RESET MODAL SELECTIONS ====================
function resetModalSelections() {
  // Uncheck all radios
  if (elements.noRewardRadio) elements.noRewardRadio.checked = false;
  if (elements.rewardRadio) elements.rewardRadio.checked = false;
  if (elements.reward1Radio) elements.reward1Radio.checked = false;
  if (elements.reward2Radio) elements.reward2Radio.checked = false;
  
  // Hide all selected pledge containers
  elements.selectedPledgeContainers.forEach(container => {
    container.classList.remove('active');
    container.style.opacity = '0';
  });
  
  // Remove border highlight from all modal containers
  elements.modalContainers.forEach(container => {
    container.classList.remove('selected');
  });
  
  // Reset all inputs
  elements.inputAmounts.forEach(input => {
    input.value = '';
    input.style.border = '1px solid hsl(0, 0%, 48%)';
  });
  
  // Reset continue buttons
  elements.continueButtons.forEach(btn => {
    btn.style.opacity = '1';
    btn.style.cursor = 'pointer';
    btn.disabled = false;
  });
}

// ==================== NO REWARD PLEDGE ====================
if (elements.noRewardRadio) {
  elements.noRewardRadio.addEventListener('change', () => {
    if (elements.noRewardRadio.checked) {
      // Highlight selected container
      elements.modalContainers[0].classList.add('selected');
      
      // Close modal and show success after short delay
      setTimeout(() => {
        hideModal(elements.modalSection);
        
        setTimeout(() => {
          // Update stats (just add a backer, no funds)
          state.totalBackers++;
          updateDisplay();
          
          showModal(elements.successModalSection);
        }, 350);
      }, 300);
    }
  });
}

// ==================== REWARD RADIO BUTTONS ====================
const rewardRadios = [elements.rewardRadio, elements.reward1Radio, elements.reward2Radio];

rewardRadios.forEach((radio, index) => {
  if (!radio) return;
  
  radio.addEventListener('change', () => {
    if (radio.checked) {
      // Remove selection from all containers
      elements.modalContainers.forEach(container => {
        container.classList.remove('selected');
      });
      
      // Hide all selected pledge containers
      elements.selectedPledgeContainers.forEach(container => {
        container.classList.remove('active');
        container.style.opacity = '0';
      });
      
      // Highlight selected container (index + 1 because first container is no-reward)
      elements.modalContainers[index + 1].classList.add('selected');
      
      // Show the selected pledge container with animation
      const selectedContainer = elements.selectedPledgeContainers[index];
      setTimeout(() => {
        selectedContainer.classList.add('active');
        setTimeout(() => {
          selectedContainer.style.opacity = '1';
        }, 10);
      }, 50);
    }
  });
});

// ==================== INPUT VALIDATION ====================
elements.inputAmounts.forEach((input, index) => {
  const pledgeTypes = ['bamboo', 'black', 'mahogany'];
  const pledgeType = pledgeTypes[index];
  const minAmount = state.pledges[pledgeType].minAmount;
  
  input.addEventListener('input', () => {
    const value = parseFloat(input.value) || 0;
    const continueBtn = elements.continueButtons[index];
    
    if (value < minAmount) {
      input.style.border = '2px solid red';
      continueBtn.style.opacity = '0.5';
      continueBtn.style.cursor = 'not-allowed';
      continueBtn.disabled = true;
    } else {
      input.style.border = '2px solid hsl(176, 50%, 47%)';
      continueBtn.style.opacity = '1';
      continueBtn.style.cursor = 'pointer';
      continueBtn.disabled = false;
    }
  });
  
  // Add focus/blur events for input color
  input.addEventListener('focus', () => {
    if (!input.style.border.includes('red')) {
      input.style.border = '2px solid hsl(176, 50%, 47%)';
    }
  });
  
  input.addEventListener('blur', () => {
    const value = parseFloat(input.value) || 0;
    if (value >= minAmount) {
      input.style.border = '1px solid hsl(0, 0%, 48%)';
    }
  });
});

// ==================== CONTINUE BUTTONS ====================
elements.continueButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    const input = elements.inputAmounts[index];
    const amount = parseFloat(input.value) || 0;
    const pledgeTypes = ['bamboo', 'black', 'mahogany'];
    const pledgeType = pledgeTypes[index];
    const minAmount = state.pledges[pledgeType].minAmount;
    
    if (amount >= minAmount && state.pledges[pledgeType].left > 0) {
      // Update state
      state.totalFunds += amount;
      state.totalBackers++;
      state.pledges[pledgeType].left--;
      
      // Update display
      updateDisplay();
      updateProgressBar();
      updatePledgeStocks();
      
      // Reset input
      input.value = '';
      input.style.border = '1px solid hsl(0, 0%, 48%)';
      
      // Hide modal and show success
      hideModal(elements.modalSection);
      
      setTimeout(() => {
        resetModalSelections();
        showModal(elements.successModalSection);
      }, 350);
    }
  });
});

// ==================== CLOSE MODAL BUTTONS ====================
if (elements.closeModal) {
  elements.closeModal.addEventListener('click', () => {
    hideModal(elements.modalSection);
    setTimeout(() => {
      resetModalSelections();
    }, 300);
  });
}

if (elements.gotItBtn) {
  elements.gotItBtn.addEventListener('click', () => {
    hideModal(elements.successModalSection);
  });
}

// ==================== OVERLAY CLICK TO CLOSE ====================
if (elements.modalOverlay) {
  elements.modalOverlay.addEventListener('click', () => {
    if (elements.modalSection.classList.contains('active')) {
      hideModal(elements.modalSection);
      setTimeout(() => {
        resetModalSelections();
      }, 300);
    }
    if (elements.successModalSection.classList.contains('active')) {
      hideModal(elements.successModalSection);
    }
  });
}

// ==================== HAMBURGER MENU ====================
if (elements.hamburger) {
  elements.hamburger.addEventListener('click', () => {
    elements.hamburger.classList.add('hidden');
    elements.closeMenu.classList.add('show');
    elements.menuOverlay.classList.add('active');
    elements.menuContainer.classList.add('active');
  });
}

if (elements.closeMenu) {
  elements.closeMenu.addEventListener('click', () => {
    elements.closeMenu.classList.remove('show');
    elements.hamburger.classList.remove('hidden');
    elements.menuOverlay.classList.remove('active');
    elements.menuContainer.classList.remove('active');
  });
}

if (elements.menuOverlay) {
  elements.menuOverlay.addEventListener('click', () => {
    if (elements.menuContainer.classList.contains('active')) {
      elements.closeMenu.classList.remove('show');
      elements.hamburger.classList.remove('hidden');
      elements.menuOverlay.classList.remove('active');
      elements.menuContainer.classList.remove('active');
    }
  });
}

// ==================== BOOKMARK FUNCTIONALITY ====================
if (elements.bookmarkMobile) {
  elements.bookmarkMobile.addEventListener('click', () => {
    elements.bookmarkMobile.classList.toggle('active');
  });
}

if (elements.bookmarkDesktop) {
  elements.bookmarkDesktop.addEventListener('click', () => {
    elements.bookmarkDesktop.classList.toggle('active');
  });
}

// ==================== INITIALIZE ON PAGE LOAD ====================
document.addEventListener('DOMContentLoaded', () => {
  // Add custom styles
  addCustomStyles();
  
  // Initialize state
  initializeState();
});