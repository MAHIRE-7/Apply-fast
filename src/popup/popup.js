const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
const profileForm = document.getElementById('profile-form');
const autofillBtn = document.getElementById('autofill-btn');

let experienceCount = 0;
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

function addExperience(data = {}) {
  const div = document.createElement('div');
  div.className = 'entry-block';
  div.innerHTML = `
    <input type="text" class="exp-title" placeholder="Job Title" value="${data.title || ''}">
    <input type="text" class="exp-company" placeholder="Company" value="${data.company || ''}">
    <input type="text" class="exp-location" placeholder="Location" value="${data.location || ''}">
    <input type="month" class="exp-from" placeholder="From" value="${data.from || ''}">
    <input type="month" class="exp-to" placeholder="To" value="${data.to || ''}">
    <label><input type="checkbox" class="exp-current" ${data.current ? 'checked' : ''}> Currently work here</label>
    <textarea class="exp-desc" placeholder="Role Description" rows="3">${data.description || ''}</textarea>
    <button type="button" class="btn-remove">Remove</button>
  `;
  div.querySelector('.btn-remove').addEventListener('click', () => div.remove());
  document.getElementById('experience-list').appendChild(div);
}

function addEducation(data = {}) {
  const div = document.createElement('div');
  div.className = 'entry-block';
  div.innerHTML = `
    <input type="text" class="edu-school" placeholder="School/University" value="${data.school || ''}">
    <input type="text" class="edu-degree" placeholder="Degree" value="${data.degree || ''}">
    <input type="text" class="edu-field" placeholder="Field of Study" value="${data.field || ''}">
    <input type="text" class="edu-gpa" placeholder="GPA/Result" value="${data.gpa || ''}">
    <input type="number" class="edu-from" placeholder="From Year" value="${data.from || ''}">
    <input type="number" class="edu-to" placeholder="To Year" value="${data.to || ''}">
    <button type="button" class="btn-remove">Remove</button>
  `;
  div.querySelector('.btn-remove').addEventListener('click', () => div.remove());
  document.getElementById('education-list').appendChild(div);
}

function addCertification(data = {}) {
  const div = document.createElement('div');
  div.className = 'entry-block';
  div.innerHTML = `
    <input type="text" class="cert-name" placeholder="Certification Name" value="${data.name || ''}">
    <input type="text" class="cert-number" placeholder="Certificate Number" value="${data.number || ''}">
    <input type="date" class="cert-issued" placeholder="Issued Date" value="${data.issued || ''}">
    <input type="date" class="cert-expires" placeholder="Expiration Date" value="${data.expires || ''}">
    <button type="button" class="btn-remove">Remove</button>
  `;
  div.querySelector('.btn-remove').addEventListener('click', () => div.remove());
  document.getElementById('certification-list').appendChild(div);
}

document.getElementById('add-experience').addEventListener('click', () => addExperience());
document.getElementById('add-education').addEventListener('click', () => addEducation());
document.getElementById('add-certification').addEventListener('click', () => addCertification());

chrome.storage.sync.get('profile', (data) => {
  if (data.profile) {
    Object.keys(data.profile).forEach(key => {
      const field = document.getElementById(key);
      if (field) field.value = data.profile[key] || '';
    });
    if (data.profile.experiences) {
      data.profile.experiences.forEach(exp => addExperience(exp));
    } else {
      addExperience();
    }
    if (data.profile.educations) {
      data.profile.educations.forEach(edu => addEducation(edu));
    } else {
      addEducation();
    }
    if (data.profile.certifications) {
      data.profile.certifications.forEach(cert => addCertification(cert));
    }
  } else {
    addExperience();
    addEducation();
  }
});

profileForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const experiences = Array.from(document.querySelectorAll('.entry-block')).filter(el => el.querySelector('.exp-title')).map(el => ({
    title: el.querySelector('.exp-title').value,
    company: el.querySelector('.exp-company').value,
    location: el.querySelector('.exp-location').value,
    from: el.querySelector('.exp-from').value,
    to: el.querySelector('.exp-to').value,
    current: el.querySelector('.exp-current').checked,
    description: el.querySelector('.exp-desc').value
  }));
  
  const educations = Array.from(document.querySelectorAll('.entry-block')).filter(el => el.querySelector('.edu-school')).map(el => ({
    school: el.querySelector('.edu-school').value,
    degree: el.querySelector('.edu-degree').value,
    field: el.querySelector('.edu-field').value,
    gpa: el.querySelector('.edu-gpa').value,
    from: el.querySelector('.edu-from').value,
    to: el.querySelector('.edu-to').value
  }));
  
  const certifications = Array.from(document.querySelectorAll('.entry-block')).filter(el => el.querySelector('.cert-name')).map(el => ({
    name: el.querySelector('.cert-name').value,
    number: el.querySelector('.cert-number').value,
    issued: el.querySelector('.cert-issued').value,
    expires: el.querySelector('.cert-expires').value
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
    linkedin: document.getElementById('linkedin').value,
    github: document.getElementById('github').value,
    portfolio: document.getElementById('portfolio').value,
    skills: document.getElementById('skills').value,
    experiences,
    educations,
    certifications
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
