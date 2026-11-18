export interface CollegeDepartment {
  id: string;
  name: string;
  code?: string;
}

export interface CollegeOption {
  id: string;
  name: string;
  code: string;
  district: string;
  departments: CollegeDepartment[];
}

export const TAMIL_NADU_COLLEGES: CollegeOption[] = [
  {
    id: 'ceg-anna-univ',
    name: 'College of Engineering, Guindy (Anna University)',
    code: 'CEG',
    district: 'Chennai',
    departments: [
      { id: 'ceg-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'ceg-it', name: 'Information Technology', code: 'IT' },
      { id: 'ceg-ece', name: 'Electronics and Communication Engineering', code: 'ECE' },
      { id: 'ceg-mech', name: 'Mechanical Engineering', code: 'MECH' },
      { id: 'ceg-eee', name: 'Electrical and Electronics Engineering', code: 'EEE' },
    ],
  },
  {
    id: 'psg-tech',
    name: 'PSG College of Technology, Coimbatore',
    code: 'PSGTECH',
    district: 'Coimbatore',
    departments: [
      { id: 'psg-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'psg-ra', name: 'Robotics and Automation', code: 'RA' },
      { id: 'psg-eee', name: 'Electrical and Electronics Engineering', code: 'EEE' },
      { id: 'psg-it', name: 'Information Technology', code: 'IT' },
      { id: 'psg-mech', name: 'Mechanical Engineering', code: 'MECH' },
    ],
  },
  {
    id: 'tce-madurai',
    name: 'Thiagarajar College of Engineering, Madurai',
    code: 'TCE',
    district: 'Madurai',
    departments: [
      { id: 'tce-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'tce-civil', name: 'Civil Engineering', code: 'CIVIL' },
      { id: 'tce-ece', name: 'Electronics and Communication Engineering', code: 'ECE' },
      { id: 'tce-it', name: 'Information Technology', code: 'IT' },
    ],
  },
  {
    id: 'gct-coimbatore',
    name: 'Government College of Technology, Coimbatore',
    code: 'GCT',
    district: 'Coimbatore',
    departments: [
      { id: 'gct-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'gct-it', name: 'Information Technology', code: 'IT' },
      { id: 'gct-ece', name: 'Electronics and Communication Engineering', code: 'ECE' },
      { id: 'gct-mech', name: 'Mechanical Engineering', code: 'MECH' },
    ],
  },
  {
    id: 'iit-madras',
    name: 'Indian Institute of Technology (IIT) Madras',
    code: 'IITM',
    district: 'Chennai',
    departments: [
      { id: 'iitm-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'iitm-ee', name: 'Electrical Engineering', code: 'EE' },
      { id: 'iitm-ds', name: 'Data Science & Artificial Intelligence', code: 'DSAI' },
      { id: 'iitm-mech', name: 'Mechanical Engineering', code: 'MECH' },
    ],
  },
  {
    id: 'nit-trichy',
    name: 'National Institute of Technology (NIT) Tiruchirappalli',
    code: 'NITT',
    district: 'Tiruchirappalli',
    departments: [
      { id: 'nitt-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'nitt-ece', name: 'Electronics & Communication Engineering', code: 'ECE' },
      { id: 'nitt-ice', name: 'Instrumentation and Control Engineering', code: 'ICE' },
      { id: 'nitt-mech', name: 'Mechanical Engineering', code: 'MECH' },
    ],
  },
  {
    id: 'vit-vellore',
    name: 'Vellore Institute of Technology (VIT)',
    code: 'VIT',
    district: 'Vellore',
    departments: [
      { id: 'vit-scope', name: 'School of Computer Science and Engineering', code: 'SCOPE' },
      { id: 'vit-sense', name: 'School of Electronics Engineering', code: 'SENSE' },
      { id: 'vit-smec', name: 'School of Mechanical Engineering', code: 'SMEC' },
    ],
  },
  {
    id: 'ssn-chennai',
    name: 'SSN College of Engineering, Chennai',
    code: 'SSN',
    district: 'Chennai',
    departments: [
      { id: 'ssn-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'ssn-it', name: 'Information Technology', code: 'IT' },
      { id: 'ssn-ece', name: 'Electronics and Communication Engineering', code: 'ECE' },
      { id: 'ssn-bme', name: 'Biomedical Engineering', code: 'BME' },
    ],
  },
  {
    id: 'cit-coimbatore',
    name: 'Coimbatore Institute of Technology (CIT)',
    code: 'CIT',
    district: 'Coimbatore',
    departments: [
      { id: 'cit-cse', name: 'Computer Science and Engineering', code: 'CSE' },
      { id: 'cit-it', name: 'Information Technology', code: 'IT' },
      { id: 'cit-ece', name: 'Electronics and Communication Engineering', code: 'ECE' },
    ],
  },
];

export const DEFAULT_COLLEGES = TAMIL_NADU_COLLEGES;
