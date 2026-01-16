const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
const profileForm = document.getElementById('profile-form');
const autofillBtn = document.getElementById('autofill-btn');

let educationCount = 0;
let certificationCount = 0;

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const tabName = tab.dataset.tab;
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(tc => tc.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
  });
});

function addEducation(data = {}) {
  const id = educationCount++;
  const div = document.createElement('div');
  div.className = 'entry-block';
  div.innerHTML = `
    <input type="text" class="edu-degree" placeholder="Degree" value="${data.degree || ''}">
    <input type="text" class="edu-university" placeholder="University" value="${data.university || ''}">
    <input type="date" class="edu-start" placeholder="Start Date" value="${data.startDate || ''}">
    <input type="date" class="edu-end" placeholder="End Date" value="${data.endDate || ''}">
    <button type="button" class="btn-remove">Remove</button>
  `;
  div.querySelector('.btn-remove').addEventListener('click', () => div.remove());
  document.getElementById('education-list').appendChild(div);
}

function addCertification(data = {}) {
  const id = certificationCount++;
  const div = document.createElement('div');
  div.className = 'entry-block';
  div.innerHTML = `
    <input type="text" class="cert-name" placeholder="Certification Name" value="${data.name || ''}">
    <input type="text" class="cert-issuer" placeholder="Issuing Organization" value="${data.issuer || ''}">
    <input type="text" class="cert-number" placeholder="Certificate Number" value="${data.number || ''}">
    <input type="date" class="cert-date" placeholder="Issue Date" value="${data.date || ''}">
    <button type="button" class="btn-remove">Remove</button>
  `;
  div.querySelector('.btn-remove').addEventListener('click', () => div.remove());
  document.getElementById('certification-list').appendChild(div);
}

document.getElementById('add-education').addEventListener('click', () => addEducation());
document.getElementById('add-certification').addEventListener('click', () => addCertification());

chrome.storage.sync.get('profile', (data) => {
  if (data.profile) {
    Object.keys(data.profile).forEach(key => {
      const field = document.getElementById(key);
      if (field) field.value = data.profile[key];
    });
    if (data.profile.educations) {
      data.profile.educations.forEach(edu => addEducation(edu));
    }
    if (data.profile.certifications) {
      data.profile.certifications.forEach(cert => addCertification(cert));
    }
  }
  if (!document.querySelectorAll('.edu-degree').length) addEducation();
});

profileForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const educations = Array.from(document.querySelectorAll('.entry-block')).filter(el => el.querySelector('.edu-degree')).map(el => ({
    degree: el.querySelector('.edu-degree').value,
    university: el.querySelector('.edu-university').value,
    startDate: el.querySelector('.edu-start').value,
    endDate: el.querySelector('.edu-end').value
  }));
  
  const certifications = Array.from(document.querySelectorAll('.entry-block')).filter(el => el.querySelector('.cert-name')).map(el => ({
    name: el.querySelector('.cert-name').value,
    issuer: el.querySelector('.cert-issuer').value,
    number: el.querySelector('.cert-number').value,
    date: el.querySelector('.cert-date').value
  }));
  
  const profile = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    fullName: document.getElementById('firstName').value + ' ' + document.getElementById('lastName').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    address: document.getElementById('address').value,
    city: document.getElementById('city').value,
    state: document.getElementById('state').value,
    zipCode: document.getElementById('zipCode').value,
    country: document.getElementById('country').value,
    dob: document.getElementById('dob').value,
    linkedin: document.getElementById('linkedin').value,
    github: document.getElementById('github').value,
    portfolio: document.getElementById('portfolio').value,
    currentCompany: document.getElementById('currentCompany').value,
    currentTitle: document.getElementById('currentTitle').value,
    yearsExperience: document.getElementById('yearsExperience').value,
    skills: document.getElementById('skills').value,
    experience: document.getElementById('experience').value,
    educations,
    certifications,
    workAuthorization: document.getElementById('workAuthorization').value,
    veteranStatus: document.getElementById('veteranStatus').value,
    disability: document.getElementById('disability').value,
    gender: document.getElementById('gender').value,
    ethnicity: document.getElementById('ethnicity').value
  };

  chrome.storage.sync.set({ profile }, () => {
    const status = document.getElementById('save-status');
    status.textContent = 'Profile saved successfully!';
    status.className = 'status success';
    setTimeout(() => status.textContent = '', 3000);
  });
});

autofillBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.storage.sync.get('profile', (data) => {
    if (!data.profile) {
      const status = document.getElementById('autofill-status');
      status.textContent = 'Please save your profile first!';
      status.className = 'status error';
      return;
    }

    chrome.tabs.sendMessage(tab.id, { action: 'autofill', profile: data.profile }, (response) => {
      const status = document.getElementById('autofill-status');
      if (response && response.success) {
        status.textContent = `Filled ${response.count} fields!`;
        status.className = 'status success';
      } else {
        status.textContent = 'Autofill completed';
        status.className = 'status success';
      }
      setTimeout(() => status.textContent = '', 3000);
    });
  });
});
