export enum CompanySize {
    ONE_TO_TEN = 'ONE_TO_TEN',
    ELEVEN_TO_FIFTY = 'ELEVEN_TO_FIFTY',
    FIFTY_ONE_TO_TWO_HUNDRED = 'FIFTY_ONE_TO_TWO_HUNDRED',
    TWO_HUNDRED_ONE_TO_FIVE_HUNDRED = 'TWO_HUNDRED_ONE_TO_FIVE_HUNDRED',
    FIVE_HUNDRED_PLUS = 'FIVE_HUNDRED_PLUS',
}

export enum CompanyIndustry {
    CRYPTO = 'CRYPTO',
    ECOMMERCE = 'ECOMMERCE',
    SOFTWARE = 'SOFTWARE',
    OUTSOURCING = 'OUTSOURCING',
    HEALTH_TECH = 'HEALTH_TECH',
    FINTECH = 'FINTECH',
    OTHER = 'OTHER',
}

export enum CompanyNeed {
    ONBOARDING_NEW_EMPLOYEES = 'ONBOARDING_NEW_EMPLOYEES',
    ONLINE_TIME_TRACKING = 'ONLINE_TIME_TRACKING',
    PAYROLL_MANAGEMENT = 'PAYROLL_MANAGEMENT',
    PERFORMANCE_REVIEW = 'PERFORMANCE_REVIEW',
    REPORTING_ANALYTICS = 'REPORTING_ANALYTICS',
}

export enum CompanyRole {
    CEO_OWNER_FOUNDER = 'CEO_OWNER_FOUNDER',
    HR_MANAGER = 'HR_MANAGER',
    HR_STAFF = 'HR_STAFF',
    IT_TECH_MANAGER = 'IT_TECH_MANAGER',
    IT_TECH_STAFF = 'IT_TECH_STAFF',
    OTHER = 'OTHER',
}

export const sizeOptions = [
    { value: CompanySize.ONE_TO_TEN, label: '1-10' },
    { value: CompanySize.ELEVEN_TO_FIFTY, label: '11-50' },
    { value: CompanySize.FIFTY_ONE_TO_TWO_HUNDRED, label: '51-200' },
    { value: CompanySize.TWO_HUNDRED_ONE_TO_FIVE_HUNDRED, label: '201-500' },
    { value: CompanySize.FIVE_HUNDRED_PLUS, label: '500+' },
];

export const industryOptions = [
    { value: CompanyIndustry.CRYPTO, label: 'Crypto' },
    { value: CompanyIndustry.ECOMMERCE, label: 'eCommerce' },
    { value: CompanyIndustry.SOFTWARE, label: 'Software' },
    { value: CompanyIndustry.OUTSOURCING, label: 'Outsourcing' },
    { value: CompanyIndustry.HEALTH_TECH, label: 'Health Tech' },
    { value: CompanyIndustry.FINTECH, label: 'Fintech' },
    { value: CompanyIndustry.OTHER, label: 'Other' },
];

export const needOptions = [
    { value: CompanyNeed.ONBOARDING_NEW_EMPLOYEES, label: 'Onboarding New Employees', description: 'Streamline employee onboarding process' },
    { value: CompanyNeed.ONLINE_TIME_TRACKING, label: 'Online Time Tracking', description: 'Monitor and track employee hours' },
    { value: CompanyNeed.PAYROLL_MANAGEMENT, label: 'Payroll Management', description: 'Automate and manage payroll processes' },
    { value: CompanyNeed.PERFORMANCE_REVIEW, label: 'Performance Review', description: 'Evaluate and improve employee performance' },
    { value: CompanyNeed.REPORTING_ANALYTICS, label: 'Reporting & Analytics', description: 'Gain insights through data analysis' },
];

export const roleOptions = [
    { value: CompanyRole.CEO_OWNER_FOUNDER, label: 'CEO / Owner / Founder' },
    { value: CompanyRole.HR_MANAGER, label: 'HR Manager' },
    { value: CompanyRole.HR_STAFF, label: 'HR Staff' },
    { value: CompanyRole.IT_TECH_MANAGER, label: 'IT / Tech Manager' },
    { value: CompanyRole.IT_TECH_STAFF, label: 'IT / Tech Staff' },
    { value: CompanyRole.OTHER, label: 'Other' },
];

export const ONBOARDING_STORAGE_KEY = 'onboardingFormData'; //local storage

export const stepData = [
    {
        step: 1,
        title: 'We need some of your Company Information',
        description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
    {
        step: 2,
        title: 'We can now create a workspace for your team.',
        description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
    {
        step: 3,
        title: 'What is your role in your company?',
        description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
    {
        step: 4,
        title: 'What will you mainly use Grove HR for?',
        description: 'This data is needed so that we can easily provide solutions according to your company’s capacity.',
    },
];
