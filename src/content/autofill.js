chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'autofill') {
    const count = autofillForm(request.profile);
    sendResponse({ success: true, count });
  }
  return true;
});

function autofillForm(profile) {
  let filledCount = 0;
  const fields = document.querySelectorAll('input, textarea, select');

  const fieldMap = {
    firstName: ['first_name', 'firstname', 'fname', 'given_name'],
    lastName: ['last_name', 'lastname', 'lname', 'family_name', 'surname'],
    name: ['name', 'full_name', 'fullname', 'applicant_name', 'candidate_name'],
    email: ['email', 'e-mail', 'mail', 'email_address', 'contact_email'],
    phone: ['phone', 'mobile', 'telephone', 'contact', 'phone_number', 'tel'],
    address: ['address', 'street', 'address_line', 'address1'],
    city: ['city', 'town'],
    state: ['state', 'province', 'region'],
    zipCode: ['zip', 'postal', 'postcode', 'zip_code', 'postal_code'],
    country: ['country', 'nation'],
    dob: ['dob', 'birth', 'birthdate', 'date_of_birth', 'birthday'],
    linkedin: ['linkedin', 'linked_in'],
    github: ['github', 'git'],
    portfolio: ['portfolio', 'website', 'personal_site'],
    currentCompany: ['company', 'employer', 'current_company', 'organization'],
    currentTitle: ['title', 'job_title', 'position', 'current_title', 'role'],
    yearsExperience: ['years', 'experience_years', 'yoe', 'total_experience'],
    skills: ['skill', 'expertise', 'competenc', 'technical'],
    experience: ['experience', 'work_history', 'employment', 'previous_work'],
    education: ['education', 'qualification', 'academic'],
    degree: ['degree', 'qualification', 'diploma', 'major'],
    university: ['university', 'college', 'school', 'institution'],
    graduationYear: ['graduation', 'grad_year', 'year_graduated', 'completion'],
    startDate: ['start_date', 'start', 'from_date', 'begin'],
    endDate: ['end_date', 'end', 'to_date', 'finish', 'completion_date'],
    certification: ['certification', 'certificate', 'cert', 'license'],
    certificationNumber: ['cert_number', 'certificate_number', 'certification_id', 'license_number', 'credential_id'],
    workAuthorization: ['authorization', 'work_auth', 'visa', 'sponsorship', 'eligible'],
    veteranStatus: ['veteran', 'military'],
    disability: ['disability', 'disabled', 'accommodation'],
    gender: ['gender', 'sex'],
    ethnicity: ['ethnicity', 'race', 'ethnic']
  };

  fields.forEach(field => {
    if (field.type === 'submit' || field.type === 'button' || field.type === 'hidden') return;
    if (field.value && field.value.trim() !== '') return;

    const identifier = (
      field.name + ' ' +
      field.id + ' ' +
      field.placeholder + ' ' +
      field.className + ' ' +
      (field.labels?.[0]?.textContent || '')
    ).toLowerCase();

    for (const [key, keywords] of Object.entries(fieldMap)) {
      if (keywords.some(kw => identifier.includes(kw))) {
        let value = profile[key];
        if (key === 'name') value = profile.fullName;
        if (key === 'degree' && profile.educations?.[0]) value = profile.educations[0].degree;
        if (key === 'university' && profile.educations?.[0]) value = profile.educations[0].university;
        if (key === 'graduationYear' && profile.educations?.[0]) value = profile.educations[0].endDate;
        if (key === 'startDate' && profile.educations?.[0]) value = profile.educations[0].startDate;
        if (key === 'endDate' && profile.educations?.[0]) value = profile.educations[0].endDate;
        if (key === 'certification' && profile.certifications?.[0]) value = profile.certifications[0].name;
        if (key === 'certificationNumber' && profile.certifications?.[0]) value = profile.certifications[0].number;
        if (value) {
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
          } else {
            field.value = value;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            field.dispatchEvent(new Event('change', { bubbles: true }));
            filledCount++;
          }
          break;
        }
      }
    }
  });

  return filledCount;
}
