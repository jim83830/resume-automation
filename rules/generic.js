/**
 * 通用欄位比對規則
 * 每個 key 對應 resumeData 中的欄位
 * - autocomplete: 標準 autocomplete 屬性值
 * - attrs: name/id 屬性的關鍵字（小寫比對）
 * - labels: label/placeholder 文字的關鍵字（小寫比對）
 */
const GENERIC_RULES = {
  fullName: {
    autocomplete: ["name"],
    attrs: ["full_name", "fullname", "your_name", "applicant_name", "candidate_name"],
    labels: ["full name", "your name", "applicant name", "姓名", "全名"],
  },
  lastName: {
    autocomplete: ["family-name"],
    attrs: ["last_name", "lastname", "family_name", "familyname", "lname", "surname"],
    labels: ["last name", "family name", "surname", "姓", "姓氏"],
  },
  firstName: {
    autocomplete: ["given-name"],
    attrs: ["first_name", "firstname", "given_name", "givenname", "fname"],
    labels: ["first name", "given name", "名", "名字"],
  },
  englishName: {
    autocomplete: [],
    attrs: ["english_name", "englishname", "name_en", "en_name"],
    labels: ["english name", "英文名", "英文姓名"],
  },
  gender: {
    autocomplete: ["sex"],
    attrs: ["gender", "sex"],
    labels: ["gender", "sex", "性別"],
  },
  birthday: {
    autocomplete: ["bday"],
    attrs: ["birthday", "birth_date", "birthdate", "dob", "date_of_birth", "dateofbirth"],
    labels: ["birthday", "birth date", "date of birth", "生日", "出生日期"],
  },
  email: {
    autocomplete: ["email"],
    attrs: ["email", "e_mail", "e-mail", "emailaddress", "email_address"],
    labels: ["email", "e-mail", "電子郵件", "信箱", "email address"],
  },
  phone: {
    autocomplete: ["tel"],
    attrs: ["phone", "tel", "telephone", "mobile", "cellphone", "cell_phone", "phone_number", "phonenumber"],
    labels: ["phone", "telephone", "mobile", "cell", "手機", "電話", "聯絡電話", "行動電話"],
  },
  address: {
    autocomplete: ["street-address", "address-line1"],
    attrs: ["address", "street_address", "streetaddress", "address1", "addr"],
    labels: ["address", "地址", "通訊地址", "聯絡地址", "street address"],
  },
  linkedin: {
    autocomplete: [],
    attrs: ["linkedin", "linkedin_url", "linkedinurl", "linkedin_profile"],
    labels: ["linkedin"],
  },
  github: {
    autocomplete: [],
    attrs: ["github", "github_url", "githuburl", "github_profile"],
    labels: ["github"],
  },
  skills: {
    autocomplete: [],
    attrs: ["skills", "skill"],
    labels: ["skills", "技能", "專長", "所學專長", "研究領域"],
  },
  languages: {
    autocomplete: [],
    attrs: ["languages", "language", "lang"],
    labels: ["language", "languages", "語言", "語言能力"],
  },
  certificates: {
    autocomplete: [],
    attrs: ["certificates", "certificate", "certifications", "certification", "license"],
    labels: ["certificate", "certification", "license", "證照", "證書"],
  },
  salary: {
    autocomplete: [],
    attrs: ["salary", "expected_salary", "expectedsalary", "desired_salary", "compensation"],
    labels: ["salary", "expected salary", "desired salary", "期望薪資", "希望待遇", "薪資"],
  },
  available: {
    autocomplete: [],
    attrs: ["available", "available_date", "availabledate", "start_date", "startdate", "earliest_start"],
    labels: ["available", "start date", "earliest start", "可到職日", "到職日", "最快到職"],
  },
  autobiography: {
    autocomplete: [],
    attrs: ["autobiography", "self_intro", "selfintro", "cover_letter", "coverletter", "summary", "about"],
    labels: ["autobiography", "cover letter", "about you", "summary", "自傳", "自我介紹", "簡介"],
  },
};
