chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'autofill') {
    const count = autofillForm(request.profile);
    sendResponse({ success: true, count });
  }
  return true;
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'autofill') {
    const count = autofillForm(request.profile);
    sendResponse({ success: true, count });
  }
  return true;
});

function autofillForm(profile) {
  let filledCount = 0;

  const fieldMap = {
    firstName: ['given', 'first_name', 'firstname', 'fname'],
    lastName: ['family', 'last_name', 'lastname', 'lname', 'surname'],
    fullName: ['legal_name', 'full_name', 'fullname', 'name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['phone_number', 'phonenumber', 'phone', 'mobile', 'tel'],
    address: ['address_line', 'address1', 'street', 'address'],
    city: ['city', 'town'],
    state: ['state', 'province'],
    zipCode: ['postal', 'zip', 'postcode'],
    country: ['country'],
    linkedin: ['linkedin'],
    github: ['github'],
    portfolio: ['website', 'portfolio'],
    skills: ['skill'],
    jobTitle: ['job_title', 'title', 'position', 'role'],
    company: ['company', 'employer', 'organization'],
    location: ['location', 'work_location'],
    roleDescription: ['description', 'role_description', 'responsibilities'],
    school: ['school', 'university', 'college', 'institution'],
    degree: ['degree', 'qualification'],
    field: ['field', 'major', 'study'],
    gpa: ['gpa', 'result', 'grade'],
    certification: ['certification', 'certificate'],
    certNumber: ['certification_number', 'certificate_number', 'cert_number'],
    hearAbout: ['hear_about', 'how_did_you_hear']
  };

  document.querySelectorAll('input[type="radio"]').forEach(radio => {
    const identifier = (radio.name + ' ' + radio.id + ' ' + radio.value + ' ' + (radio.labels?.[0]?.textContent || '')).toLowerCase();
    if (identifier.includes('previous') && (identifier.includes('no') || radio.value.toLowerCase() === 'no')) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
      filledCount++;
    }
  });

  document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    const identifier = (checkbox.name + ' ' + checkbox.id + ' ' + (checkbox.labels?.[0]?.textContent || '')).toLowerCase();
    if (profile.experiences?.[0]?.current && identifier.includes('current')) {
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      filledCount++;
    }
  });

  const fields = document.querySelectorAll('input:not([type="radio"]):not([type="checkbox"]):not([type="submit"]):not([type="button"]), textarea, select');

  fields.forEach(field => {
    if (field.type === 'hidden' || (field.value && field.value.trim() !== '')) return;

    const label = field.labels?.[0]?.textContent || '';
    const identifier = (field.name + ' ' + field.id + ' ' + field.placeholder + ' ' + label).toLowerCase();

    for (const [key, keywords] of Object.entries(fieldMap)) {
      if (keywords.some(kw => identifier.includes(kw))) {
        let value = profile[key];
        
        if (key === 'jobTitle' && profile.experiences?.[0]) value = profile.experiences[0].title;
        if (key === 'company' && profile.experiences?.[0]) value = profile.experiences[0].company;
        if (key === 'location' && profile.experiences?.[0]) value = profile.experiences[0].location;
        if (key === 'roleDescription' && profile.experiences?.[0]) value = profile.experiences[0].description;
        if (key === 'school' && profile.educations?.[0]) value = profile.educations[0].school;
        if (key === 'degree' && profile.educations?.[0]) value = profile.educations[0].degree;
        if (key === 'field' && profile.educations?.[0]) value = profile.educations[0].field;
        if (key === 'gpa' && profile.educations?.[0]) value = profile.educations[0].gpa;
        if (key === 'certification' && profile.certifications?.[0]) value = profile.certifications[0].name;
        if (key === 'certNumber' && profile.certifications?.[0]) value = profile.certifications[0].number;
        
        if (!value) continue;

        if (field.tagName === 'SELECT') {
          const option = Array.from(field.options).find(opt => 
            opt.value.toLowerCase().includes(value.toLowerCase()) ||
            opt.text.toLowerCase().includes(value.toLowerCase())
          );
          if (option) {
            field.value = option.value;
            field.dispatchEvent(new Event('change', { bubbles: true }));
            filledCount++;
          }
        } else if (field.type === 'month' && profile.experiences?.[0]) {
          if (identifier.includes('from') || identifier.includes('start')) {
            field.value = profile.experiences[0].from;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            filledCount++;
          } else if (identifier.includes('to') || identifier.includes('end')) {
            field.value = profile.experiences[0].to;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            filledCount++;
          }
        } else if (field.type === 'number' && profile.educations?.[0]) {
          if (identifier.includes('from') || identifier.includes('start')) {
            field.value = profile.educations[0].from;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            filledCount++;
          } else if (identifier.includes('to') || identifier.includes('end')) {
            field.value = profile.educations[0].to;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            filledCount++;
          }
        } else if (field.type === 'date' && profile.certifications?.[0]) {
          if (identifier.includes('issue') || identifier.includes('issued')) {
            field.value = profile.certifications[0].issued;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            filledCount++;
          } else if (identifier.includes('expir')) {
            field.value = profile.certifications[0].expires;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            filledCount++;
          }
        } else {
          field.value = value;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
          filledCount++;
        }
        break;
      }
    }
  });

  return filledCount;
}
